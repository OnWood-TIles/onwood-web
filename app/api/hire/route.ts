import { NextResponse } from "next/server";
import { checkRateLimit, clientIp, RL_FORM } from "../../../lib/rateLimit";
import { line, text } from "../../../lib/formInput";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Tile cutter hire booking (/tile-cutter-hire). OnWood HQ does the real work: re-checks the days (so the cutter
// can't be double booked), finds or creates the customer, makes the draft job sheet and sends the confirmation
// and team emails. Unlike Book-a-Visit this fails CLOSED: no booking in OnWood HQ means no booking.
const ONBASE_API_URL = process.env.ONBASE_API_URL || "https://hq.onwoodtiles.com.au";
const ONBASE_API_KEY = process.env.ONBASE_API_KEY;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const CALL_US = "Sorry, the booking didn't go through. Please call us on 07 5375 5853 and we'll book it in for you.";

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "hire", RL_FORM);
  if (rl) return rl;
  let b: Record<string, unknown>;
  try { b = (await request.json()) as Record<string, unknown>; } catch { return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 }); }
  // honeypot: bots fill hidden fields; pretend success + drop
  if (typeof b.company === "string" && b.company.trim() !== "") return NextResponse.json({ ok: true, code: "" });

  const startDate = line(b.startDate, 10), endDate = line(b.endDate, 10);
  const name = line(b.name, 120), email = line(b.email, 160), phone = line(b.phone, 40);
  if (!DATE_RE.test(startDate) || !DATE_RE.test(endDate)) return NextResponse.json({ ok: false, error: "Pick a collection day and a return day." }, { status: 400 });
  if (!name || !EMAIL_RE.test(email)) return NextResponse.json({ ok: false, error: "Please add your name and email." }, { status: 400 });
  if (b.termsAccepted !== true) return NextResponse.json({ ok: false, error: "Please read and accept the hire terms." }, { status: 400 });
  if (!ONBASE_API_KEY) return NextResponse.json({ ok: false, error: CALL_US }, { status: 503 });

  const ip = clientIp(request);
  let res: Response;
  try {
    res = await fetch(`${ONBASE_API_URL}/api/v1/hire/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${ONBASE_API_KEY}` },
      body: JSON.stringify({
        startDate, endDate, name, email, phone, tileSize: line(b.tileSize, 80), notes: text(b.notes, 1000),
        inviteToken: line(b.inviteToken, 100) || undefined, termsAccepted: true, ip,
      }),
    });
  } catch (e) {
    console.error("[hire] OnBase unreachable:", e);
    return NextResponse.json({ ok: false, error: CALL_US }, { status: 502 });
  }
  const d = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  // 400 / 409 = something the customer can fix (dates just taken, a missing field): pass the message on.
  if (!res.ok) return NextResponse.json({ ok: false, error: res.status < 500 && typeof d.error === "string" ? d.error : CALL_US }, { status: res.status < 500 ? res.status : 502 });

  // OnConnect contact (fail-open). Captured either way; only a ticked marketing box subscribes them.
  const marketingConsent = b.marketingConsent === true;
  try {
    const parts = name.split(/\s+/).filter(Boolean);
    await fetch(`${ONBASE_API_URL}/api/v1/onconnect/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${ONBASE_API_KEY}` },
      body: JSON.stringify({
        email, firstName: parts[0], lastName: parts.slice(1).join(" ") || undefined, phone: phone || undefined,
        tags: ["Tile Cutter Hire", "Website Lead", ...(marketingConsent ? ["Marketing"] : [])],
        marketingConsent, consentText: text(b.consentText, 600) || undefined,
        consentSource: "Tile cutter hire form (onwoodtiles.com.au/tile-cutter-hire)", consentIp: ip || undefined,
      }),
    });
  } catch (e) { console.error("[hire] onconnect failed:", e); }

  return NextResponse.json({ ok: true, code: d.code, startDate: d.startDate, endDate: d.endDate, hireDays: d.hireDays, priceInc: d.priceInc, emailed: d.emailed });
}
