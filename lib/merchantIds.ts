// Merchant Center item ids, shared by the product feed (app/google-merchant-feed.xml.gz) and the local
// inventory feed (app/google-local-inventory.xml): the two must use exactly the same ids. Server only.
import { createHash } from "node:crypto";
import type { Swatch, WebsiteRange } from "./onbase/client";

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Stable Merchant Center id (max 50 chars): slug, plus the colour for multi-colour products. */
export function itemId(r: WebsiteRange, s: Swatch, multi: boolean): string {
  const id = multi ? `${r.slug}--${slugify(s.colour)}` : r.slug;
  return id.length <= 50 ? id : `${id.slice(0, 41)}-${createHash("sha1").update(id).digest("hex").slice(0, 8)}`;
}
