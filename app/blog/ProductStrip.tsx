// A row of real products with live prices inside a guide ("shop this step"), placed by a markdown
// directive (see DIRECTIVES in [slug]/page.tsx). Reads the cached catalogue feed, so names, photos and
// prices follow OnBase; a product that is unpublished or missing just drops out. Server component.

import Link from "next/link";
import { listRanges, type WebsiteRange } from "../../lib/onbase/client";
import { SPECIALS_ENABLED } from "../../lib/flags";

function fromPrice(r: WebsiteRange): { price: number; from: boolean } | null {
  const ps = r.swatches
    .map((s) => (SPECIALS_ENABLED ? s.special?.price ?? s.price : s.price))
    .filter((x): x is number => x != null);
  if (!ps.length) {
    const p = SPECIALS_ENABLED ? r.special?.price ?? r.price : r.price;
    return p != null ? { price: p, from: false } : null;
  }
  return { price: Math.min(...ps), from: new Set(ps).size > 1 };
}

export default async function ProductStrip({ slugs, label }: { slugs: string[]; label?: string }) {
  const all = await listRanges().catch(() => []);
  const bySlug = new Map(all.map((r) => [r.slug, r]));
  const items = slugs.map((s) => bySlug.get(s)).filter((r): r is WebsiteRange => !!r);
  if (!items.length) return null;
  return (
    <aside aria-label={label || "Shop the tools"} style={{ margin: "6px 0 28px", border: "1px solid var(--line)", borderRadius: 18, background: "var(--surface)", padding: "14px 14px 16px" }}>
      <p style={{ fontFamily: "var(--font-archivo)", fontSize: 12, fontWeight: 800, letterSpacing: ".16em", textTransform: "uppercase", color: "var(--accent)", margin: "2px 4px 12px" }}>{label || "Shop the tools"}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 150px), 1fr))", gap: 10 }}>
        {items.map((r) => {
          const img = r.heroImage || r.swatches.find((s) => s.image)?.image || null;
          const p = fromPrice(r);
          return (
            <Link key={r.slug} href={`/product/${r.slug}`} style={{ display: "flex", flexDirection: "column", gap: 6, textDecoration: "none", color: "var(--ink)", fontWeight: 400, border: "1px solid var(--line)", borderRadius: 14, background: "#fff", padding: 10 }}>
              {img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img} alt={r.name} loading="lazy" style={{ width: "100%", aspectRatio: "1/1", objectFit: "contain", display: "block", borderRadius: 8 }} />
              ) : null}
              <span style={{ fontFamily: "var(--font-archivo)", fontWeight: 700, fontSize: 14, lineHeight: 1.3 }}>{r.name}</span>
              {p ? (
                <span style={{ fontSize: 13.5, fontWeight: 800, color: "var(--accent)" }}>{p.from ? "From " : ""}${p.price.toFixed(2)}</span>
              ) : (
                <span style={{ fontSize: 13, color: "#5a6067" }}>Ask us</span>
              )}
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
