import { NextResponse } from "next/server";
import { checkRateLimit, type RateRule } from "../../../lib/rateLimit";
import { getShopSuggestions, listPairCandidates, type WebsiteRange } from "../../../lib/onbase/client";
import { parseSize } from "../../../lib/family";
import {
  CLIP_FOR_JOINT, CLIP_SLUG, SPACER_SLUG, WEDGE_SLUG, cheapestPacks, clipsPerTile, clipsSuggested, packSize, spacersPerTile, tilesIn, withSpare, type Joint,
} from "../../../lib/clipSpacerCalc";
import type { QuoteItem } from "../../../lib/quoteCart";

export const runtime = "nodejs";

// "You might also need" for the cart and checkout. For tiles in the cart: spacers (and levelling clips +
// wedges for rectified tiles 600 mm and up), worked out from each tile's size, edge and m², in the cheapest
// mix of packs - pressed / cushion edge tiles get 3 mm spacers and no clips; mosaics and sheets get nothing.
// Then the products picked per department in OnBase (Admin -> Shop). Anything already in the cart is skipped.
// POST { items: [{ rangeId, quantity }] } -> { suggestions }

export type Suggestion = {
  key: string;
  title: string;
  detail: string; // what and how many
  reason: string; // why it's suggested
  image: string | null;
  priceInc: number | null; // total for what "Add" puts in the cart
  add: Omit<QuoteItem, "id">[] | null; // one-tap add, or null = choose on the product page
  href: string;
};

const RL: RateRule[] = [{ limit: 60, windowMs: 60_000 }];
const TRIM_ALLOWANCE_MM = 2; // trim height = tile thickness + adhesive bed (Schluter: tile + setting material; usual 2 mm)
const SHEETS = /mosaic|penny|fish ?scale|feather|hexagon|random|sheet|kit ?kat|muretti/i;
const isM2 = (u?: string | null) => /^m2$|^m²$/i.test((u ?? "").trim());
const spec = (r: WebsiteRange, label: string) => r.specs.find((s) => s.label.toLowerCase() === label.toLowerCase())?.value?.trim() ?? "";
const plural = (n: number, w: string) => `${n.toLocaleString("en-AU")} ${w}${n === 1 ? "" : "s"}`;

