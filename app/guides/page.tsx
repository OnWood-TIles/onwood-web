import type { Metadata } from "next";
import MarketingNav from "../components/marketing/MarketingNav";
import MarketingFooter from "../components/marketing/MarketingFooter";
import { getBlog, getBusiness } from "../../lib/onbase/client";
import { stripMarkdown } from "../../lib/markdown";
import { SHOP } from "../../lib/content";
import { allFaqItems } from "../../lib/faq";
import { CALCULATORS, GUIDE_SECTIONS, POPULAR_SEARCHES, QUICK_ANSWER_QUESTIONS, QUICK_TOOLS, START_HERE } from "../../lib/guides";
import GuidesHub, { type HubItem, type HubTopic } from "./GuidesHub";
import { DEFAULT_OG_IMAGES } from "../../lib/seo";

// Guides & Help: search, quick tools, topics beside a compact list, quick answers and "ask a real person"
// (layout from Reagan's Claude Design mock-up, 2026-12-10; config in lib/guides.ts). Guides stay at
// /blog/<slug>; this page reads them live from the blog.
export const dynamic = "force-dynamic";

const SITE = "https://onwoodtiles.com.au";
const TITLE = "Tiling Guides, Help & Calculators | OnWood Tiles";
const DESC = "Straight answers from a real Sunshine Coast tile shop: choosing tiles, slip ratings, the tools you need to tile it yourself, grout, trims, drains, delivery, plus tile, clip and spacer calculators.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: `${SITE}/guides` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE}/guides`, type: "website", images: DEFAULT_OG_IMAGES },
};

export default async function GuidesPage() {
  const [posts, business] = await Promise.all([getBlog().catch(() => []), getBusiness().catch(() => null)]);
  const bySlug = new Map(posts.filter((p) => p.published).map((p) => [p.slug, p]));
  const lower = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(" ").toLowerCase();

  const items: HubItem[] = [];
  for (const s of GUIDE_SECTIONS) {
    for (const slug of s.posts) {
      const p = bySlug.get(slug);
      if (!p) continue;
      items.push({ id: `blog-${slug}`, title: p.title, kind: "Guide", topic: s.id, href: `/blog/${slug}`, start: START_HERE.includes(slug), search: lower(p.title, p.keywords, p.excerpt || stripMarkdown(p.body, 200), "guide") });
    }
    // Search reads each item's own words only (not its topic name), so "grout" doesn't match every drain page.
    for (const t of s.tools ?? []) items.push({ id: t.href, title: t.title, kind: t.kind, topic: s.id, href: t.href, start: false, search: lower(t.title, t.blurb, t.kind) });
  }
  for (const t of CALCULATORS) items.push({ id: t.href, title: t.title, kind: "Calculator", topic: "calculators", href: t.href, start: false, search: lower(t.title, t.blurb, "calculator calculate how many how much measure") });

  const count = (id: string) => items.filter((i) => (id === "start" ? i.start : i.topic === id)).length;
  const topics: HubTopic[] = [
    { id: "start", label: "Start here", sub: "The guides that answer most questions before a first visit.", count: count("start") },
    ...GUIDE_SECTIONS.map((s) => ({ id: s.id, label: s.title, sub: s.intro, count: count(s.id) })),
    ...(CALCULATORS.length ? [{ id: "calculators", label: "Calculators", sub: "Measure your area, then let these do the maths. Always round up to whole boxes and bags.", count: count("calculators") }] : []),
  ].filter((t) => t.count > 0);

  const faqByQ = new Map(allFaqItems().map((f) => [f.q, f]));
  const faqs = QUICK_ANSWER_QUESTIONS.map((q) => faqByQ.get(q)).filter((f): f is { q: string; a: string } => !!f);

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Tiling guides, help and calculators",
    description: DESC,
    url: `${SITE}/guides`,
    mainEntity: { "@type": "ItemList", itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}${it.href}`, name: it.title })) },
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Guides & help", item: `${SITE}/guides` },
    ],
  };

  return (
    <div data-theme="terracotta" style={{ background: "var(--bg)", color: "var(--ink)", minHeight: "100vh" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c") }} />
      <MarketingNav />
      <main style={{ paddingTop: 72, paddingBottom: 90 }}>
        <GuidesHub
          items={items}
          topics={topics}
          popular={POPULAR_SEARCHES}
          tools={QUICK_TOOLS}
          faqs={faqs}
          phone={(business?.phone || "07 5375 5853").trim()}
          email={(business?.email || SHOP.email).trim()}
          hours={(business?.openHoursSummary || "").trim()}
        />
      </main>
      <MarketingFooter />
    </div>
  );
}
