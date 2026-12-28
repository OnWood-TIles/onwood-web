import type { Metadata } from "next";
import Link from "next/link";
import MarketingNav from "../components/marketing/MarketingNav";
import MarketingFooter from "../components/marketing/MarketingFooter";
import HireBooking from "../components/hire/HireBooking";
import ClosureNotice from "../components/marketing/ClosureNotice";
import { getBusiness, getHire } from "../../lib/onbase/client";
import { SHOP, SUBURB_LIST, showroomAddress, BARINGA_DIRECTIONS } from "../../lib/content";
import { DEFAULT_OG_IMAGES } from "../../lib/seo";

export const dynamic = "force-dynamic";

const SITE = "https://onwoodtiles.com.au";
const PAGE_URL = `${SITE}/tile-cutter-hire`;
// Shown if OnWood HQ can't be reached; the live rates come from the Hire page settings.
const FALLBACK = { day: 50, week: 200 };
const dollars = (n: number) => "$" + (n % 1 ? n.toFixed(2) : String(n));

export async function generateMetadata(): Promise<Metadata> {
  const h = await getHire();
  const day = dollars(h?.dayRateInc ?? FALLBACK.day), week = dollars(h?.weekRateInc ?? FALLBACK.week);
  return {
    title: "Tile Cutter Hire Sunshine Coast | 1250 mm Sigma Cutter",
    description: `Hire a 1250 mm Sigma tile cutter from our Baringa showroom on the Sunshine Coast. ${day} a day, Sundays and Mondays free, never more than ${week} a week. No bond. Book online.`,
    alternates: { canonical: PAGE_URL },
    openGraph: { title: "Tile cutter hire, Sunshine Coast | OnWood Tiles", description: `A pro 1250 mm Sigma tile cutter for DIY tilers. ${day} a day, pickup from Baringa.`, url: PAGE_URL, type: "website", images: DEFAULT_OG_IMAGES },
  };
}

