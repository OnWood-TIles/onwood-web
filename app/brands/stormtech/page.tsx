import type { Metadata } from "next";
import Link from "next/link";
import MarketingNav from "../../components/marketing/MarketingNav";
import MarketingFooter from "../../components/marketing/MarketingFooter";
import { SHOP, STORMTECH_ENQUIRY_URL, showroomAddress } from "../../../lib/content";

// Brand page for Stormtech linear drains (made to length, 316 stainless). Customers design
// their drain in Stormtech's own configurator through OnWood's enquiry link (new tab: the
// configurator can't be framed), the enquiry comes to us and we quote it. Facts only from
// stormtech.com.au (home, about-us, support/warranty-and-care, custom-products) and the
// configurator itself, checked 2026-12-07. No Stormtech photos until they say we can use them.

export const dynamic = "force-dynamic";

const SITE = "https://onwoodtiles.com.au";
const URL_ = `${SITE}/brands/stormtech`;

export const metadata: Metadata = {
  title: { absolute: "Stormtech Drains Sunshine Coast | Made-to-Length Linear Drains | OnWood Tiles" },
  description:
    "Design a Stormtech linear drain made to your length in 316 marine grade stainless steel, then send it to us for a price. Australian made, supplied from Baringa on the Sunshine Coast.",
  alternates: { canonical: URL_ },
  openGraph: {
    title: "Stormtech Drains Sunshine Coast | OnWood Tiles",
    description: "Design a made-to-length Stormtech linear drain online and send it to us for a price.",
    url: URL_,
    type: "website",
  },
};

const GRATES = ["Architectural", "Wave", "Tile Insert", "Punched Slot", "Punched Angle Slot", "Punched Perpendicular Slot", "Standard", "Flat Top", "Marc Newson Design"];

// stormtech.com.au/support/warranty-and-care (residential): finish, warranty, suits outdoors.
const FINISHES: [string, string, string][] = [
  ["Stainless steel", "10 years", "Yes"],
  ["Electropolished", "10 years", "Yes"],
  ["PVD coating", "5 years", "Yes"],
  ["Powder coat", "5 years", "No"],
  ["Electroplated (copper, brass, bronze)", "5 years", "No"],
];

