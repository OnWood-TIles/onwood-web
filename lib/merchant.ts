// Shared by the Google Merchant Center feed (app/google-merchant-feed.xml.gz) and the product page, so the
// price Google lists, the price the page shows and the price checkout charges are the same number.
import type { Swatch, WebsiteRange } from "./onbase/client";

const round2 = (n: number) => Math.round(n * 100) / 100;

/** The smallest amount you can buy: one box of tiles, one trim length, one basin. */
export function soldUnitQty(s: Pick<Swatch, "boxQuantity"> | undefined): number {
  return s?.boxQuantity && s.boxQuantity > 0 ? s.boxQuantity : 1;
}

/** What checkout charges, GST incl, for `qty` of something shown at `unitInc` (OnBase priceWebsiteItems +
 *  webOrders: ex-GST unit rounded to cents, line rounded, then GST added and rounded). */
export function checkoutPrice(unitInc: number, qty: number): number {
  return round2(round2(qty * round2(unitInc / 1.1)) * 1.1);
}

/** The colour's shown prices (special wins), as the product page picks them. */
export function swatchPrices(range: WebsiteRange, s: Swatch | undefined): { regular: number | null; special: number | null } {
  const special = s?.special?.price ?? range.special?.price ?? null;
  const regular = s?.price ?? range.price ?? null;
  return { regular: regular ?? special, special: special != null && regular != null && special < regular ? special : null };
}

/** "per box (1.44 m²)" style wording for the sold unit, or null when it's one of the shown unit. */
export function soldUnitLabel(unit: string | null | undefined, qty: number): string | null {
  if (qty === 1) return null;
  const n = Number(qty.toFixed(3));
  if (unit === "m2") return `per box (${n} m²)`;
  if (unit === "LM") return `per box (${n} lineal m)`;
  return `per pack of ${n}`;
}
