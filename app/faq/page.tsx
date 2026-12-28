import type { Metadata } from "next";
import MarketingNav from "../components/marketing/MarketingNav";
import MarketingFooter from "../components/marketing/MarketingFooter";
import FaqClient from "./FaqClient";
import { FAQ_HEAD, FAQ_CATEGORIES, allFaqItems } from "../../lib/faq";
import { stripMarkdown } from "../../lib/markdown";
import { getBusiness } from "../../lib/onbase/client";
import { SHOP } from "../../lib/content";
import { DEFAULT_OG_IMAGES } from "../../lib/seo";

// FAQ in the help-centre layout shared with /guides (Reagan 2026-12-10). Copy lives in lib/faq.ts.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ | Buying Tiles on the Sunshine Coast",
  description:
    "Answers to the questions we get asked most: samples, trade pricing, delivery, slip ratings, measuring, returns and visiting our Sunshine Coast tile showroom.",
  keywords:
    "tile FAQ, Sunshine Coast tiles, buying tiles, tile samples, trade tile pricing, tile delivery, slip ratings, tile returns, how much tile do I need, OnWood Tiles",
  alternates: { canonical: "https://onwoodtiles.com.au/faq" },
  openGraph: {
    title: "Tile buying FAQ | OnWood Tiles",
    description:
      "Samples, trade pricing, delivery, slip ratings, measuring and returns, answered by a local Sunshine Coast tile shop.",
    url: "https://onwoodtiles.com.au/faq",
    type: "website",
    images: DEFAULT_OG_IMAGES,
  },
};

export default async function FaqPage() {
  const business = await getBusiness().catch(() => null);
  // FAQPage structured data (plain-text answers) for rich results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: allFaqItems().map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: stripMarkdown(it.a, 5000) },
    })),
  };

  return (
    <div data-theme="terracotta" style={{ background: "var(--bg)", color: "var(--ink)", minHeight: "100vh" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <MarketingNav />
      <main style={{ paddingTop: 72, paddingBottom: 90 }}>
        <FaqClient
          categories={FAQ_CATEGORIES}
          intro={FAQ_HEAD.intro}
          tips={FAQ_HEAD.tips}
          phone={(business?.phone || "07 5375 5853").trim()}
          email={(business?.email || SHOP.email).trim()}
          hours={(business?.openHoursSummary || "").trim()}
        />
      </main>
      <MarketingFooter />
    </div>
  );
}
