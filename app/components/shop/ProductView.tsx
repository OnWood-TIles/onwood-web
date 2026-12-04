"use client";

import { useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import type { WebsiteRange, Swatch } from "../../../lib/onbase/client";
import { AvailabilityPill, Watermark, ColourwayCard, priceUnitSuffix } from "./shared";
import SaveButton from "../wishlist/SaveButton";
import AddToQuoteButton from "../quote/AddToQuoteButton";
import { pairSwatch } from "../../../lib/pairs";
import { familySlug, type SizeItem } from "../../../lib/family";
import { imageAlt } from "../../../lib/alt";
import ProductDisclosure from "./ProductDisclosure";
import AvailableSizes from "./AvailableSizes";
import { choiceNoun } from "../../../lib/choiceNoun";
import { checkoutPrice, soldUnitLabel, soldUnitQty } from "../../../lib/merchant";

// ABI-inspired product page: sticky gallery on the left, identity + option
// selector + specs on the right. "Options" are the range's swatches - colours
// for a standalone product, member products (sizes/formats) for a grouped
// range - selecting one drives the gallery and availability.
// Label for the product-photo side of the "See it installed" toggle (it used to say
// "Tile" for everything, which reads wrong on a vanity or mirror).
function productViewLabel(dept?: string | null): string {
  if (!dept || dept === "tiles" || dept === "stone-cladding" || dept === "pavers") return "Tile";
  if (dept === "vanities") return "Vanity";
  if (dept === "mirrors") return "Mirror";
  if (dept === "basins") return "Basin";
  if (dept === "bathroom-storage") return "Cabinet";
  return "Product";
}

export default function ProductView({
  range,
  deptLabel,
  deptSlug,
  catLabels,
  initialColour,
  shopBase = "/shop",
  shopLabel = "Shop",
  renderActions,
  showAvailability = false,
  hideSpecial = false,
  pairs,
  specsSlot,
  reviewsSlot,
  productBase = "/product",
  sizes,
}: {
  range: WebsiteRange;
  deptLabel: string | null;
  deptSlug: string | null;
  catLabels: string[];
  /** "Pairs well with" suggestions - rendered colour-aware (each card follows the
   *  selected colour) below the product. */
  pairs?: { range: WebsiteRange; reason: string }[];
  /** "Available sizes & finishes": every size of this tile, online and offline (lib/family.ts buildSizeItems). */
  sizes?: SizeItem[];
  /** Technical specs / data sheet block. Rendered ABOVE "Pairs well with" - the
   *  technical information is more important, so it comes first. */
  specsSlot?: ReactNode;
  /** Customer reviews block, rendered directly under the specs (statistics). */
  reviewsSlot?: ReactNode;
  /** Base path for pair-card links ("/product" public, trade base for the portal). */
  productBase?: string;
  /** Pre-select this colourway (from ?c= deep links, e.g. colour-filter cards). */
  initialColour?: string | null;
  /** Breadcrumb root - "/shop" (public) or "/trade/catalogue" (trade portal). */
  shopBase?: string;
  shopLabel?: string;
  /** The trade portal supplies its price + add-to-order block here, replacing
   *  the public enquire/showroom CTAs. Called with the currently selected swatch
   *  so the price + order action always reflect the chosen colourway. */
  renderActions?: (ctx: { range: WebsiteRange; swatch: Swatch | undefined; selectedIndex: number }) => ReactNode;
  /** Show the live stock availability pill (In stock / Low / Order in). OFF for the
   *  public storefront - stock is trade-only; the trade portal opts in. */
  showAvailability?: boolean;
  /** Suppress consumer "special" pricing/badges. Specials are a customer-facing
   *  promotion; the trade portal shows trade pricing (RRP + Your Price) only. */
  hideSpecial?: boolean;
}) {
  // Sizes / packs keep their natural order, with the default choice flagged `lead`.
  const initialIdx = initialColour
    ? Math.max(0, range.swatches.findIndex((s) => s.colour.toLowerCase() === initialColour.toLowerCase()))
    : Math.max(0, range.swatches.findIndex((s) => s.lead));
  const [selected, setSelected] = useState(initialIdx);
  // Adhesive + grout colours are flat swatches: show the product photo until a colour is picked.
  const [picked, setPicked] = useState(!!initialColour);
  const [view, setView] = useState<"tile" | "room">("tile");
  const [zoom, setZoom] = useState(false);
  const swatch: Swatch | undefined = range.swatches[selected];

  // Single main image = the selected colour's photo, falling back to the range
  // hero. No thumbnail strip: colours switch via the swatch selector below and
  // tile/room via the "See it installed" toggle. When the colours are finishes of
  // one item (their images are finish chips), the product photo stays as the main.
  const photoFirst = range.department === "adhesives" && !picked;
  const main = range.finishSwatches || photoFirst
    ? range.heroImage ?? range.images[0] ?? swatch?.image ?? null
    : swatch?.image ?? swatch?.images?.[0] ?? range.heroImage ?? range.images[0] ?? null;
  const installed = swatch?.installedImage ?? null;
  const displayMain = view === "room" && installed ? installed : main;
  // Brand watermark follows the selected colour (falls back to the range flag),
  // and the PRIMARY vs SECONDARY toggle depends on which image is showing.
  const wmPrimary = (swatch?.watermarkPrimary ?? range.watermarkPrimary) ?? false;
  const wmSecondary = (swatch?.watermarkSecondary ?? range.watermarkSecondary) ?? false;
  const watermarked = view === "room" && installed ? wmSecondary : wmPrimary;

  const special = hideSpecial ? null : (swatch?.special ?? range.special ?? null);
  // Standard retail price for the selected colour (GST incl.); null = hidden / none.
  const price = swatch?.price ?? range.price ?? null;
  const isInstall = range.department === "adhesives";
  // Supply lines (LATICRETE, B.A.T trims/wastes/tools) can go live before the price list arrives.
  const isSupply = isInstall || ["trims", "wastes", "accessories"].includes(range.department ?? "");
  const priceOnRequest = isSupply && price == null && !(special && special.price != null);
  // Spacer products open the clip and spacer calculator on their own joint width ("tile-spacers-1-5mm" -> 1.5).
  const spacerJoint = range.slug.match(/^tile-spacers-(\d+)(?:-(\d))?mm$/)?.slice(1).filter(Boolean).join(".") ?? null;

  // Close the zoom lightbox on Escape; lock body scroll while it's open.
  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setZoom(false); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [zoom]);

  // Options / colours - also shown for a SINGLE colour so its name + thumbnail still
  // appear. Rendered twice: under the image on mobile (so colours switch without
  // scrolling past the description) and in the details column on desktop.
  // Colour variations (tiles, grouts, trims, basins) read "Colour"; sizes or packs read the name OnBase
  // gives them (clips "Joint width", wedges "Pack size"). Choices with no photo of their own (a clip size)
  // are plain text buttons rather than empty swatches.
  const noun = choiceNoun(range.variationLabel, isSupply && range.id.startsWith("rng_") ? "Option" : "Colour");
  const pickNoun = noun.one;
  const textChoices = !range.swatches.some((s) => s.image || s.swatchHex);
  const renderOptions = (marginTop: number, className: string) =>
    // Supply products with a single choice (e.g. a one-colour adhesive) show no picker: nothing to choose.
    (isSupply ? range.swatches.length > 1 : range.swatches.length >= 1) && (
      <div style={{ marginTop }} className={className}>
        <p style={{ margin: "0 0 10px", fontSize: 13.5, fontWeight: 700 }}>
          {swatch ? (
            <>
              {range.swatches.length > 1 || range.variationLabel ? pickNoun : "Colour"}: <span style={{ color: "var(--accent)" }}>{swatch.colour}</span>
            </>
          ) : (
            range.swatches.length > 1 ? noun.Many : pickNoun
          )}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: textChoices ? 8 : 10 }}>
          {textChoices ? range.swatches.map((s, i) => (
            <button
              key={`${s.colour}-${i}`}
              type="button"
              onClick={() => { setSelected(i); setPicked(true); }}
              aria-pressed={i === selected}
              style={{
                padding: "9px 14px",
                borderRadius: 10,
                cursor: "pointer",
                background: i === selected ? "var(--accent)" : "#fff",
                color: i === selected ? "#fff" : "#3a4750",
                border: i === selected ? "1px solid var(--accent)" : "1px solid var(--line)",
                fontSize: 13.5,
                fontWeight: 600,
              }}
            >
              {s.colour}
            </button>
          )) : range.swatches.map((s, i) => (
            <button
              key={`${s.colour}-${i}`}
              type="button"
              // Keep the Tile / See-it-installed view when switching colours -
              // so browsing "installed" across the range stays in that view.
              onClick={() => { setSelected(i); setPicked(true); }}
              // Stock status is trade-only - never reveal "order in" on the public storefront.
              title={`${s.colour}${showAvailability && s.availability === "out" ? " (order in)" : ""}`}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                padding: 6,
                borderRadius: 12,
                cursor: "pointer",
                background: "#fff",
                border: i === selected ? "2px solid var(--accent)" : "1px solid var(--line)",
                width: 84,
              }}
            >
              <span
                style={{
                  width: 68,
                  height: 52,
                  borderRadius: 8,
                  overflow: "hidden",
                  background: s.swatchHex || "#e7e2d6",
                  display: "block",
                  opacity: showAvailability && s.availability === "out" ? 0.55 : 1,
                }}
              >
                {s.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.image} alt={imageAlt(range, { swatch: s, kind: "swatch" })} loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                )}
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#3a4750",
                  maxWidth: 72,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {s.colour}
              </span>
            </button>
          ))}
        </div>
        {swatch?.description && (
          <p style={{ marginTop: 10, fontSize: 13.5, color: "#5a6067", lineHeight: 1.6 }}>{swatch.description}</p>
        )}
      </div>
    );

  return (
    <div>
      {/* breadcrumbs */}
      <nav style={{ fontSize: 13, color: "#8a8577", marginBottom: 18 }} aria-label="Breadcrumb">
        <Link href={shopBase} style={{ color: "inherit", textDecoration: "none" }}>
          {shopLabel}
        </Link>
        {deptLabel && deptSlug && (
          <>
            <span style={{ margin: "0 8px" }}>/</span>
            <Link href={`${shopBase}/${deptSlug}`} style={{ color: "inherit", textDecoration: "none" }}>
              {deptLabel}
            </Link>
          </>
        )}
        {/* Marquis basins / mirrors: link up to the brand page (public site only) */}
        {range.slug.startsWith("marquis-") && !shopBase.startsWith("/trade") && (
          <>
            <span style={{ margin: "0 8px" }}>/</span>
            <Link href="/brands/marquis" style={{ color: "inherit", textDecoration: "none" }}>
              Marquis
            </Link>
          </>
        )}
        <span style={{ margin: "0 8px" }}>/</span>
        <span style={{ color: "var(--ink)", fontWeight: 600 }}>{range.name}</span>
      </nav>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 7fr) minmax(0, 5fr)",
          gap: 44,
          alignItems: "start",
        }}
        className="ow-product-grid"
      >
        {/* gallery */}
        <div style={{ position: "sticky", top: 110 }} className="ow-product-gallery">
          <div
            style={{
              position: "relative",
              // Tiling-supply photos are square scenes with the pack near the bottom; 4:3 cut it off.
              aspectRatio: isSupply ? "1 / 1" : "4 / 3",
              borderRadius: 22,
              overflow: "hidden",
              // White so transparent product PNGs (many ABI hardware/tapware
              // finishes) sit on white like in OnBase, not a beige placeholder.
              background: "#fff",
              border: "1px solid var(--line)",
            }}
          >
            {displayMain ? (
              <>
                <Image
                  src={displayMain}
                  onClick={() => setZoom(true)}
                  alt={
                    view === "room" && installed
                      ? `${range.name} shown installed - AI-generated illustration, actual product varies`
                      : `${range.name} - colour, scale and finish vary from the image`
                  }
                  fill
                  sizes="(max-width: 900px) 100vw, 58vw"
                  style={{ objectFit: "cover", cursor: "zoom-in" }}
                />
                <span aria-hidden style={{ position: "absolute", top: 12, right: 12, display: "grid", placeItems: "center", width: 34, height: 34, borderRadius: 999, background: "rgba(255,255,255,.9)", color: "var(--ink)", boxShadow: "0 4px 14px -4px rgba(16,28,30,.45)", pointerEvents: "none" }}>
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3M11 8v6M8 11h6" />
                  </svg>
                </span>
              </>
            ) : (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "grid",
                  placeItems: "center",
                  background: swatch?.swatchHex || "#e7e2d6",
                  color: "rgba(32,48,58,.45)",
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                Photos coming soon
              </div>
            )}
            {installed && (
              <div
                style={{
                  position: "absolute",
                  left: 12,
                  bottom: 12,
                  display: "flex",
                  gap: 4,
                  padding: 4,
                  borderRadius: 999,
                  background: "rgba(20,38,42,.72)",
                  backdropFilter: "blur(6px)",
                  WebkitBackdropFilter: "blur(6px)",
                }}
              >
                {(["tile", "room"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setView(mode)}
                    style={{
                      appearance: "none",
                      border: "none",
                      cursor: "pointer",
                      borderRadius: 999,
                      padding: "6px 13px",
                      fontSize: 12,
                      fontWeight: 700,
                      fontFamily: "inherit",
                      color: view === mode ? "var(--ink)" : "#fff",
                      background: view === mode ? "#fff" : "transparent",
                      transition: "all .2s ease",
                    }}
                  >
                    {mode === "tile" ? productViewLabel(range.department) : "See it installed"}
                  </button>
                ))}
              </div>
            )}
            {watermarked && <Watermark />}
          </div>
          {renderOptions(16, "ow-options-mobile")}
          {sizes && <AvailableSizes items={sizes} marginTop={16} className="ow-options-mobile" />}
        </div>

        {/* identity + options */}
        <div>
          {catLabels.length > 0 && (
            <p
              style={{
                margin: "0 0 8px",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: ".14em",
                textTransform: "uppercase",
                color: "var(--accent2)",
              }}
            >
              {catLabels.join(" · ")}
            </p>
          )}
          <h1
            style={{
              fontFamily: "var(--font-archivo)",
              fontWeight: 800,
              fontSize: "clamp(28px,3.4vw,42px)",
              letterSpacing: "-.02em",
              margin: 0,
              lineHeight: 1.05,
            }}
          >
            {range.name}
          </h1>

          {/* Installation products (adhesive, grout) can go live before prices are set. */}
          {priceOnRequest && (
            <p style={{ margin: "14px 0 0", fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 20, color: "var(--ink)" }}>
              Price on request
              <span style={{ display: "block", fontFamily: "inherit", fontWeight: 500, fontSize: 13, color: "#8a8577", marginTop: 4 }}>Ask us, or add it to your cart and send it as a quote request, and we will come back to you with a price.</span>
            </p>
          )}
          {(showAvailability || price != null || (special && (special.price != null || special.was != null))) && (
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14, flexWrap: "wrap" }}>
            {showAvailability && (
              <AvailabilityPill availability={swatch?.availability ?? range.availability} size="md" />
            )}
            {special && special.price != null ? (
              <span style={{ display: "inline-flex", alignItems: "baseline", gap: 9 }}>
                <span style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 26, color: "var(--accent)" }}>
                  ${special.price.toFixed(2)}
                  <span style={{ fontSize: 15, fontWeight: 700 }}>{priceUnitSuffix(range.unit)}</span>
                </span>
                {(special.was ?? price) != null && (
                  <span style={{ textDecoration: "line-through", color: "#8a8577", fontWeight: 600, fontSize: 16 }}>
                    ${(special.was ?? price)!.toFixed(2)}
                  </span>
                )}
                <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".1em", color: "var(--accent)" }}>SPECIAL</span>
              </span>
            ) : price != null ? (
              <span style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 26, color: "var(--ink)" }}>
                ${price.toFixed(2)}
                <span style={{ fontSize: 15, fontWeight: 700, color: "#5a6067" }}>{priceUnitSuffix(range.unit)}</span>
              </span>
            ) : null}
          </div>
          )}
          {/* The smallest amount you can buy, priced as checkout charges it (Google Shopping lists this price). */}
          {!renderActions && (() => {
            const shown = special?.price ?? price;
            const label = soldUnitLabel(swatch?.unit ?? range.unit, soldUnitQty(swatch));
            return shown != null && label ? (
              <p style={{ margin: "6px 0 0", fontSize: 14, fontWeight: 700, color: "#3a4750" }}>
                ${checkoutPrice(shown, soldUnitQty(swatch)).toFixed(2)} {label}
              </p>
            ) : null;
          })()}
          {((special && special.price != null) || price != null) && (
            <p style={{ margin: "6px 0 0", fontSize: 12, color: "#9a9488" }}>Price includes GST. Supply only. Free pickup from our Baringa showroom (usually ready in 1 to 5 business days), or delivery worked out at checkout.</p>
          )}

          {/* Adhesive: m² one bag/pail covers (drives the bag estimate in the cart). */}
          {isInstall && range.coverageM2 != null && range.coverageM2 > 0 && (
            <p style={{ marginTop: 12, fontSize: 13.5, color: "#5a6067" }}>
              Each {range.unit || "unit"} covers about <strong>{range.coverageM2} m²</strong> ({range.categories.includes("adhesives") ? "the trowel size changes this, see Coverage below" : "see the data sheet for your job"}). Add it to your quote with your area and we will work out how many you need.
            </p>
          )}
          {/* Per-sheet goods (mosaics): help the shopper size the job in m². */}
          {!isInstall && range.coverageM2 != null && range.coverageM2 > 0 && (
            <p style={{ marginTop: 12, fontSize: 13.5, color: "#5a6067" }}>
              Sold per sheet · about <strong>{Math.round(1 / range.coverageM2)}</strong> sheets per m² ({range.coverageM2} m² per sheet)
            </p>
          )}

          {/* Colours straight after name + price, so they're visible without scrolling. */}
          {renderOptions(22, "ow-options-desktop")}
          {sizes && <AvailableSizes items={sizes} marginTop={20} className="ow-options-desktop" />}

          {range.description && (
            <p style={{ marginTop: 22, fontSize: 15.5, lineHeight: 1.7, color: "#3a4750" }}>{range.description}</p>
          )}
          {range.department === "trims" && (
            <p style={{ marginTop: 10, fontSize: 14 }}>
              <Link href="/blog/tile-trims-guide" style={{ color: "var(--accent)", fontWeight: 600 }}>New to trims? Read our guide to sizes, finishes and grades →</Link>
            </p>
          )}
          {range.categories.includes("spacers-levelling") && range.slug !== "tile-wedges" && (
            <p style={{ marginTop: 10, fontSize: 14 }}>
              <Link href={`/clip-and-spacer-calculator${spacerJoint ? `?joint=${spacerJoint}` : ""}`} style={{ color: "var(--accent)", fontWeight: 600 }}>How many do I need? Use our clip and spacer calculator →</Link>
            </p>
          )}

          {/* CTAs - the trade portal swaps in its price + add-to-order block. */}
          {renderActions ? (
            renderActions({ range, swatch, selectedIndex: selected })
          ) : (
            <>
              {/* Primary action + Save together, then the secondary buttons below. */}
              <div style={{ display: "flex", gap: 12, marginTop: 32, flexWrap: "wrap", alignItems: "center" }}>
                <Link
                  href={`/contact?product=${encodeURIComponent(range.name)}`}
                  style={{
                    textDecoration: "none",
                    background: "var(--accent)",
                    color: "#fff6ee",
                    fontWeight: 700,
                    fontSize: 15,
                    padding: "14px 26px",
                    borderRadius: 99,
                  }}
                >
                  Enquire about {range.swatches.length > 1 ? "this range" : "this product"} →
                </Link>
                <SaveButton variant="inline" item={{ href: `/product/${range.slug}`, name: range.name, colour: swatch?.colour, image: main ?? undefined }} />
              </div>
              <div style={{ marginTop: 12 }}>
                <AddToQuoteButton item={{
                  kind: "standard", href: `/product/${range.slug}`, name: range.name, colour: swatch?.colour ?? null, image: main ?? null, rangeId: range.id,
                  unit: swatch?.unit ?? range.unit ?? "m2", boxQuantity: swatch?.boxQuantity ?? 1, coverageM2: swatch?.coverageM2 ?? range.coverageM2 ?? null,
                  unitPrice: swatch?.special?.price ?? range.special?.price ?? swatch?.price ?? range.price ?? null,
                  quantity: swatch?.boxQuantity ?? 1,
                }} />
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
                <Link
                  href="/book"
                  style={{
                    textDecoration: "none",
                    background: "#fff",
                    color: "var(--ink)",
                    fontWeight: 700,
                    fontSize: 15,
                    padding: "14px 26px",
                    borderRadius: 99,
                    border: "1px solid var(--line)",
                  }}
                >
                  See it in the showroom
                </Link>
                <Link
                  href={`/brochure/${familySlug(range)}`}
                  style={{
                    textDecoration: "none",
                    background: "#fff",
                    color: "var(--ink)",
                    fontWeight: 700,
                    fontSize: 15,
                    padding: "14px 26px",
                    borderRadius: 99,
                    border: "1px solid var(--line)",
                  }}
                >
                  Download brochure ↓
                </Link>
              </div>
              <p style={{ marginTop: 14, fontSize: 12.5, color: "#8a8577" }}>
                Call or drop in to the Baringa showroom and we will have it ready to view.
              </p>
            </>
          )}

          {/* Imagery disclosure: last, under the buttons (Reagan 2026-11-12: the least important
              part of the page), on desktop and mobile alike. */}
          <ProductDisclosure department={range.department} categories={range.categories} />
        </div>
      </div>

      {/* Technical data first - it's the more important information - then pairings. */}
      {specsSlot}

      {/* Customer reviews sit directly under the statistics/specs. */}
      {reviewsSlot}

      {pairs && pairs.length > 0 && (
        <section style={{ marginTop: 56 }}>
          <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 22, letterSpacing: "-.02em", margin: "0 0 4px" }}>
            Pairs well with
          </h2>
          <p style={{ color: "#8a8577", fontSize: 14, margin: "0 0 22px" }}>
            Matched to your {swatch?.colour ?? "selection"} - the same range shows this colour, others a tone or finish that complements it.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 18 }}>
            {pairs.map(({ range: pr, reason }) => {
              const ps = pairSwatch(pr, swatch);
              if (!ps) return null;
              return (
                <div key={pr.id}>
                  <div style={{ marginBottom: 8 }}>
                    <span
                      style={{
                        display: "inline-block", fontSize: 11.5, fontWeight: 700, letterSpacing: ".02em",
                        textTransform: "uppercase", padding: "4px 10px", borderRadius: 99,
                        background: "color-mix(in oklab, var(--accent) 13%, transparent)", color: "var(--accent)",
                      }}
                    >
                      {reason}
                    </span>
                  </div>
                  <ColourwayCard range={pr} swatch={ps} productBase={productBase} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Zoom lightbox for the main image (tile or "see it installed"). */}
      {zoom && displayMain && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${range.name} enlarged`}
          onClick={() => setZoom(false)}
          style={{ position: "fixed", inset: 0, zIndex: 300, background: "rgba(14,20,22,.93)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, cursor: "zoom-out" }}
        >
          <button type="button" onClick={() => setZoom(false)} aria-label="Close" style={{ position: "fixed", top: 18, right: 18, zIndex: 310, display: "grid", placeItems: "center", width: 44, height: 44, borderRadius: 999, border: "1px solid rgba(246,241,232,.28)", background: "rgba(20,26,28,.55)", color: "#F6F1E8", cursor: "pointer" }}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={displayMain} alt={range.name} onClick={(e) => e.stopPropagation()} style={{ maxWidth: "94vw", maxHeight: "88vh", objectFit: "contain", borderRadius: 12, boxShadow: "0 30px 80px -30px rgba(0,0,0,.7)", display: "block", cursor: "default" }} />
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .ow-product-grid { grid-template-columns: 1fr !important; }
          .ow-product-gallery { position: static !important; }
          .ow-options-desktop { display: none !important; }
        }
        @media (min-width: 901px) {
          .ow-options-mobile { display: none !important; }
        }
      `}</style>
    </div>
  );
}
