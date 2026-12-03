import { NextResponse } from "next/server";
import { checkRateLimit, type RateRule } from "../../../lib/rateLimit";

export const runtime = "nodejs";

// Cart + checkout progress -> OnBase (lib/shop/carts.ts). Rate-limited, forwarded, best-effort.
//   POST { sessionKey, step, items?, email?, name?, phone?, postcode?, delivery?, fulfilment?, freightInc?, orderRef? }
//   POST { action: "stop", token }  (the reminder email's "stop" link, via /cart/stop)

const ONBASE_API_URL = process.env.ONBASE_API_URL || "https://hq.onwoodtiles.com.au";
const ONBASE_API_KEY = process.env.ONBASE_API_KEY;
const RL: RateRule[] = [{ limit: 60, windowMs: 60_000 }, { limit: 600, windowMs: 3_600_000 }];

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "cart-event", RL);
  if (rl) return rl;
  if (!ONBASE_API_KEY) return NextResponse.json({ ok: false });
  const body = await request.text();
  if (body.length > 200_000) return NextResponse.json({ ok: false }, { status: 413 });
  try {
    const res = await fetch(`${ONBASE_API_URL}/api/v1/website/cart-events`, {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${ONBASE_API_KEY}` }, body, cache: "no-store",
    });
    return NextResponse.json(await res.json().catch(() => ({ ok: false })));
  } catch {
    return NextResponse.json({ ok: false });
  }
}

/** Rebuild a saved cart from a reminder email's link. GET ?token= */
export async function GET(request: Request) {
  const rl = checkRateLimit(request, "cart-restore", [{ limit: 20, windowMs: 60_000 }]);
  if (rl) return rl;
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!ONBASE_API_KEY || !/^[A-Za-z0-9_-]{16,64}$/.test(token)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    const res = await fetch(`${ONBASE_API_URL}/api/v1/website/cart-events?token=${encodeURIComponent(token)}`, { headers: { Authorization: `Bearer ${ONBASE_API_KEY}` }, cache: "no-store" });
    if (!res.ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(await res.json());
  } catch {
    return NextResponse.json({ error: "Not available" }, { status: 502 });
  }
}
