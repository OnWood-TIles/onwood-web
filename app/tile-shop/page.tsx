import type { Metadata } from "next";
import Link from "next/link";
import MarketingNav from "../components/marketing/MarketingNav";
import MarketingFooter from "../components/marketing/MarketingFooter";
import { SUBURB_LIST, SUBURB_AREAS, SUBURB_POSTCODES, COLLECTION_LIST, SHOP, SHOWROOM_MAP_EMBED, showroomAddress, type SuburbSeo } from "../../lib/content";
import { REGION_LIST, regionIn } from "../../lib/regions";
import { areaDelivery } from "../../lib/regionFreight";
import { DEFAULT_OG_IMAGES } from "../../lib/seo";

// Areas we service: the suburb pages grouped by part of the coast (SUBURB_AREAS), each row with the drive time
// from the showroom and the live delivery price for that postcode (same calculator as the cart, cached a day).
// Redesigned 2026-12-10: was 25 near-identical cards.
export const dynamic = "force-dynamic";

const SITE = "https://onwoodtiles.com.au";

export const metadata: Metadata = {
  title: "Tile Shop Sunshine Coast | Areas We Service",
  description:
    "OnWood Tiles supplies porcelain, wood-look and outdoor tiles across the Sunshine Coast, with flat-rate local delivery from Glass House Mountains to Coolum and a showroom in Baringa. Find your area.",
  alternates: { canonical: `${SITE}/tile-shop` },
  openGraph: {
    title: "Tile Shop Sunshine Coast | Areas We Service | OnWood Tiles",
    description: "Local tile supply across the Sunshine Coast with delivery to your suburb and a Baringa showroom.",
    url: `${SITE}/tile-shop`,
    type: "website",
    images: DEFAULT_OG_IMAGES,
  },
};

const eyebrow: React.CSSProperties = { fontSize: 12, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "var(--accent)" };
const h2: React.CSSProperties = { fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(22px,2.8vw,32px)", letterSpacing: "-.02em", margin: "10px 0 6px" };
const chip: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 8, padding: "9px 16px", borderRadius: 999, background: "var(--surface)", border: "1px solid var(--line)", fontSize: 14, fontWeight: 700, color: "var(--ink)", textDecoration: "none" };
const chipMore: React.CSSProperties = { ...chip, background: "transparent", border: "1px dashed var(--line)", color: "#8a8577" };
const serif = (t: string) => <em style={{ fontFamily: "var(--font-newsreader)", fontStyle: "italic", fontWeight: 400, color: "var(--sea)" }}>{t}</em>;
const money = (n: number) => `$${n.toLocaleString("en-AU")}`;

