import type { Metadata } from "next";
import MarketingNav from "../components/marketing/MarketingNav";
import MarketingFooter from "../components/marketing/MarketingFooter";
import SpecialsHero from "../components/marketing/SpecialsHero";
import SpecialsGrid from "../components/marketing/SpecialsGrid";
import SuperSpecials, { type SuperSpecialCard } from "../components/marketing/SuperSpecials";
import FreeDeliveryBand from "../components/marketing/FreeDeliveryBand";
import ReserveBand from "../components/marketing/ReserveBand";
import SpecialsTerms from "../components/marketing/SpecialsTerms";
import { redirect } from "next/navigation";
import Link from "next/link";
import { RangeCard } from "../components/shop/shared";
import { SPECIALS_PAGE, type Special } from "../../lib/content";
import { listRanges, type WebsiteRange } from "../../lib/onbase/client";
import { SPECIALS_ENABLED } from "../../lib/flags";

export const metadata: Metadata = {
  title: "Specials",
  description:
    "OnWood Tiles specials on Aspect, Arco, Norcia, Sirolo and Relic tiles and selected tiling tools. Buy online with delivery, or pick up free from Baringa.",
  alternates: { canonical: "https://onwoodtiles.com.au/specials" },
};

// /api/tile only proxies (trims) images from these catalogue hosts; a swatch
// hosted elsewhere is shown room-only rather than broken.
const TILE_HOSTS = /^https:\/\/([a-z0-9-]+\.)?(onwoodtiles\.com\.au|onbasehq\.com\.au|abiinteriors\.com\.au)\//i;
const money = (n: number) => `$${n % 1 === 0 ? n.toFixed(0) : n.toFixed(2)}`;
const unitSuffix = (u?: string | null) =>
  u === "m2" ? "/m²" : u === "LM" ? "/lm" : u && u !== "Per Unit" ? `/${u}` : " each";
const humanizeDept = (d?: string | null) =>
  d ? d.split("-").map((w, i) => (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w)).join(" ") : "Special";

// Turn a live catalogue range that's on special into a specials-grid card. Returns
// null for ranges whose special data is invalid (no price, or a "special" that
// isn't actually cheaper than its was-price — a data-entry error we won't publish).
function feedToSpecial(r: WebsiteRange): Special | null {
  const sp = r.special ?? r.swatches.find((s) => s.special)?.special ?? null;
  if (!sp || sp.price == null) return null;
  const now = sp.price;
  const was = sp.was;
  if (was != null && was <= now) return null; // not actually a discount → skip
  const suffix = unitSuffix(r.unit);
  const room =
    r.swatches.find((s) => s.installedImage)?.installedImage ??
    r.heroImage ??
    r.swatches.find((s) => s.image)?.image ??
    undefined;
  const tileImg = r.swatches.find((s) => s.image)?.image ?? r.heroImage ?? undefined;
  const tile = tileImg && TILE_HOSTS.test(tileImg) ? tileImg : undefined;
  const hasDiscount = was != null && was > now;
  const desc = r.description?.trim();
  return {
    pct: hasDiscount ? `${Math.round(((was! - now) / was!) * 100)}% OFF` : "SPECIAL",
    tag: humanizeDept(r.department),
    name: r.name,
    was: hasDiscount ? `${money(was!)}${suffix}` : undefined,
    now: `${money(now)}${suffix}`,
    note: desc ? (desc.length > 140 ? `${desc.slice(0, 138)}…` : desc) : `Now ${money(now)}${suffix} — while stocks last.`,
    tile,
    room: room ?? undefined,
    slugs: [r.slug],
  };
}

// How products on special are grouped on the page (by website department), in this order.
const GROUPS: { key: string; title: string; match: (d?: string | null) => boolean; href?: string; hrefLabel?: string }[] = [
  { key: "tiles", title: "Tiles", match: (d) => d === "tiles", href: "/shop/tiles", hrefLabel: "All tiles" },
  { key: "trims", title: "Tile trims", match: (d) => d === "trims", href: "/blog/tile-trims-guide", hrefLabel: "Which trim do I need?" },
  { key: "wastes", title: "Floor wastes", match: (d) => d === "wastes" },
  { key: "tools", title: "Tiling tools", match: (d) => d === "accessories" },
  { key: "other", title: "More specials", match: (d) => !["tiles", "trims", "wastes", "accessories"].includes(d ?? "") },
];

