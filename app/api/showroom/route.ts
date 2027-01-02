import { NextResponse } from "next/server";
import { checkRateLimit, canEmailVisitor, RL_FORM } from "../../../lib/rateLimit";
import { line, text, maskEmail } from "../../../lib/formInput";
import nodemailer from "nodemailer";
import { sendToHq, hqAddLinkHtml, mailingListHtml, requestIp } from "../../../lib/hqEnquiry";

export const runtime = "nodejs";

// Showroom "notify me when you open" + trade-partner early-access capture. Sends it to
// OnWood HQ's Website enquiries (the bell + the Add window, with the OnConnect tags to
// work the list on opening day; nobody is added to OnConnect or Customers from here)
// and emails the shop. Fails open: an HQ/mail hiccup must never lose a lead.
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const ZOHO_USER = process.env.ZOHO_SMTP_USER || "sales@onwoodtiles.com.au";
const ZOHO_PASS = process.env.ZOHO_SMTP_PASS;
const ZOHO_HOST = process.env.ZOHO_SMTP_HOST || "smtp.zoho.com.au";
const ZOHO_PORT = Number(process.env.ZOHO_SMTP_PORT) || 465;
const MAIL_FROM = process.env.MAIL_FROM || `OnWood Tiles <${ZOHO_USER}>`;
const SALES_TO = process.env.ENQUIRY_TO || "sales@onwoodtiles.com.au";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "showroom", RL_FORM);
  if (rl) return rl;

  let b: Record<string, unknown> = {};
  try { b = (await request.json()) as Record<string, unknown>; } catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }
  // honeypot
  if (typeof b.company === "string" && b.company.trim() !== "") return NextResponse.json({ ok: true });

  const name = line(b.name, 120), email = line(b.email, 160), phone = line(b.phone, 40), businessName = line(b.businessName, 160);
  const trade = b.trade === true;
  if (!name || !EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, error: "Please add your name and a valid email." }, { status: 400 });
  }

  const firstName = name.split(/\s+/).filter(Boolean)[0] || undefined;

  const marketingConsent = b.marketingConsent === true;
  const consentText = text(b.consentText, 600) || undefined;
  const tags = ["Showroom Interest", "Website Lead"];
  if (trade) tags.push("Trade Partner Early Access");

  // 1) OnWood HQ Website enquiries + the bell.
  const storedId = await sendToHq({
    form: "SHOWROOM", name, email, phone: phone || null, company: businessName || null, page: "onwoodtiles.com.au/showroom",
    message: [
      "Asked to be emailed when the showroom opens.",
      trade ? `Also wants Trade Partner early access${businessName ? ` for ${businessName}` : ""}.` : "",
    ].filter(Boolean).join("\n"),
    tags, marketingConsent, consentText, consentIp: requestIp(request),
  }, "showroom");

  // 2) Notify the shop (best-effort).
  if (ZOHO_PASS) {
    try {
      const t = nodemailer.createTransport({ host: ZOHO_HOST, port: ZOHO_PORT, secure: ZOHO_PORT === 465, auth: { user: ZOHO_USER, pass: ZOHO_PASS } });
      await t.sendMail({
        from: MAIL_FROM, to: SALES_TO, replyTo: email,
        subject: trade ? `Showroom + TRADE early access - ${name}` : `Showroom interest - ${name}`,
        html: `<h2 style="font-family:Arial,sans-serif">${trade ? "New showroom + trade early-access interest" : "New showroom interest"}</h2>
<p><strong>Name:</strong> ${esc(name)}</p>
<p><strong>Email:</strong> ${esc(email)}</p>
${phone ? `<p><strong>Phone:</strong> ${esc(phone)}</p>` : ""}
${trade ? `<p><strong>Trade Partner early access:</strong> YES${businessName ? ` — ${esc(businessName)}` : ""}</p>` : ""}
${mailingListHtml(marketingConsent)}
${hqAddLinkHtml(storedId)}`,
      });
    } catch (err) { console.error(`[showroom] shop email failed for ${maskEmail(email)}:`, err); }
  }

  // 3) Customer acknowledgement (best-effort; skipped if this address has already had several today).
  if (ZOHO_PASS && canEmailVisitor(email)) {
    try {
      const t = nodemailer.createTransport({ host: ZOHO_HOST, port: ZOHO_PORT, secure: ZOHO_PORT === 465, auth: { user: ZOHO_USER, pass: ZOHO_PASS } });
      await t.sendMail({
        from: MAIL_FROM, to: email, subject: "You're on the list - OnWood Tiles showroom",
        html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.7;color:#20303a">
<p>Hi ${esc(firstName || "there")},</p>
<p>Thanks for registering your interest in the new OnWood Tiles showroom on the Sunshine Coast. You&rsquo;re on the list, and we&rsquo;ll email you the moment the doors open.</p>
${trade ? "<p>We&rsquo;ve also noted your interest in becoming a <strong>Trade Partner</strong>, and the team will reach out about early access and trade pricing.</p>" : ""}
<p>In the meantime you can shop the full range online anytime at <a href="https://onwoodtiles.com.au/shop" style="color:#d06a45;text-decoration:none;">onwoodtiles.com.au</a>.</p>
<p>Talk soon,<br/>The OnWood Tiles team</p></div>`,
      });
    } catch (err) { console.error(`[showroom] ack email failed for ${maskEmail(email)}:`, err); }
  }

  return NextResponse.json({ ok: true });
}