function packItems(r: WebsiteRange, buy: { pack: { label: string; size: number; price: number | null }; count: number }[], why: string): Omit<QuoteItem, "id">[] {
  const s0 = r.swatches[0];
  return buy.map((b) => ({
    kind: "standard" as const, href: `/product/${r.slug}`, name: r.name, colour: b.pack.label, image: r.heroImage ?? s0?.image ?? null, rangeId: r.id,
    unit: s0?.unit ?? r.unit ?? "each", boxQuantity: 1, coverageM2: null, unitPrice: b.pack.price, quantity: b.count, areaM2: null, wastePct: null, spec: [why],
  }));
}

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "suggestions", RL);
  if (rl) return rl;
  let body: { items?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ suggestions: [] }); }
  const items = (Array.isArray(body.items) ? body.items.slice(0, 60) : [])
    .map((i) => i as { rangeId?: unknown; quantity?: unknown })
    .filter((i): i is { rangeId: string; quantity: number } => typeof i.rangeId === "string" && Number(i.quantity) > 0)
    .map((i) => ({ rangeId: i.rangeId, quantity: Number(i.quantity) }));
  if (!items.length) return NextResponse.json({ suggestions: [] });

  const [all, curated] = await Promise.all([listPairCandidates(), getShopSuggestions().catch(() => ({} as Record<string, string[]>))]);
  const byId = new Map(all.map((r) => [r.id, r]));
  const bySlug = new Map(all.map((r) => [r.slug, r]));
  const inCart = new Set(items.map((i) => i.rangeId));
  const out: Suggestion[] = [];

  // ── spacers / clips / wedges for the tiles in the cart ──
  const spacers = new Map<Joint, { need: number; tiles: string[]; pressed: boolean }>();
  const clips = new Map<Joint, { need: number; tiles: string[]; rectified: boolean }>();
  for (const it of items) {
    const r = byId.get(it.rangeId);
    if (!r || r.department !== "tiles" || !isM2(r.swatches[0]?.unit ?? r.unit)) continue;
    const size = parseSize(r.size);
    if (!size || size[0] < 100 || SHEETS.test(`${spec(r, "Shape")} ${r.name} ${r.size ?? ""}`)) continue; // sheets come pre-spaced
    const [w, l] = size;
    const edge = spec(r, "Edge");
    const rectified = /rectif/i.test(edge);
    const pressed = /press|cushion|bevel/i.test(edge);
    const useClips = rectified ? clipsSuggested(w, l) : !pressed && !edge && clipsSuggested(w, l); // no edge recorded: big tiles are almost always rectified
    const joint: Joint = useClips ? 2 : pressed ? 3 : Math.max(w, l) >= 600 ? 2 : 3;
    const tiles = tilesIn(it.quantity, w, l, joint);
    const s = spacers.get(joint) ?? { need: 0, tiles: [], pressed: false };
    s.need += withSpare(tiles * spacersPerTile(w, l, false, useClips), 10); s.tiles.push(r.name); s.pressed ||= pressed;
    spacers.set(joint, s);
    if (useClips) {
      const c = clips.get(joint) ?? { need: 0, tiles: [], rectified: false };
      c.need += withSpare(tiles * clipsPerTile(w, l), 10); c.tiles.push(r.name); c.rectified ||= rectified;
      clips.set(joint, c);
    }
  }
  for (const [joint, c] of clips) {
    const r = bySlug.get(CLIP_SLUG);
    if (!r || inCart.has(r.id)) continue;
    const sw = r.swatches.find((x) => x.colour.includes(CLIP_FOR_JOINT[joint])) ?? r.swatches[0];
    if (!sw || sw.price == null) continue;
    const bags = Math.max(1, Math.ceil(c.need / 500));
    out.push({
      key: `clips-${joint}`, title: `${r.name}, ${sw.colour}`, detail: `About ${plural(c.need, "clip")} · ${plural(bags, "bag")} of 500`,
      reason: `${c.tiles.join(", ")}: ${c.rectified ? "large rectified tiles" : "large tiles"} stay flat and even with levelling clips.`,
      image: r.heroImage ?? sw.image ?? null, priceInc: Math.round(bags * sw.price * 100) / 100,
      add: packItems(r, [{ pack: { label: sw.colour, size: 500, price: sw.price }, count: bags }], `About ${c.need} clips for your tiles`), href: `/product/${r.slug}`,
    });
  }
  if (clips.size) {
    const r = bySlug.get(WEDGE_SLUG);
    const sw = r?.swatches.filter((x) => x.price != null).sort((a, b) => (a.price ?? 0) - (b.price ?? 0))[0];
    if (r && sw && !inCart.has(r.id)) out.push({
      key: "wedges", title: `${r.name}, ${sw.colour}`, detail: "Reusable: one bag does a day's tiling",
      reason: "The wedges that tighten the levelling clips.", image: r.heroImage ?? sw.image ?? null, priceInc: sw.price ?? null,
      add: packItems(r, [{ pack: { label: sw.colour, size: 1, price: sw.price ?? null }, count: 1 }], "Wedges for your levelling clips"), href: `/product/${r.slug}`,
    });
  }
  for (const [joint, s] of spacers) {
    const r = bySlug.get(SPACER_SLUG[joint]);
    if (!r || inCart.has(r.id)) continue;
    const packs = r.swatches.map((x) => ({ label: x.colour, size: packSize(x.colour), price: x.price ?? null }));
    if (!packs.length || packs.some((p) => p.price == null)) continue;
    const buy = cheapestPacks(s.need, packs);
    if (!buy.length) continue;
    out.push({
      key: `spacers-${joint}`, title: r.name, detail: `About ${plural(s.need, "spacer")} · ${buy.map((b) => `${b.count} × ${b.pack.label}`).join(" + ")}`,
      reason: s.pressed ? `${s.tiles.join(", ")}: pressed-edge tiles look best with a ${joint} mm joint.` : `${s.tiles.join(", ")}: a ${joint} mm joint.`,
      image: r.heroImage ?? r.swatches[0]?.image ?? null, priceInc: Math.round(buy.reduce((t, b) => t + b.count * (b.pack.price ?? 0), 0) * 100) / 100,
      add: packItems(r, buy, `About ${s.need} spacers for your tiles (${joint} mm joint)`), href: `/product/${r.slug}`,
    });
  }

  // ── trims must match the tile thickness: picked trims switch to the right height ("10mm L Angle" -> the
  //    smallest "<n>mm L Angle" at least TRIM_ALLOWANCE_MM taller than the tiles, for the adhesive bed over the
  //    trim leg: 10 mm tile -> 12 mm trim), or become a general "choose your height"
  //    card when the thickness isn't known (or the tiles differ) ──
  const thicknessOf = (r: WebsiteRange): number | null => {
    const t = spec(r, "Thickness").match(/(\d+(?:\.\d+)?)/);
    if (t) return Number(t[1]);
    const m = (r.size ?? "").match(/\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?\s*x\s*(\d+(?:\.\d+)?)/i); // "600 x 600 x 20mm"
    return m ? Number(m[1]) : null;
  };
  const cartTiles = items.map((i) => byId.get(i.rangeId)).filter((r): r is WebsiteRange => !!r && ["tiles", "pavers", "stone-cladding"].includes(r.department ?? ""));
  const thicknesses = [...new Set(cartTiles.map(thicknessOf))];
  const tileMm = thicknesses.length === 1 ? thicknesses[0] : null;
  const trimProfile = (name: string) => name.match(/^(\d+(?:\.\d+)?)\s*mm\s+(.+)$/i);
  const trimFor = (r: WebsiteRange): WebsiteRange | null => {
    const p = trimProfile(r.name);
    if (!p || tileMm == null) return null;
    const profile = p[2].toLowerCase();
    return all.filter((x) => x.department === "trims").map((x) => ({ x, m: trimProfile(x.name) }))
      .filter((c): c is { x: WebsiteRange; m: RegExpMatchArray } => !!c.m && c.m[2].toLowerCase() === profile && Number(c.m[1]) >= tileMm + TRIM_ALLOWANCE_MM)
      .sort((a, b) => Number(a.m[1]) - Number(b.m[1]))[0]?.x ?? null;
  };

  // ── picked in OnBase for the departments in the cart ──
  const depts = [...new Set(items.map((i) => byId.get(i.rangeId)?.department).filter((d): d is string => !!d))];
  for (const d of depts) {
    for (const id of curated[d] ?? []) {
      let r = byId.get(id);
      if (!r || inCart.has(r.id) || out.some((o) => o.key === r!.id)) continue;
      if (r.department === "trims" && trimProfile(r.name)) {
        const fit = trimFor(r);
        if (!fit) {
          if (!out.some((o) => o.key === "trims-choose")) out.push({
            key: "trims-choose", title: "Tile trims", detail: "Pick the height that matches your tile thickness (most porcelain is 9 to 10 mm). Not sure? Ask us.",
            reason: "A clean, protected edge where tiles finish.", image: r.heroImage ?? r.swatches[0]?.image ?? null, priceInc: null, add: null, href: "/shop/trims",
          });
          continue;
        }
        if (inCart.has(fit.id) || out.some((o) => o.key === fit.id)) continue;
        r = fit;
        const sw = r.swatches[0];
        out.push({
          key: r.id, title: r.name, detail: `Fits your ${tileMm} mm tiles (+${TRIM_ALLOWANCE_MM} mm for adhesive)${r.swatches.length > 1 ? ` · ${r.swatches.length} finishes to choose from` : ""}`,
          reason: "", image: r.heroImage ?? sw?.image ?? null, priceInc: sw?.special?.price ?? sw?.price ?? r.price ?? null, add: null, href: `/product/${r.slug}`,
        });
        continue;
      }
      const one = r.swatches.length <= 1;
      const sw = r.swatches[0];
      const price = sw?.special?.price ?? r.special?.price ?? sw?.price ?? r.price ?? null;
      out.push({
        key: r.id, title: r.name, detail: one ? "" : `${r.swatches.length} options to choose from`,
        reason: "", image: r.heroImage ?? sw?.image ?? null, priceInc: price,
        add: one && price != null ? [{
          kind: "standard", href: `/product/${r.slug}`, name: r.name, colour: sw?.colour ?? null, image: r.heroImage ?? sw?.image ?? null, rangeId: r.id,
          unit: sw?.unit ?? r.unit ?? "each", boxQuantity: sw?.boxQuantity ?? 1, coverageM2: sw?.coverageM2 ?? r.coverageM2 ?? null, unitPrice: price, quantity: sw?.boxQuantity ?? 1,
        }] : null,
        href: `/product/${r.slug}`,
      });
    }
  }
  return NextResponse.json({ suggestions: out.slice(0, 6) });
}
