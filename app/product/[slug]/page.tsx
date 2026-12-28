import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MarketingNav from "../../components/marketing/MarketingNav";
import MarketingFooter from "../../components/marketing/MarketingFooter";
import { getRange, getReviews, getTaxonomy, listPairCandidates } from "../../../lib/onbase/client";
import { pickPairs } from "../../../lib/pairs";
import { buildSizeItems } from "../../../lib/family";
import { reviewGroup } from "../../../lib/reviewGroup";
import ProductView from "../../components/shop/ProductView";
import ProductReviews from "../../components/shop/ProductReviews";
import OptionsProductView from "../../components/shop/OptionsProductView";
import { TechnicalSpecs } from "../../components/shop/shared";
import { checkoutPrice, soldUnitQty, swatchPrices } from "../../../lib/merchant";
import { DEFAULT_OG_IMAGES } from "../../../lib/seo";

export const dynamic = "force-dynamic";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const range = await getRange(slug);
  if (!range) return { title: "Product not found" };
  const description =
    range.description?.slice(0, 155) ||
    (range.priceFrom
      ? `Build and price the ${range.name} online, made to order and supplied from our Baringa showroom on the Sunshine Coast.`
      : `${range.name} at OnWood Tiles - see it in our Sunshine Coast showroom.`);
  const url = `https://onwoodtiles.com.au/product/${slug}`;
  // Primary product image (same precedence as the Product JSON-LD): range hero ->
  // a swatch photo -> a gallery image. Absolutised so social + Pinterest previews
  // show the actual tile, not the generic site brand card. Without this, product
  // pages inherit the layout's default OpenGraph (homepage title/url/image).
  // Prefer the "installed" room shot for shares/pins (a styled room reads far
  // better on Pinterest/social than a flat tile swatch); fall back to the tile
  // photo, then the range hero / gallery image if a product has no room shot.
  const rawImg =
    range.swatches.find((s) => s.installedImage)?.installedImage ||
    range.heroImage ||
    range.swatches.find((s) => s.image)?.image ||
    range.images.find(Boolean);
  const image = rawImg ? (rawImg.startsWith("http") ? rawImg : `https://onwoodtiles.com.au${rawImg}`) : undefined;
  const ogTitle = `${range.name} | OnWood Tiles`;
  return {
    title: range.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: ogTitle,
      description,
      url,
      siteName: "OnWood Tiles",
      locale: "en_AU",
      type: "website",
      // No product photo: the site's default share card (lib/seo.ts).
      images: image ? [{ url: image, alt: range.name }] : DEFAULT_OG_IMAGES,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const c = typeof sp.c === "string" ? sp.c : undefined;
  // Fetch the range first, then the taxonomy + its department's ranges in
  // parallel. "Pairs well with" only ever suggests within/near the same
  // department, so we no longer pull the WHOLE catalogue (~100 ranges) on every
  // product open - just this department's, which also shares the department
  // shop's cache entry. Big cut to the per-click payload.
  // Fetch everything in PARALLEL (getRange no longer blocks the rest). allRanges is
  // the long-cached pairing candidate list (every department, so "Pairs well with"
  // can suggest cross-department complements). pickPairs handles the scoring.
  const [range, taxonomy, allRanges] = await Promise.all([
    getRange(slug),
    getTaxonomy(),
    listPairCandidates(),
  ]);
  if (!range) notFound();

  // Approved reviews for this product (keyed off the range/product id), or for every size
  // of it when its sizes share reviews (trims). Fails open to an empty summary, so a
  // hiccup never breaks the product render.
  const group = reviewGroup(range, allRanges);
  const { reviews, average, count } = await getReviews(group ? group.members.map((m) => m.id) : [range.id]);

  const dept = taxonomy.find((d) => d.slug === range.department);
  const catLabels = range.categories
    .map((c) => dept?.categories.find((x) => x.slug === c)?.label || c)
    .filter(Boolean);
  const pairs = pickPairs(range, allRanges, dept?.label);
  // "Available sizes & finishes": the other sizes of this tile, online (linked, retail price) and kept
  // offline (contact us) - same family as the showroom family label
  const sizes = buildSizeItems(range, allRanges, {
    link: (r) => `/product/${r.slug}`,
    price: (r) => ({ price: r.special?.price ?? r.price ?? null, unit: r.unit }),
  });

  // schema.org/Product structured data (rich results). Emits an Offer when a price
  // is published (special price wins, else the standard "from" price) so search can
  // show a price; a product with the price hidden in OnBase emits no Offer. Any
  // field that isn't available is omitted rather than sent as null/empty. Same
  // in-page <script> technique as app/layout.tsx.
  const SITE = "https://onwoodtiles.com.au";
  // Pick a representative product image: the range hero, else the first
  // colourway's swatch photo, else the first gallery image. normalizeRange has
  // already absolutized OnBase-relative paths, but if a bare relative path ever
  // slips through, prefix the public site origin so the URL is always absolute.
  const rawImage =
    range.heroImage ||
    range.swatches.find((s) => s.image)?.image ||
    range.images.find(Boolean) ||
    null;
  const image = rawImage ? (rawImage.startsWith("/") ? `${SITE}${rawImage}` : rawImage) : null;
  const description = range.description?.trim() || null;
  const category = dept?.label || catLabels[0] || null;
  // Reviews enrich the Product schema with an aggregate rating + individual
  // reviews (rich results / star ratings in search). Only emitted when there is
  // at least one review - Google flags an aggregateRating with no reviews.
  const reviewLd =
    count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(average.toFixed(1)),
            reviewCount: count,
          },
          review: reviews.map((r) => ({
            "@type": "Review",
            reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
            author: { "@type": "Person", name: r.authorName },
            ...(r.title ? { name: r.title } : {}),
            reviewBody: r.body,
            datePublished: r.createdAt,
          })),
        }
      : {};
  // Offer: the price actually shown (a range-level special wins, else the standard
  // "from" price), GST-inclusive AUD. Omitted when the price is hidden / unset.
  const offerPrice = range.special?.price ?? range.price ?? null;
  // Fixed-price products describe the colour on show (?c=, else the lead colour, as ProductView picks it)
  // at the smallest amount you can buy, priced as checkout charges it: the same price as the Google
  // Merchant feed (app/google-merchant-feed.xml.gz). Everything priced can be bought online, so in stock.
  const selected =
    (c && range.swatches.find((s) => s.colour.toLowerCase() === c.toLowerCase())) ||
    range.swatches.find((s) => s.lead) ||
    range.swatches[0];
  const shown = swatchPrices(range, selected);
  const sellPrice = shown.special ?? shown.regular;
  // Products with options (made-to-order builds, e.g. Marquis vanities) carry a "from"
  // price: an AggregateOffer with lowPrice, marked made to order.
  const offerLd =
    offerPrice != null && range.priceFrom
      ? {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "AUD",
            lowPrice: offerPrice.toFixed(2),
            availability: "https://schema.org/MadeToOrder",
            url: `${SITE}/product/${slug}`,
          },
        }
      : sellPrice != null
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "AUD",
            price: checkoutPrice(sellPrice, soldUnitQty(selected)).toFixed(2),
            availability: "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
            url: `${SITE}/product/${slug}${c && selected ? `?c=${encodeURIComponent(selected.colour)}` : ""}`,
          },
        }
      : {};
  // The maker for supplier-built products (Marquis vanities via their options, Marquis basins /
  // mirrors by slug); our own brand otherwise.
  const brand = { "@type": "Brand", name: range.options?.source?.supplier || (slug.startsWith("marquis-") ? "Marquis" : "OnWood Tiles") };
  const product = {
    "@type": "Product",
    name: range.name,
    ...(image ? { image } : {}),
    ...(description ? { description } : {}),
    brand,
    ...(category ? { category } : {}),
    ...(group && range.size ? { size: range.size } : {}),
    ...offerLd,
    url: `${SITE}/product/${slug}`,
  };
  // Sizes that share reviews are one ProductGroup (Google's multi-page variant markup): the rating
  // sits on the group, this size is the full variant, and the other sizes are listed by URL only.
  const productLd = group
    ? {
        "@context": "https://schema.org",
        "@type": "ProductGroup",
        name: group.name,
        productGroupID: group.id,
        variesBy: ["https://schema.org/size"],
        brand,
        ...reviewLd,
        hasVariant: group.members.map((m) => (m.id === range.id ? product : { url: `${SITE}/product/${m.slug}` })),
      }
    : { "@context": "https://schema.org", ...product, ...reviewLd };

  // BreadcrumbList structured data: Home -> Shop -> Department -> Product, using
  // absolute URLs. The Department step is only included when the range resolves
  // to a known department (otherwise we skip straight from Shop to the product).
  const crumbs = [
    { name: "Home", item: `${SITE}/` },
    { name: "Shop", item: `${SITE}/shop` },
    ...(dept ? [{ name: dept.label, item: `${SITE}/shop/${dept.slug}` }] : []),
    { name: range.name, item: `${SITE}/product/${slug}` },
  ];
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: c.item,
    })),
  };

  return (
    <div data-theme="terracotta" style={{ background: "var(--bg)", color: "var(--ink)" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <MarketingNav />
      <main style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(92px,15vw,140px) 28px 90px" }}>
        {range.options ? (
          // Product with options (e.g. a Marquis vanity range): the page IS the price builder.
          <OptionsProductView
            range={range}
            deptLabel={dept?.label ?? null}
            deptSlug={dept?.slug ?? null}
            query={Object.fromEntries(Object.entries(sp).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : [])))}
            specsSlot={<TechnicalSpecs specs={range.specs} material={null} documents={range.documents} />}
            reviewsSlot={<ProductReviews productId={range.id} productName={range.name} reviews={reviews} average={average} count={count} groupName={group?.name ?? null} />}
          />
        ) : (
        <ProductView
          range={range}
          deptLabel={dept?.label ?? null}
          deptSlug={dept?.slug ?? null}
          catLabels={catLabels}
          initialColour={c ?? null}
          pairs={pairs}
          sizes={sizes}
          productBase="/product"
          specsSlot={
            <TechnicalSpecs
              specs={range.specs}
              material={range.specs.find((s) => /material|construction/i.test(s.label))?.value ?? null}
              documents={range.documents}
            />
          }
          reviewsSlot={
            <ProductReviews
              productId={range.id}
              productName={range.name}
              reviews={reviews}
              average={average}
              count={count}
              groupName={group?.name ?? null}
            />
          }
        />
        )}
      </main>
      <MarketingFooter />
    </div>
  );
}