export default async function SpecialsPage() {
  // Specials are hidden pre-opening (no live offers yet) — send visitors to the shop.
  if (!SPECIALS_ENABLED) redirect("/shop");
  // Hand-written feature cards first (big room photos), then every OTHER product on special in OnWood HQ as
  // normal shop cards grouped by department, so a special price set in OnWood HQ lists itself here.
  const feed = await listRanges({ specialsOnly: true });
  const curated = SPECIALS_PAGE.items;
  const claimed = new Set(curated.flatMap((i) => i.slugs ?? []));
  // Only real discounts (feedToSpecial drops a "special" that isn't cheaper than its was-price).
  const onSpecial = feed.filter((r) => !claimed.has(r.slug) && feedToSpecial(r) != null);
  const groups = GROUPS.map((g) => ({ ...g, ranges: onSpecial.filter((r) => g.match(r.department)) })).filter((g) => g.ranges.length);
  const priceOf = (r: WebsiteRange) => {
    const sp = r.special ?? r.swatches.find((s) => s.special)?.special ?? null;
    if (sp?.price == null) return null;
    const was = sp.was ?? r.price ?? null;
    return { now: sp.price, was: was != null && was > sp.price ? was : null };
  };
  const superCards: SuperSpecialCard[] = SPECIALS_PAGE.superSpecials.items.flatMap((c) => {
    const r = feed.find((x) => x.slug === c.slug);
    const p = r ? priceOf(r) : null;
    if (!r || !p) return [];
    const family = c.range ? feed.filter((x) => x.slug.startsWith(c.range!)).map((x) => ({ x, p: priceOf(x) })).filter((y) => y.p) : [];
    const low = family.length ? family.reduce((a, b) => (b.p!.now < a.p!.now ? b : a)) : null;
    const now = low ? low.p!.now : p.now;
    const was = low ? low.p!.was : p.was;
    const pct = was ? Math.round((1 - now / was) * 100) : 0;
    const image = r.swatches.find((s) => s.installedImage)?.installedImage ?? r.heroImage ?? r.swatches.find((s) => s.image)?.image ?? null;
    return [{ key: c.slug, title: c.title, size: c.size, line: c.line, image, now: `${low ? "from " : ""}${money(now)}${unitSuffix(r.unit)}`, was: was ? `${money(was)}${unitSuffix(r.unit)}` : null, pct, href: c.href ?? `/product/${r.slug}`, cta: c.cta }];
  });

  return (
    <div data-theme="terracotta" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <MarketingNav />
      <main>
        <SpecialsHero />
        <SuperSpecials eyebrow={SPECIALS_PAGE.superSpecials.eyebrow} title={SPECIALS_PAGE.superSpecials.title} items={superCards} />
        {curated.length > 0 && <SpecialsGrid items={curated} />}
        {groups.map((g) => (
          <section key={g.key} id={g.key} style={{ maxWidth: 1240, margin: "0 auto", padding: "8px 28px 44px", scrollMarginTop: 96 }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 10, marginBottom: 16 }}>
              <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(22px,2.6vw,30px)", letterSpacing: "-.02em", margin: 0 }}>
                {g.title} <span style={{ color: "var(--muted)", fontWeight: 600, fontSize: "0.6em" }}>({g.ranges.length})</span>
              </h2>
              {g.href && <Link href={g.href} style={{ fontWeight: 800, fontSize: 14, color: "var(--accent)", textDecoration: "none" }}>{g.hrefLabel} <span aria-hidden>→</span></Link>}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 220px), 1fr))", gap: 18 }}>
              {g.ranges.map((r) => <RangeCard key={r.id} range={r} />)}
            </div>
          </section>
        ))}
        <FreeDeliveryBand />
        <ReserveBand />
        <SpecialsTerms />
      </main>
      <MarketingFooter />
    </div>
  );
}
