import { listRanges } from "../../lib/onbase/client";
import { swatchPrices } from "../../lib/merchant";
import { itemId } from "../../lib/merchantIds";

// Google Merchant Center local inventory (free local listings, "pickup later"). Add this URL in Merchant
// Center as the inventory data source for the Baringa store. Tab-separated, one row per product id in
// the product feed (app/google-merchant-feed.xml.gz; ids outside it are ignored by Google).
// We hold no stock on the shelf, so every item is out of stock IN STORE, but can be shipped to the store
// for free pickup ("ship to store", ready in about 5 days, as the product page and cart say). In-store
// prices are the online prices, so no price column.
export const revalidate = 3600;

/** The Baringa store's code in Google Business Profile / Merchant Center (must match exactly). */
const STORE_CODE = "BARINGA";

export async function GET() {
  const ranges = await listRanges();
  const rows = ["store_code\tid\tavailability\tpickup_method\tpickup_sla"];
  const seen = new Set<string>();
  for (const r of ranges) {
    if (r.priceFrom) continue; // options builds aren't in the product feed
    const multi = r.swatches.length > 1;
    for (const s of r.swatches) {
      if (swatchPrices(r, s).regular == null) continue;
      const id = itemId(r, s, multi);
      if (seen.has(id)) continue;
      seen.add(id);
      rows.push([STORE_CODE, id, "out_of_stock", "ship to store", "5-day"].join("\t"));
    }
  }
  return new Response(rows.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=3600" },
  });
}
