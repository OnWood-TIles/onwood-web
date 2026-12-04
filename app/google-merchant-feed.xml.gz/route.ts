import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { getMerchantShipping, getTaxonomy, listRanges, type Swatch, type WebsiteRange } from "../../lib/onbase/client";
import { checkoutPrice, soldUnitQty, swatchPrices } from "../../lib/merchant";

// Google Merchant Center product feed (free listings on the Shopping tab, Search, Images and Maps, and
// Shopping ads later). Add this URL in Merchant Center as a scheduled-fetch product source. It's gzipped
// (Merchant Center reads .gz files): the delivery rows make it ~8 MB of XML, over Vercel's 4.5 MB
// response limit, and ~0.2 MB compressed.
// One item per colour of every product that can be bought online:
//   - price = the smallest amount you can buy (one box, one length, one basin), worked out exactly as
//     checkout charges it, with the per-m² price as the unit price ("$63.21 ($43.89/sqm)")
//   - delivery to a home by postcode block, priced by OnBase with the checkout freight rules
//   - in stock with 1-5 business days handling: we order in from the supplier and staff confirm within
//     1 business day (Terms of Sale "Buying online")
// Left out: prices hidden / on request, options builds priced per build (Marquis vanities and mirrors,
// "from" prices), and anything OnBase can't price delivery for (no box weight).
export const revalidate = 3600;

const BASE = "https://onwoodtiles.com.au";

