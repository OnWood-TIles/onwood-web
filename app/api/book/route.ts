import { NextResponse } from "next/server";
import { checkRateLimit, canEmailVisitor, RL_FORM } from "../../../lib/rateLimit";
import { line, text } from "../../../lib/formInput";
import nodemailer from "nodemailer";
import { showroomAddress } from "../../../lib/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Book-a-Visit submission: emails a professional notification to sales@, sends
// the customer a designed confirmation email, and records the visit on the
// OnBase calendar. Each channel fails-open; we only error if everything fails.
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const ONBASE_API_URL = process.env.ONBASE_API_URL || "https://hq.onwoodtiles.com.au";
const ONBASE_API_KEY = process.env.ONBASE_API_KEY;
const ZOHO_USER = process.env.ZOHO_SMTP_USER || "sales@onwoodtiles.com.au";
const ZOHO_PASS = process.env.ZOHO_SMTP_PASS;
const ZOHO_HOST = process.env.ZOHO_SMTP_HOST || "smtp.zoho.com.au";
const ZOHO_PORT = Number(process.env.ZOHO_SMTP_PORT) || 465;
const MAIL_FROM = process.env.MAIL_FROM || `OnWood Tiles <${ZOHO_USER}>`;
const SALES_TO = process.env.ENQUIRY_TO || "sales@onwoodtiles.com.au";
// Single source of truth (lib/content.ts) - deliberately NOT an env override, so a
// stale SHOWROOM_ADDRESS var can never put an old address in booking emails.
const ADDRESS = showroomAddress();
const SHOP_PHONE = process.env.SHOWROOM_PHONE || "";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function customerHtml(o: { first: string; purpose: string; when: string; address: string; phone: string; email: string }): string {
  const lbl = "font-family:'Courier New',monospace;font-size:10px;letter-spacing:.1em;color:#86A6AC";
  const row = (l: string, v: string, last = false) =>
    `<tr><td style="padding:14px 18px;${last ? "" : "border-bottom:1px solid #F3EEE3"}"><span style="${lbl}">${l}</span><div style="font-size:15px;font-weight:700;margin-top:3px;color:#20303A">${v}</div></td></tr>`;
  const tel = o.phone.replace(/[^0-9+]/g, "");
  const footerBits = ["ONWOOD TILES", esc(o.address), o.phone ? esc(o.phone) : "", esc(o.email)].filter(Boolean).join(" &nbsp;·&nbsp; ");
  return `<div style="background:#F6F1E8;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#20303A">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto">
    <tr><td style="background:#20303A;border-radius:20px 20px 0 0;padding:26px 30px;color:#F6F1E8">
      <img src="https://onwoodtiles.com.au/email-logo.png" alt="OnWood Tiles" width="150" style="display:block;height:auto;border:0;outline:none;text-decoration:none">
      <div style="font-family:'Courier New',monospace;font-size:10px;letter-spacing:.2em;color:#86A6AC;margin-top:18px">BOOKING CONFIRMED</div>
      <div style="font-size:26px;font-weight:800;margin-top:6px;letter-spacing:-.01em">See you soon, ${esc(o.first)}.</div>
    </td></tr>
    <tr><td style="background:#ffffff;padding:26px 30px">
      <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#3a4750">Thanks for booking a visit to our Baringa showroom - it's locked in, and we'll have the space ready for you.</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #EDE6D8;border-radius:14px">
        ${row("VISIT", esc(o.purpose))}
        ${row("WHEN", esc(o.when))}
        ${row("WHERE", esc(o.address), true)}
      </table>
      <div style="margin-top:22px;padding:16px 18px;background:#F6F1E8;border-radius:12px;font-size:13.5px;line-height:1.6;color:#3a4750">
        Need to change it? Just reply to this email${o.phone ? ` or call us on ${esc(o.phone)}` : ""} - rescheduling is easy, no clock on good design.
      </div>
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;border:1px solid #EDE6D8;border-radius:14px">
        <tr><td style="padding:14px 18px 8px"><span style="${lbl}">GET IN TOUCH</span></td></tr>
        ${o.phone ? `<tr><td style="padding:0 18px 4px"><a href="tel:${tel}" style="font-size:15px;font-weight:700;color:#20303A;text-decoration:none">${esc(o.phone)}</a></td></tr>` : ""}
        <tr><td style="padding:0 18px 4px"><a href="mailto:${esc(o.email)}" style="font-size:15px;font-weight:700;color:#20303A;text-decoration:none">${esc(o.email)}</a></td></tr>
        <tr><td style="padding:0 18px 16px;font-size:14px;color:#3a4750">${esc(o.address)}</td></tr>
      </table>
      <p style="margin:22px 0 0;font-size:14px;line-height:1.6;color:#3a4750">See you soon,<br><strong>The OnWood Tiles team</strong></p>
    </td></tr>
    <tr><td style="padding:18px 30px;text-align:center;font-family:'Courier New',monospace;font-size:10px;letter-spacing:.1em;color:#86A6AC">
      ${footerBits}
    </td></tr>
  </table>
</div>`;
}

