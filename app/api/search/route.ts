import { NextResponse } from "next/server";
import { listRanges, getBlog } from "../../../lib/onbase/client";
import { laticreteLinkOk } from "../../../lib/flags";

// Global site search: products (the live catalogue), guides (the blog) and key
// pages, all matched against one query. Reads the same cached feeds the storefront
// uses, so it is fast. Every word must appear somewhere in an item to match.
export const dynamic = "force-dynamic";

const PAGES: { name: string; url: string; kw: string }[] = [
  { name: "Shop all tiles", url: "/shop", kw: "shop catalogue browse products range" },
  { name: "Floor, wall & outdoor tiles", url: "/shop/tiles", kw: "tiles porcelain ceramic floor wall outdoor timber look stone look" },
  { name: "Stone cladding", url: "/shop/stone-cladding", kw: "stone veneer cladding feature wall facade" },
  { name: "Tiling supplies", url: "/shop/adhesives", kw: "tiling supplies adhesive grout waterproofing membrane silicone sealant caulk screed self leveller primer cleaner sealer laticrete stonetech" },
  { name: "Waterproofing", url: "/shop/adhesives?c=waterproofing", kw: "waterproofing waterproof membrane hydro ban bond breaker fillet shower balcony wet area" },
  { name: "Cleaners & sealers", url: "/shop/adhesives?c=care", kw: "cleaners sealers grout sealer stone sealer cleaning haze stonetech" },
  { name: "LATICRETE adhesive & grout guide", url: "/adhesive-and-grout-guide", kw: "laticrete guide which adhesive grout how to tile" },
  { name: "Wastes & grates", url: "/shop/wastes", kw: "wastes grates shower channel floor waste drainage" },
  { name: "The gallery", url: "/gallery", kw: "gallery inspiration installed room shots looks ideas" },
  { name: "Guides, help & calculators", url: "/guides", kw: "guides help how to diy tools calculators calculator advice tiling guide questions answers" },
  { name: "Ideas & Inspiration", url: "/blog", kw: "blog guides ideas inspiration journal how to" },
  { name: "Our magazines", url: "/magazines", kw: "magazines magazine kiln issue flip read download pdf" },
  { name: "Kiln, our tile magazine", url: "/magazines/kiln", kw: "kiln magazine tiles issue flip read" },
  { name: "Kiln: The Vanity Edition", url: "/magazines/vanity-edition", kw: "vanity edition magazine marquis vanities kiln" },
  { name: "Vision board", url: "/vision-board", kw: "vision board mood board build the look design" },
  { name: "Tile calculator", url: "/calculator", kw: "calculator how many tiles boxes square metres m2 estimate quantity" },
  { name: "Find your tile", url: "/quiz", kw: "quiz find your tile recommend style help choose" },
  { name: "Monthly specials", url: "/specials", kw: "specials deals sale clearance free delivery package cheap" },
  { name: "Buy tiles online", url: "/buy-tiles-online", kw: "buy online order online shop online how it works checkout pay delivery pickup postage returns refund payment secure stripe" },
  { name: "Areas we service", url: "/tile-shop", kw: "areas we service suburbs sunshine coast delivery near me caloundra" },
  { name: "Country delivery", url: "/tiles-delivered", kw: "country rural delivery delivered pallet freight queensland western downs chinchilla miles tara jandowae dalby south burnett kingaroy nanango murgon wondai blackbutt proston kilcoy toogoolawah esk brisbane valley" },
  { name: "Book a showroom visit", url: "/book", kw: "book visit appointment showroom baringa" },
  { name: "Contact us", url: "/contact", kw: "contact enquiry phone email quote get in touch" },
  { name: "Why OnWood", url: "/why", kw: "why onwood about us story family" },
  { name: "FAQ", url: "/faq", kw: "faq frequently asked questions answers help" },
  { name: "Downloads", url: "/downloads", kw: "downloads care install warranty pdf datasheet guides" },
];

// Words people type for tiling supplies that are not in the product names (by website category).
const CATEGORY_KW: Record<string, string> = {
  adhesives: "adhesive glue tile glue thinset thin-set mortar fixing",
  grout: "grout grouting joints",
  waterproofing: "waterproofing waterproof membrane bond breaker fillet tanking wet area shower balcony",
  sealants: "silicone sealant caulk caulking movement joint",
  prep: "floor prep self leveller self-leveller self levelling leveling levelling compound screed primer uncoupling",
  care: "cleaner cleaning sealer sealing grout sealer stone sealer haze remover",
};

const SUPPLY_DEPTS = new Set(["adhesives", "trims", "wastes", "accessories"]);

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  if (words.length === 0) return NextResponse.json({ products: [], guides: [], pages: [] });
  const hit = (hay: string) => words.every((w) => hay.includes(w));

  const [ranges, posts] = await Promise.all([listRanges().catch(() => []), getBlog().catch(() => [])]);

  const products = ranges
    .map((r) => {
      const colours = (r.swatches || []).map((s) => s.colour).filter(Boolean).join(" ");
      const filters = Object.values(r.filters || {}).flat().join(" ");
      const kw = (r.categories || []).map((c) => CATEGORY_KW[c] ?? "").join(" ");
      const hay = `${r.name} ${colours} ${r.department || ""} ${filters} ${kw} ${r.description || ""}`.toLowerCase();
      return { r, hay };
    })
    .filter((x) => hit(x.hay))
    .slice(0, 8)
    .map(({ r }) => ({
      name: r.name,
      url: `/product/${r.slug}`,
      // Only tiles/stone choices are true colours; supply lines (trims, wastes, tools, adhesives) get no subline.
      sub: !SUPPLY_DEPTS.has(r.department ?? "") && (r.swatches?.length ?? 0) > 1 ? `${r.swatches.length} colours` : "",
      image: r.swatches?.find((s) => s.image)?.image || r.heroImage || r.swatches?.find((s) => s.installedImage)?.installedImage || null,
    }));

  const guides = (posts || [])
    .filter((p) => p.published)
    .filter((p) => hit(`${p.title} ${p.excerpt} ${p.category} ${p.keywords}`.toLowerCase()))
    .slice(0, 5)
    .map((p) => ({ name: p.title, url: `/blog/${p.slug}`, sub: p.category || "Guide", image: p.coverImage || null }));

  const pages = PAGES.filter((p) => laticreteLinkOk(p.url) && hit(`${p.name} ${p.kw}`.toLowerCase())).slice(0, 6).map((p) => ({ name: p.name, url: p.url, sub: "", image: null }));

  return NextResponse.json({ products, guides, pages });
}
