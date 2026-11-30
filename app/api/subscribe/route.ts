import { NextResponse } from "next/server";
import { checkRateLimit, canEmailVisitor, RL_FORM } from "../../../lib/rateLimit";
import { line, maskEmail } from "../../../lib/formInput";
import nodemailer from "nodemailer";

// SMTP send needs the Node.js runtime (nodemailer opens a TCP socket).
export const runtime = "nodejs";

// Basic, permissive email shape check (the input[type=email] does the rest client-side).
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// OnBase / OnConnect integration. Set in Vercel (and .env.local for dev):
//   ONBASE_API_KEY    — API key from the OnWood OnBase tenant (Admin → API keys)
//   ONBASE_API_URL    — OnBase base URL (defaults to production)
//   ONBASE_SIGNUP_TAG — tag applied to every website signup (defaults to "Coming Soon")
const ONBASE_API_URL = process.env.ONBASE_API_URL || "https://hq.onwoodtiles.com.au";
const ONBASE_API_KEY = process.env.ONBASE_API_KEY;
const SIGNUP_TAG = process.env.ONBASE_SIGNUP_TAG || "Coming Soon";
// A newsletter signup IS the express marketing opt-in (marketing is its sole
// purpose), so we record consent = true and log the exact wording shown.
const NEWSLETTER_CONSENT_TEXT =
  "Joined the OnWood Tiles list for first access to new arrivals, subscriber-only specials and Sunshine Coast styling inspiration. Unsubscribe anytime.";

// Optional welcome email — sent through OnWood's existing Zoho mailbox over SMTP.
// DORMANT until the SMTP credentials are set in Vercel (and .env.local for dev):
//   ZOHO_SMTP_USER  — the mailbox, e.g. sales@onwoodtiles.com.au
//   ZOHO_SMTP_PASS  — an app-specific password (Zoho → Security → App Passwords)
//   ZOHO_SMTP_HOST  — optional, defaults to smtp.zoho.com.au (AU data centre)
//   ZOHO_SMTP_PORT  — optional, defaults to 465 (SSL)
//   MAIL_FROM       — optional display From, defaults to the mailbox
// Until ZOHO_SMTP_PASS exists, the welcome email is simply skipped.
const ZOHO_SMTP_USER = process.env.ZOHO_SMTP_USER || "sales@onwoodtiles.com.au";
const ZOHO_SMTP_PASS = process.env.ZOHO_SMTP_PASS;
const ZOHO_SMTP_HOST = process.env.ZOHO_SMTP_HOST || "smtp.zoho.com.au";
const ZOHO_SMTP_PORT = Number(process.env.ZOHO_SMTP_PORT) || 465;
const MAIL_FROM =
  process.env.MAIL_FROM || `OnWood Tiles <${ZOHO_SMTP_USER}>`;

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
}

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "subscribe", RL_FORM);
  if (rl) return rl;

  let email = "";
  let name = "";
  try {
    const body = (await request.json()) as {
      email?: unknown;
      name?: unknown;
      company?: unknown;
    };
    // honeypot: bots fill hidden fields; pretend success + drop
    if (typeof body.company === "string" && body.company.trim() !== "") {
      return NextResponse.json({ ok: true });
    }
    email = line(body.email, 160);
    name = line(body.name, 120);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  // Split "First Last" into first / last name for OnConnect.
  const parts = name.split(/\s+/).filter(Boolean);
  const firstName = parts[0] || undefined;
  const lastName = parts.length > 1 ? parts.slice(1).join(" ") : undefined;

  // 1) Add to OnConnect as a tagged contact. Fails-open — a CRM hiccup must never
  //    block a signup — and logs the address so nothing is lost.
  if (ONBASE_API_KEY) {
    try {
      const res = await fetch(`${ONBASE_API_URL}/api/v1/onconnect/contacts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${ONBASE_API_KEY}`,
        },
        body: JSON.stringify({ email, firstName, lastName, tags: [SIGNUP_TAG, "Website Lead", "Marketing"], marketingConsent: true, consentText: NEWSLETTER_CONSENT_TEXT, consentSource: "Newsletter signup (onwoodtiles.com.au)", consentIp: (request.headers.get("x-forwarded-for")?.split(",")[0] || request.headers.get("x-real-ip") || "").trim() || undefined }),
      });
      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        console.error(
          `[subscribe] OnConnect responded ${res.status} for ${email}: ${detail}`,
        );
      }
    } catch (err) {
      console.error(`[subscribe] OnConnect request failed for ${maskEmail(email)}:`, err);
    }
  } else {
    console.error(
      `[subscribe] ONBASE_API_KEY not set — signup not forwarded. Email: ${email}`,
    );
  }

  // 2) Send a welcome email via Zoho SMTP — only once credentials are set. Fails-open:
  //    a mail hiccup must never fail the signup (they're already saved in OnConnect).
  if (ZOHO_SMTP_PASS && canEmailVisitor(email)) {
    try {
      const transporter = nodemailer.createTransport({
        host: ZOHO_SMTP_HOST,
        port: ZOHO_SMTP_PORT,
        secure: ZOHO_SMTP_PORT === 465, // SSL on 465, STARTTLS otherwise
        auth: { user: ZOHO_SMTP_USER, pass: ZOHO_SMTP_PASS },
      });
      await transporter.sendMail({
        from: MAIL_FROM,
        to: email,
        subject: "You're on the list - OnWood Tiles",
        html: welcomeEmailHtml(firstName),
      });
    } catch (err) {
      console.error(`[subscribe] Zoho welcome email failed for ${maskEmail(email)}:`, err);
    }
  }

  return NextResponse.json({ ok: true });
}

function welcomeEmailHtml(firstName?: string): string {
  const hi = firstName ? `Hi ${escapeHtml(firstName)},` : "Hi there,";
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#0e1a20;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0e1a20;padding:40px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;width:100%;background:#fbfaf6;border-radius:20px;overflow:hidden;">
        <tr><td style="background:#20303a;padding:30px 40px;">
          <img src="https://onwoodtiles.com.au/onwood-logo-white.png" alt="OnWood Tiles" width="131" height="48" style="display:block;border:0;outline:none;text-decoration:none;width:131px;height:48px;" />
        </td></tr>
        <tr><td style="padding:40px;">
          <h1 style="margin:0 0 16px;font-size:24px;font-weight:800;color:#20303a;">${hi}</h1>
          <p style="margin:0 0 18px;font-size:16px;line-height:1.7;color:#3a4b54;">
            Thanks for signing up, you&rsquo;re officially on the list for <strong style="color:#d06a45;">first access</strong> to OnWood Tiles.
          </p>
          <p style="margin:0 0 18px;font-size:16px;line-height:1.7;color:#3a4b54;">
            We&rsquo;re building the Sunshine Coast&rsquo;s new home for all things tiles, with a brand-new showroom and website. We&rsquo;ll be in touch the moment the doors open, and you&rsquo;ll be first to know.
          </p>
          <p style="margin:0;font-size:16px;line-height:1.7;color:#3a4b54;">Talk soon,<br /><strong style="color:#20303a;">The OnWood Tiles team</strong></p>
        </td></tr>
        <tr><td style="padding:22px 40px;border-top:1px solid #e6e2d8;">
          <p style="margin:0;font-size:12px;color:#8a959b;">
            Baringa, Sunshine Coast &middot; <a href="mailto:sales@onwoodtiles.com.au" style="color:#1e7a8c;text-decoration:none;">sales@onwoodtiles.com.au</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}