const eyebrow: React.CSSProperties = { fontSize: 12, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "var(--accent)" };
const h2: React.CSSProperties = { fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(24px,3vw,34px)", letterSpacing: "-.02em", margin: "10px 0 14px" };
const body: React.CSSProperties = { fontSize: 16.5, lineHeight: 1.7, color: "#3a444a", maxWidth: "62ch", margin: "0 0 14px" };
const pill: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 15px", borderRadius: 999, background: "var(--surface)", border: "1px solid var(--line)", fontSize: 13.5, fontWeight: 700, color: "var(--ink)", textDecoration: "none" };

export default async function TileCutterHirePage({ searchParams }: { searchParams: Promise<{ invite?: string }> }) {
  const { invite } = await searchParams;
  const [hire, business] = await Promise.all([getHire(invite ?? null), getBusiness()]);
  const day = hire?.dayRateInc ?? FALLBACK.day, week = hire?.weekRateInc ?? FALLBACK.week;
  const address = showroomAddress();
  const phone = business?.phone || "07 5375 5853";
  const tel = phone.replace(/[^0-9+]/g, "");
  // Sunday first, so it reads "Sundays and Mondays".
  const closedDays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].filter((d) => hire?.hours.find((x) => x.day === d)?.closed).map((d) => d + "s");
  const closedText = closedDays.length ? closedDays.join(" and ") : "Sundays and Mondays";

  const FAQS = [
    { q: "How much does it cost to hire a tile cutter?", a: `${dollars(day)} for each day our showroom is open. ${closedText} are free, so a weekend hire (collect Saturday, bring it back Tuesday) is ${dollars(Math.min(day * 2, week))}. It never costs more than ${dollars(week)} a week. There's no bond, and you pay when you collect it.` },
    { q: "What counts as a hire day?", a: "A day our showroom is open. Collect the cutter from 10am on your first day and bring it back before close on your last day: 5pm Tuesday to Friday, or 4pm on Saturday. Collecting and returning it on the same day is one hire day." },
    { q: "Why can't I book the day after someone else's hire?", a: "We keep the day after every hire free so we can check, clean and test the cutter. That way it's ready for you, and a late return never holds up your job." },
    { q: "What tiles will it cut?", a: "It scores and snaps ceramic and porcelain floor and wall tiles in a straight line up to 1250 mm long, so 600 x 1200 tiles lengthways, plank tiles, and 600 x 600 tiles corner to corner. For thick outdoor pavers, ask us first. It can't do L-shapes, notches or holes: use an angle grinder with a thin porcelain blade or a diamond hole saw for those." },
    { q: "Do you deliver the tile cutter?", a: `No, it's pickup only from our showroom at ${address}.` },
    { q: "What do I need to bring?", a: "Photo ID, such as your driver's licence. We note the number, you sign a short hire agreement, and you pay the hire by card or cash. We'll show you how the cutter works before you go." },
    { q: "Is there a bond?", a: "No bond. You're responsible for the cutter while you have it, so please return it clean and in the condition you got it. The hire terms explain what happens if something gets damaged." },
    { q: "What if I need it for longer?", a: "Call or email us before your return day. If no one else has it booked, we'll extend your hire and adjust the price. Each extra day it's kept without letting us know is charged at the day rate." },
    { q: "Can I change or cancel my booking?", a: "Yes. There's no charge to change or cancel before your first hire day, because you pay when you collect it. Reply to your booking email or give us a call." },
  ];

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Tile cutter hire",
    serviceType: "Tile cutter hire",
    description: "Hire a 1250 mm Sigma push tile cutter for DIY tiling. Pickup from our Baringa showroom on the Sunshine Coast.",
    url: PAGE_URL,
    areaServed: { "@type": "AdministrativeArea", name: "Sunshine Coast, Queensland" },
    provider: {
      "@type": "HomeGoodsStore", name: SHOP.name, url: SITE, telephone: phone, email: SHOP.email,
      address: { "@type": "PostalAddress", streetAddress: SHOP.street, addressLocality: SHOP.suburb, addressRegion: SHOP.state, postalCode: SHOP.postcode, addressCountry: "AU" },
    },
    offers: {
      "@type": "Offer", url: PAGE_URL, priceCurrency: "AUD", price: day,
      priceSpecification: { "@type": "UnitPriceSpecification", price: day, priceCurrency: "AUD", unitText: "day", valueAddedTaxIncluded: true },
    },
  };
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  const breadcrumbLd = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Tile cutter hire", item: PAGE_URL },
    ],
  };

  const card: React.CSSProperties = { background: "#fff", border: "1px solid var(--line)", borderRadius: 18, padding: "18px 20px" };
  const price: React.CSSProperties = { fontFamily: "var(--font-archivo)", fontWeight: 850, fontSize: 30, letterSpacing: "-.02em", lineHeight: 1 };

  return (
    <div data-theme="terracotta" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c") }} />
      <MarketingNav />
      <main style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(96px,16vw,150px) 28px 90px" }}>
        <nav style={{ fontSize: 13, color: "#8a8577", marginBottom: 14 }} aria-label="Breadcrumb">
          <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>Home</Link>
          <span style={{ margin: "0 8px" }}>/</span>
          <span style={{ color: "var(--ink)", fontWeight: 600 }}>Tile cutter hire</span>
        </nav>

        {/* HERO */}
        <section className="tch-hero">
          <div style={{ minWidth: 0 }}>
            <p style={eyebrow}>Tile cutter hire · Sunshine Coast</p>
            <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(32px,5vw,52px)", letterSpacing: "-.02em", lineHeight: 1.05, margin: "12px 0 16px" }}>
              Hire a 1250 mm Sigma tile cutter
            </h1>
            <p style={body}>
              Tiling your own bathroom, laundry, kitchen splashback or patio? Hire the same Italian-made Sigma push cutter the pros use, from our showroom in Baringa. It scores and snaps big porcelain tiles cleanly, with no water, no power and hardly any dust.
            </p>
            <p style={{ ...body, marginBottom: 22 }}>
              Pick your days below, collect it from 10am, and bring it back before close. Pickup only, from {address}.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <a href="#book" style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "var(--accent)", color: "#fff6ee", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "14px 26px", borderRadius: 999, boxShadow: "0 16px 40px -22px rgba(208,106,69,.7)" }}>Check dates and book <span aria-hidden>→</span></a>
              <a href={`tel:${tel}`} style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "#fff", color: "var(--ink)", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "14px 26px", borderRadius: 999, border: "1px solid var(--line)" }}>Call {phone}</a>
            </div>
          </div>
          <div className="tch-prices">
            <div style={card}><div style={price}>{dollars(day)}</div><p style={{ margin: "6px 0 0", fontWeight: 750 }}>per hire day</p><p style={{ margin: "4px 0 0", fontSize: 14, color: "#5a6067", lineHeight: 1.5 }}>Collect from 10am, back before close.</p></div>
            <div style={card}><div style={price}>{dollars(Math.min(day * 2, week))}</div><p style={{ margin: "6px 0 0", fontWeight: 750 }}>for the weekend</p><p style={{ margin: "4px 0 0", fontSize: 14, color: "#5a6067", lineHeight: 1.5 }}>Collect Saturday, return Tuesday. {closedText} are free.</p></div>
            <div style={card}><div style={price}>{dollars(week)}</div><p style={{ margin: "6px 0 0", fontWeight: 750 }}>a week, at most</p><p style={{ margin: "4px 0 0", fontSize: 14, color: "#5a6067", lineHeight: 1.5 }}>Collect any day, return the same day next week.</p></div>
            <div style={{ ...card, background: "var(--ink)", color: "#fff6ee", border: "none" }}><p style={{ margin: 0, fontWeight: 800, fontSize: 17 }}>No bond.</p><p style={{ margin: "4px 0 0", fontSize: 14, lineHeight: 1.5, color: "rgba(255,246,238,.8)" }}>Bring photo ID and pay by card or cash when you collect it.</p></div>
          </div>
        </section>

        {/* What it cuts */}
        <section style={{ marginTop: 64 }} className="tch-two">
          <div>
            <p style={eyebrow}>What it cuts</p>
            <h2 style={h2}>Made for today&apos;s big tiles</h2>
            <p style={body}>Many hire cutters stop at 600 mm. Ours is a 1250 mm Sigma 4EN, so the large-format porcelain going into Sunshine Coast homes right now fits on it in one pass.</p>
            <ul style={{ ...body, paddingLeft: 20, listStyle: "disc" }}>
              <li>Straight cuts up to 1250 mm: 600 x 1200 tiles lengthways, plank tiles and 300 x 600 wall tiles</li>
              <li>600 x 600 tiles corner to corner, for diagonal layouts</li>
              <li>Ceramic and porcelain floor and wall tiles (for thick outdoor pavers, ask us first)</li>
              <li>Clean, straight edges with no water, no power and next to no dust, so you can cut inside</li>
            </ul>
            <p style={{ ...body, fontSize: 15 }}>It can&apos;t do L-shapes, notches or holes. For those, use an angle grinder with a <Link href="/shop/accessories?c=cutting" style={{ color: "var(--accent)", fontWeight: 700 }}>thin porcelain blade</Link> or a diamond hole saw.</p>
          </div>
          <div>
            <p style={eyebrow}>How hire works</p>
            <h2 style={h2}>Three easy steps</h2>
            {[
              ["Book online", "Pick the day you'll collect it and the day you'll bring it back. Your booking is emailed to you straight away."],
              ["Collect from 10am", "Bring photo ID and sign a short hire agreement. Pay by card or cash, and we'll show you how it works."],
              ["Bring it back clean", "Return it before close on your last day: 5pm Tuesday to Friday, 4pm Saturday. We check it over the next day, ready for the next person."],
            ].map(([t, d], i) => (
              <div key={t} style={{ display: "flex", gap: 16, padding: "14px 0", borderBottom: "1px solid var(--line)" }}>
                <span style={{ fontFamily: "var(--font-archivo)", fontWeight: 850, fontSize: 22, color: "var(--accent)", minWidth: 26 }}>{i + 1}</span>
                <div><p style={{ margin: 0, fontWeight: 800, fontSize: 16.5 }}>{t}</p><p style={{ margin: "4px 0 0", fontSize: 15, lineHeight: 1.6, color: "#3a444a" }}>{d}</p></div>
              </div>
            ))}
          </div>
        </section>

        {/* Booking */}
        <section id="book" style={{ marginTop: 64, scrollMarginTop: 100 }}>
          <p style={eyebrow}>Book the cutter</p>
          <h2 style={{ ...h2, marginBottom: 24 }}>Check dates and book</h2>
          <ClosureNotice closures={business?.closures} style={{ margin: "-8px 0 22px", maxWidth: 620 }} />
          {hire ? (
            <HireBooking hire={hire} inviteToken={hire.prefill ? invite ?? null : null} address={address} phone={phone} />
          ) : (
            <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 20, padding: 24, maxWidth: 620 }}>
              <p style={{ fontSize: 17, fontWeight: 750, margin: 0 }}>Online booking isn&apos;t loading right now.</p>
              <p style={{ fontSize: 15, color: "#5a6067", lineHeight: 1.6, margin: "8px 0 0" }}>Call us on <a href={`tel:${tel}`} style={{ color: "var(--accent)", fontWeight: 700 }}>{phone}</a> or email {SHOP.email} and we&apos;ll check the dates and book it in.</p>
            </div>
          )}
        </section>

        {/* Everything else */}
        <section style={{ marginTop: 64 }}>
          <p style={eyebrow}>While you&apos;re here</p>
          <h2 style={h2}>Everything else for the job</h2>
          <p style={body}>We&apos;re a tile shop, so the rest of your tiling kit is on the shelf when you collect the cutter: spacers and levelling clips, trowels, grout floats, sponges, trims and drains. Order online or grab it at pickup.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
            <Link href="/shop/accessories" style={pill}>Tiling tools</Link>
            <Link href="/shop/accessories?c=cutting" style={pill}>Blades and cutting</Link>
            <Link href="/shop/tiles" style={pill}>Shop tiles</Link>
            <Link href="/calculator" style={pill}>Tile calculator</Link>
            <Link href="/clip-and-spacer-calculator" style={pill}>Clip and spacer calculator</Link>
            <Link href="/recommended-trades" style={{ ...pill, background: "transparent", borderStyle: "dashed", color: "#8a8577" }}>Rather have a tiler do it?</Link>
          </div>
        </section>

        {/* Local */}
        <section style={{ marginTop: 64 }}>
          <div style={{ borderRadius: 24, padding: "clamp(28px,4vw,46px)", background: "var(--ink)", color: "#fff6ee" }}>
            <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "rgba(255,246,238,.6)", margin: "0 0 12px" }}>Local to the Coast</p>
            <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 820, fontSize: "clamp(24px,3vw,34px)", letterSpacing: "-.02em", lineHeight: 1.1, margin: "0 0 14px" }}>Tile cutter hire for DIY tilers across the Sunshine Coast</h2>
            <p style={{ fontSize: 16, lineHeight: 1.7, color: "rgba(255,246,238,.82)", maxWidth: "62ch", margin: "0 0 18px" }}>
              We&apos;re in Aura Business Park at Baringa, an easy drive from Caloundra, Pelican Waters, Kawana, Sippy Downs, Buderim, Maroochydore, Beerwah and the hinterland. Open Tuesday to Friday 10am to 5pm, and Saturday 10am to 4pm.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginBottom: 20 }}>
              {SUBURB_LIST.slice(0, 12).map((s) => (
                <Link key={s.slug} href={`/tile-shop/${s.slug}`} style={{ ...pill, background: "rgba(255,246,238,.08)", border: "1px solid rgba(255,246,238,.2)", color: "#fff6ee" }}>{s.name}</Link>
              ))}
            </div>
            <a href={BARINGA_DIRECTIONS} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "var(--accent)", color: "#fff6ee", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "15px 28px", borderRadius: 999 }}>Get directions <span aria-hidden>↗</span></a>
          </div>
        </section>

        {/* FAQ */}
        <section style={{ marginTop: 64, borderTop: "1px solid var(--line)", paddingTop: 44 }}>
          <h2 style={{ ...h2, margin: "0 0 20px" }}>Tile cutter hire, your questions</h2>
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
          <p style={{ fontSize: 14.5, color: "#5a6067", marginTop: 18 }}>Read the full <Link href="/tile-cutter-hire/terms" style={{ color: "var(--accent)", fontWeight: 700 }}>tile cutter hire terms</Link>.</p>
        </section>

        <style>{`
          .ow-faq > summary::-webkit-details-marker { display: none; }
          .ow-faq[open] .ow-faq-plus { transform: rotate(45deg); }
          .tch-hero { display: grid; grid-template-columns: 1fr; gap: 28px; align-items: start; }
          .tch-prices { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
          .tch-two { display: grid; grid-template-columns: 1fr; gap: 36px; }
          @media (max-width: 420px) { .tch-prices { grid-template-columns: 1fr; } }
          @media (min-width: 900px) {
            .tch-hero { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); column-gap: clamp(28px, 4vw, 52px); align-items: center; }
            .tch-two { grid-template-columns: 1fr 1fr; gap: 52px; }
          }
        `}</style>
      </main>
      <MarketingFooter />
    </div>
  );
}
