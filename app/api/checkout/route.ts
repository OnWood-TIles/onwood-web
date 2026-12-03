import { NextResponse } from "next/server";
import { checkRateLimit, type RateRule } from "../../../lib/rateLimit";
import { line } from "../../../lib/formInput";

export const runtime = "nodejs";

// Website checkout. OnBase prices everything (never trusting the browser), re-quotes delivery and opens
// the Stripe Checkout page; this route rate-limits and forwards.
//   POST { preview: true, items, fulfilment, address: { postcode }, delivery } -> priced cart + delivery + total
//   POST { name, email, phone, ..., items } -> { url } of the secure Stripe payment page

const ONBASE_API_URL = process.env.ONBASE_API_URL || "https://hq.onwoodtiles.com.au";
const ONBASE_API_KEY = process.env.ONBASE_API_KEY;
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://onwoodtiles.com.au").replace(/\/$/, "");
const RL_PREVIEW: RateRule[] = [{ limit: 40, windowMs: 60_000 }, { limit: 400, windowMs: 3_600_000 }];
const RL_PAY: RateRule[] = [{ limit: 6, windowMs: 60_000 }, { limit: 40, windowMs: 3_600_000 }];

type InItem = { rangeId?: unknown; colour?: unknown; quantity?: unknown; areaM2?: unknown; wastePct?: unknown; options?: unknown };

export async function POST(request: Request) {
  let b: Record<string, unknown>;
  try { b = (await request.json()) as Record<string, unknown>; } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const preview = b.preview === true;
  const rl = checkRateLimit(request, preview ? "checkout-preview" : "checkout", preview ? RL_PREVIEW : RL_PAY);
  if (rl) return rl;
  if (!ONBASE_API_KEY) return NextResponse.json({ error: "Online checkout is unavailable right now. Please call us." }, { status: 503 });
  if (!preview && typeof b.company2 === "string" && b.company2.trim()) return NextResponse.json({ error: "Please try again." }, { status: 400 }); // honeypot

  const items = (Array.isArray(b.items) ? b.items.slice(0, 60) : []) as InItem[];
  const addr = (b.address ?? {}) as Record<string, unknown>;
  const address = { street: line(addr.street, 160), suburb: line(addr.suburb, 80), state: line(addr.state, 20), postcode: line(addr.postcode, 4) };
  const host = request.headers.get("host") ?? "";
  const siteUrl = /^localhost:\d+$/.test(host) ? `http://${host}` : SITE_URL;
  const payload = preview
    ? { preview: true, items: items.map(mapItem), fulfilment: b.fulfilment, address, delivery: b.delivery }
    : {
        name: line(b.name, 120), email: line(b.email, 160), phone: line(b.phone, 40), company: line(b.company, 120),
        marketingConsent: b.marketingConsent === true, fulfilment: b.fulfilment, address, delivery: b.delivery,
        instructions: typeof b.instructions === "string" ? b.instructions.trim().slice(0, 600) : "",
        when: b.when === "date" ? "date" : "asap", neededBy: b.when === "date" ? line(b.neededBy, 10) : "",
        notes: typeof b.notes === "string" ? b.notes.trim().slice(0, 2000) : "", items: items.map(mapItem), siteUrl, cartSession: line(b.cartSession, 64),
      };
  try {
    const res = await fetch(`${ONBASE_API_URL}/api/v1/website/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${ONBASE_API_KEY}` },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    const j = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (!res.ok) return NextResponse.json({ error: (typeof j?.error === "string" && j.error) || "We couldn't start checkout just now. Please try again, or call us." }, { status: res.status === 400 || res.status === 503 ? res.status : 502 });
    if (!preview && b.marketingConsent === true) {
      // OnConnect contact (fails open), for customers who said yes to emails
      const name = String(payload.name ?? ""), parts = name.split(/\s+/).filter(Boolean);
      fetch(`${ONBASE_API_URL}/api/v1/onconnect/contacts`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${ONBASE_API_KEY}` },
        body: JSON.stringify({ email: payload.email, firstName: parts[0], lastName: parts.slice(1).join(" ") || undefined, phone: payload.phone, tags: ["Online Order", "Website Lead", "Marketing"], marketingConsent: true, consentText: typeof b.consentText === "string" ? b.consentText : undefined, consentSource: "Checkout (onwoodtiles.com.au/checkout)" }),
      }).catch(() => {});
    }
    return NextResponse.json(j);
  } catch (err) {
    console.error("[checkout] OnBase failed:", err);
    return NextResponse.json({ error: "We couldn't start checkout just now. Please try again, or call us." }, { status: 502 });
  }
}

function mapItem(i: InItem) {
  return { rangeId: i.rangeId, colour: i.colour, quantity: i.quantity, areaM2: i.areaM2, wastePct: i.wastePct, options: i.options };
}