const FAQS = [
  { q: "Who makes Stormtech drains?", a: "Stormtech is a proudly Australian, family-owned business that has led linear drainage design since 1989. They invented the first linear drain for showers, and their products are Australian made." },
  { q: "What are Stormtech drains made from?", a: "Stormtech channels and grates are made from low carbon 316 marine grade stainless steel, which stands up far better to salt air than standard stainless. That makes it a smart choice for homes near the coast." },
  { q: "Can I get a drain made to my exact length?", a: "Yes. Stormtech's made-to-length drains are built to the length you need, with the outlet where your plumber wants it. Design yours in the configurator and we will check it with you before it is made." },
  { q: "Which finish is best near the beach?", a: "Stainless steel and electropolished finishes carry Stormtech's longest residential warranty (10 years) and suit outdoor areas. Powder coat and electroplated finishes are better kept indoors, and electroplated copper, brass and bronze will tarnish and change over time with use." },
  { q: "How do I order a Stormtech drain from OnWood Tiles?", a: "Click Design your drain, build it in Stormtech's configurator and send it. Your design comes straight to OnWood Tiles, we email you a price, and once you approve it we order it made to length. Collect it from Baringa or we can deliver it." },
  { q: "What warranty do Stormtech drains have?", a: "Stormtech covers workmanship for 10 years. Finishes vary: stainless steel and electropolished finishes have 10 years, and PVD, powder coat and electroplated finishes have 5 years for homes. Drains must be installed to Stormtech's instructions and the plumbing code." },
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
const away = { target: "_blank", rel: "noopener noreferrer" };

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

export default function StormtechBrandPage() {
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
  const design = (label = "Design your drain") => (
    <a href={STORMTECH_ENQUIRY_URL} {...away} style={ctaSolid}>
      {label} <span aria-hidden>↗</span>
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
              Design your drain online in Stormtech&rsquo;s configurator: the channel, grate style, finish, length and outlet position. It comes straight to us, and we send you a price.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {design()}
              <Link href={`/contact?product=${encodeURIComponent("Stormtech drain")}`} style={ctaOutline}>Ask us a question <span aria-hidden>→</span></Link>
            </div>
            <p style={{ fontSize: 13, color: "#8a8577", margin: "12px 0 0" }}>Opens Stormtech&rsquo;s configurator in a new tab. Your design is sent to OnWood Tiles.</p>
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

        {/* What you choose */}
        <section style={{ marginTop: 60 }}>
          <p style={eyebrow}>What you choose</p>
          <h2 style={h2}>Your drain, your way</h2>
          <p style={body}>
            Start with a standard linear drain, one with built-in wall and floor flanges, or a square floor waste. Then pick a 100 mm or 65 mm wide grate in the style you like, your finish, the length and where the outlet goes.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
            {GRATES.map((g) => <span key={g} style={pill}>{g}</span>)}
          </div>
        </section>

        {/* How it works + finishes */}
        <section className="st-two" style={{ marginTop: 60 }}>
          <div>
            <p style={eyebrow}>How it works</p>
            <h2 style={h2}>Ordering a Stormtech drain from us</h2>
            <ol className="st-steps">
              {[
                ["Design it.", "Open the configurator and choose your channel, grate, finish, length and outlet position."],
                ["Send it to us.", "Your design is linked to OnWood Tiles, so it comes straight to our team."],
                ["Get your price.", "We check your design and email you a quote, with the lead time."],
                ["Made for you.", `Once you approve and pay, Stormtech makes it to your length. Collect it from ${SHOP.suburb}, or we can deliver it.`],
              ].map(([t, d], i) => (
                <li key={t}>
                  <span className="st-step-n" aria-hidden>{i + 1}</span>
                  <span><strong>{t}</strong> {d}</span>
                </li>
              ))}
            </ol>
            {design("Start designing")}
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
              Residential warranties from Stormtech. Electroplated finishes tarnish and change over time with use. Near the ocean, stainless steel or electropolished is the safest choice.
            </p>
          </div>
        </section>

        {/* Visit band */}
        <section style={{ marginTop: 60 }}>
          <div className="st-band" style={{ borderRadius: 24, padding: "clamp(28px,4vw,46px)", background: "var(--ink)", color: "#fff6ee" }}>
            <div>
              <h2 style={{ ...h2, color: "#fff6ee", margin: "0 0 12px" }}>Building or renovating a bathroom?</h2>
              <p style={{ fontSize: 16, lineHeight: 1.7, color: "rgba(255,246,238,.82)", maxWidth: "52ch", margin: "0 0 10px" }}>
                Pair your Stormtech drain with the tiles around it. Builders and plumbers can use the same configurator link for every job.
              </p>
              <p style={{ fontSize: 15, lineHeight: 1.6, color: "rgba(255,246,238,.72)", margin: 0 }}>{SHOP.name}, {showroomAddress()}. {SHOP.email}</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, alignSelf: "center" }}>
              <a href={STORMTECH_ENQUIRY_URL} {...away} style={{ ...ctaSolid, justifyContent: "center" }}>Design your drain <span aria-hidden>↗</span></a>
              <Link href="/shop/tiles" style={{ ...ctaSolid, justifyContent: "center", background: "rgba(255,246,238,.1)", border: "1px solid rgba(255,246,238,.24)", boxShadow: "none" }}>Shop tiles <span aria-hidden>→</span></Link>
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
          @media (min-width: 640px) { .st-facts { grid-template-columns: 1fr 1fr; } }
          @media (min-width: 900px) {
            .st-hero { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); column-gap: clamp(28px, 4vw, 52px); align-items: center; }
            .st-facts { grid-template-columns: repeat(4, 1fr); }
            .st-two { grid-template-columns: 1.1fr 1fr; gap: 56px; }
            .st-band { grid-template-columns: minmax(0, 1.4fr) minmax(0, auto); align-items: center; gap: 40px; }
          }
        `}</style>
      </main>
      <MarketingFooter />
    </div>
  );
}
