import { NextResponse } from "next/server";
import { checkRateLimit, canEmailVisitor, RL_FORM } from "../../../../lib/rateLimit";
import { line, text, maskEmail } from "../../../../lib/formInput";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

// Trade-partner application. Sends it to OnWood HQ for review (Trade applications: approve or decline,
// rings the bell) and emails the showroom the details. Added to OnConnect (tagged "Trade Application") ONLY
// if they tick the box to hear from us (Reagan 2027-01-02; business addresses aren't exempt under the Spam
// Act); approving them in OnWood HQ adds them there too. Fails open.
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const ONBASE_API_URL = process.env.ONBASE_API_URL || "https://hq.onwoodtiles.com.au";
const ONBASE_API_KEY = process.env.ONBASE_API_KEY;
const ZOHO_USER = process.env.ZOHO_SMTP_USER || "sales@onwoodtiles.com.au";
const ZOHO_PASS = process.env.ZOHO_SMTP_PASS;
const ZOHO_HOST = process.env.ZOHO_SMTP_HOST || "smtp.zoho.com.au";
const ZOHO_PORT = Number(process.env.ZOHO_SMTP_PORT) || 465;
const MAIL_FROM = process.env.MAIL_FROM || `OnWood Tiles <${ZOHO_USER}>`;
const SALES_TO = process.env.ENQUIRY_TO || "sales@onwoodtiles.com.au";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "trade-apply", RL_FORM);
  if (rl) return rl;

  let b: Record<string, unknown> = {};
  try { b = (await request.json()) as Record<string, unknown>; } catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }
  // honeypot: bots fill hidden fields; pretend success + drop
  if (typeof b.company === "string" && b.company.trim() !== "") {
    return NextResponse.json({ ok: true });
  }
  const name = line(b.name, 120), email = line(b.email, 160), phone = line(b.phone, 40);
  const businessName = line(b.businessName, 160), abn = line(b.abn, 20), tradeType = line(b.tradeType, 80), message = text(b.message, 3000);
  const qbcc = line(b.qbcc, 40), monthlySpend = line(b.monthlySpend, 60);
  if (!name || !businessName || !EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, error: "Please add your name, business name and a valid email." }, { status: 400 });
  }

  const parts = name.split(/\s+/).filter(Boolean);
  const firstName = parts[0] || undefined;
  const lastName = parts.length > 1 ? parts.slice(1).join(" ") : undefined;

  const marketingConsent = b.marketingConsent === true;
  const consentText = text(b.consentText, 600) || undefined;
  const consentIp = (request.headers.get("x-forwarded-for")?.split(",")[0] || request.headers.get("x-real-ip") || "").trim() || undefined;
  const tags = ["Trade Application", "Website Lead", "Marketing"];

  let emailed = false;
  let stored = false;

  // 1) OnWood HQ: the application to review (approve / decline) + the bell. Fail-open.
  if (ONBASE_API_KEY) {
    try {
      const res = await fetch(`${ONBASE_API_URL}/api/v1/website/trade-applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${ONBASE_API_KEY}` },
        body: JSON.stringify({ name, businessName, email, phone: phone || null, abn: abn || null, tradeType: tradeType || null, qbcc: qbcc || null, monthlySpend: monthlySpend || null, message: message || null, marketingConsent }),
      });
      if (res.ok) stored = true;
      else console.error(`[trade-apply] HQ ${res.status} for ${maskEmail(email)}: ${await res.text().catch(() => "")}`);
    } catch (err) { console.error(`[trade-apply] HQ failed for ${maskEmail(email)}:`, err); }
  }

  // 2) Notify the showroom.
  if (ZOHO_PASS) {
    try {
      const t = nodemailer.createTransport({ host: ZOHO_HOST, port: ZOHO_PORT, secure: ZOHO_PORT === 465, auth: { user: ZOHO_USER, pass: ZOHO_PASS } });
      await t.sendMail({
        from: MAIL_FROM, to: SALES_TO, replyTo: email,
        subject: `Trade Partner application - ${businessName}`,
        html: `<h2 style="font-family:Arial,sans-serif">New Trade Partner application</h2>
<p><strong>Contact:</strong> ${esc(name)}</p>
<p><strong>Business:</strong> ${esc(businessName)}</p>
${abn ? `<p><strong>ABN:</strong> ${esc(abn)}</p>` : ""}
<p><strong>Email:</strong> ${esc(email)}</p>
${phone ? `<p><strong>Phone:</strong> ${esc(phone)}</p>` : ""}
${tradeType ? `<p><strong>Trade:</strong> ${esc(tradeType)}</p>` : ""}
${qbcc ? `<p><strong>QBCC licence:</strong> ${esc(qbcc)}</p>` : ""}
${monthlySpend ? `<p><strong>Estimated monthly spend:</strong> ${esc(monthlySpend)}</p>` : ""}
${message ? `<p><strong>Message:</strong><br>${esc(message).replace(/\n/g, "<br>")}</p>` : ""}
<p style="color:#8a959b;font-size:13px">Marketing consent: ${marketingConsent ? "GIVEN" : "not given"}.</p>
${stored ? `<p><a href="${ONBASE_API_URL}/trade-applications">Approve or decline it in OnWood HQ</a></p>` : ""}`,
      });
      emailed = true;
    } catch (err) { console.error(`[trade-apply] email failed for ${maskEmail(email)}:`, err); }
  }

  // 3) OnConnect contact (fail-open), only when they ticked the box.
  if (ONBASE_API_KEY && marketingConsent) {
    try {
      const res = await fetch(`${ONBASE_API_URL}/api/v1/onconnect/contacts`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${ONBASE_API_KEY}` },
        body: JSON.stringify({ email, firstName, lastName, phone: phone || undefined, businessName, tags, marketingConsent, consentText, consentSource: "Trade Partner application (onwoodtiles.com.au/trade/apply)", consentIp }),
      });
      if (!res.ok) console.error(`[trade-apply] OnConnect ${res.status} for ${maskEmail(email)}: ${await res.text().catch(() => "")}`);
    } catch (err) { console.error(`[trade-apply] OnConnect failed for ${maskEmail(email)}:`, err); }
  }

  // Customer acknowledgement (best-effort; skipped if this address has already had several today).
  if (ZOHO_PASS && canEmailVisitor(email)) {
    try {
      const t = nodemailer.createTransport({ host: ZOHO_HOST, port: ZOHO_PORT, secure: ZOHO_PORT === 465, auth: { user: ZOHO_USER, pass: ZOHO_PASS } });
      await t.sendMail({
        from: MAIL_FROM, to: email, subject: "We've received your trade application - OnWood Tiles",
        html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.7;color:#20303a">
<p>Hi ${esc(firstName || "there")},</p>
<p>Thanks for applying for a Trade Partner account with OnWood Tiles. We've received your details for <strong>${esc(businessName)}</strong>. We review every application personally and will be in touch within one business day.</p>
<p>Any questions in the meantime, just reply to this email or call the Baringa showroom.</p>
<p>The OnWood Tiles team</p></div>`,
      });
    } catch (err) { console.error(`[trade-apply] ack email failed for ${maskEmail(email)}:`, err); }
  }

  if (!emailed && !ONBASE_API_KEY) {
    return NextResponse.json({ ok: false, error: "Sorry, we couldn't send that. Please email sales@onwoodtiles.com.au." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
