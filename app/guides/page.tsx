import type { Metadata } from "next";
import Link from "next/link";
import MarketingNav from "../components/marketing/MarketingNav";
import MarketingFooter from "../components/marketing/MarketingFooter";
import { getBlog, getBusiness, type BlogPost } from "../../lib/onbase/client";
import { stripMarkdown } from "../../lib/markdown";
import { SHOP } from "../../lib/content";
import { CALCULATORS, GUIDE_SECTIONS, type HubTool } from "../../lib/guides";

// Guides & Help: one place for every practical guide, calculator and help page, grouped by task
// (config in lib/guides.ts). Guides stay at /blog/<slug>; this page reads them live from the blog.
export const dynamic = "force-dynamic";

const SITE = "https://onwoodtiles.com.au";
const TITLE = "Tiling Guides, Help & Calculators | OnWood Tiles";
const DESC = "Straight answers from a real Sunshine Coast tile shop: choosing tiles, slip ratings, the tools you need to tile it yourself, grout, trims, drains, delivery, plus tile, clip and spacer calculators.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: `${SITE}/guides` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE}/guides`, type: "website" },
};

const eyebrow: React.CSSProperties = { fontSize: 12, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "var(--accent)" };
const h2: React.CSSProperties = { fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(22px,2.8vw,30px)", letterSpacing: "-.02em", margin: "8px 0 6px" };
const lead: React.CSSProperties = { fontSize: 15.5, lineHeight: 1.65, color: "#5a6067", maxWidth: "62ch", margin: "0 0 20px" };
const serif = (t: string) => <em style={{ fontFamily: "var(--font-newsreader)", fontStyle: "italic", fontWeight: 400, color: "var(--sea)" }}>{t}</em>;
const kindPill: React.CSSProperties = { alignSelf: "flex-start", fontSize: 11, fontWeight: 800, letterSpacing: ".12em", textTransform: "uppercase", color: "var(--sea)", background: "color-mix(in oklab, var(--sea) 10%, var(--surface))", borderRadius: 999, padding: "4px 10px" };

function GuideCard({ post }: { post: BlogPost }) {
  const blurb = post.excerpt || stripMarkdown(post.body, 150);
  return (
    <Link href={`/blog/${post.slug}`} className="gh-card gh-guide" style={{ textDecoration: "none", color: "inherit" }}>
      {post.coverImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.coverImage} alt="" loading="lazy" className="gh-thumb" style={{ width: "100%", aspectRatio: "16/9", objectFit: "cover", display: "block", background: "var(--line)" }} />
      ) : null}
      <div className="gh-body" style={{ padding: "16px 18px 18px", display: "flex", flexDirection: "column", gap: 8, flex: 1, minWidth: 0 }}>
        <span style={kindPill}>Guide</span>
        <h3 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 17.5, lineHeight: 1.25, margin: 0 }}>{post.title}</h3>
        <p className="gh-clamp" style={{ fontSize: 14.5, lineHeight: 1.6, color: "#5a6067", margin: 0 }}>{blurb}</p>
        <span style={{ marginTop: "auto", paddingTop: 4, fontWeight: 800, fontSize: 14, color: "var(--accent)" }}>Read the guide <span aria-hidden>→</span></span>
      </div>
    </Link>
  );
}

function ToolCard({ tool }: { tool: HubTool }) {
  return (
    <Link href={tool.href} className="gh-card gh-tool" style={{ textDecoration: "none", color: "inherit", padding: "18px 18px 18px", gap: 8 }}>
      <span style={kindPill}>{tool.kind}</span>
      <h3 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 17.5, lineHeight: 1.25, margin: 0 }}>{tool.title}</h3>
      <p style={{ fontSize: 14.5, lineHeight: 1.6, color: "#5a6067", margin: 0 }}>{tool.blurb}</p>
      <span style={{ marginTop: "auto", paddingTop: 4, fontWeight: 800, fontSize: 14, color: "var(--accent)" }}>Open <span aria-hidden>→</span></span>
    </Link>
  );
}

