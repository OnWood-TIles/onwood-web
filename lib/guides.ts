import { laticreteLinkOk } from "./flags";

// The Guides & Help hub (/guides): every practical guide, calculator and help page in one place.
// Layout (Claude Design mock-up, Reagan 2026-12-10): search + popular searches, four quick tools, a topic
// list beside a compact list of guides, quick answers, and "ask a real person".
// Guides are blog posts (they keep their /blog/<slug> address, which is what Google has ranked); the hub
// reads their title and keywords live, so listing a new guide = adding its slug to a section. Unpublished
// or missing slugs are skipped. Story and inspiration posts stay on /blog only.

export type HubKind = "Guide" | "Calculator" | "Tool" | "Help";
export type HubTool = { title: string; href: string; blurb: string; kind: Exclude<HubKind, "Guide"> };
export type HubSection = { id: string; title: string; intro: string; posts: string[]; tools?: HubTool[] };

const ALL_CALCULATORS: HubTool[] = [
  { title: "Tile calculator", href: "/calculator", blurb: "How many square metres and boxes to order, with extra for cuts.", kind: "Calculator" },
  { title: "Clip & spacer calculator", href: "/clip-and-spacer-calculator", blurb: "How many levelling clips, wedges and spacers your floor or wall needs.", kind: "Calculator" },
  { title: "Grout calculator", href: "/grout-calculator", blurb: "How much grout for your tile size, joint width and area.", kind: "Calculator" },
  { title: "Adhesive calculator", href: "/adhesive-calculator", blurb: "How many bags of adhesive for your tile and trowel notch.", kind: "Calculator" },
];
export const CALCULATORS = ALL_CALCULATORS.filter((t) => laticreteLinkOk(t.href));

export const GUIDE_SECTIONS: HubSection[] = [
  {
    id: "choosing",
    title: "Choosing your tiles",
    intro: "Material, look and performance: what suits each room.",
    posts: ["best-floor-covering-for-every-room", "porcelain-vs-ceramic-tiles", "porcelain-ceramic-natural-stone-guide", "timber-look-tiles-vs-timber-flooring", "how-to-spot-good-timber-look-tile", "best-tiles-to-keep-a-home-cool"],
    tools: [
      { title: "Find your tile", href: "/quiz", blurb: "Answer a few quick questions and get tiles that suit your room.", kind: "Tool" },
      { title: "Vision board", href: "/vision-board", blurb: "Put tiles, paint, benchtops and timber together before you buy.", kind: "Tool" },
    ],
  },
  {
    id: "outdoor",
    title: "Outdoor, wet areas & slip",
    intro: "What the slip ratings mean, and tiles that cope with Queensland sun, rain and pools.",
    posts: ["tile-slip-ratings-explained", "outdoor-tiles-sunshine-coast-guide"],
  },
  {
    id: "diy",
    title: "Doing it yourself",
    intro: "The tools you actually need, tiling over old tiles, what to hire instead of buy, and when to call a tiler.",
    posts: ["diy-tiling-tools-kit", "tiling-over-existing-tiles", "tile-spacers-and-levelling-clips"],
    tools: [
      { title: "Tile cutter hire", href: "/tile-cutter-hire", blurb: "Hire our professional tile cutter by the day, weekend or week.", kind: "Tool" },
      { title: "Recommended trades", href: "/recommended-trades", blurb: "Rather have it done for you? Local tilers and trades we know.", kind: "Help" },
    ],
  },
  {
    id: "finishing",
    title: "Grout, trims & drains",
    intro: "The finishing details that make or break a tiled room.",
    posts: ["the-grout-decision", "why-cant-i-have-no-grout", "where-the-floor-stops", "tile-trims-guide", "stormtech-drain-guide"],
    tools: ([
      { title: "Build your Stormtech drain", href: "/brands/stormtech", blurb: "Choose a grate, length and finish, with live prices and a drawing to scale.", kind: "Tool" },
      { title: "LATICRETE adhesive & grout guide", href: "/adhesive-and-grout-guide", blurb: "Which adhesive, grout and waterproofing for your job.", kind: "Help" },
    ] as HubTool[]).filter((t) => laticreteLinkOk(t.href)),
  },
  {
    id: "buying",
    title: "Buying, delivery & returns",
    intro: "How ordering online works, what delivery costs, and what to check when it arrives.",
    posts: ["buying-tiles-online"],
    tools: [
      { title: "How buying online works", href: "/buy-tiles-online", blurb: "Paying, delivery prices to your postcode, and how we check every order.", kind: "Help" },
      { title: "Country delivery", href: "/tiles-delivered", blurb: "Pallet delivery to rural Queensland, with real prices by town.", kind: "Help" },
      { title: "Common questions", href: "/faq", blurb: "Samples, trade pricing, measuring, returns and visiting the showroom.", kind: "Help" },
    ],
  },
];

/** "Start here": the guides that answer most questions before a first visit (the trims guide is our most read). */
export const START_HERE = ["best-floor-covering-for-every-room", "porcelain-vs-ceramic-tiles", "tile-slip-ratings-explained", "tile-trims-guide", "diy-tiling-tools-kit", "buying-tiles-online"];

/** The four tool cards under the search. */
export const QUICK_TOOLS: { title: string; sub: string; href: string; icon: "calc" | "clips" | "quiz" | "drain" }[] = [
  { title: "Tile calculator", sub: "Boxes needed, cuts included", href: "/calculator", icon: "calc" },
  { title: "Clip & spacer calculator", sub: "Clips, wedges and spacers", href: "/clip-and-spacer-calculator", icon: "clips" },
  { title: "Find your tile", sub: "A quick quiz to narrow it down", href: "/quiz", icon: "quiz" },
  { title: "Build your Stormtech drain", sub: "Grate, finish and length", href: "/brands/stormtech", icon: "drain" },
];

/** Popular searches under the search box: label -> what it searches for. */
export const POPULAR_SEARCHES: { label: string; q: string }[] = [
  { label: "Porcelain vs ceramic", q: "porcelain" },
  { label: "Slip ratings", q: "slip" },
  { label: "Trims", q: "trim" },
  { label: "Grout colour", q: "grout" },
  { label: "DIY tools", q: "tools" },
  { label: "Delivery", q: "delivery" },
];

/** Quick answers, picked by question from the FAQ (lib/faq.ts) so the wording lives in one place. */
export const QUICK_ANSWER_QUESTIONS = [
  "How do I work out how much tile I need?",
  "Can I get samples before I commit?",
  "I am a builder, tiler or designer. Can I get trade pricing?",
  "Can I return leftover or unopened tiles?",
  "Can I visit the showroom?",
];

/** Every blog slug that lives in the hub (the blog post page links these back to /guides). */
export const GUIDE_SLUGS = new Set(GUIDE_SECTIONS.flatMap((s) => s.posts));
