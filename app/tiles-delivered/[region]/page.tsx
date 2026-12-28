import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import MarketingNav from "../../components/marketing/MarketingNav";
import MarketingFooter from "../../components/marketing/MarketingFooter";
import { RangeCard } from "../../components/shop/shared";
import { listRanges, getBusiness, type WebsiteRange } from "../../../lib/onbase/client";
import { SHOP } from "../../../lib/content";
import { getRegion, regionIn, REGION_LIST } from "../../../lib/regions";
import { regionPrices, type TownPrice } from "../../../lib/regionFreight";
import { DEFAULT_OG_IMAGES } from "../../../lib/seo";

// Country region pages: tiles delivered by pallet to rural towns without a tile shop nearby. The core is
// a live delivery price per town (lib/regionFreight.ts, the same calculator as checkout), plus how
// delivery works, building tips for the region, popular tiles and FAQs. Content: lib/regions.ts.
export const dynamic = "force-dynamic";

const SITE = "https://onwoodtiles.com.au";
type Params = { region: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { region } = await params;
  const r = getRegion(region);
  if (!r) return { title: "Tiles delivered" };
  const url = `${SITE}/tiles-delivered/${r.slug}`;
  return {
    title: r.metaTitle,
    description: r.metaDescription,
    alternates: { canonical: url },
    openGraph: { title: r.metaTitle, description: r.metaDescription, url, type: "website", images: DEFAULT_OG_IMAGES },
  };
}

