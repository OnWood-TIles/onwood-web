import type { Metadata } from "next";
import Link from "next/link";
import MarketingNav from "../components/marketing/MarketingNav";
import MarketingFooter from "../components/marketing/MarketingFooter";
import { getBusiness } from "../../lib/onbase/client";
import { SHOP, showroomAddress } from "../../lib/content";
import { shopExamples } from "../../lib/regionFreight";
import { DEFAULT_OG_IMAGES } from "../../lib/seo";
import DeliveryChecker from "../tiles-delivered/DeliveryChecker";

// The online shop's "how it works" page: why it's safe to buy tiles online from OnWood, how an order goes
// from cart to door, the ways to get it (pickup, local, post, pallet) with live example prices from the
// checkout's freight calculator, tips for getting it right first time, returns and FAQs. Also the landing
// page for "buy tiles online" ads once they run.
export const dynamic = "force-dynamic";

const SITE = "https://onwoodtiles.com.au";
const TITLE = "Buy Tiles Online | Delivered or Pick Up in Baringa";
const DESC = "Buy floor, wall and outdoor tiles online from OnWood Tiles, a real Sunshine Coast showroom. Pay securely, see delivery before you pay, and we check stock and batch within one business day.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: `${SITE}/buy-tiles-online` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE}/buy-tiles-online`, type: "website", images: DEFAULT_OG_IMAGES },
};

const eyebrow: React.CSSProperties = { fontSize: 12, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "var(--accent)" };
const h2: React.CSSProperties = { fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(24px,3vw,34px)", letterSpacing: "-.02em", margin: "10px 0 6px" };
const lead: React.CSSProperties = { fontSize: 16, lineHeight: 1.7, color: "#3a444a", maxWidth: "64ch", margin: "0 0 24px" };
const card: React.CSSProperties = { border: "1px solid var(--line)", borderRadius: 18, background: "var(--surface)", padding: "24px 24px 22px", display: "flex", flexDirection: "column" };
const cardTitle: React.CSSProperties = { fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 19, lineHeight: 1.2, margin: "0 0 10px" };
const cardBody: React.CSSProperties = { fontSize: 15, lineHeight: 1.65, color: "#5a6067", margin: 0 };
const ctaSolid: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 10, background: "var(--accent)", color: "#fff6ee", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "14px 26px", borderRadius: 999, boxShadow: "0 16px 40px -22px rgba(208,106,69,.7)" };
const ctaOutline: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 10, background: "#fff", color: "var(--ink)", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "14px 26px", borderRadius: 999, border: "1px solid var(--line)" };
const inlineLink: React.CSSProperties = { color: "var(--accent)", fontWeight: 700 };
const serif = (t: string) => <em style={{ fontFamily: "var(--font-newsreader)", fontStyle: "italic", fontWeight: 400, color: "var(--sea)" }}>{t}</em>;
const money = (n: number | null) => (n == null ? "We'll confirm" : `$${n.toLocaleString("en-AU")}`);

