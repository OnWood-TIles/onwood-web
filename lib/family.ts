// Group products into "families" (same base name, size/finish stripped) for the
// per-family product brochure. Reuses the proven familyKey from pairs.ts.
import { familyKey } from "./pairs";
import type { WebsiteRange } from "./onbase/client";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Departments where a collection is "one design sold in several sizes/formats",
// so the FIRST WORD of the name is the range (e.g. "Montalcino Naturale" +
// "Montalcino Rettangolo" = one Montalcino range; "Aspect 100x200" + "Aspect
// Designer" = one Aspect range). Other departments keep strict size/finish
// stripping — brands like Pixi/Harper/Kingsley reuse a name across DIFFERENT
// products, so first-word there would wrongly merge them.
const FIRST_WORD_DEPTS = new Set(["tiles", "pavers"]);

/** URL-safe family key. Tiles/pavers group on the first name word; everything
 *  else strips size/finish tokens ("Colonnade 60" -> "colonnade"). Falls back to
 *  the product's own slug when nothing stable remains. */
export function familySlug(r: Pick<WebsiteRange, "name" | "slug" | "department">): string {
  if (r.department && FIRST_WORD_DEPTS.has(r.department)) {
    const fw = slugify(r.name.trim().split(/\s+/)[0] || "");
    if (fw && !/^\d+$/.test(fw)) return fw; // ignore a leading pure-number token
  }
  return slugify(familyKey(r.name)) || r.slug;
}

/** Group a flat range list into families keyed by familySlug. */
export function groupFamilies(ranges: WebsiteRange[]): Map<string, WebsiteRange[]> {
  const m = new Map<string, WebsiteRange[]>();
  for (const r of ranges) {
    const k = familySlug(r);
    const list = m.get(k);
    if (list) list.push(r);
    else m.set(k, [r]);
  }
  return m;
}

// "600 x 1200mm" -> [600, 1200] (smallest side first), in mm; null when there's no size.
export function parseSize(size?: string | null): [number, number] | null {
  const m = (size ?? "").match(/(\d+(?:\.\d+)?)\s*(?:mm|cm)?\s*[x×*]\s*(\d+(?:\.\d+)?)\s*(mm|cm)?/i);
  if (!m) return null;
  const k = m[3]?.toLowerCase() === "cm" ? 10 : 1;
  const [a, b] = [Number(m[1]) * k, Number(m[2]) * k].sort((x, y) => x - y);
  return a > 0 && b > 0 ? [a, b] : null;
}

// A French pattern set (several sizes laid together, no one size): OnBase flags it (range.pattern);
// the name / size is the fallback ("Tuscania French Matt", "French Pattern").
export const isFrenchPattern = (...texts: (string | null | undefined)[]) => /\bfrench\b|\bversailles\b/i.test(texts.filter(Boolean).join(" "));

// What tells a size apart, from its name: the words after the first, minus size tokens
// ("Norcia 612 Matt" -> "Matt", "Norcia Subway" -> "Subway"); a repeated word ("Gloss Gloss") once.
// A French pattern set drops the pattern words too, as the card says "French pattern" above it.
export const sizeFinish = (name: string, french = false) =>
  name.trim().split(/\s+/).slice(1).filter((w) => !/\d/.test(w))
    .filter((w) => !french || !/^(french|pattern|lay|versailles)$/i.test(w))
    .filter((w, i, a) => i === 0 || w.toLowerCase() !== a[i - 1].toLowerCase())
    .join(" ");

// The French pattern drawing: the classic set (1x1, 1x2, 2x2 and 2x3 pieces) as a 6 x 6 swatch,
// [x, y, w, h] in pieces of one unit - the same swatch as OnBase's showroom family label.
export const FRENCH_PATTERN: [number, number, number, number][] = [
  [0, 0, 1, 3], [1, 0, 2, 1], [3, 0, 1, 1], [4, 0, 2, 2], [1, 1, 1, 2], [2, 1, 2, 3], [4, 2, 1, 2],
  [5, 2, 1, 3], [0, 3, 2, 2], [2, 4, 1, 1], [3, 4, 2, 2], [0, 5, 1, 1], [1, 5, 2, 1], [5, 5, 1, 1],
];

/** One card in "Available sizes & finishes". href null = this tile, or a size kept off the website
 *  (shown without a link, "contact us for pricing"). price null = contact us. */
export type SizeItem = {
  key: string;
  current: boolean;
  href: string | null;
  title: string;
  size: string | null;
  finish: string;
  price: number | null;
  unit?: string | null;
  gst?: string; // trade: "ex GST" / "inc GST" after the price
  offline?: boolean;
  pattern?: "french"; // a French pattern set: drawn as the pattern, "French pattern" in place of a size
};

/** "Available sizes & finishes" on a tile/paver page: every standalone product in the same family
 *  (familySlug: first word of the name; same grouping as the showroom family label), largest first,
 *  the current one included so it reads as the whole range - plus the sizes kept off the website
 *  (range.offlineSizes from OnBase), unlinked. `link` / `price` come from the page, so the trade
 *  portal can show its own links and trade prices. [] when there are no other sizes. */
export function buildSizeItems(
  current: WebsiteRange,
  all: WebsiteRange[],
  opts: { link: (r: WebsiteRange) => string; price: (r: WebsiteRange) => { price: number | null; unit?: string | null; gst?: string } },
): SizeItem[] {
  if (!current.department || !FIRST_WORD_DEPTS.has(current.department) || current.id.startsWith("rng_")) return [];
  const key = familySlug(current);
  const live = [current, ...all.filter((r) => r.id !== current.id && r.department === current.department && !r.id.startsWith("rng_") && familySlug(r) === key)];
  const items: SizeItem[] = live.map((r) => {
    const french = r.pattern === "french" || isFrenchPattern(r.name, r.size);
    return {
      key: r.id, current: r.id === current.id, href: r.id === current.id ? null : opts.link(r), title: r.name,
      size: r.size ?? null, finish: sizeFinish(r.name, french), ...opts.price(r), ...(french ? { pattern: "french" as const } : {}),
    };
  });
  type Sized = { size: string | null; finish: string; pattern?: "french" };
  const fmt = (a: Sized) => a.pattern ?? parseSize(a.size)?.join("x") ?? a.size;
  const same = (a: Sized, b: Sized) => `${fmt(a)}|${a.finish}`.toLowerCase() === `${fmt(b)}|${b.finish}`.toLowerCase();
  const word = current.name.trim().split(/\s+/)[0] || "";
  for (const [i, o] of (current.offlineSizes ?? []).entries()) {
    if (items.some((it) => same(it, o))) continue; // already listed (online)
    const title = `${word} ${o.pattern ? "French pattern " : ""}${o.finish}`.trim();
    items.push({ key: `offline-${i}`, current: false, href: null, title, size: o.size, finish: o.finish, price: null, offline: true, ...(o.pattern ? { pattern: o.pattern } : {}) });
  }
  if (items.length < 2) return [];
  const area = (it: SizeItem) => { const s = it.pattern ? null : parseSize(it.size); return s ? s[0] * s[1] : 0; }; // French pattern sets last
  return items.sort((a, b) => area(b) - area(a) || Number(!!a.offline) - Number(!!b.offline) || a.title.localeCompare(b.title));
}
