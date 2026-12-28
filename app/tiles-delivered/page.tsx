import type { Metadata } from "next";
import Link from "next/link";
import MarketingNav from "../components/marketing/MarketingNav";
import MarketingFooter from "../components/marketing/MarketingFooter";
import { getBusiness } from "../../lib/onbase/client";
import { REGION_LIST } from "../../lib/regions";
import { exampleOrder, regionPrices } from "../../lib/regionFreight";
import DeliveryChecker from "./DeliveryChecker";
import { DEFAULT_OG_IMAGES } from "../../lib/seo";

// Hub for the country region pages: who we deliver to outside the Sunshine Coast, a postcode checker for
// the example order, and a card per region with its cheapest home delivery price.
export const dynamic = "force-dynamic";

const SITE = "https://onwoodtiles.com.au";
const TITLE = "Tiles Delivered to Country Queensland";
const DESC = "No tile shop in town? Order porcelain floor and wall tiles online from OnWood Tiles and we deliver by pallet to rural Queensland towns. See real delivery prices for your area.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: `${SITE}/tiles-delivered` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE}/tiles-delivered`, type: "website", images: DEFAULT_OG_IMAGES },
};

const eyebrow: React.CSSProperties = { fontSize: 12, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "var(--accent)" };
const serif = (t: string) => <em style={{ fontFamily: "var(--font-newsreader)", fontStyle: "italic", fontWeight: 400, color: "var(--sea)" }}>{t}</em>;

export default async function TilesDeliveredHub() {
  const [sample, business, priceSets] = await Promise.all([
    exampleOrder().catch(() => null),
    getBusiness().catch(() => null),
    Promise.all(REGION_LIST.map((r) => regionPrices(r).catch(() => null))),
  ]);
  const phone = (business?.phone || "07 5375 5853").trim();
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Country delivery", item: `${SITE}/tiles-delivered` },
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
          <span style={{ color: "var(--ink)", fontWeight: 600 }}>Country delivery</span>
        </nav>

        <section className="td-top">
          <div style={{ maxWidth: 640 }}>
            <p style={eyebrow}>Beyond the Sunshine Coast</p>
            <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, letterSpacing: "-.03em", fontSize: "clamp(34px,6vw,56px)", lineHeight: 1.04, margin: "14px 0 0" }}>
              No tile shop in town? {serif("We'll bring them to you.")}
            </h1>
            <p style={{ fontSize: 17.5, lineHeight: 1.7, color: "#3a444a", maxWidth: "58ch", margin: "18px 0 0" }}>
              OnWood Tiles packs your order on a pallet at our Baringa showroom and delivers it to your door, farm or building site across country Queensland.
            </p>
            <p style={{ fontSize: 15.5, lineHeight: 1.7, color: "#4a545a", maxWidth: "60ch", margin: "12px 0 0" }}>
              Every price on these pages comes from the same calculator as our checkout, so what you see here is what you pay. Pick your area below, or check your own postcode.
            </p>
          </div>
          {sample && (
            <div style={{ border: "1px solid var(--line)", borderRadius: 20, background: "var(--surface)", padding: "22px 22px 18px", minWidth: 0 }}>
              <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 20, margin: "0 0 4px" }}>Check delivery to your postcode</h2>
              <p style={{ fontSize: 14, lineHeight: 1.55, color: "#5a6067", margin: "0 0 14px" }}>Example order: {sample.quantity} m² of {sample.name} (600 x 600 mm) porcelain floor tiles.</p>
              <DeliveryChecker rangeId={sample.rangeId} quantity={sample.quantity} />
            </div>
          )}
        </section>

        <section style={{ marginTop: 52 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 320px), 1fr))", gap: 18 }}>
            {REGION_LIST.map((r, i) => {
              const homes = (priceSets[i]?.towns ?? []).map((t) => t.home).filter((n): n is number => n != null);
              const from = homes.length ? Math.min(...homes) : null;
              return (
                <Link key={r.slug} href={`/tiles-delivered/${r.slug}`} className="ow-util" style={{ display: "flex", flexDirection: "column", textDecoration: "none", color: "inherit", border: "1px solid var(--line)", borderRadius: 18, background: "var(--surface)", padding: "26px 26px 24px" }}>
                  <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".18em", textTransform: "uppercase", color: "var(--accent)" }}>{r.state}</span>
                  <span style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 24, letterSpacing: "-.02em", lineHeight: 1.15, margin: "10px 0 8px" }}>{r.name}</span>
                  <span style={{ fontSize: 14.5, lineHeight: 1.6, color: "#5a6067", flex: 1 }}>{r.towns.map((t) => t.name).join(" · ")}</span>
                  {from != null && <span style={{ marginTop: 12, fontSize: 14, fontWeight: 700 }}>Home delivery from ${from.toLocaleString("en-AU")} for 20 m²</span>}
                  <span style={{ marginTop: 14, display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: 14, color: "var(--accent)" }}>See delivery prices <span aria-hidden>→</span></span>
                </Link>
              );
            })}
          </div>
        </section>

        <section style={{ marginTop: 56, borderTop: "1px solid var(--line)", paddingTop: 36 }}>
          <p style={{ fontSize: 15.5, lineHeight: 1.7, color: "#4a545a", maxWidth: "64ch", margin: "0 0 18px" }}>
            Not listed? We deliver to most of Australia. Add tiles to your cart and enter your postcode to see the price, or call us on {phone} and we&apos;ll work it out with you. On the Sunshine Coast, see our <Link href="/tile-shop" style={{ color: "var(--accent)", fontWeight: 700 }}>local areas</Link>.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link href="/shop/tiles" style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "var(--accent)", color: "#fff6ee", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "14px 26px", borderRadius: 999, boxShadow: "0 16px 40px -22px rgba(208,106,69,.7)" }}>Shop tiles <span aria-hidden>→</span></Link>
            <Link href="/contact" style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "#fff", color: "var(--ink)", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "14px 26px", borderRadius: 999, border: "1px solid var(--line)" }}>Get in touch <span aria-hidden>→</span></Link>
          </div>
        </section>

        <style>{`
          .ow-util { transition: transform .2s ease, box-shadow .2s ease; }
          .ow-util:hover { transform: translateY(-3px); box-shadow: 0 24px 44px -28px rgba(32,48,58,.5); }
          .td-top { display: grid; grid-template-columns: 1fr; gap: 28px; align-items: start; }
          @media (min-width: 960px) { .td-top { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 48px; } }
        `}</style>
      </main>
      <MarketingFooter />
    </div>
  );
}
