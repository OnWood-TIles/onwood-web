import { NextResponse } from "next/server";
import { checkRateLimit, RL_FORM } from "../../../lib/rateLimit";
import nodemailer from "nodemailer";
import { line, text, maskEmail } from "../../../lib/formInput";
import { sendToHq, hqAddLinkHtml, mailingListHtml, requestIp } from "../../../lib/hqEnquiry";

// Contact-form handler. Unlike signups, an enquiry must NEVER be silently lost
// (red-team B9): we DOUBLE-WRITE - send it to OnWood HQ (Website enquiries + the
// bell, where staff choose to add a customer card, an enquiry and, only if they
// confirm, OnConnect) AND email the shop inbox (the reliable backstop). We only
// return an error if BOTH fail, so the visitor knows to call instead. Nobody is
// added to OnConnect automatically from here (Reagan 2027-01-02): their consent
// (or not) travels with the enquiry so HQ can log it when staff add them.
export const runtime = "nodejs";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const ZOHO_USER = process.env.ZOHO_SMTP_USER || "sales@onwoodtiles.com.au";
const ZOHO_PASS = process.env.ZOHO_SMTP_PASS;
const ZOHO_HOST = process.env.ZOHO_SMTP_HOST || "smtp.zoho.com.au";
const ZOHO_PORT = Number(process.env.ZOHO_SMTP_PORT) || 465;
const MAIL_FROM = process.env.MAIL_FROM || `OnWood Tiles <${ZOHO_USER}>`;
const ENQUIRY_TO = process.env.ENQUIRY_TO || "sales@onwoodtiles.com.au";

function esc(s: string): string {
  return s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
}

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "enquiry", RL_FORM);
  if (rl) return rl;

  let name = "",
    email = "",
    phone = "",
    message = "",
    product = "";
  let marketingConsent = false;
  let consentText: string | undefined;
  try {
    const b = (await request.json()) as Record<string, unknown>;
    // honeypot: bots fill hidden fields; pretend success + drop
    if (typeof b.company === "string" && b.company.trim() !== "") {
      return NextResponse.json({ ok: true });
    }
    name = line(b.name, 120);
    email = line(b.email, 160);
    phone = line(b.phone, 40);
    message = text(b.message, 5000);
    product = line(b.product, 160);
    marketingConsent = b.marketingConsent === true;
    consentText = text(b.consentText, 600) || undefined;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  if (!name || !email || !EMAIL_RE.test(email) || !message) {
    return NextResponse.json(
      { ok: false, error: "Please add your name, a valid email, and a message." },
      { status: 400 },
    );
  }

  let emailed = false;

  // 1) OnWood HQ: the enquiry to add from (customer, enquiry, OnConnect) + the bell. Fail-open.
  const storedId = await sendToHq({
    form: "CONTACT", name, email, phone: phone || null, message, productName: product || null, page: "onwoodtiles.com.au/contact",
    marketingConsent, consentText, consentIp: requestIp(request),
  }, "enquiry");

  // 2) Email the shop inbox (the reliable backstop).
  if (ZOHO_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: ZOHO_HOST,
        port: ZOHO_PORT,
        secure: ZOHO_PORT === 465,
        auth: { user: ZOHO_USER, pass: ZOHO_PASS },
      });
      await transporter.sendMail({
        from: MAIL_FROM,
        to: ENQUIRY_TO,
        replyTo: email,
        subject: `Website enquiry - ${name}`,
        html: `<h2>New website enquiry</h2>
<p><strong>Name:</strong> ${esc(name)}</p>
<p><strong>Email:</strong> ${esc(email)}</p>
${phone ? `<p><strong>Phone:</strong> ${esc(phone)}</p>` : ""}
${product ? `<p><strong>About:</strong> ${esc(product)}</p>` : ""}
<p><strong>Message:</strong></p>
<p>${esc(message).replace(/\n/g, "<br>")}</p>
${mailingListHtml(marketingConsent)}
${hqAddLinkHtml(storedId)}`,
      });
      emailed = true;
    } catch (err) {
      console.error(`[enquiry] email failed for ${maskEmail(email)}:`, err);
    }
  }

  if (!emailed && !storedId) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Sorry - we could not send that just now. Please call us or email sales@onwoodtiles.com.au.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
