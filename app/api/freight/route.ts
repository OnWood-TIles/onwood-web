import { NextResponse } from "next/server";
import { checkRateLimit, type RateRule } from "../../../lib/rateLimit";

export const runtime = "nodejs";

// Delivery estimate for the quote list and the trade cart. OnBase works it out (product box weights,
// cartons vs pallets, Australia Post / Mainfreight rate card, pickup + local delivery) and returns
// customer prices only; this route rate-limits and forwards.

const ONBASE_API_URL = process.env.ONBASE_API_URL || "https://hq.onwoodtiles.com.au";
const ONBASE_API_KEY = process.env.ONBASE_API_KEY;
// estimates re-run as the postcode / quantities change, so allow more than a form
const RL_FREIGHT: RateRule[] = [{ limit: 30, windowMs: 60_000 }, { limit: 300, windowMs: 3_600_000 }];

type InItem = { rangeId?: unknown; productId?: unknown; colour?: unknown; quantity?: unknown; options?: unknown };

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "freight", RL_FREIGHT);
  if (rl) return rl;
  let b: Record<string, unknown>;
  try { b = (await request.json()) as Record<string, unknown>; } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (!ONBASE_API_KEY) return NextResponse.json({ error: "Delivery estimates are unavailable right now." }, { status: 503 });
  const items = (Array.isArray(b.items) ? b.items.slice(0, 60) : []) as InItem[];
  try {
    const res = await fetch(`${ONBASE_API_URL}/api/v1/website/freight`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${ONBASE_API_KEY}` },
      body: JSON.stringify({
        postcode: typeof b.postcode === "string" ? b.postcode.trim().slice(0, 4) : "",
        delivery: b.delivery,
        items: items.map((i) => ({ rangeId: i.rangeId, productId: i.productId, colour: i.colour, quantity: i.quantity, options: i.options && typeof i.options === "object" ? i.options : undefined })),
      }),
      cache: "no-store",
    });
    const j = await res.json().catch(() => null);
    if (!res.ok) return NextResponse.json({ error: (res.status === 400 && j?.error) || "We couldn't work out delivery just now." }, { status: res.status === 400 ? 400 : 502 });
    return NextResponse.json(j);
  } catch (err) {
    console.error("[freight] OnBase failed:", err);
    return NextResponse.json({ error: "We couldn't work out delivery just now." }, { status: 502 });
  }
}
