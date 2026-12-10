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

type Quote = { location: string | null; weightKg: number; boxes: number; pallets: number; options: { id: string; priceInc: number; label?: string }[] };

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

// /buy-tiles-online: the example order delivered to a home in a spread of places, from the Sunshine Coast
// (where local delivery wins when it's switched on in OnWood HQ) out to Perth.
const SHOP_PLACES = [
  { name: "Sunshine Coast", postcode: "4556" },
  { name: "Brisbane", postcode: "4122" },
  { name: "Gold Coast", postcode: "4217" },
  { name: "Toowoomba", postcode: "4350" },
  { name: "Sydney", postcode: "2150" },
  { name: "Canberra", postcode: "2600" },
  { name: "Melbourne", postcode: "3150" },
  { name: "Adelaide", postcode: "5085" },
  { name: "Perth", postcode: "6155" },
];

export type PlacePrice = { name: string; postcode: string; price: number | null; local: boolean };
export type ShopExamples = { sample: SampleOrder | null; places: PlacePrice[]; local: { label: string; priceInc: number } | null };

async function buildShopExamples(): Promise<ShopExamples> {
  const s = await sampleOrder();
  if (!s) return { sample: null, places: SHOP_PLACES.map((p) => ({ ...p, price: null, local: false })), local: null };
  const quotes = await Promise.all(SHOP_PLACES.map((p) => quote(p.postcode, "home", s.rangeId, s.quantity)));
  let local: ShopExamples["local"] = null;
  const places = SHOP_PLACES.map((p, i) => {
    const opts = (quotes[i]?.options ?? []).filter((o) => o.id === "local" || o.id === "mainfreight");
    const cheapest = opts.sort((a, b) => a.priceInc - b.priceInc)[0];
    if (cheapest?.id === "local" && !local) local = { label: cheapest.label ?? "Local delivery", priceInc: cheapest.priceInc };
    return { ...p, price: cheapest?.priceInc ?? null, local: cheapest?.id === "local" };
  });
  const m = quotes.find(Boolean) ?? null;
  return { sample: { ...s, boxes: m?.boxes ?? 0, weightKg: m?.weightKg ?? 0, pallets: m?.pallets ?? 0 }, places, local };
}

/** Example delivery prices for the online shop page (cached a day). */
export const shopExamples = unstable_cache(buildShopExamples, ["shop-examples-v1"], { revalidate: 86400 });

// /tile-shop (Areas we service): each suburb postcode priced once for the example order. local = the flat local
// delivery when that postcode is inside the zone set in OnWood HQ; freight = pallet delivery for the example order.
export type AreaDelivery = { prices: Record<string, { local: number | null; freight: number | null }>; localLabel: string | null; sample: string | null };

async function buildAreaDelivery(postcodes: string[]): Promise<AreaDelivery> {
  const s = await sampleOrder();
  if (!s) return { prices: {}, localLabel: null, sample: null };
  const quotes = await Promise.all(postcodes.map((pc) => quote(pc, "home", s.rangeId, s.quantity)));
  const prices: AreaDelivery["prices"] = {};
  let localLabel: string | null = null;
  postcodes.forEach((pc, i) => {
    const local = quotes[i]?.options.find((o) => o.id === "local") ?? null;
    if (local?.label && !localLabel) localLabel = local.label;
    prices[pc] = { local: local?.priceInc ?? null, freight: delivered(quotes[i]) };
  });
  return { prices, localLabel, sample: `${s.quantity} m² of ${s.name}` };
}

/** Delivery to each suburb postcode for /tile-shop (cached a day). */
export function areaDelivery(postcodes: string[]): Promise<AreaDelivery> {
  const unique = [...new Set(postcodes)].sort();
  return unstable_cache(() => buildAreaDelivery(unique), ["area-delivery-v1", unique.join(",")], { revalidate: 86400 })();
}

/** Delivery prices for a region's towns (cached a day per region). */
export function regionPrices(region: Region): Promise<RegionPrices> {
  return unstable_cache(() => buildRegionPrices(region.towns), ["region-freight-v1", region.slug], { revalidate: 86400 })();
}