// Contact details for the confirmation email - fetched live from OnBase Admin
// (Contact Details section) so Reagan can update them anytime; env vars are the
// fallback if OnBase is unreachable.
async function getContact(): Promise<{ phone: string; email: string; address: string }> {
  const fallback = { phone: SHOP_PHONE, email: SALES_TO, address: ADDRESS };
  if (!ONBASE_API_KEY) return fallback;
  try {
    const res = await fetch(`${ONBASE_API_URL}/api/v1/business`, { headers: { Authorization: `Bearer ${ONBASE_API_KEY}` }, cache: "no-store" });
    if (!res.ok) return fallback;
    const { data } = await res.json();
    // Phone/email come from OnBase; the address always comes from lib/content.ts.
    return { phone: data?.phone || SHOP_PHONE, email: data?.email || SALES_TO, address: ADDRESS };
  } catch { return fallback; }
}

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "book", RL_FORM);
  if (rl) return rl;

  let b: Record<string, unknown>;
  try { b = (await request.json()) as Record<string, unknown>; } catch { return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 }); }
  // honeypot: bots fill hidden fields; pretend success + drop
  if (typeof b.company === "string" && b.company.trim() !== "") {
    return NextResponse.json({ ok: true });
  }
  const name = line(b.name, 120), email = line(b.email, 160), phone = line(b.phone, 40), purpose = line(b.purpose, 120) || "Showroom visit";
  const when = line(b.when, 120), notes = text(b.notes, 2000), startISO = line(b.startISO, 40), endISO = line(b.endISO, 40);
  const marketingConsent = b.marketingConsent === true;
  const consentText = text(b.consentText, 600) || undefined;
  const consentIp = (request.headers.get("x-forwarded-for")?.split(",")[0] || request.headers.get("x-real-ip") || "").trim() || undefined;
  if (!name || !EMAIL_RE.test(email) || !when) return NextResponse.json({ ok: false, error: "Missing details" }, { status: 400 });
  const first = name.split(/\s+/)[0] || "there";

  let salesOk = false, custOk = false, calOk = false;

  if (ZOHO_PASS) {
    const t = nodemailer.createTransport({ host: ZOHO_HOST, port: ZOHO_PORT, secure: ZOHO_PORT === 465, auth: { user: ZOHO_USER, pass: ZOHO_PASS } });
    // 1) sales notification
    try {
      await t.sendMail({
        from: MAIL_FROM, to: SALES_TO, replyTo: email,
        subject: `Showroom booking - ${name} (${when})`,
        html: `<h2 style="font-family:Arial,sans-serif">New showroom booking</h2>
<p><strong>Name:</strong> ${esc(name)}</p>
<p><strong>Email:</strong> ${esc(email)}</p>
${phone ? `<p><strong>Phone:</strong> ${esc(phone)}</p>` : ""}
<p><strong>Purpose:</strong> ${esc(purpose)}</p>
<p><strong>When:</strong> ${esc(when)}</p>
${notes ? `<p><strong>Notes:</strong> ${esc(notes).replace(/\n/g, "<br>")}</p>` : ""}`,
      });
      salesOk = true;
    } catch (e) { console.error("[book] sales email failed:", e); }
    // 2) customer confirmation (skipped if this address has already had several today)
    if (canEmailVisitor(email)) try {
      const contact = await getContact();
      await t.sendMail({ from: MAIL_FROM, to: email, replyTo: contact.email || SALES_TO, subject: "Your OnWood Tiles showroom visit is confirmed", html: customerHtml({ first, purpose, when, address: contact.address, phone: contact.phone, email: contact.email }) });
      custOk = true;
    } catch (e) { console.error("[book] customer email failed:", e); }
  }

  // 3) OnBase calendar event
  if (ONBASE_API_KEY && startISO) {
    try {
      const res = await fetch(`${ONBASE_API_URL}/api/v1/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${ONBASE_API_KEY}` },
        body: JSON.stringify({ name, email, phone, purpose, startISO, endISO, notes }),
      });
      calOk = res.ok;
      if (!res.ok) console.error("[book] calendar", res.status);
    } catch (e) { console.error("[book] calendar failed:", e); }
  }

  // 4) OnConnect contact (fail-open; not required for success). They're captured
  //    either way; only a ticked marketing box subscribes them + adds "Marketing".
  if (ONBASE_API_KEY) {
    try {
      const parts = name.split(/\s+/).filter(Boolean);
      const tags = ["Book a Visit", "Website Lead"];
      if (marketingConsent) tags.push("Marketing");
      await fetch(`${ONBASE_API_URL}/api/v1/onconnect/contacts`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${ONBASE_API_KEY}` },
        body: JSON.stringify({ email, firstName: parts[0], lastName: parts.slice(1).join(" ") || undefined, phone: phone || undefined, tags, marketingConsent, consentText, consentSource: "Book-a-Visit form (onwoodtiles.com.au/book)", consentIp }),
      });
    } catch (e) { console.error("[book] onconnect failed:", e); }
  }

  if (!salesOk && !custOk && !calOk) {
    return NextResponse.json({ ok: false, error: "Sorry - we couldn't record that just now. Please call us or email sales@onwoodtiles.com.au." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
