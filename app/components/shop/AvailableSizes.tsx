import Link from "next/link";
import type { CSSProperties } from "react";
import { parseSize, type SizeItem } from "../../../lib/family";
import { priceUnitSuffix } from "./shared";

// "Available sizes & finishes" under the colour picker (lib/family.ts buildSizeItems): every size of
// this tile drawn to the same scale like the showroom family label, the one being viewed highlighted,
// online sizes linking to their own pages, and sizes kept off the website shown unlinked with
// "Contact us for pricing". Each product stays standalone - this only links them. Prices and links
// come from the page (retail on the shop, the partner's trade price in the trade portal).
export default function AvailableSizes({ items, marginTop, className }: { items: SizeItem[]; marginTop: number; className: string }) {
  if (items.length < 2) return null;
  const BOX = 44; // px: the largest side across the family
  const longest = Math.max(1, ...items.map((it) => parseSize(it.size)?.[1] ?? 0));

  return (
    <div style={{ marginTop }} className={className}>
      <p style={{ margin: "0 0 10px", fontSize: 13.5, fontWeight: 700 }}>
        Available sizes &amp; finishes <span style={{ fontWeight: 500, color: "#5a6067" }}>({items.length})</span>
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {items.map((it) => {
          const s = parseSize(it.size);
          const k = BOX / longest;
          const card: CSSProperties = {
            width: 92, padding: "8px 6px", borderRadius: 12, background: it.offline ? "#fafaf8" : "#fff", boxSizing: "border-box",
            border: it.current ? "2px solid var(--accent)" : it.offline ? "1px dashed #c9ced3" : "1px solid var(--line)",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 5, textDecoration: "none", color: "inherit",
          };
          const body = (
            <>
              <span style={{ height: BOX, display: "flex", alignItems: "flex-end" }} aria-hidden>
                {/* the tile's shape to scale */}
                <span style={{
                  display: "block",
                  width: s ? Math.max(3, s[0] * k) : BOX * 0.6, height: s ? Math.max(3, s[1] * k) : BOX * 0.6,
                  border: `1.5px solid ${it.current ? "var(--accent)" : "#9aa5ad"}`, borderRadius: 2,
                  background: it.current ? "color-mix(in srgb, var(--accent) 18%, #fff)" : "#f1f3f5",
                }} />
              </span>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: "#25303a", whiteSpace: "nowrap" }}>{s ? `${s[0]}×${s[1]}` : it.finish || it.title}</span>
              {s && it.finish && <span style={{ fontSize: 11, color: "#5a6067", maxWidth: 80, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.finish}</span>}
              {it.price != null ? (
                <span style={{ fontSize: 12, fontWeight: 800, color: it.current ? "var(--accent)" : "#25303a", whiteSpace: "nowrap" }}>
                  ${it.price.toFixed(2)}<span style={{ fontSize: 10.5, fontWeight: 600, color: "#5a6067" }}>{priceUnitSuffix(it.unit)}{it.gst ? ` ${it.gst}` : ""}</span>
                </span>
              ) : (
                <span style={{ fontSize: 10.5, fontWeight: 600, color: "#5a6067", textAlign: "center", lineHeight: 1.25 }}>Contact us<br />for pricing</span>
              )}
            </>
          );
          if (it.href) return <Link key={it.key} href={it.href} prefetch={false} title={it.title} style={card}>{body}</Link>;
          return (
            <div key={it.key} aria-current={it.current ? "page" : undefined} style={card}
              title={it.current ? `${it.title} (this tile)` : it.offline ? `${it.title}: not shown online - contact us for details and pricing` : it.title}>
              {body}
            </div>
          );
        })}
      </div>
    </div>
  );
}