const esc = (s: string) =>
  (s || "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);
const tag = (name: string, value: string | number | null | undefined) =>
  value == null || value === "" ? "" : `<g:${name}>${esc(String(value))}</g:${name}>`;
const money = (n: number) => `${n.toFixed(2)} AUD`;
const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const spec = (r: WebsiteRange, label: string) => r.specs.find((x) => x.label.toLowerCase() === label.toLowerCase())?.value?.trim() || null;

/** Stable Merchant Center id (max 50 chars): slug, plus the colour for multi-colour products. */
function itemId(r: WebsiteRange, s: Swatch, multi: boolean): string {
  const id = multi ? `${r.slug}--${slugify(s.colour)}` : r.slug;
  return id.length <= 50 ? id : `${id.slice(0, 41)}-${createHash("sha1").update(id).digest("hex").slice(0, 8)}`;
}

// Google product taxonomy ids (https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt)
function googleCategory(r: WebsiteRange): number {
  const cats = r.categories;
  switch (r.department) {
    case "tiles": return cats.includes("floor") || !cats.includes("wall") ? 2826 : 7136; // Flooring / Wall & Ceiling Tile
    case "pavers": return 2826;
    case "stone-cladding": return 7053; // Wall Paneling
    case "trims": return 7112; // Molding
    case "basins": return 2886; // Bathroom Sinks
    case "mirrors": return 595;
    case "wastes": return 504636; // Drains
    case "accessories":
      if (cats.includes("silicone-waterproofing")) return 503744; // Protective Coatings & Sealants
      if (cats.includes("trims")) return 7112;
      if (cats.includes("cutting")) return 2726; // Tile & Shingle Cutters
      if (cats.includes("trowels")) return 2181; // Masonry Trowels
      if (cats.includes("step-treads")) return 2826;
      return 1193; // Masonry Tools (grouting, spacers and levelling)
    default: return 115; // Building Materials
  }
}

const NOUN: Record<string, string> = { tiles: "Tile", pavers: "Paver", "stone-cladding": "Stone Cladding" };

function title(r: WebsiteRange, s: Swatch, multi: boolean): string {
  const name = multi && !r.name.toLowerCase().includes(s.colour.toLowerCase()) ? `${r.name} ${s.colour}` : r.name;
  const noun = NOUN[r.department ?? ""];
  if (!noun) return (multi && r.variationLabel && !name.includes(s.colour) ? `${name} - ${s.colour}` : name).slice(0, 150);
  const lower = name.toLowerCase();
  const material = spec(r, "Material");
  const bits = [spec(r, "Size") ?? r.size, spec(r, "Finish"), material && !lower.includes(material.toLowerCase()) ? material : null,
    lower.includes(noun.toLowerCase()) || lower.includes("mosaic") || /veneer|cladding/i.test(material ?? "") ? null : noun].filter(Boolean);
  return (bits.length ? `${name}, ${bits.join(" ")}` : name).slice(0, 150);
}

const UNIT_MEASURE: Record<string, string> = { m2: "sqm", LM: "m" };

export async function GET() {
  const [ranges, taxonomy, shipping] = await Promise.all([listRanges(), getTaxonomy(), getMerchantShipping()]);
  const shippingXml = shipping.tables.map((t) =>
    t.map((row) => `<g:shipping><g:country>AU</g:country><g:postal_code>${row.from}-${row.to}</g:postal_code><g:price>${money(row.priceInc)}</g:price></g:shipping>`).join(""),
  );
  const seen = new Set<string>();
  const items: string[] = [];
  for (const r of ranges) {
    if (r.priceFrom) continue;
    const dept = taxonomy.find((d) => d.slug === r.department);
    const catLabel = r.categories.map((c) => dept?.categories.find((x) => x.slug === c)?.label).find(Boolean);
    const productType = [dept?.label, catLabel].filter(Boolean).join(" > ");
    const brand = r.slug.startsWith("marquis-") ? "Marquis" : "OnWood Tiles";
    const multi = r.swatches.length > 1;
    const details = r.specs
      .filter((x) => x.label && x.value && !/^(sold by|box quantity|finishes)$/i.test(x.label))
      .slice(0, 30)
      .map((x) => `<g:product_detail><g:attribute_name>${esc(x.label.slice(0, 140))}</g:attribute_name><g:attribute_value>${esc(x.value.slice(0, 1000))}</g:attribute_value></g:product_detail>`)
      .join("");
    for (const s of r.swatches) {
      const { regular, special } = swatchPrices(r, s);
      if (regular == null) continue;
      const ship = shippingXml[shipping.items[`${r.id}|${s.colour}`]];
      if (!ship) continue;
      // weight + box size too, for a Merchant Center shipping service priced by weight or carrier rates
      const box = shipping.units?.[`${r.id}|${s.colour}`];
      const dims = box?.cm ? ([["length", box.cm[0]], ["width", box.cm[1]], ["height", box.cm[2]]] as const) : [];
      const id = itemId(r, s, multi);
      if (seen.has(id)) continue;
      seen.add(id);
      const qty = soldUnitQty(s);
      const unit = s.unit ?? r.unit ?? "";
      const measure = UNIT_MEASURE[unit] ?? "ct";
      const image = s.image ?? r.heroImage ?? r.images[0];
      if (!image) continue;
      const extra = [s.installedImage, ...(s.images ?? []), ...(multi ? [] : r.images)].filter((u): u is string => !!u && u !== image);
      const variant = multi ? (r.variationLabel && !/^(colour|color|finish)$/i.test(r.variationLabel) ? tag("size", s.colour) : tag("color", s.colour)) : "";
      const desc = [s.description, r.description].filter(Boolean).join(" ") || title(r, s, multi);
      items.push(
        `<item>` +
          tag("id", id) +
          (multi ? tag("item_group_id", r.id) : "") +
          tag("title", title(r, s, multi)) +
          tag("description", desc.slice(0, 5000)) +
          tag("link", `${BASE}/product/${r.slug}${multi ? `?c=${encodeURIComponent(s.colour)}` : ""}`) +
          tag("image_link", image) +
          [...new Set(extra)].slice(0, 10).map((u) => tag("additional_image_link", u)).join("") +
          tag("availability", "in_stock") +
          tag("price", money(checkoutPrice(regular, qty))) +
          (special != null ? tag("sale_price", money(checkoutPrice(special, qty))) : "") +
          (qty !== 1 || unit === "m2" ? tag("unit_pricing_measure", `${Number(qty.toFixed(3))}${measure}`) + tag("unit_pricing_base_measure", `1${measure}`) : "") +
          tag("brand", brand) +
          tag("identifier_exists", "no") +
          tag("condition", "new") +
          tag("google_product_category", googleCategory(r)) +
          tag("product_type", productType) +
          variant +
          tag("material", spec(r, "Material")) +
          details +
          tag("ships_from_country", "AU") +
          tag("min_handling_time", 1) +
          tag("max_handling_time", 5) +
          // pickup later (free local listings): ordered in, then free pickup from Baringa, matching
          // the product page + cart ("usually ready in 1 to 5 business days")
          tag("pickup_sla", "5-day") +
          (box ? tag("shipping_weight", `${Math.max(0.01, box.kg)} kg`) : "") +
          dims.map(([k, v]) => tag(`shipping_${k}`, `${Math.min(400, Math.max(1, Math.round(v)))} cm`)).join("") +
          ship +
          `</item>`,
      );
    }
  }

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">` +
    `<channel>` +
    `<title>OnWood Tiles</title>` +
    `<link>${BASE}</link>` +
    `<description>Tiles, trims, basins and tiling supplies from OnWood Tiles, Baringa QLD (Sunshine Coast). Delivered Australia-wide or free pickup.</description>` +
    items.join("") +
    `</channel></rss>`;

  return new Response(new Uint8Array(gzipSync(xml, { level: 9 })), {
    headers: {
      "Content-Type": "application/gzip",
      "Content-Disposition": 'inline; filename="google-merchant-feed.xml.gz"',
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
