import { NextResponse } from "next/server";
import { checkRateLimit, type RateRule } from "../../../lib/rateLimit";

export const runtime = "nodejs";

// Finished website searches -> OnBase (lib/shop/searches.ts) for Reports -> Online shop. Rate-limited,
// forwarded, best-effort.   POST { sessionKey?, term, results, clicked?, clickedUrl? }

const ONBASE_API_URL = process.env.ONBASE_API_URL || "https://hq.onwoodtiles.com.au";
const ONBASE_API_KEY = process.env.ONBASE_API_KEY;
const RL: RateRule[] = [{ limit: 30, windowMs: 60_000 }, { limit: 300, windowMs: 3_600_000 }];

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "search-log", RL);
  if (rl) return rl;
  if (!ONBASE_API_KEY) return NextResponse.json({ ok: false });
  const body = await request.text();
  if (body.length > 2_000) return NextResponse.json({ ok: false }, { status: 413 });
  try {
    const res = await fetch(`${ONBASE_API_URL}/api/v1/website/search-log`, {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${ONBASE_API_KEY}` }, body, cache: "no-store",
    });
    return NextResponse.json(await res.json().catch(() => ({ ok: false })));
  } catch {
    return NextResponse.json({ ok: false });
  }
}
