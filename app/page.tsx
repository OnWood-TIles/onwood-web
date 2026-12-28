import MarketingNav from "./components/marketing/MarketingNav";
import type { Metadata } from "next";
import Hero from "./components/marketing/Hero";
import OpeningStrip from "./components/marketing/OpeningStrip";
import FeaturedProducts from "./components/marketing/FeaturedProducts";
import SpecialsTeaser from "./components/marketing/SpecialsTeaser";
import Showroom from "./components/marketing/Showroom";
import Story from "./components/marketing/Story";
import TradeBanner from "./components/marketing/TradeBanner";
import Testimonials from "./components/marketing/Testimonials";
// import Team from "./components/marketing/Team"; // hidden until real portraits/names exist
import Contact from "./components/marketing/Contact";
import MarketingFooter from "./components/marketing/MarketingFooter";
import { getBusiness } from "../lib/onbase/client";
import { SPECIALS_ENABLED } from "../lib/flags";
import { SPECIALS_TEASER } from "../lib/content";
import { listRanges } from "../lib/onbase/client";

export const metadata: Metadata = {
  alternates: { canonical: "https://onwoodtiles.com.au" },
};

// The OnWood Tiles homepage, rebuilt faithfully from the Claude Design
// reference. Sections in reference order.
// The specials band leads with a product's live special price (SPECIALS_TEASER.lead), or falls back to the
// general copy when that product isn't on special.
async function specialsLead() {
  const L = SPECIALS_TEASER.lead;
  const feed = await listRanges({ specialsOnly: true }).catch(() => []);
  const r = feed.find((x) => x.slug === L.slug);
  const sp = r?.special ?? r?.swatches.find((s) => s.special)?.special ?? null;
  if (!r || sp?.price == null) return null;
  const was = sp.was ?? r.price ?? null;
  const fmt = (n: number) => `$${n.toFixed(2)}`;
  const fill = (s: string) => s.replace("{now}", fmt(sp.price!)).replace("{was}", was ? fmt(was) : "").replace("{pct}", was ? String(Math.round((1 - sp.price! / was) * 100)) : "");
  const image = r.swatches.find((s) => s.installedImage)?.installedImage ?? null;
  return {
    eyebrow: L.eyebrow, headA: fill(L.headA), headB: fill(L.headB), sub: L.sub, chips: L.chips, cta: L.cta,
    badge: was ? { pct: fill(L.badge.pct), label: L.badge.label } : { pct: fmt(sp.price), label: "PER M²" },
    card: { name: L.card.name, was: was ? fill(L.card.was) : "", now: fill(L.card.now) },
    ...(image ? { image } : {}),
  };
}

export default async function Home() {
  const business = await getBusiness();
  const lead = SPECIALS_ENABLED ? await specialsLead() : null;
  return (
    <div data-theme="terracotta" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <MarketingNav />
      <main>
        <Hero />
        <OpeningStrip />
        <FeaturedProducts />
        {SPECIALS_ENABLED && <SpecialsTeaser lead={lead} />}
        <Showroom />
        <Story />
        <Testimonials />
        {/* Team section hidden for now — placeholder names + empty portrait
            slots (no team photos yet). Restore by un-commenting once real
            portraits + names are ready (see app/components/marketing/Team.tsx). */}
        {/* <Team /> */}
        <TradeBanner />
        <Contact hours={business?.openHoursSummary} closures={business?.closures} phone={business?.phone} />
      </main>
      <MarketingFooter />
    </div>
  );
}
