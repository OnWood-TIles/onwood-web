import type { WebsiteRange } from "./onbase/client";

// Products that share one pool of reviews: every size of the same trim profile
// ("4mm L Angle Tile Trim" ... "28mm L Angle Tile Trim"). Google allows one rating across
// variants of the same product (sizes, colours) but not across different products, so
// L Angle and Half Round never mix, and only the departments listed here pool at all.
const SHARED_REVIEW_DEPTS = new Set(["trims"]);

const SIZE = /\b(\d+(?:\.\d+)?)\s*mm\b/i;
const baseName = (name: string) => name.replace(new RegExp(SIZE, "gi"), " ").replace(/\s+/g, " ").trim();
const sizeOf = (name: string) => Number(name.match(SIZE)?.[1] ?? 0);
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export type ReviewGroup = { id: string; name: string; members: WebsiteRange[] };

/** The group whose reviews this product shares (smallest size first), or null when it keeps its own. */
export function reviewGroup(current: WebsiteRange, all: WebsiteRange[]): ReviewGroup | null {
  if (!current.department || !SHARED_REVIEW_DEPTS.has(current.department) || current.id.startsWith("rng_")) return null;
  const name = baseName(current.name);
  if (!name || name === current.name.trim()) return null; // no size in the name: nothing to share across
  const key = name.toLowerCase();
  const others = all.filter((r) => r.id !== current.id && r.department === current.department && !r.id.startsWith("rng_") && baseName(r.name).toLowerCase() === key);
  if (!others.length) return null;
  const members = [current, ...others].sort((a, b) => sizeOf(a.name) - sizeOf(b.name));
  return { id: `${current.department}-${slugify(name)}`, name, members };
}
