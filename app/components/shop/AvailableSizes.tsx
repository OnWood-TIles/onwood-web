import Link from "next/link";
import type { CSSProperties } from "react";
import type { WebsiteRange } from "../../../lib/onbase/client";
import { parseSize, sizeFinish } from "../../../lib/family";
import { priceUnitSuffix } from "./shared";

// "Available sizes" under the colour picker: every size of this tile (lib/family.ts familySizes),
// drawn to the same scale like the showroom family label, the one being viewed highlighted and
// the rest linking to their own product pages. Each product stays standalone - this only links them.
export default function AvailableSizes({ sizes, currentId, productBase = "/product", marginTop, className }: {
  sizes: WebsiteRange[];
  currentId: string;
  productBase?: string;
  marginTop: number;
  className: string;
}) {
  if (sizes.length < 2) return null;
  const BOX = 44; // px: the largest side across the family
  const longest = Math.max(1, ...sizes.map((r) => parseSize(r.size)?.[1] ?? 0));

  return (
    <div style={{ marginTop }} className={className}>
      <p style={{ margin: "0 0 10px", fontSize: 13.5, fontWeight: 700 }}>
        Available sizes <span style={{ fontWeight: 500, color: "#5a6067" }}>({sizes.length})</span>
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {sizes.map((r) => {
          const on = r.id === currentId;
          const s = parseSize(r.size);
          const k = BOX / longest;
          const finish = sizeFinish(r.name);
          const price = r.special?.price ?? r.price ?? null;
          const card: CSSProperties = {
            width: 92, padding: "8px 6px", borderRadius: 12, background: "#fff", boxSizing: "border-box",
            border: on ? "2px solid var(--accent)" : "1px solid var(--line)",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 5, textDecoration: "none", color: "inherit",
          };
          const body = (
            <>
              <span style={{ height: BOX, display: "flex", alignItems: "flex-end" }} aria-hidden>
                {/* the tile's shape to scale */}
                <span style={{
                  display: "block",
                  width: s ? Math.max(3, s[0] * k) : BOX * 0.6, height: s ? Math.max(3, s[1] * k) : BOX * 0.6,
                  border: `1.5px solid ${on ? "var(--accent)" : "#9aa5ad"}`, borderRadius: 2,
                  background: on ? "color-mix(in srgb, var(--accent) 18%, #fff)" : "#f1f3f5",
                }} />
              </span>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: "#25303a", whiteSpace: "nowrap" }}>{s ? `${s[0]}×${s[1]}` : finish || r.name}</span>
              {s && finish && <span style={{ fontSize: 11, color: "#5a6067", maxWidth: 80, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{finish}</span>}
              {price != null && (
                <span style={{ fontSize: 12, fontWeight: 800, color: on ? "var(--accent)" : "#25303a", whiteSpace: "nowrap" }}>
                  ${price.toFixed(2)}<span style={{ fontSize: 10.5, fontWeight: 600, color: "#5a6067" }}>{priceUnitSuffix(r.unit)}</span>
                </span>
              )}
            </>
          );
          return on ? (
            <div key={r.id} aria-current="page" title={`${r.name} (this tile)`} style={card}>{body}</div>
          ) : (
            <Link key={r.id} href={`${productBase}/${r.slug}`} prefetch={false} title={r.name} style={card}>{body}</Link>
          );
        })}
      </div>
    </div>
  );
}