export default async function GuidesPage() {
  const [posts, business] = await Promise.all([getBlog().catch(() => []), getBusiness().catch(() => null)]);
  const bySlug = new Map(posts.filter((p) => p.published).map((p) => [p.slug, p]));
  const sections = GUIDE_SECTIONS
    .map((s) => ({ ...s, found: s.posts.map((slug) => bySlug.get(slug)).filter((p): p is BlogPost => !!p), tools: s.tools ?? [] }))
    .filter((s) => s.found.length + s.tools.length > 0);
  const phone = (business?.phone || "07 5375 5853").trim();
  const telHref = `tel:${phone.replace(/[^0-9+]/g, "")}`;

  const urls = [
    ...CALCULATORS.map((t) => `${SITE}${t.href}`),
    ...sections.flatMap((s) => [...s.found.map((p) => `${SITE}/blog/${p.slug}`), ...s.tools.map((t) => `${SITE}${t.href}`)]),
  ];
  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Tiling guides, help and calculators",
    description: DESC,
    url: `${SITE}/guides`,
    mainEntity: { "@type": "ItemList", itemListElement: urls.map((u, i) => ({ "@type": "ListItem", position: i + 1, url: u })) },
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
      <main style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(96px,16vw,150px) 28px 90px" }}>
        <nav style={{ fontSize: 13, color: "#8a8577", marginBottom: 14 }} aria-label="Breadcrumb">
          <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>Home</Link>
          <span style={{ margin: "0 8px" }}>/</span>
          <span style={{ color: "var(--ink)", fontWeight: 600 }}>Guides &amp; help</span>
        </nav>

        {/* ── HERO ── */}
        <section>
          <p style={eyebrow}>Guides &amp; help</p>
          <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, letterSpacing: "-.03em", fontSize: "clamp(34px,6vw,56px)", lineHeight: 1.04, margin: "14px 0 0" }}>
            Tiling guides, help {serif("and calculators.")}
          </h1>
          <p style={{ fontSize: 17.5, lineHeight: 1.7, color: "#3a444a", maxWidth: "60ch", margin: "18px 0 0" }}>
            Straight answers from a real tile shop. How to choose, how much to order, what you need to do it yourself, and how to finish it properly. Can&apos;t find your answer? Ask us.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginTop: 22 }}>
            {[...(CALCULATORS.length ? [{ id: "calculators", title: "Calculators" }] : []), ...sections].map((s) => (
              <a key={s.id} href={`#${s.id}`} style={{ padding: "8px 15px", borderRadius: 999, background: "var(--surface)", border: "1px solid var(--line)", fontSize: 13.5, fontWeight: 700, color: "var(--ink)", textDecoration: "none" }}>{s.title}</a>
            ))}
          </div>
        </section>

        {/* ── Calculators ── */}
        {CALCULATORS.length > 0 && (
          <section id="calculators" style={{ marginTop: 56, scrollMarginTop: 110 }}>
            <p style={eyebrow}>Work it out</p>
            <h2 style={h2}>Calculators</h2>
            <p style={lead}>Measure your area, then let these do the maths. Always round up to whole boxes and bags.</p>
            <div className="gh-grid">
              {CALCULATORS.map((t) => <ToolCard key={t.href} tool={t} />)}
            </div>
          </section>
        )}

        {/* ── Guide sections ── */}
        {sections.map((s) => (
          <section key={s.id} id={s.id} style={{ marginTop: 60, scrollMarginTop: 110, borderTop: "1px solid var(--line)", paddingTop: 40 }}>
            <h2 style={h2}>{s.title}</h2>
            <p style={lead}>{s.intro}</p>
            <div className="gh-grid">
              {s.found.map((p) => <GuideCard key={p.slug} post={p} />)}
              {s.tools.map((t) => <ToolCard key={t.href} tool={t} />)}
            </div>
          </section>
        ))}

        {/* ── Ask us ── */}
        <section style={{ marginTop: 64 }}>
          <div className="gh-band" style={{ borderRadius: 24, padding: "clamp(28px,4vw,46px)", background: "var(--ink)", color: "#fff6ee" }}>
            <div>
              <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "rgba(255,246,238,.6)", margin: "0 0 12px" }}>Still stuck?</p>
              <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 820, fontSize: "clamp(24px,3vw,34px)", letterSpacing: "-.02em", lineHeight: 1.1, margin: "0 0 14px" }}>Ask a real person</h2>
              <p style={{ fontSize: 16, lineHeight: 1.7, color: "rgba(255,246,238,.82)", maxWidth: "56ch", margin: 0 }}>
                Call or email us with your tile, your room and what you&apos;re stuck on, and we&apos;ll give you a straight answer. Or come into the Baringa showroom and bring a tile with you.
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, alignSelf: "center" }}>
              <a href={telHref} style={{ display: "inline-flex", justifyContent: "center", gap: 10, background: "var(--accent)", color: "#fff6ee", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "15px 28px", borderRadius: 999 }}>Call {phone}</a>
              <a href={`mailto:${SHOP.email}`} style={{ display: "inline-flex", justifyContent: "center", gap: 10, background: "rgba(255,246,238,.1)", color: "#fff6ee", fontWeight: 800, fontSize: 15.5, textDecoration: "none", padding: "15px 28px", borderRadius: 999, border: "1px solid rgba(255,246,238,.24)" }}>Email {SHOP.email}</a>
              <Link href="/book" style={{ display: "inline-flex", justifyContent: "center", gap: 10, color: "#fff6ee", fontWeight: 800, fontSize: 15, textDecoration: "none", padding: "8px 20px" }}>Book a showroom visit <span aria-hidden>→</span></Link>
            </div>
          </div>
        </section>

        <p style={{ marginTop: 36, fontSize: 15, color: "#5a6067" }}>
          Looking for ideas rather than answers? <Link href="/blog" style={{ color: "var(--accent)", fontWeight: 700 }}>Browse Ideas &amp; Inspiration</Link>.
        </p>

        <style>{`
          .gh-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr)); gap: 18px; }
          .gh-card { display: flex; flex-direction: column; border: 1px solid var(--line); border-radius: 18px; background: var(--surface); overflow: hidden; transition: border-color .15s ease, transform .15s ease; }
          .gh-card:hover { border-color: color-mix(in oklab, var(--accent) 45%, var(--line)); transform: translateY(-2px); }
          .gh-clamp { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
          .gh-band { display: grid; grid-template-columns: 1fr; gap: 22px; }
          /* Phones: guide cards go compact (thumbnail beside the title) so the page scans quickly. */
          @media (max-width: 640px) {
            .gh-grid { gap: 12px; }
            .gh-guide { flex-direction: row; }
            .gh-guide .gh-thumb { width: 104px !important; aspect-ratio: auto !important; flex-shrink: 0; align-self: stretch; }
            .gh-guide .gh-body { padding: 12px 14px 14px !important; gap: 6px !important; }
            .gh-guide .gh-clamp { -webkit-line-clamp: 2; font-size: 13.5px !important; }
            .gh-guide h3 { font-size: 16px !important; }
          }
          @media (min-width: 900px) { .gh-band { grid-template-columns: minmax(0, 1.4fr) minmax(0, auto); align-items: center; gap: 40px; } }
        `}</style>
      </main>
      <MarketingFooter />
    </div>
  );
}
