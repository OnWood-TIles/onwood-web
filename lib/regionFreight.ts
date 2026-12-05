// Live delivery prices for the country region pages (/tiles-delivered/[region]). Each town is priced by
// OnWood HQ's freight calculator (the same one the cart and checkout use) for one typical order: about
// 20 m² of 600 x 600 porcelain floor tiles. Cached for a day so a page view never waits on 20 freight
// quotes, and the prices still follow any rate or setting change within 24 hours.
import { unstable_cache } from "next/cache";
import { listRanges } from "./onbase/client";
import type { Region } from "./regions";

const BASE = process.env.ONBASE_API_URL || "https://hq.onwoodtiles.com.au";
const KEY = process.env.ONBASE_API_KEY;

// The example order: Alabastro 60 (600 x 600 porcelain), about 20 m² rounded up to whole boxes.
const SAMPLE_SLUG = "alabastro-60";
const SAMPLE_M2 = 20;

export type SampleOrder = { rangeId: string; name: string; quantity: number; boxes: number; weightKg: number; pallets: number };
export type TownPrice = { name: string; postcode: string; home: number | null; business: number | null; site: number | null; location: string | null };
export type RegionPrices = { sample: SampleOrder | null; towns: TownPrice[] };

type Quote = { location: string | null; weightKg: number; boxes: number; pallets: number; options: { id: string; priceInc: number }[] };

async function quote(postcode: string, delivery: string, rangeId: string, quantity: number): Promise<Quote | null> {
  if (!KEY) return null;
  try {
    const res = await fetch(`${BASE}/api/v1/website/freight`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
      body: JSON.stringify({ postcode, delivery, items: [{ rangeId, quantity }] }),
      cache: "no-store",
    });
    return res.ok ? ((await res.json()) as Quote) : null;
  } catch {
    return null;
  }
}

// The delivered price (pickup and anything outside our zones don't count).
const delivered = (q: Quote | null) => q?.options.find((o) => o.id === "mainfreight")?.priceInc ?? null;

async function sampleOrder(): Promise<Omit<SampleOrder, "boxes" | "weightKg" | "pallets"> | null> {
  const tiles = await listRanges({ department: "tiles" }).catch(() => []);
  const r = tiles.find((t) => t.slug === SAMPLE_SLUG);
  if (!r) return null;
  const box = r.swatches?.[0]?.boxQuantity || 1.44;
  return { rangeId: r.id, name: r.name, quantity: Math.round(Math.ceil(SAMPLE_M2 / box - 1e-9) * box * 100) / 100 };
}

async function buildRegionPrices(towns: { name: string; postcode: string }[]): Promise<RegionPrices> {
  const s = await sampleOrder();
  if (!s) return { sample: null, towns: towns.map((t) => ({ ...t, home: null, business: null, site: null, location: null })) };
  let meta: Quote | null = null;
  const rows = await Promise.all(towns.map(async (t) => {
    const [h, b, st] = await Promise.all([quote(t.postcode, "home", s.rangeId, s.quantity), quote(t.postcode, "business", s.rangeId, s.quantity), quote(t.postcode, "business_tailgate", s.rangeId, s.quantity)]);
    meta = meta ?? h;
    return { ...t, home: delivered(h), business: delivered(b), site: delivered(st), location: h?.location ?? null };
  }));
  const m = meta as Quote | null;
  return { sample: { ...s, boxes: m?.boxes ?? 0, weightKg: m?.weightKg ?? 0, pallets: m?.pallets ?? 0 }, towns: rows };
}

/** The example order (for the postcode checker on /tiles-delivered). */
export const exampleOrder = unstable_cache(sampleOrder, ["region-sample-v1"], { revalidate: 86400 });

/** Delivery prices for a region's towns (cached a day per region). */
export function regionPrices(region: Region): Promise<RegionPrices> {
  return unstable_cache(() => buildRegionPrices(region.towns), ["region-freight-v1", region.slug], { revalidate: 86400 })();
}
