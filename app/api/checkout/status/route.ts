import { NextResponse } from "next/server";
import { checkRateLimit, type RateRule } from "../../../../lib/rateLimit";

export const runtime = "nodejs";

// The checkout success page asks whether its order is paid yet (OnBase finalises it first if Stripe says
// paid, in case the webhook hasn't arrived). GET ?session_id=cs_...

const ONBASE_API_URL = process.env.ONBASE_API_URL || "https://hq.onwoodtiles.com.au";
const ONBASE_API_KEY = process.env.ONBASE_API_KEY;
const RL: RateRule[] = [{ limit: 40, windowMs: 60_000 }];

export async function GET(request: Request) {
  const rl = checkRateLimit(request, "checkout-status", RL);
  if (rl) return rl;
  const sid = new URL(request.url).searchParams.get("session_id") ?? "";
  if (!/^cs_[A-Za-z0-9_]+$/.test(sid) || !ONBASE_API_KEY) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    const res = await fetch(`${ONBASE_API_URL}/api/v1/website/checkout?session_id=${encodeURIComponent(sid)}`, { headers: { Authorization: `Bearer ${ONBASE_API_KEY}` }, cache: "no-store" });
    const j = await res.json().catch(() => null);
    if (!res.ok) return NextResponse.json({ error: "Not found" }, { status: res.status === 404 ? 404 : 502 });
    // only what the page shows
    return NextResponse.json({ status: j?.status, reference: j?.reference, totalInc: j?.totalInc, email: j?.customerEmail, fulfilment: j?.fulfilment });
  } catch {
    return NextResponse.json({ error: "Not available" }, { status: 502 });
  }
}
