import type { Metadata } from "next";
import Link from "next/link";
import MarketingNav from "../../components/marketing/MarketingNav";
import MarketingFooter from "../../components/marketing/MarketingFooter";
import { SHOP, showroomAddress } from "../../../lib/content";
import { listRanges, type WebsiteRange } from "../../../lib/onbase/client";
import { DEFAULT_OG_IMAGES } from "../../../lib/seo";

// Brand page for Stormtech drains (316 stainless). The drains are built on our own product pages
// (DrainBuilder: made to length, live prices, add to cart), the square floor wastes picked like any
// options product, thresholds by enquiry; this page introduces the brand and lists them all live
// from the catalogue (slugs stormtech-*). Facts only from stormtech.com.au (home, about-us,
// support/warranty-and-care) and the configurator, checked 2026-12-07.

export const dynamic = "force-dynamic";

const SITE = "https://onwoodtiles.com.au";
const URL_ = `${SITE}/brands/stormtech`;

export const metadata: Metadata = {
  title: { absolute: "Stormtech Drains Sunshine Coast | Made-to-Length Linear Drains | OnWood Tiles" },
  description:
    "Build a Stormtech linear drain made to your length online, with live prices, in 316 marine grade stainless steel. Matching square floor wastes and threshold drains. Baringa, Sunshine Coast.",
  alternates: { canonical: URL_ },
  openGraph: {
    title: "Stormtech Drains Sunshine Coast | OnWood Tiles",
    description: "Build a made-to-length Stormtech linear drain online, with live prices, and order it from OnWood Tiles.",
    url: URL_,
    type: "website",
    images: DEFAULT_OG_IMAGES,
  },
};