const eyebrow: React.CSSProperties = { fontSize: 12, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "var(--accent)" };
const h2: React.CSSProperties = { fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(24px,3vw,34px)", letterSpacing: "-.02em", margin: "10px 0 6px" };
const lead: React.CSSProperties = { fontSize: 16, lineHeight: 1.7, color: "#3a444a", maxWidth: "64ch", margin: "0 0 24px" };
const money = (n: number | null) => (n == null ? "We'll confirm" : `$${n.toLocaleString("en-AU")}`);

export default async function RegionPage({ params }: { params: Promise<Params> }) {
  const { region } = await params;
  const r = getRegion(region);
  if (!r) notFound();

  const [prices, business, tiles] = await Promise.all([
    regionPrices(r),
    getBusiness().catch(() => null),
    listRanges({ department: "tiles" }).catch(() => [] as WebsiteRange[]),
  ]);
  const phone = (business?.phone || "07 5375 5853").trim();
  const telHref = `tel:${phone.replace(/[^0-9+]/g, "")}`;
  const s = prices.sample;
  const priced = prices.towns.filter((t) => t.home != null);
  const cheapestHome = priced.length ? Math.min(...priced.map((t) => t.home!)) : null;

  // Popular tiles: the region's picks first, topped up with tiles that have a real room shot / outdoor rating.
  const bySlug = new Map(tiles.map((t) => [t.slug, t]));
  const curated = (r.popularSlugs ?? []).map((sl) => bySlug.get(sl)).filter((t): t is WebsiteRange => Boolean(t));
  const chosen = new Set(curated.map((t) => t.slug));
  const score = (t: WebsiteRange) => (t.swatches.some((sw) => sw.installedImage) ? 2 : 0) + ((t.filters?.["location-use"]?.includes("outdoor") ?? false) ? 1 : 0);
  const popular = [...curated, ...[...tiles].filter((t) => !chosen.has(t.slug)).sort((a, b) => score(b) - score(a))].slice(0, 8);
  const heroImg = popular.map((t) => t.swatches.find((sw) => sw.installedImage)?.installedImage).find(Boolean) || null;

  const where = regionIn(r);
  const townList = r.towns.map((t) => t.name);
  const townsText = townList.length > 1 ? `${townList.slice(0, -1).join(", ")} and ${townList[townList.length - 1]}` : townList[0];
  const sampleName = s ? `${s.quantity} m² of ${s.name} (600 x 600 mm) porcelain floor tiles` : "about 20 m² of porcelain floor tiles (600 x 600 mm)";
  const pallets = (s?.pallets || 1) === 1 ? "one pallet" : `${s!.pallets} pallets`;
  const sampleDetail = s ? `${s.boxes} boxes weighing about ${s.weightKg} kg on ${pallets}` : "on one pallet";

  // Price questions answered from the live table, so the FAQ never disagrees with it.
  const priceFaqs = priced.slice(0, 3).map((t) => ({
    q: `How much is tile delivery to ${t.name}?`,
    a: `For ${sampleName} (${s ? `${s.boxes} boxes on ${pallets}` : "one pallet"}), delivery to a home in ${t.name} is ${money(t.home)} including GST, ${money(t.business)} to a business with a forklift, or ${money(t.site)} to a building site without a forklift. Your exact price shows in the cart as soon as you enter your postcode, and bigger orders cost less per square metre to send.`,
  }));
  const faqs = [...priceFaqs, ...r.faqs];

  const businessLd = {
    "@context": "https://schema.org",
    "@type": "HomeGoodsStore",
    name: "OnWood Tiles",
    url: `${SITE}/tiles-delivered/${r.slug}`,
    email: SHOP.email,
    telephone: phone,
    address: { "@type": "PostalAddress", streetAddress: SHOP.street, addressLocality: SHOP.suburb, addressRegion: SHOP.state, postalCode: SHOP.postcode, addressCountry: "AU" },
    areaServed: r.towns.map((t) => ({ "@type": "City", name: `${t.name} ${r.state}` })),
  };
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Country delivery", item: `${SITE}/tiles-delivered` },
      { "@type": "ListItem", position: 3, name: r.name, item: `${SITE}/tiles-delivered/${r.slug}` },
    ],
  };

  const ctaSolid: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 10, background: "var(--accent)", color: "#fff6ee", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "14px 26px", borderRadius: 999, boxShadow: "0 16px 40px -22px rgba(208,106,69,.7)" };
  const ctaOutline: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 10, background: "#fff", color: "var(--ink)", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "14px 26px", borderRadius: 999, border: "1px solid var(--line)" };
  const steps = [
    { n: "1", title: "Order online or call us", body: `Add tiles to your cart and enter your postcode to see delivery before you pay, or call ${phone} and we'll put the order together with you.` },
    { n: "2", title: "We check stock and batch", body: "Within one business day we confirm everything is in stock and from one batch, so the shade matches across the whole job. If anything can't be supplied, we call you." },
    { n: "3", title: "Packed on a pallet", body: "Tiles are packed and wrapped on a pallet. Pallets going to a home are kept under 750 kg so they can come off the truck's tailgate." },
    { n: "4", title: "Delivered to your door", body: `Orders are usually packed and ready to go within 1 to 5 business days. The truck then usually takes 1 to 3 business days to reach you. ${r.deliveryNote ?? ""}`.trim() },
  ];

  return (
    <div data-theme="terracotta" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c") }} />
      <MarketingNav />
      <main style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(96px,16vw,150px) 28px 90px" }}>
        <nav style={{ fontSize: 13, color: "#8a8577", marginBottom: 14 }} aria-label="Breadcrumb">
          <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>Home</Link>
          <span style={{ margin: "0 8px" }}>/</span>
          <Link href="/tiles-delivered" style={{ color: "inherit", textDecoration: "none" }}>Country delivery</Link>
          <span style={{ margin: "0 8px" }}>/</span>
          <span style={{ color: "var(--ink)", fontWeight: 600 }}>{r.name}</span>
        </nav>

        {/* ── HERO ── */}
        <section className="rg-hero">
          <div style={{ minWidth: 0 }}>
            <p style={eyebrow}>Delivered to your door · {r.state}</p>
            <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(32px,5vw,52px)", letterSpacing: "-.02em", lineHeight: 1.05, margin: "12px 0 16px" }}>
              Tiles delivered to {r.heading ?? where}
            </h1>
            {r.intro.map((p, i) => <p key={i} style={{ fontSize: 16.5, lineHeight: 1.7, color: "#3a444a", margin: "0 0 12px", maxWidth: "60ch" }}>{p}</p>)}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "18px 0 4px" }}>
              {[cheapestHome != null ? `Home delivery from ${money(cheapestHome)} for 20 m²` : "Pallet delivery to your door", "Order online or by phone", "Stock + batch checked in 1 business day"].map((c) => (
                <span key={c} style={{ display: "inline-flex", alignItems: "center", padding: "8px 14px", borderRadius: 999, background: "var(--surface)", border: "1px solid var(--line)", fontSize: 13.5, fontWeight: 700 }}>{c}</span>
              ))}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 22 }}>
              <Link href="/shop/tiles" style={ctaSolid}>Shop tiles <span aria-hidden>→</span></Link>
              <a href={telHref} style={ctaOutline}>Call {phone}</a>
            </div>
          </div>
          {heroImg && (
            <div className="rg-hero-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heroImg} alt={`Porcelain tiles from OnWood Tiles, delivered to ${where}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          )}
        </section>

        {/* ── Delivery prices ── */}
        <section style={{ marginTop: 56 }}>
          <p style={eyebrow}>Real delivery prices</p>
          <h2 style={h2}>What delivery costs to {where}</h2>
          <p style={lead}>
            Example order: {sampleName}, {sampleDetail}, delivered on a pallet. Prices include GST and come from the same calculator as our checkout, updated daily.
          </p>
          <div className="rg-table" role="table" aria-label={`Delivery prices to ${where}`}>
            <div className="rg-row rg-head" role="row">
              <span role="columnheader">Town</span>
              <span role="columnheader">To a home</span>
              <span role="columnheader">Business with a forklift</span>
              <span role="columnheader">Building site, no forklift</span>
            </div>
            {prices.towns.map((t: TownPrice) => (
              <div key={t.postcode + t.name} className="rg-row" role="row">
                <span role="cell" className="rg-town">{t.name} <span style={{ color: "#8a8577", fontWeight: 600 }}>{t.postcode}</span></span>
                <span role="cell" data-label="To a home">{money(t.home)}</span>
                <span role="cell" data-label="Business with a forklift">{money(t.business)}</span>
                <span role="cell" data-label="Building site, no forklift">{money(t.site)}</span>
              </div>
            ))}
          </div>
          <ul style={{ margin: "18px 0 0", padding: "0 0 0 18px", color: "#4a545a", fontSize: 15, lineHeight: 1.7, maxWidth: "70ch" }}>
            <li><b>To a home</b> includes the residential delivery fee: the pallet comes down on the truck&apos;s tailgate to your driveway. Someone needs to be there to check it and sign.</li>
            <li>Bigger orders cost less per square metre to send. Your exact price shows in the cart as soon as you enter your postcode.</li>
            <li>Small, light orders such as spacers, sealers and tools can go by Australia Post instead, priced at checkout.</li>
          </ul>
        </section>

        {/* ── How it works ── */}
        <section style={{ marginTop: 60 }}>
          <p style={eyebrow}>How it works</p>
          <h2 style={h2}>From our showroom to your {r.homeWord ?? "place"}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: 16, marginTop: 18 }}>
            {steps.map((st) => (
              <div key={st.n} style={{ border: "1px solid var(--line)", borderRadius: 18, background: "var(--surface)", padding: "22px 22px 20px" }}>
                <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 34, height: 34, borderRadius: 999, background: "color-mix(in oklab, var(--accent) 14%, transparent)", color: "var(--accent)", fontWeight: 900 }}>{st.n}</span>
                <h3 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 18, margin: "12px 0 8px" }}>{st.title}</h3>
                <p style={{ fontSize: 14.5, lineHeight: 1.6, color: "#5a6067", margin: 0 }}>{st.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Building tips for the region ── */}
        <section style={{ marginTop: 60 }}>
          <p style={eyebrow}>Good to know</p>
          <h2 style={h2}>Tiling tips for {r.name} homes</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 18, marginTop: 18 }}>
            {r.tips.map((g) => (
              <div key={g.title} style={{ border: "1px solid var(--line)", borderRadius: 18, background: "var(--surface)", padding: "24px 24px 22px", display: "flex", flexDirection: "column" }}>
                <h3 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 19, lineHeight: 1.2, margin: "0 0 10px" }}>{g.title}</h3>
                <p style={{ fontSize: 15, lineHeight: 1.65, color: "#5a6067", margin: 0, flex: 1 }}>{g.body}</p>
                {g.href && <Link href={g.href} style={{ marginTop: 14, fontWeight: 800, fontSize: 14, color: "var(--accent)", textDecoration: "none" }}>{g.hrefLabel ?? "Browse"} <span aria-hidden>→</span></Link>}
              </div>
            ))}
          </div>
        </section>

        {/* ── Popular tiles ── */}
        {popular.length > 0 && (
          <section style={{ marginTop: 60 }}>
            <p style={eyebrow}>A good place to start</p>
            <h2 style={h2}>Popular tiles to send to {where}</h2>
            <p style={lead}>{r.popularIntro ?? "Hard-wearing porcelain that suits country homes, verandahs and wet areas. Every one is a real OnWood product with a price."}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 18 }}>
              {popular.map((t) => <RangeCard key={t.id} range={t} />)}
            </div>
          </section>
        )}

        {/* ── See it first band ── */}
        <section style={{ marginTop: 64 }}>
          <div className="rg-band" style={{ borderRadius: 24, padding: "clamp(28px,4vw,46px)", background: "var(--ink)", color: "#fff6ee" }}>
            <div>
              <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "rgba(255,246,238,.6)", margin: "0 0 12px" }}>Want to see it first?</p>
              <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 820, fontSize: "clamp(24px,3vw,34px)", letterSpacing: "-.02em", lineHeight: 1.1, margin: "0 0 14px" }}>Talk to a real person</h2>
              <p style={{ fontSize: 16, lineHeight: 1.7, color: "rgba(255,246,238,.82)", maxWidth: "56ch", margin: 0 }}>
                {r.showroomLine} Or give us a call and we'll talk you through sizes, finishes and how much to order for your job.
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, alignSelf: "center" }}>
              <a href={telHref} style={{ display: "inline-flex", justifyContent: "center", gap: 10, background: "var(--accent)", color: "#fff6ee", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "15px 28px", borderRadius: 999 }}>Call {phone}</a>
              <Link href="/book" style={{ display: "inline-flex", justifyContent: "center", gap: 10, background: "rgba(255,246,238,.1)", color: "#fff6ee", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "15px 28px", borderRadius: 999, border: "1px solid rgba(255,246,238,.24)" }}>Book a showroom visit <span aria-hidden>→</span></Link>
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section style={{ marginTop: 64, borderTop: "1px solid var(--line)", paddingTop: 44 }}>
          <h2 style={{ ...h2, margin: "0 0 20px" }}>Tile delivery to {where}: your questions</h2>
          <div style={{ maxWidth: 820 }}>
            {faqs.map((f, i) => (
              <details key={i} className="ow-faq" style={{ borderBottom: "1px solid var(--line)" }}>
                <summary style={{ listStyle: "none", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, padding: "18px 2px", fontFamily: "var(--font-archivo)", fontWeight: 700, fontSize: 17.5, lineHeight: 1.35 }}>
                  {f.q}
                  <span className="ow-faq-plus" aria-hidden style={{ flexShrink: 0, fontSize: 24, lineHeight: 1, color: "var(--accent)", transition: "transform .2s ease" }}>+</span>
                </summary>
                <p style={{ fontSize: 16, lineHeight: 1.7, color: "#3a444a", margin: "0 0 18px", maxWidth: "70ch" }}>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ── Towns + other regions ── */}
        <section style={{ marginTop: 56, borderTop: "1px solid var(--line)", paddingTop: 40 }}>
          <p style={eyebrow}>Where we deliver</p>
          <h2 style={{ ...h2, fontSize: "clamp(22px,2.6vw,30px)" }}>Towns we deliver to in {where}</h2>
          <p style={lead}>We deliver to {townsText}{r.alsoTowns?.length ? `, plus ${r.alsoTowns.join(", ")}` : ""} and the farms and acreage around them, as long as a truck can get in.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
            {REGION_LIST.filter((o) => o.slug !== r.slug).map((o) => (
              <Link key={o.slug} href={`/tiles-delivered/${o.slug}`} style={{ padding: "8px 15px", borderRadius: 999, background: "var(--surface)", border: "1px solid var(--line)", fontSize: 13.5, fontWeight: 700, color: "var(--ink)", textDecoration: "none" }}>
                Tiles delivered to {regionIn(o)}
              </Link>
            ))}
            <Link href="/tiles-delivered" style={{ padding: "8px 15px", borderRadius: 999, border: "1px dashed var(--line)", fontSize: 13.5, fontWeight: 700, color: "#8a8577", textDecoration: "none" }}>All country areas →</Link>
          </div>
        </section>

        <style>{`
          .ow-faq > summary::-webkit-details-marker { display: none; }
          .ow-faq[open] .ow-faq-plus { transform: rotate(45deg); }
          .rg-hero { display: grid; grid-template-columns: 1fr; gap: 24px; align-items: center; }
          .rg-hero-frame { position: relative; border-radius: 20px; overflow: hidden; border: 1px solid var(--line); aspect-ratio: 4 / 3; background: #fff; box-shadow: 0 24px 60px -34px rgba(30,20,10,.5); }
          .rg-band { display: grid; grid-template-columns: 1fr; gap: 22px; }
          .rg-table { border: 1px solid var(--line); border-radius: 18px; overflow: hidden; background: var(--surface); }
          .rg-row { display: grid; grid-template-columns: 1.3fr 1fr 1fr 1fr; gap: 12px; padding: 14px 20px; border-top: 1px solid var(--line); font-size: 15.5px; align-items: center; }
          .rg-row > span:not(.rg-town) { font-weight: 800; }
          .rg-head { border-top: 0; background: color-mix(in oklab, var(--accent) 7%, var(--surface)); font-size: 12.5px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #5a6067; }
          .rg-head > span { font-weight: 800 !important; }
          .rg-town { font-weight: 800; }
          @media (min-width: 900px) {
            .rg-hero { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); column-gap: clamp(28px, 4vw, 52px); }
            .rg-band { grid-template-columns: minmax(0, 1.4fr) minmax(0, auto); align-items: center; gap: 40px; }
          }
          @media (max-width: 700px) {
            .rg-head { display: none; }
            .rg-row { grid-template-columns: 1fr; gap: 4px; padding: 14px 16px; }
            .rg-row > span[data-label]::before { content: attr(data-label) ": "; font-weight: 600; color: #6a7075; }
          }
        `}</style>
      </main>
      <MarketingFooter />
    </div>
  );
}