export default async function BuyTilesOnlinePage() {
  const [ex, business] = await Promise.all([
    shopExamples().catch(() => null),
    getBusiness().catch(() => null),
  ]);
  const phone = (business?.phone || "07 5375 5853").trim();
  const telHref = `tel:${phone.replace(/[^0-9+]/g, "")}`;
  const s = ex?.sample ?? null;
  const pallets = (s?.pallets || 1) === 1 ? "one pallet" : `${s!.pallets} pallets`;
  const sampleName = s ? `${s.quantity} m² of ${s.name} (600 x 600 mm) porcelain` : "about 20 m² of 600 x 600 mm porcelain";
  const local = ex?.local ?? null;
  const localArea = local?.label.match(/\(([^)]+)\)/)?.[1] ?? null;
  const freightFrom = (ex?.places ?? []).filter((p) => !p.local && p.price != null).map((p) => p.price!);
  const freightMin = freightFrom.length ? Math.min(...freightFrom) : null;

  const steps = [
    { n: "1", title: "Add to cart", body: "Pick your colour and how much you need, with a little extra for cuts. The cart shows delivery to your postcode before you go any further." },
    { n: "2", title: "Pay securely", body: "Choose pickup or delivery and pay by card, Apple Pay or Google Pay. Checkout is run by Stripe, so we never see your card number." },
    { n: "3", title: "We check stock and batch", body: "Within one business day a real person confirms everything is in stock and from one batch, so the shade matches across the job. If anything can't be supplied, we call you and refund it in full." },
    { n: "4", title: "Pick up or delivered", body: "Orders are usually packed and ready in 1 to 5 business days. We let you know when yours is ready to collect, or it goes on the truck to you." },
  ];

  const ways = [
    { title: "Pick up free", price: "Free", body: `Collect from our showroom at ${showroomAddress()}. We'll let you know as soon as your order is ready to collect.` },
    ...(local ? [{ title: "Local delivery", price: `$${local.priceInc.toLocaleString("en-AU")} flat`, body: `Delivered by the OnWood team${localArea ? `, ${localArea}` : " around the Sunshine Coast"}. The cart offers it automatically when your postcode is in our area.` }] : []),
    { title: "Australia Post", price: "By weight", body: "Small, light orders like spacers, levelling clips and hand tools go by Australia Post, priced at checkout. Tiles always travel on a pallet so they arrive in one piece." },
    { title: "Pallet delivery", price: freightMin != null ? `From $${freightMin.toLocaleString("en-AU")} for 20 m²` : "Australia-wide", body: "Tiles are wrapped on a pallet and delivered by truck to most of Australia. Homes get a tailgate truck, so the pallet comes down to your driveway. Businesses with a forklift pay less." },
  ];

  const tips = [
    { title: "Order it all in one go", body: "Tiles are made in batches that can differ slightly in shade. Ordering everything in one order means it comes from the same batch. A top-up later may not match." },
    { title: "Add at least 10% extra", body: "Allow for cuts, breakages and a few spares for future repairs. Add more for large tiles, patterns like herringbone and rooms with lots of corners.", href: "/calculator", hrefLabel: "Use the tile calculator" },
    { title: "Check size, finish and slip rating", body: "Every product page lists the size, thickness and finish. For outdoor areas, pool surrounds and wet floors, check the slip rating suits the space, or ask us." },
    { title: "See it in person if you can", body: "Screens change colours. If you're near the Sunshine Coast, come and see the tiles in our Baringa showroom and take a sample home before you buy.", href: "/book", hrefLabel: "Book a showroom visit" },
    { title: "Be there for the delivery", body: "Someone needs to be home to receive the pallet and sign for it. Check the boxes when they arrive and tell us within 48 hours if anything is damaged." },
    { title: "Open boxes before you lay", body: "Open a few boxes and lay tiles out dry, mixing from different boxes, before anything is stuck down. If you're not happy with what you see, don't lay it: call us first." },
  ];

  const why = [
    { title: "A real showroom", body: `We're a local family business with a showroom at ${showroomAddress()}. You can visit, call or email a real person about your order.` },
    { title: "Checked by hand", body: "Every order is checked for stock and batch before it leaves. If something isn't right, we call you first rather than send the wrong tiles." },
    { title: "One price, no surprises", body: "Tile prices include GST, and the delivery price you see at checkout is the price you pay. If your delivery needs something extra, like a crane truck, we ask before charging anything." },
    { title: "Trade partners welcome", body: "Builders, tilers and designers can apply for a Trade Partner account with trade pricing and order requests through the trade portal.", href: "/trade/apply", hrefLabel: "Apply for a trade account" },
  ];

  const examplePriceAnswer = ex?.places.filter((p) => p.price != null && !p.local).slice(0, 3).map((p) => `${p.name} ${money(p.price)}`).join(", ");
  const faqs = [
    { q: "Is it safe to buy tiles online from OnWood Tiles?", a: "Yes. Checkout is run by Stripe, one of the world's biggest payment companies, so your card details go straight to them and we never see your card number. You can pay by card, Apple Pay or Google Pay. Behind the website is our showroom at Baringa on the Sunshine Coast, so there is always a real person to talk to." },
    { q: "When is my order confirmed?", a: "Your payment is taken at checkout and your order comes straight through to our team. We check stock, batch and delivery, usually within one business day, and confirm by email or phone. If we can't supply all or part of it, we contact you: you can choose an alternative, or we refund anything we can't supply to the card you paid with." },
    { q: "How much does tile delivery cost?", a: `It depends on your postcode, the weight of your order and whether it's going to a home, a business or a building site. Enter your postcode in the cart to see the exact price before you pay. As a guide, ${sampleName} on ${pallets} costs ${examplePriceAnswer || "a few hundred dollars"} to a home, including GST.${local ? ` On the Sunshine Coast, local delivery is a flat $${local.priceInc.toLocaleString("en-AU")}.` : ""} Pickup from Baringa is free.` },
    { q: "How long will my tiles take?", a: "Most orders are packed and ready within 1 to 5 business days. Pallet delivery then usually takes 1 to 3 business days to most places, and longer to remote areas. Allow about 2 to 8 business days in total. If you have a deadline, call us before you order and we'll give you the most accurate timing we can." },
    { q: "Do you deliver tiles Australia-wide?", a: "We deliver to most of Australia. Enter your postcode in the cart to check. For a few remote areas the cart can't work out a price, so send your cart to us as a quote request or call us and we'll price it for you." },
    { q: "Will the driver carry the tiles inside?", a: "Delivery is to the kerbside or the nearest point the truck can safely reach. Home deliveries come on a tailgate truck, so the pallet is lowered to your driveway. Plan to have help moving the boxes from there, as tiles are heavy." },
    { q: "Can I see the tiles before I buy?", a: `Yes. Visit our showroom at ${showroomAddress()}, or book a time so we're ready for you, and take a sample home to see it in your own light. We don't post samples, so if you can't get here, call us on ${phone} and we'll talk you through sizes, finishes and colours.` },
    { q: "Can I return tiles I don't need?", a: "We can't promise to take back tiles for change of mind, but ask us and we'll look at it. Full, unopened boxes of stocked tiles may be accepted, less freight, handling and any supplier restocking fee. Special orders, clearance lines and tiles that have been opened, cut or laid can't be returned for change of mind. Your rights under the Australian Consumer Law always apply." },
    { q: "What if something arrives broken?", a: "Check your boxes when they arrive and tell us within 48 hours, with photos if you can. Keep the product and its packaging so we can inspect it, and we'll put it right." },
  ];

  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Buy tiles online", item: `${SITE}/buy-tiles-online` },
    ],
  };

  return (
    <div data-theme="terracotta" style={{ background: "var(--bg)", color: "var(--ink)", minHeight: "100vh" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c") }} />
      <MarketingNav />
      <main style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(96px,16vw,150px) 28px 90px" }}>
        <nav style={{ fontSize: 13, color: "#8a8577", marginBottom: 14 }} aria-label="Breadcrumb">
          <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>Home</Link>
          <span style={{ margin: "0 8px" }}>/</span>
          <span style={{ color: "var(--ink)", fontWeight: 600 }}>Buy tiles online</span>
        </nav>

        {/* ── HERO ── */}
        <section className="bo-top">
          <div style={{ minWidth: 0 }}>
            <p style={eyebrow}>Our online tile shop</p>
            <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, letterSpacing: "-.03em", fontSize: "clamp(34px,6vw,56px)", lineHeight: 1.04, margin: "14px 0 0" }}>
              Buy tiles online, {serif("from a real showroom.")}
            </h1>
            <p style={{ fontSize: 17.5, lineHeight: 1.7, color: "#3a444a", maxWidth: "58ch", margin: "18px 0 0" }}>
              Shop our floor, wall and outdoor tiles online and pay securely at checkout. Behind every order is our Baringa showroom and a local family team, who check your stock and batch before anything leaves.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "20px 0 4px" }}>
              {["Card, Apple Pay or Google Pay", "Delivery price before you pay", "Checked within 1 business day", "Free pickup from Baringa"].map((c) => (
                <span key={c} style={{ display: "inline-flex", alignItems: "center", padding: "8px 14px", borderRadius: 999, background: "var(--surface)", border: "1px solid var(--line)", fontSize: 13.5, fontWeight: 700 }}>{c}</span>
              ))}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 22 }}>
              <Link href="/shop/tiles" style={ctaSolid}>Shop tiles <span aria-hidden>→</span></Link>
              <a href="#how-it-works" style={ctaOutline}>How it works</a>
            </div>
          </div>
          {s && (
            <div style={{ border: "1px solid var(--line)", borderRadius: 20, background: "var(--surface)", padding: "22px 22px 18px", minWidth: 0 }}>
              <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 20, margin: "0 0 4px" }}>What would delivery cost?</h2>
              <p style={{ fontSize: 14, lineHeight: 1.55, color: "#5a6067", margin: "0 0 14px" }}>Example order: {sampleName} floor tiles. Enter your postcode.</p>
              <DeliveryChecker rangeId={s.rangeId} quantity={s.quantity} />
            </div>
          )}
        </section>

        {/* ── How it works ── */}
        <section id="how-it-works" style={{ marginTop: 64, scrollMarginTop: 110 }}>
          <p style={eyebrow}>How it works</p>
          <h2 style={h2}>From our cart to your floor</h2>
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

        {/* ── Ways to get your order ── */}
        <section style={{ marginTop: 60 }}>
          <p style={eyebrow}>Pickup and delivery</p>
          <h2 style={h2}>{ways.length} ways to get your order</h2>
          <p style={lead}>The cart works out the options for your postcode and uses the cheapest delivery that suits your order. Or choose free pickup.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 18 }}>
            {ways.map((w) => (
              <div key={w.title} style={card}>
                <span style={{ fontSize: 13, fontWeight: 800, color: "var(--accent)", marginBottom: 6 }}>{w.price}</span>
                <h3 style={cardTitle}>{w.title}</h3>
                <p style={cardBody}>{w.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Example delivery prices ── */}
        {ex && ex.places.some((p) => p.price != null) && (
          <section style={{ marginTop: 60 }}>
            <p style={eyebrow}>Real delivery prices</p>
            <h2 style={h2}>What delivery costs to a home</h2>
            <p style={lead}>
              Example order: {sampleName} floor tiles{s ? `, ${s.boxes} boxes weighing about ${s.weightKg} kg on ${pallets}` : ""}. Prices include GST and come from the same calculator as our checkout, updated daily.
            </p>
            <div className="bo-table" role="table" aria-label="Example delivery prices to a home">
              <div className="bo-row bo-head" role="row">
                <span role="columnheader">Delivered to</span>
                <span role="columnheader">To a home</span>
              </div>
              {ex.places.map((p) => (
                <div key={p.postcode} className="bo-row" role="row">
                  <span role="cell">{p.name} <span style={{ color: "#8a8577", fontWeight: 600 }}>{p.postcode}</span></span>
                  <span role="cell" style={{ fontWeight: 800 }}>{money(p.price)}{p.local && <span style={{ fontWeight: 600, color: "#8a8577" }}> (local)</span>}</span>
                </div>
              ))}
            </div>
            <ul style={{ margin: "18px 0 0", padding: "0 0 0 18px", color: "#4a545a", fontSize: 15, lineHeight: 1.7, maxWidth: "70ch" }}>
              <li>Bigger orders cost less per square metre to send, and delivery to a business with a forklift costs less than to a home.</li>
              <li>Your exact price shows in the cart as soon as you enter your postcode.</li>
              <li>Out in the country? See our <Link href="/tiles-delivered" style={inlineLink}>country delivery prices</Link>.</li>
            </ul>
          </section>
        )}

        {/* ── Tips ── */}
        <section style={{ marginTop: 60 }}>
          <p style={eyebrow}>Get it right first time</p>
          <h2 style={h2}>Tips for buying tiles online</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 18, marginTop: 18 }}>
            {tips.map((t) => (
              <div key={t.title} style={card}>
                <h3 style={cardTitle}>{t.title}</h3>
                <p style={{ ...cardBody, flex: 1 }}>{t.body}</p>
                {t.href && <Link href={t.href} style={{ marginTop: 14, fontWeight: 800, fontSize: 14, color: "var(--accent)", textDecoration: "none" }}>{t.hrefLabel} <span aria-hidden>→</span></Link>}
              </div>
            ))}
          </div>
          <p style={{ margin: "18px 0 0", fontSize: 15 }}>
            <Link href="/blog/buying-tiles-online" style={{ fontWeight: 800, color: "var(--accent)", textDecoration: "none" }}>Read the full guide: what to do, and what not to do <span aria-hidden>→</span></Link>
          </p>
        </section>

        {/* ── Why OnWood ── */}
        <section style={{ marginTop: 60 }}>
          <p style={eyebrow}>Why buy from us</p>
          <h2 style={h2}>An online shop with a {serif("real team")} behind it</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 18, marginTop: 18 }}>
            {why.map((w) => (
              <div key={w.title} style={card}>
                <h3 style={cardTitle}>{w.title}</h3>
                <p style={{ ...cardBody, flex: 1 }}>{w.body}</p>
                {w.href && <Link href={w.href} style={{ marginTop: 14, fontWeight: 800, fontSize: 14, color: "var(--accent)", textDecoration: "none" }}>{w.hrefLabel} <span aria-hidden>→</span></Link>}
              </div>
            ))}
          </div>
        </section>

        {/* ── Returns + damage ── */}
        <section style={{ marginTop: 60 }}>
          <div className="bo-returns">
            <div>
              <p style={eyebrow}>Returns, straight up</p>
              <h2 style={h2}>If something isn&apos;t right</h2>
            </div>
            <div style={{ display: "grid", gap: 14 }}>
              <p style={{ ...cardBody, color: "#3a444a", fontSize: 16 }}><b>Damaged, short or wrong?</b> Tell us within 48 hours of delivery or pickup, with photos if you can, and keep the packaging. We&apos;ll put it right.</p>
              <p style={{ ...cardBody, color: "#3a444a", fontSize: 16 }}><b>Changed your mind?</b> We can&apos;t promise to take tiles back, but ask and we&apos;ll look at it. Full, unopened boxes of stocked tiles may be accepted, less freight, handling and any supplier restocking fee. Special orders, clearance lines and opened, cut or laid tiles can&apos;t be returned for change of mind.</p>
              <p style={{ ...cardBody, color: "#3a444a", fontSize: 16 }}>Your rights under the Australian Consumer Law always apply. The full details are in our <Link href="/terms-of-sale" style={inlineLink}>Terms of Sale</Link>.</p>
            </div>
          </div>
        </section>

        {/* ── Talk to us band ── */}
        <section style={{ marginTop: 64 }}>
          <div className="bo-band" style={{ borderRadius: 24, padding: "clamp(28px,4vw,46px)", background: "var(--ink)", color: "#fff6ee" }}>
            <div>
              <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "rgba(255,246,238,.6)", margin: "0 0 12px" }}>Not sure what you need?</p>
              <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 820, fontSize: "clamp(24px,3vw,34px)", letterSpacing: "-.02em", lineHeight: 1.1, margin: "0 0 14px" }}>Talk to a real person</h2>
              <p style={{ fontSize: 16, lineHeight: 1.7, color: "rgba(255,246,238,.82)", maxWidth: "56ch", margin: 0 }}>
                Call us and we&apos;ll talk you through sizes, finishes and how much to order, or put the whole order together with you over the phone. Prefer email? Send your cart as a quote request and we&apos;ll reply, usually within one business day.
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, alignSelf: "center" }}>
              <a href={telHref} style={{ display: "inline-flex", justifyContent: "center", gap: 10, background: "var(--accent)", color: "#fff6ee", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "15px 28px", borderRadius: 999 }}>Call {phone}</a>
              <a href={`mailto:${SHOP.email}`} style={{ display: "inline-flex", justifyContent: "center", gap: 10, background: "rgba(255,246,238,.1)", color: "#fff6ee", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "15px 28px", borderRadius: 999, border: "1px solid rgba(255,246,238,.24)" }}>Email {SHOP.email}</a>
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section style={{ marginTop: 64, borderTop: "1px solid var(--line)", paddingTop: 44 }}>
          <h2 style={{ ...h2, margin: "0 0 20px" }}>Buying tiles online: your questions</h2>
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

        {/* ── Start shopping ── */}
        <section style={{ marginTop: 56, borderTop: "1px solid var(--line)", paddingTop: 40 }}>
          <p style={eyebrow}>Start shopping</p>
          <h2 style={{ ...h2, fontSize: "clamp(22px,2.6vw,30px)", margin: "10px 0 18px" }}>Find your tiles</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
            {[
              { href: "/shop/tiles", label: "All tiles" },
              { href: "/tiles/floor", label: "Floor tiles" },
              { href: "/tiles/bathroom", label: "Bathroom tiles" },
              { href: "/tiles/outdoor", label: "Outdoor tiles" },
              { href: "/tiles/timber-look", label: "Timber-look tiles" },
              { href: "/tiles/white", label: "White tiles" },
              { href: "/specials", label: "Monthly specials" },
            ].map((c) => (
              <Link key={c.href} href={c.href} style={{ padding: "8px 15px", borderRadius: 999, background: "var(--surface)", border: "1px solid var(--line)", fontSize: 13.5, fontWeight: 700, color: "var(--ink)", textDecoration: "none" }}>{c.label}</Link>
            ))}
          </div>
        </section>

        <style>{`
          .ow-faq > summary::-webkit-details-marker { display: none; }
          .ow-faq[open] .ow-faq-plus { transform: rotate(45deg); }
          .bo-top { display: grid; grid-template-columns: 1fr; gap: 28px; align-items: start; }
          .bo-band { display: grid; grid-template-columns: 1fr; gap: 22px; }
          .bo-returns { display: grid; grid-template-columns: 1fr; gap: 8px 48px; border: 1px solid var(--line); border-radius: 20px; background: var(--surface); padding: clamp(24px,3.5vw,40px); }
          .bo-table { border: 1px solid var(--line); border-radius: 18px; overflow: hidden; background: var(--surface); max-width: 640px; }
          .bo-row { display: grid; grid-template-columns: 1.4fr 1fr; gap: 12px; padding: 13px 20px; border-top: 1px solid var(--line); font-size: 15.5px; align-items: center; }
          .bo-head { border-top: 0; background: color-mix(in oklab, var(--accent) 7%, var(--surface)); font-size: 12.5px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #5a6067; }
          @media (min-width: 900px) {
            .bo-band { grid-template-columns: minmax(0, 1.4fr) minmax(0, auto); align-items: center; gap: 40px; }
            .bo-returns { grid-template-columns: minmax(0, .8fr) minmax(0, 1.4fr); }
          }
          @media (min-width: 960px) { .bo-top { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 48px; } }
        `}</style>
      </main>
      <MarketingFooter />
    </div>
  );
}