// Display order of the builders / wastes on this page (by slug).
const DRAIN_ORDER = ["tile-insert", "premium-tile-insert", "single-slot-tile", "architectural", "traditional", "marc-newson", "punched-slot", "wave"];
const kind = (r: WebsiteRange) => DRAIN_ORDER.findIndex((k) => r.slug.startsWith(`stormtech-${k}-`));
const byKind = (a: WebsiteRange, b: WebsiteRange) => kind(a) - kind(b) || a.name.localeCompare(b.name);
const money = (n: number) => `$${n.toLocaleString("en-AU", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

// stormtech.com.au/support/warranty-and-care (residential): finish, warranty, suits outdoors.
const FINISHES: [string, string, string][] = [
  ["Stainless steel", "10 years", "Yes"],
  ["Electropolished", "10 years", "Yes"],
  ["Brass (PVD coating)", "5 years", "Yes"],
  ["Matte black, gun metal grey (powder coat)", "5 years", "No"],
  ["Bronze, copper (electroplated)", "5 years", "No"],
  ["Wave grate colours (anodised)", "7 years", "Yes"],
];

const FAQS = [
  { q: "Who makes Stormtech drains?", a: "Stormtech is a proudly Australian, family-owned business that has led linear drainage design since 1989. They invented the first linear drain for showers, and their products are Australian made." },
  { q: "What are Stormtech drains made from?", a: "Stormtech channels and grates are made from low carbon 316 marine grade stainless steel, which stands up far better to salt air than standard stainless. That makes it a smart choice for homes near the coast." },
  { q: "Can I get a drain made to my exact length?", a: "Yes. Stormtech's made-to-length drains are built to the length you need, to the millimetre, with the outlets where your plumber wants them. Build yours on our website: the drawing and price update as you go." },
  { q: "Which finish is best near the beach?", a: "Electropolished. Stormtech recommends it for every home within 5 km of the ocean and around every pool, because it best resists the tea staining that salt and chlorine cause. Stainless steel and electropolished drains also carry Stormtech's longest warranty for homes (10 years). Powder coat (matte black, gun metal grey) and the electroplated bronze and copper are for indoors. Our Stormtech drain guide compares every finish." },
  { q: "How do I order a Stormtech drain from OnWood Tiles?", a: "Choose a grate below and build your drain: the size, finish, length and outlets. The price includes GST and updates as you go. Add it to your cart and check out, or send it to us with any questions first. Stormtech makes it to your length, then collect it from Baringa or we can deliver it." },
  { q: "How long does a made-to-length drain take?", a: "Coloured finishes take longer to make: allow about 3 weeks for matte black or gun metal grey, and about 4 weeks for electropolished, brass, bronze or copper. We confirm the timing with you after you order." },
  { q: "What warranty do Stormtech drains have?", a: "Stormtech covers workmanship for 10 years. Finishes vary: stainless steel and electropolished finishes have 10 years, the anodised Wave grate 7 years, and PVD, powder coat and electroplated finishes 5 years for homes. Drains must be installed to Stormtech's instructions and the plumbing code." },
];

const eyebrow: React.CSSProperties = { fontSize: 12, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "var(--accent)" };
const h2: React.CSSProperties = { fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(24px,3vw,34px)", letterSpacing: "-.02em", margin: "10px 0 6px" };
const body: React.CSSProperties = { fontSize: 16, lineHeight: 1.7, color: "#3a444a", maxWidth: "64ch", margin: "0 0 22px" };
const ctaSolid: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 10, background: "var(--accent)", color: "#fff6ee",
  fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "14px 26px", borderRadius: 999,
  boxShadow: "0 16px 40px -22px rgba(208,106,69,.7)",
};
const ctaOutline: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 10, background: "#fff", color: "var(--ink)",
  fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "14px 26px", borderRadius: 999, border: "1px solid var(--line)",
};
const pill: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", padding: "8px 15px", borderRadius: 999,
  background: "var(--surface)", border: "1px solid var(--line)", fontSize: 13.5, fontWeight: 700, color: "var(--ink)",
};

// Drawn linear drain (top view + section), so the page needs no supplier photos.
function DrainIllustration() {
  const slots = Array.from({ length: 30 }, (_, i) => 52 + i * 14.6);
  return (
    <svg viewBox="0 0 520 300" role="img" aria-label="Illustration of a made-to-length linear drain: top view and section" style={{ width: "100%", height: "auto", display: "block" }}>
      <defs>
        <linearGradient id="st-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef1f2" /><stop offset=".5" stopColor="#c9cfd2" /><stop offset="1" stopColor="#e3e7e9" />
        </linearGradient>
      </defs>
      {/* tiles either side */}
      <rect x="0" y="40" width="520" height="104" fill="#efe7da" />
      {[0, 130, 260, 390].map((x) => <rect key={x} x={x + 2} y="42" width="126" height="34" fill="#f6f0e6" />)}
      {[65, 195, 325, 455].map((x) => <rect key={x} x={x - 63} y="108" width="126" height="34" fill="#f6f0e6" />)}
      {/* channel + grate */}
      <rect x="34" y="78" width="452" height="28" rx="3" fill="url(#st-steel)" stroke="#9aa3a8" />
      {slots.map((x) => <rect key={x} x={x} y="84" width="7.5" height="16" rx="1.5" fill="#5d676d" opacity=".75" />)}
      {/* outlet under the grate */}
      <circle cx="140" cy="92" r="11" fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="3 3" />
      <text x="140" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">outlet where you need it</text>
      <line x1="140" y1="72" x2="140" y2="80" stroke="var(--accent)" strokeWidth="1.5" />
      {/* length dimension */}
      <line x1="34" y1="166" x2="486" y2="166" stroke="#20303a" strokeWidth="1.5" />
      <line x1="34" y1="158" x2="34" y2="174" stroke="#20303a" strokeWidth="1.5" />
      <line x1="486" y1="158" x2="486" y2="174" stroke="#20303a" strokeWidth="1.5" />
      <rect x="196" y="156" width="128" height="20" fill="#fff" />
      <text x="260" y="171" textAnchor="middle" fontSize="13" fontWeight="800" fill="#20303a">made to your length</text>
      {/* section view */}
      <g transform="translate(180 202)">
        <path d="M0 0 h12 v44 h136 v-44 h12" fill="none" stroke="#7d878c" strokeWidth="4" strokeLinejoin="round" />
        <rect x="14" y="2" width="132" height="8" rx="2" fill="url(#st-steel)" stroke="#9aa3a8" />
        <text x="80" y="66" textAnchor="middle" fontSize="11" fill="#6b7a80">section: 316 stainless channel and grate</text>
      </g>
      <text x="0" y="22" fontSize="11" fontWeight="800" letterSpacing="2" fill="#8a8577">ILLUSTRATION</text>
    </svg>
  );
}

/** A product card: photo, name and price (live from the catalogue). */
function Card({ r, cta }: { r: WebsiteRange; cta: string }) {
  return (
    <Link href={`/product/${r.slug}`} className="st-card">
      {r.heroImage ? <img src={r.heroImage} alt="" loading="lazy" /> : <span className="st-card-blank" />}
      <span className="st-card-b">
        <strong>{r.name.replace(/^Stormtech /, "")}</strong>
        <span>{r.price ? `${r.priceFrom ? "from " : ""}${money(r.price)}` : "Price on request"}</span>
        <em>{cta} <span aria-hidden>→</span></em>
      </span>
    </Link>
  );
}

export default async function StormtechBrandPage() {
  const all = (await listRanges().catch(() => [] as WebsiteRange[])).filter((r) => r.slug.startsWith("stormtech-"));
  const drains = all.filter((r) => r.slug.endsWith("-linear-drain")).sort(byKind);
  const wastes = all.filter((r) => r.slug.endsWith("-square-floor-waste")).sort(byKind);
  const thresholds = all.filter((r) => r.slug.includes("threshold"));
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Floor Wastes", item: `${SITE}/shop/wastes` },
      { "@type": "ListItem", position: 3, name: "Stormtech", item: URL_ },
    ],
  };
  const ld = (o: object) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(o).replace(/</g, "\\u003c") }} />;
  const design = (label = "Build your drain") => (
    <a href="#st-build" style={ctaSolid}>
      {label} <span aria-hidden>↓</span>
    </a>
  );

  return (
    <div data-theme="terracotta" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      {ld(faqLd)}
      {ld(breadcrumbLd)}
      <MarketingNav />
      <main style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(96px,16vw,150px) 28px 90px" }}>
        <nav style={{ fontSize: 13, color: "#8a8577", marginBottom: 14 }} aria-label="Breadcrumb">
          <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>Home</Link>
          <span style={{ margin: "0 8px" }}>/</span>
          <Link href="/shop/wastes" style={{ color: "inherit", textDecoration: "none" }}>Floor Wastes</Link>
          <span style={{ margin: "0 8px" }}>/</span>
          <span style={{ color: "var(--ink)", fontWeight: 600 }}>Stormtech</span>
        </nav>

        {/* HERO */}
        <section className="st-hero">
          <div style={{ minWidth: 0 }}>
            <p style={eyebrow}>Stormtech on the Sunshine Coast</p>
            <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(32px,5vw,52px)", letterSpacing: "-.02em", lineHeight: 1.05, margin: "12px 0 16px" }}>
              Stormtech linear drains, made to your length
            </h1>
            <p style={{ ...body, fontSize: 16.5, margin: "0 0 12px" }}>
              Stormtech is the Australian family business that invented the linear shower drain, and has led linear drainage design since 1989. Their drains are made from 316 marine grade stainless steel, which copes far better with salt air than standard stainless, so they suit homes right on the coast.
            </p>
            <p style={{ ...body, fontSize: 16.5 }}>
              Build your drain right here: pick the grate, size and finish, type in the length and place the outlets. A drawing to scale and the price update as you go. Order it online, or ask us first.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {design()}
              <Link href="/blog/stormtech-drain-guide" style={ctaOutline}>Read the drain guide <span aria-hidden>→</span></Link>
            </div>
          </div>
          <div className="st-hero-art">
            <DrainIllustration />
          </div>
        </section>

        {/* Key facts */}
        <section className="st-facts" style={{ marginTop: 44 }}>
          {[
            ["Made to length", "Built to the length your shower or floor needs, with the outlet where your plumber has set it."],
            ["316 marine grade", "Low carbon 316 stainless steel channels and grates, ideal near the ocean."],
            ["10 year warranty", "On workmanship, and on stainless steel and electropolished finishes for homes."],
            ["Australian made", "From a proudly Australian, family-owned business that invented the linear drain."],
          ].map(([t, d]) => (
            <div key={t} className="st-fact">
              <h3 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 18, margin: "0 0 6px" }}>{t}</h3>
              <p style={{ fontSize: 14.5, lineHeight: 1.6, color: "#3a444a", margin: 0 }}>{d}</p>
            </div>
          ))}
        </section>

        {/* The drains, wastes and thresholds, live from the catalogue */}
        <section id="st-build" style={{ marginTop: 60, scrollMarginTop: 110 }}>
          <p style={eyebrow}>Build it online</p>
          <h2 style={h2}>Choose your grate</h2>
          <p style={body}>
            Every drain is made to your length, in a 100 mm or 65 mm channel (some grates come in 38 mm too), with a wall flange option for drains along a wall. Pick a grate to start: prices include GST and update as you build.
          </p>
          <div className="st-cards">{drains.map((r) => <Card key={r.slug} r={r} cta="Build it" />)}</div>
          {wastes.length > 0 && (
            <>
              <h2 style={{ ...h2, marginTop: 44 }}>Matching square floor wastes</h2>
              <p style={body}>The same grates and finishes in a square waste, for the rest of the bathroom or the laundry. Choose the outlet size and finish.</p>
              <div className="st-cards">{wastes.map((r) => <Card key={r.slug} r={r} cta="Choose" />)}</div>
            </>
          )}
          {thresholds.length > 0 && (
            <>
              <h2 style={{ ...h2, marginTop: 44 }}>Threshold drains</h2>
              <p style={body}>For doorways, balconies and alfresco areas, made to your length. Tell us the opening and the door type and we&rsquo;ll price it for you.</p>
              <div className="st-cards">{thresholds.map((r) => <Card key={r.slug} r={r} cta="Ask for a price" />)}</div>
            </>
          )}
        </section>

        {/* The drain guide */}
        <section style={{ marginTop: 56 }}>
          <Link href="/blog/stormtech-drain-guide" className="st-guide">
            <img src="/images/stormtech/100ari20mtl.jpg" alt="" loading="lazy" />
            <span className="st-guide-b">
              <span style={eyebrow}>Before you choose</span>
              <strong>The Stormtech drain guide</strong>
              <span>The pros and cons of every grate, every finish compared, a finish finder for your home, what living near the sea means for your drain, and how to look after it.</span>
              <em>Read the guide <span aria-hidden>→</span></em>
            </span>
          </Link>
        </section>

        {/* How it works + finishes */}
        <section className="st-two" style={{ marginTop: 60 }}>
          <div>
            <p style={eyebrow}>How it works</p>
            <h2 style={h2}>Ordering a Stormtech drain from us</h2>
            <ol className="st-steps">
              {[
                ["Build it.", "Choose your grate, channel size, finish and length, and place the outlets. The drawing and price update as you go."],
                ["Order it.", "Add it to your cart and pay online, or send it to us with your questions first."],
                ["Made for you.", "Stormtech makes it to your length. Coloured finishes take about 3 to 4 weeks."],
                ["Collect or delivered.", `Pick it up from our ${SHOP.suburb} showroom, or we can deliver it.`],
              ].map(([t, d], i) => (
                <li key={t}>
                  <span className="st-step-n" aria-hidden>{i + 1}</span>
                  <span><strong>{t}</strong> {d}</span>
                </li>
              ))}
            </ol>
            {design("Start building")}
            <p style={{ fontSize: 13.5, color: "#8a8577", margin: "14px 0 0", maxWidth: "56ch" }}>
              Not sure of the length or outlet position? Ask your plumber or tiler, or send us your plans and we will help you work it out.
            </p>
          </div>
          <div>
            <p style={eyebrow}>Living near the beach?</p>
            <h2 style={h2}>Choosing a finish</h2>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14.5 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--line)", textAlign: "left" }}>
                  <th style={{ padding: "9px 0", fontSize: 12, letterSpacing: ".08em", textTransform: "uppercase", color: "#8a8577" }}>Finish</th>
                  <th style={{ padding: "9px 0", fontSize: 12, letterSpacing: ".08em", textTransform: "uppercase", color: "#8a8577", textAlign: "right" }}>Warranty</th>
                  <th style={{ padding: "9px 0", fontSize: 12, letterSpacing: ".08em", textTransform: "uppercase", color: "#8a8577", textAlign: "right" }}>Outdoors</th>
                </tr>
              </thead>
              <tbody>
                {FINISHES.map(([f, w, o]) => (
                  <tr key={f} style={{ borderBottom: "1px solid var(--line)" }}>
                    <td style={{ padding: "9px 0", color: "#3a444a" }}>{f}</td>
                    <td style={{ padding: "9px 0", textAlign: "right", fontWeight: 700 }}>{w}</td>
                    <td style={{ padding: "9px 0", textAlign: "right", fontWeight: 700, color: o === "Yes" ? "#1f7a54" : "#8a8577" }}>{o}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p style={{ fontSize: 13, color: "#8a8577", margin: "10px 0 0" }}>
              Residential warranties from Stormtech. Bronze and copper are living finishes that darken over time. Within 5 km of the sea or around a pool, Stormtech recommends electropolished.
            </p>
            <p style={{ fontSize: 14.5, margin: "12px 0 0" }}>
              <Link href="/blog/stormtech-drain-guide#st-finishes" style={{ color: "var(--accent)", fontWeight: 700 }}>Compare every finish, with a finish finder <span aria-hidden>→</span></Link>
            </p>
          </div>
        </section>

        {/* Visit band */}
        <section style={{ marginTop: 60 }}>
          <div className="st-band" style={{ borderRadius: 24, padding: "clamp(28px,4vw,46px)", background: "var(--ink)", color: "#fff6ee" }}>
            <div>
              <h2 style={{ ...h2, color: "#fff6ee", margin: "0 0 12px" }}>Building or renovating a bathroom?</h2>
              <p style={{ fontSize: 16, lineHeight: 1.7, color: "rgba(255,246,238,.82)", maxWidth: "52ch", margin: "0 0 10px" }}>
                Pair your Stormtech drain with the tiles around it. Builders and plumbers with a trade account can build and order drains in the trade portal.
              </p>
              <p style={{ fontSize: 15, lineHeight: 1.6, color: "rgba(255,246,238,.72)", margin: 0 }}>{SHOP.name}, {showroomAddress()}. {SHOP.email}</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, alignSelf: "center" }}>
              <a href="#st-build" style={{ ...ctaSolid, justifyContent: "center" }}>Build your drain <span aria-hidden>↑</span></a>
              <Link href="/shop/tiles" style={{ ...ctaSolid, justifyContent: "center", background: "rgba(255,246,238,.1)", border: "1px solid rgba(255,246,238,.24)", boxShadow: "none" }}>Shop tiles <span aria-hidden>→</span></Link>
              <Link href={`/contact?product=${encodeURIComponent("Stormtech drain")}`} style={{ ...ctaSolid, justifyContent: "center", background: "rgba(255,246,238,.1)", border: "1px solid rgba(255,246,238,.24)", boxShadow: "none" }}>Ask us a question <span aria-hidden>→</span></Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section style={{ marginTop: 60, borderTop: "1px solid var(--line)", paddingTop: 44 }}>
          <h2 style={{ ...h2, margin: "0 0 20px" }}>Stormtech drains, your questions</h2>
          <div style={{ maxWidth: 820 }}>
            {FAQS.map((f, i) => (
              <details key={i} className="ow-faq" style={{ borderBottom: "1px solid var(--line)" }}>
                <summary style={{ listStyle: "none", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, padding: "18px 2px", fontFamily: "var(--font-archivo)", fontWeight: 700, fontSize: 17.5, lineHeight: 1.35, color: "var(--ink)" }}>
                  {f.q}
                  <span className="ow-faq-plus" aria-hidden style={{ flexShrink: 0, fontSize: 24, lineHeight: 1, color: "var(--accent)", transition: "transform .2s ease" }}>+</span>
                </summary>
                <p style={{ fontSize: 16, lineHeight: 1.7, color: "#3a444a", margin: "0 0 18px", maxWidth: "70ch" }}>{f.a}</p>
              </details>
            ))}
          </div>
          <p style={{ fontSize: 14, color: "#8a8577", marginTop: 20 }}>
            Product details and warranties are from Stormtech. More answers in our <Link href="/faq" style={{ color: "var(--accent)" }}>FAQ</Link> and <Link href="/terms-of-sale" style={{ color: "var(--accent)" }}>Terms of Sale</Link>.
          </p>
        </section>

        <style>{`
          .ow-faq > summary::-webkit-details-marker { display: none; }
          .ow-faq[open] .ow-faq-plus { transform: rotate(45deg); }
          .st-hero { display: grid; grid-template-columns: 1fr; gap: 28px; align-items: start; margin: 4px 0 0; }
          .st-hero-art { border-radius: 20px; border: 1px solid var(--line); background: var(--surface); padding: clamp(18px,3vw,30px); box-shadow: 0 24px 60px -34px rgba(30,20,10,.45); min-width: 0; }
          .st-facts { display: grid; grid-template-columns: 1fr; gap: 14px; }
          .st-fact { padding: 20px 22px; border-radius: 18px; background: var(--surface); border: 1px solid var(--line); }
          .st-two { display: grid; grid-template-columns: 1fr; gap: 40px; }
          .st-steps { list-style: none; margin: 0 0 24px; padding: 0; display: grid; gap: 14px; max-width: 60ch; }
          .st-steps li { display: flex; gap: 14px; align-items: flex-start; font-size: 16px; line-height: 1.6; color: #3a444a; }
          .st-step-n { flex: none; width: 30px; height: 30px; border-radius: 999px; display: grid; place-items: center; background: color-mix(in oklab, var(--accent) 12%, #fff); color: var(--accent); font-family: var(--font-archivo); font-weight: 800; font-size: 14px; margin-top: -2px; }
          .st-band { display: grid; grid-template-columns: 1fr; gap: 22px; }
          .st-guide { display: grid; grid-template-columns: 1fr; border-radius: 22px; overflow: hidden; background: #fff; border: 1px solid var(--line); color: var(--ink); text-decoration: none; transition: border-color .2s ease, box-shadow .2s ease; }
          .st-guide:hover { border-color: color-mix(in oklab, var(--accent) 55%, transparent); box-shadow: 0 18px 40px -28px rgba(30,20,10,.45); }
          .st-guide img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; background: var(--surface); }
          .st-guide-b { display: flex; flex-direction: column; gap: 8px; padding: 22px 24px 24px; justify-content: center; }
          .st-guide-b strong { font-family: var(--font-archivo); font-weight: 800; font-size: clamp(22px, 2.6vw, 30px); letter-spacing: -.02em; line-height: 1.1; }
          .st-guide-b > span:not(:first-child) { font-size: 15.5px; line-height: 1.6; color: #3a444a; max-width: 60ch; }
          .st-guide-b em { font-style: normal; font-weight: 800; font-size: 15px; color: var(--accent); margin-top: 4px; }
          .st-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; }
          .st-card { display: flex; flex-direction: column; border-radius: 18px; overflow: hidden; background: #fff; border: 1px solid var(--line); color: var(--ink); text-decoration: none; transition: border-color .2s ease, transform .15s ease, box-shadow .2s ease; }
          .st-card:hover { border-color: color-mix(in oklab, var(--accent) 55%, transparent); transform: translateY(-2px); box-shadow: 0 18px 40px -28px rgba(30,20,10,.45); }
          .st-card img, .st-card-blank { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; background: var(--surface); }
          .st-card-b { display: flex; flex-direction: column; gap: 4px; padding: 14px 16px 16px; }
          .st-card-b strong { font-family: var(--font-archivo); font-weight: 800; font-size: 16.5px; line-height: 1.25; }
          .st-card-b span { font-size: 14px; color: #5a6067; }
          .st-card-b em { font-style: normal; font-weight: 800; font-size: 14px; color: var(--accent); margin-top: 4px; }
          @media (min-width: 640px) { .st-facts { grid-template-columns: 1fr 1fr; } }
          @media (min-width: 900px) {
            .st-hero { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); column-gap: clamp(28px, 4vw, 52px); align-items: center; }
            .st-facts { grid-template-columns: repeat(4, 1fr); }
            .st-two { grid-template-columns: 1.1fr 1fr; gap: 56px; }
            .st-band { grid-template-columns: minmax(0, 1.4fr) minmax(0, auto); align-items: center; gap: 40px; }
            .st-guide { grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); }
            .st-guide img { height: 100%; aspect-ratio: auto; min-height: 240px; }
          }
        `}</style>
      </main>
      <MarketingFooter />
    </div>
  );
}