export default async function TileShopHubPage() {
  const delivery = await areaDelivery(Object.values(SUBURB_POSTCODES)).catch(() => null);
  const bySlug = new Map(SUBURB_LIST.map((s) => [s.slug, s]));
  const listed = new Set(SUBURB_AREAS.flatMap((a) => a.slugs));
  const areas = [
    ...SUBURB_AREAS.map((a) => ({ ...a, suburbs: a.slugs.map((s) => bySlug.get(s)).filter((s): s is SuburbSeo => !!s) })),
    { id: "more", title: "More areas", blurb: "", slugs: [], suburbs: SUBURB_LIST.filter((s) => !listed.has(s.slug)) },
  ].filter((a) => a.suburbs.length);

  const priceFor = (slug: string) => {
    const pc = SUBURB_POSTCODES[slug];
    return pc ? delivery?.prices[pc] ?? null : null;
  };
  const localPrice = Object.values(delivery?.prices ?? {}).find((p) => p.local != null)?.local ?? null;
  const localArea = delivery?.localLabel?.match(/\(([^)]+)\)/)?.[1] ?? null;

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Areas we service", item: `${SITE}/tile-shop` },
    ],
  };

  return (
    <div data-theme="terracotta" style={{ background: "var(--bg)", color: "var(--ink)", minHeight: "100vh" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c") }} />
      <MarketingNav />
      <main style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(96px,16vw,150px) 28px 90px" }}>
        <nav style={{ fontSize: 13, color: "#8a8577", marginBottom: 14 }} aria-label="Breadcrumb">
          <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>Home</Link>
          <span style={{ margin: "0 8px" }}>/</span>
          <span style={{ color: "var(--ink)", fontWeight: 600 }}>Areas we service</span>
        </nav>

        {/* ── HERO: intro + showroom map ── */}
        <section className="as-top">
          <div style={{ minWidth: 0 }}>
            <p style={eyebrow}>Sunshine Coast</p>
            <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, letterSpacing: "-.03em", fontSize: "clamp(34px,6vw,58px)", lineHeight: 1.04, margin: "14px 0 0" }}>
              Areas we {serif("service")}.
            </h1>
            <p style={{ fontSize: 17.5, lineHeight: 1.7, color: "#3a444a", maxWidth: "56ch", margin: "18px 0 0" }}>
              OnWood Tiles is a local Sunshine Coast tile supplier with a showroom in Baringa. Find your suburb below for the drive time, the delivery price, and tile guidance for homes in your area.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginTop: 20 }}>
              <span style={chip}>Free pickup in Baringa</span>
              {localPrice != null && <span style={chip}>{money(localPrice)} local delivery{localArea ? `, ${localArea}` : ""}</span>}
              <span style={chip}>Pallet delivery Australia-wide</span>
            </div>
          </div>
          <div style={{ minWidth: 0, borderRadius: 20, overflow: "hidden", border: "1px solid var(--line)", background: "var(--surface)", boxShadow: "0 24px 56px -30px rgba(32,48,58,.34)" }}>
            <iframe
              title={`Map of our showroom at ${showroomAddress()}`}
              src={SHOWROOM_MAP_EMBED}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              style={{ border: 0, width: "100%", height: 250, display: "block" }}
            />
            <p style={{ margin: 0, padding: "13px 18px", fontSize: 14, color: "#5a6067" }}>
              <strong style={{ color: "var(--ink)" }}>Our showroom:</strong> {showroomAddress()}
            </p>
          </div>
        </section>

        {/* ── Areas ── */}
        <section className="as-grid" style={{ marginTop: 48 }}>
          {areas.map((a) => {
            const mins = a.suburbs.map((s) => s.driveMins);
            const lo = Math.min(...mins), hi = Math.max(...mins);
            return (
              <div key={a.id} className="as-card">
                <div style={{ padding: "20px 20px 12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
                    <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 20, letterSpacing: "-.015em", margin: 0 }}>{a.title}</h2>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--sea)" }}>{lo === hi ? `About ${lo} min` : `${lo} to ${hi} min`} from the showroom</span>
                  </div>
                  {a.blurb && <p style={{ fontSize: 14, color: "#5a6067", margin: "4px 0 0" }}>{a.blurb}</p>}
                </div>
                <div>
                  {[...a.suburbs].sort((x, y) => x.driveMins - y.driveMins).map((s) => {
                    const p = priceFor(s.slug);
                    const tag = p?.local != null ? `${money(p.local)} delivery` : p?.freight != null ? `Pallet from ${money(p.freight)}` : "Delivery quoted";
                    return (
                      <Link key={s.slug} href={`/tile-shop/${s.slug}`} className="as-row">
                        <span style={{ minWidth: 0, flex: 1 }}>
                          <span style={{ display: "block", fontFamily: "var(--font-archivo)", fontWeight: 700, fontSize: 16, color: "var(--ink)" }}>{s.name}</span>
                          <span style={{ display: "block", fontSize: 13, color: "#7a7f84", marginTop: 1 }}>About {s.driveMins} min via {s.driveVia}</span>
                        </span>
                        <span className={`as-tag${p?.local != null ? " local" : ""}`}>{tag}</span>
                        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, color: "#9aa0a5" }}><path d="m9 6 6 6-6 6" /></svg>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>
        <p style={{ fontSize: 14, lineHeight: 1.65, color: "#5a6067", maxWidth: "80ch", margin: "16px 2px 0" }}>
          {localPrice != null ? `Local delivery is a flat ${money(localPrice)} per order${localArea ? ` from ${localArea}` : ""}. ` : ""}
          Further out, pallet delivery is priced by weight{delivery?.sample ? `: the prices shown are for ${delivery.sample} delivered to a home` : ""}. Your exact price shows in the cart before you pay, from the same calculator. Prices include GST.
        </p>

        {/* ── Country delivery ── */}
        <section style={{ marginTop: 56, borderTop: "1px solid var(--line)", paddingTop: 40 }}>
          <p style={eyebrow}>Further afield</p>
          <h2 style={h2}>Tiles delivered to country Queensland</h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.7, color: "#4a545a", maxWidth: "60ch", margin: "0 0 20px" }}>
            No tile shop nearby? We deliver by pallet to rural towns, with real delivery prices for each one.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
            {REGION_LIST.map((r) => (
              <Link key={r.slug} href={`/tiles-delivered/${r.slug}`} style={chip}>Tiles delivered to {regionIn(r)}</Link>
            ))}
            <Link href="/tiles-delivered" style={chipMore}>All country areas →</Link>
          </div>
        </section>

        {/* ── Shop tiles by look ── */}
        <section style={{ marginTop: 48, borderTop: "1px solid var(--line)", paddingTop: 40 }}>
          <p style={eyebrow}>Shop by look and use</p>
          <h2 style={h2}>Browse tiles by the job</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginTop: 16 }}>
            {COLLECTION_LIST.map((c) => (
              <Link key={c.slug} href={`/tiles/${c.slug}`} style={chip}>{c.name}</Link>
            ))}
            <Link href="/tiles" style={chipMore}>All collections →</Link>
          </div>
        </section>

        {/* ── Closing note ── */}
        <section style={{ marginTop: 48, borderTop: "1px solid var(--line)", paddingTop: 36 }}>
          <p style={{ fontSize: 15.5, lineHeight: 1.7, color: "#4a545a", maxWidth: "62ch", margin: "0 0 18px" }}>
            Not on the list? Our Baringa showroom ({SHOP.suburb}, {SHOP.state}) is in the southern Sunshine Coast and we deliver well beyond these suburbs. Enter your postcode in the cart, or tell us your suburb.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link href="/shop/tiles" style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "var(--accent)", color: "#fff6ee", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "14px 26px", borderRadius: 999, boxShadow: "0 16px 40px -22px rgba(208,106,69,.7)" }}>
              Browse tiles <span aria-hidden>→</span>
            </Link>
            <Link href="/contact" style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "#fff", color: "var(--ink)", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "14px 26px", borderRadius: 999, border: "1px solid var(--line)" }}>
              Get in touch <span aria-hidden>→</span>
            </Link>
          </div>
        </section>

        <style>{`
          .as-top { display: grid; grid-template-columns: 1fr; gap: 28px; align-items: center; }
          @media (min-width: 960px) { .as-top { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 48px; } }
          .as-grid { display: grid; grid-template-columns: 1fr; gap: 18px; align-items: start; }
          @media (min-width: 900px) { .as-grid { grid-template-columns: 1fr 1fr; } }
          .as-card { border: 1px solid var(--line); border-radius: 18px; background: #fff; overflow: hidden; }
          .as-row { display: flex; align-items: center; gap: 12px; padding: 12px 20px; border-top: 1px solid var(--line); text-decoration: none; transition: background .12s; }
          .as-row:hover { background: color-mix(in oklab, var(--accent) 5%, #fff); }
          .as-tag { flex-shrink: 0; font-size: 12.5px; font-weight: 800; color: #5a6067; background: #eef0f2; border-radius: 999px; padding: 5px 10px; white-space: nowrap; }
          .as-tag.local { color: var(--sea); background: color-mix(in oklab, var(--sea) 12%, #fff); }
          @media (max-width: 520px) { .as-row { padding: 12px 14px; } .as-card > div:first-child { padding: 16px 14px 10px !important; } }
        `}</style>
      </main>
      <MarketingFooter />
    </div>
  );
}
