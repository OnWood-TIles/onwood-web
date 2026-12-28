import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import type { Availability, ShopMenuDept, Swatch, WebsiteRange } from "../../../lib/onbase/client";
import { imageAlt } from "../../../lib/alt";
import SaveButton from "../wishlist/SaveButton";
import { SUPPLY } from "./quickPick";
import { choiceNoun } from "../../../lib/choiceNoun";

// Shared building blocks for the shop (server-safe, no client hooks).

// Corner ♡ save chip for a product card image (client island inside these
// server-rendered cards). Stops the click from navigating the card's Link.
const saveOverlay: CSSProperties = { position: "absolute", top: 10, right: 10, zIndex: 3 };

export function AvailabilityPill({ availability, size = "sm" }: { availability: Availability; size?: "sm" | "md" }) {
  const conf =
    availability === "in_stock"
      ? { label: "In stock", dot: "#1f7a54", bg: "rgba(31,122,84,.1)", ink: "#1f7a54" }
      : availability === "low"
        ? { label: "Low stock", dot: "#b7791f", bg: "rgba(183,121,31,.12)", ink: "#96621a" }
        : { label: "Order in", dot: "#8a8577", bg: "rgba(32,48,58,.07)", ink: "#5a6067" };
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: size === "md" ? "6px 12px" : "3px 9px",
        borderRadius: 99,
        background: conf.bg,
        color: conf.ink,
        fontSize: size === "md" ? 13 : 11.5,
        fontWeight: 700,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: conf.dot }} />
      {conf.label}
    </span>
  );
}

// A static row of stars for a rating (whole or fractional). Server-safe. Uses a
// clipped overlay so half/partial ratings render precisely. `label` sets the
// accessible name (e.g. "Rated 4.5 out of 5").
export function Stars({ value, size = 18, label }: { value: number; size?: number; label?: string }) {
  const pct = `${Math.max(0, Math.min(5, value)) / 5 * 100}%`;
  const Row = ({ fill }: { fill: string }) => (
    <span aria-hidden style={{ display: "inline-flex", gap: 2 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" width={size} height={size} style={{ display: "block" }}>
          <path
            d="M12 2.6l2.7 5.9 6.3.7-4.7 4.3 1.3 6.3L12 17l-5.6 2.8 1.3-6.3L3 9.2l6.3-.7z"
            fill={fill}
          />
        </svg>
      ))}
    </span>
  );
  return (
    <span
      role="img"
      aria-label={label ?? `Rated ${value.toFixed(1)} out of 5`}
      style={{ position: "relative", display: "inline-block", lineHeight: 0 }}
    >
      <Row fill="#e2ddd0" />
      <span style={{ position: "absolute", top: 0, left: 0, width: pct, overflow: "hidden", whiteSpace: "nowrap" }}>
        <Row fill="#e6a52c" />
      </span>
    </span>
  );
}

// Price unit suffix so a bare "$29.90" reads as "$29.90/m²" (or " each"). Empty
// when the unit is unknown, so we never guess a wrong unit.
export function priceUnitSuffix(u?: string | null): string {
  if (u == null || u === "") return "";
  if (u === "Per Unit" || u === "each") return " each";
  if (u === "m2") return "/m²";
  if (u === "LM") return "/lm";
  return `/${u}`;
}

// Products with options (made-to-order builds, e.g. vanities) look like one fixed
// item in a photo, so the card says they can be built your way. Only departments
// where the build really is open (a basin with a colour choice isn't "fully" anything).
const CUSTOMISABLE_DEPTS = new Set(["vanities", "bathroom-storage"]);
export const isCustomisable = (r: { priceFrom?: boolean; department?: string | null }) => !!r.priceFrom && CUSTOMISABLE_DEPTS.has(r.department ?? "");
// Top-left so it doesn't cover the product (the save heart is top-right); drops below a special badge.
export function CustomisableBadge({ below = false }: { below?: boolean }) {
  return (
    <div style={{ position: "absolute", left: 10, top: below ? 48 : 10, pointerEvents: "none" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 11px", borderRadius: 99, background: "rgba(255,250,243,.94)", color: "var(--ink)", fontSize: 12, fontWeight: 800, letterSpacing: ".01em", boxShadow: "0 2px 8px rgba(20,20,20,.22)" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" /></svg>
        Fully customisable
      </span>
    </div>
  );
}

export function SpecialBadge({ special, unit }: { special: { price: number | null; was: number | null }; unit?: string | null }) {
  // Sits over the thumbnail, so it uses a SOLID accent ground + cream text (not a
  // translucent tint) to stay legible on any image behind it.
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        gap: 7,
        padding: "4px 11px",
        borderRadius: 99,
        background: "var(--accent)",
        color: "#fff6ee",
        fontSize: 12,
        fontWeight: 800,
        boxShadow: "0 2px 8px rgba(20,20,20,.25)",
      }}
    >
      SPECIAL
      {special.price != null && <span style={{ fontSize: 13 }}>${special.price.toFixed(2)}{priceUnitSuffix(unit)}</span>}
      {special.was != null && (
        <span style={{ textDecoration: "line-through", opacity: 0.72, fontWeight: 600, fontSize: 11.5 }}>
          ${special.was.toFixed(2)}
        </span>
      )}
    </span>
  );
}

// How many DISTINCT standard prices sit across a range's colourways - drives the
// "from $X" prefix (a range whose members are all the same price shows a flat price).
export function distinctSwatchPrices(range: WebsiteRange): number {
  return new Set(range.swatches.map((s) => s.price).filter((x): x is number => x != null)).size;
}

// The customer-facing price. A special wins (sale price in accent + a struck "was",
// falling back to the standard price as the "was" so the saving always reads). Else
// the standard retail price (GST incl.). Renders nothing when there is no price
// (hidden in OnBase, or no cost on file). `from` prefixes "from" for multi-price ranges.
export function PriceTag({
  price,
  special,
  unit,
  from = false,
  size = "sm",
}: {
  price?: number | null;
  special?: { price: number | null; was: number | null } | null;
  unit?: string | null;
  from?: boolean;
  size?: "sm" | "lg";
}) {
  const big = size === "lg";
  const num: React.CSSProperties = { fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: big ? 26 : 16, letterSpacing: "-.01em" };
  if (special?.price != null) {
    const was = special.was ?? price;
    return (
      <span style={{ display: "inline-flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
        <span style={{ ...num, color: "var(--accent)" }}>${special.price.toFixed(2)}{priceUnitSuffix(unit)}</span>
        {was != null && (
          <span style={{ textDecoration: "line-through", color: "#a8a294", fontWeight: 600, fontSize: big ? 15 : 12.5 }}>${was.toFixed(2)}</span>
        )}
      </span>
    );
  }
  if (price == null) return null;
  return (
    <span style={{ display: "inline-flex", alignItems: "baseline", gap: 6 }}>
      {from && <span style={{ fontSize: big ? 12.5 : 11, fontWeight: 700, color: "#8a8577", textTransform: "uppercase", letterSpacing: ".08em" }}>from</span>}
      <span style={{ ...num, color: "var(--ink)" }}>${price.toFixed(2)}{priceUnitSuffix(unit)}</span>
    </span>
  );
}

// Brand watermark overlaid on a product photo when the product opts in (OnBase
// Website tab). Deliberately GHOSTLY (low opacity + soft shadow) so it brands
// without dominating. Non-interactive. `mode` handles the card cross-fade:
//   "static" - always visible (product page, or a card with no room shot)
//   "yield"  - visible, fades OUT on card hover (primary WM stepping aside for
//              the installed image)
//   "room"   - hidden, fades IN on card hover (watermarks the installed image)
export function Watermark({ mode = "static" }: { mode?: "static" | "yield" | "room" }) {
  const cls = mode === "yield" ? "ow-wm ow-wm-yield" : mode === "room" ? "ow-wm ow-wm-room" : "ow-wm";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/onwood-logo-white-sm.png"
      alt=""
      aria-hidden
      loading="lazy"
      className={cls}
      style={{
        position: "absolute",
        right: "4%",
        bottom: "4.5%",
        width: "30%",
        maxWidth: 140,
        minWidth: 74,
        // Soft shadow only - just enough to read on light images without a hard edge.
        filter: "drop-shadow(0 1px 4px rgba(0,0,0,.35))",
        pointerEvents: "none",
        userSelect: "none",
        zIndex: 2,
      }}
    />
  );
}

// A range card for the shop grids: hero image (or swatch fallback), name,
// colour count + availability. Whole card links to the product page.
// categoryLabels maps category slugs -> display labels (from the taxonomy).
export function RangeCard({ range, productBase = "/product", roomFirst = false }: { range: WebsiteRange; categoryLabels?: Record<string, string>; productBase?: string; roomFirst?: boolean }) {
  const image = range.heroImage || range.swatches.find((s) => s.image)?.image || null;
  // Hover reveals the LEAD colour's "see it installed" room shot (swatches are
  // lead-first) so it always matches the hero, never another colour's room.
  // Products without colours (vanities, mirrors) hover to their second gallery photo.
  const roomShot = range.swatches[0]?.installedImage || (!range.swatches.length ? range.images?.[1] : null) || null;
  // roomFirst (homepage "on trend" strip): the room shot IS the card, with the
  // lead colour's tile inset in the corner; hover swaps to the product photo.
  const room = roomFirst && !!roomShot && !!image;
  // run through /api/tile so the white studio border is trimmed off and the
  // tile fills the little square (narrow tiles otherwise float in white)
  const insetSrc = range.swatches[0]?.image || image;
  // (&w=480: the inset is a 58-76 px square, so a 480 px copy still covers it sharply on a 3x phone, even
  // for a 1:2 tile cropped square; the default is 700)
  const insetImg = insetSrc?.startsWith("https://") ? `/api/tile?u=${encodeURIComponent(insetSrc)}&w=480` : insetSrc;
  const colourCount = range.swatches.length;
  // Colour chips: the colour variations, or for trims / wastes / shavers the finishes in the product's
  // options (Reagan 2026-11-16: "Colour options" on the trims page like the tiles). Labelled colours,
  // not options; a single-colour supply line or an options product with nothing to show says nothing.
  const oc = colourCount > 1 ? null : range.optionColours ?? null;
  // Sizes / packs with no photo of their own (clip joint widths) show the count only, e.g. "4 joint widths".
  const chips: { colour: string; image?: string | null; swatchHex?: string | null }[] = oc ? oc.chips : colourCount > 1 && range.swatches.some((s) => s.image || s.swatchHex) ? range.swatches : [];
  const chipCount = oc ? oc.count : colourCount;
  const noun = choiceNoun(range.variationLabel);
  const chipLabel = isCustomisable(range) ? "Build it your way" : chipCount > 1 ? `${chipCount} ${noun.many}` : !range.priceFrom && !SUPPLY.has(range.department ?? "") ? "1 colour" : "";
  return (
    <Link
      href={`${productBase}/${range.slug}`}
      style={{
        display: "block",
        textDecoration: "none",
        color: "inherit",
        borderRadius: 18,
        overflow: "hidden",
        background: "#fff",
        border: "1px solid var(--line)",
        boxShadow: "0 10px 30px -18px rgba(32,48,58,.25)",
        transition: "transform .25s ease, box-shadow .25s ease",
      }}
      className="ow-range-card"
    >
      <div style={{ position: "relative", aspectRatio: "4 / 3", background: "#fff", overflow: "hidden" }}>
        {room ? (
          <>
            <Image
              src={roomShot!}
              alt={imageAlt(range, { kind: "installed", swatch: range.swatches[0] })}
              fill
              loading="lazy"
              sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 400px"
              style={{ objectFit: "cover" }}
            />
            {insetImg && (
              <div className="ow-tile-inset" aria-hidden="true">
                <Image src={insetImg} alt="" fill loading="lazy" sizes="76px" unoptimized style={{ objectFit: "cover" }} />
              </div>
            )}
            <Image
              src={image!}
              alt={imageAlt(range, { kind: "primary" })}
              fill
              loading="lazy"
              sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 400px"
              className="ow-tile-reveal"
              style={{ objectFit: "cover", background: "#fff" }}
            />
          </>
        ) : image ? (
          <Image
            src={image}
            alt={imageAlt(range, { kind: "primary" })}
            fill
            loading="lazy"
            sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 300px"
            style={{ objectFit: "cover" }}
          />
        ) : (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              gridTemplateColumns: `repeat(${Math.min(3, Math.max(1, colourCount))}, 1fr)`,
            }}
          >
            {range.swatches.slice(0, 3).map((s, i) => (
              <div key={i} style={{ background: s.swatchHex || "#d8d3c7" }} />
            ))}
          </div>
        )}
        {roomShot && !room && (
          <Image
            src={roomShot}
            alt={imageAlt(range, { kind: "installed", swatch: range.swatches[0] })}
            fill
            loading="lazy"
            sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 300px"
            className="ow-room-shot"
            style={{ objectFit: "cover" }}
          />
        )}
        {room ? (
          <>
            {range.watermarkSecondary && <Watermark mode="yield" />}
            {range.watermarkPrimary && <Watermark mode="room" />}
          </>
        ) : (
          <>
            {range.watermarkPrimary && <Watermark mode={roomShot ? "yield" : "static"} />}
            {range.watermarkSecondary && roomShot && <Watermark mode="room" />}
          </>
        )}
        {range.special && (
          <div style={{ position: "absolute", top: 10, left: 10 }}>
            <SpecialBadge special={range.special} unit={range.unit} />
          </div>
        )}
        {isCustomisable(range) && <CustomisableBadge below={!!range.special} />}
        <div style={saveOverlay}>
          <SaveButton item={{ href: `${productBase}/${range.slug}`, name: range.name, image: image ?? undefined }} />
        </div>
      </div>
      <div style={{ padding: "14px 16px 16px" }}>
        {/* Full name shown in full (wraps) at a uniform, slightly smaller size so
            even the longest product name stays readable. No availability pill. */}
        <h3
          style={{
            margin: 0,
            fontFamily: "var(--font-archivo)",
            fontWeight: 800,
            fontSize: 15,
            letterSpacing: "-.01em",
            lineHeight: 1.25,
          }}
        >
          {range.name}
        </h3>
        <div style={{ margin: "8px 0 0", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {chipLabel && <span style={{ fontSize: 13, color: "#8a8577" }}>{chipLabel}</span>}
          {/* Colour thumbnails - a quick visual that a product comes in colours (its variations, or the
              finishes in its options). Capped + lazy so the grid stays fast; falls back to a hex dot. */}
          {chips.length > 1 && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              {chips.slice(0, 5).map((s, i) =>
                s.image ? (
                  <Image
                    key={i}
                    src={s.image}
                    alt={`${range.name} in ${s.colour}`}
                    loading="lazy"
                    width={22}
                    height={22}
                    title={s.colour}
                    unoptimized={s.image.startsWith("data:")}
                    style={{ width: 22, height: 22, borderRadius: 5, objectFit: "cover", border: "1px solid var(--line)", display: "block" }}
                  />
                ) : (
                  <span
                    key={i}
                    title={s.colour}
                    style={{ width: 22, height: 22, borderRadius: 5, background: s.swatchHex || "#d8d3c7", border: "1px solid var(--line)", display: "block" }}
                  />
                ),
              )}
              {chipCount > 5 && (
                <span style={{ fontSize: 11, fontWeight: 700, color: "#8a8577" }}>+{chipCount - 5}</span>
              )}
            </span>
          )}
        </div>
        {(range.special?.price != null || range.price != null) && (
          <div style={{ marginTop: 10 }}>
            <PriceTag price={range.price} special={range.special} unit={range.unit} from={!!range.priceFrom || distinctSwatchPrices(range) > 1} />
          </div>
        )}
      </div>
    </Link>
  );
}

// One card per COLOURWAY - the grid "explodes" into these when a colour
// filter is active, so a shopper filtering Beige sees every beige colourway
// as its own card (never hidden inside a range). Links straight to the
// product page with the colour pre-selected.
export function ColourwayCard({ range, swatch, productBase = "/product" }: { range: WebsiteRange; swatch: Swatch; productBase?: string }) {
  const image = swatch.image || range.heroImage || null;
  const roomShot = swatch.installedImage || null;
  const special = swatch.special ?? range.special ?? null;
  const href = `${productBase}/${swatch.slug || range.slug}?c=${encodeURIComponent(swatch.colour)}`;
  return (
    <Link
      href={href}
      style={{
        display: "block",
        textDecoration: "none",
        color: "inherit",
        borderRadius: 18,
        overflow: "hidden",
        background: "#fff",
        border: "1px solid var(--line)",
        boxShadow: "0 10px 30px -18px rgba(32,48,58,.25)",
        transition: "transform .25s ease, box-shadow .25s ease",
      }}
      className="ow-range-card"
    >
      <div style={{ position: "relative", aspectRatio: "4 / 3", background: "#fff", overflow: "hidden" }}>
        {image ? (
          <Image
            src={image}
            alt={imageAlt(range, { kind: "primary", swatch })}
            fill
            loading="lazy"
            sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 300px"
            style={{ objectFit: "cover" }}
          />
        ) : (
          <div style={{ position: "absolute", inset: 0, background: swatch.swatchHex || "#d8d3c7" }} />
        )}
        {roomShot && (
          <Image
            src={roomShot}
            alt={imageAlt(range, { kind: "installed", swatch })}
            fill
            loading="lazy"
            sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 300px"
            className="ow-room-shot"
            style={{ objectFit: "cover" }}
          />
        )}
        {(swatch.watermarkPrimary ?? range.watermarkPrimary) && <Watermark mode={roomShot ? "yield" : "static"} />}
        {(swatch.watermarkSecondary ?? range.watermarkSecondary) && roomShot && <Watermark mode="room" />}
        {special && (
          <div style={{ position: "absolute", top: 10, left: 10 }}>
            <SpecialBadge special={special} unit={range.unit} />
          </div>
        )}
        {isCustomisable(range) && <CustomisableBadge below={!!special} />}
        <div style={saveOverlay}>
          <SaveButton item={{ href, name: range.name, colour: swatch.colour, image: image ?? undefined }} />
        </div>
      </div>
      <div style={{ padding: "14px 16px 16px" }}>
        {/* Full name shown in full (wraps) at a uniform, slightly smaller size. No availability pill. */}
        <h3
          style={{
            margin: 0,
            fontFamily: "var(--font-archivo)",
            fontWeight: 800,
            fontSize: 15,
            letterSpacing: "-.01em",
            lineHeight: 1.25,
          }}
        >
          {range.name}
        </h3>
        <p style={{ margin: "6px 0 0", fontSize: 13, color: "#8a8577", display: "flex", alignItems: "center", gap: 7 }}>
          {swatch.swatchHex && (
            <span style={{ width: 12, height: 12, borderRadius: "50%", background: swatch.swatchHex, border: "1px solid var(--line)", display: "inline-block" }} />
          )}
          {swatch.colour}
        </p>
        {(swatch.special?.price != null || range.special?.price != null || swatch.price != null || range.price != null) && (
          <div style={{ marginTop: 8 }}>
            <PriceTag price={swatch.price ?? range.price} special={swatch.special ?? range.special} unit={range.unit} from={!!range.priceFrom} />
          </div>
        )}
      </div>
    </Link>
  );
}

// ── Feature panels that break up the product grid (double-width) ──────────────
// An editorial "In focus" range: a big installed room shot + one line + "See the
// range". Dark ink ground so it stands apart from the white product cards. The
// whole panel links to the range. Spans 2 grid columns via `.ow-feature`.
export function InFocusPanel({ range, productBase = "/product", label = "In focus" }: { range: WebsiteRange; productBase?: string; label?: string }) {
  const room =
    range.swatches.find((s) => s.installedImage)?.installedImage ||
    range.heroImage ||
    range.swatches.find((s) => s.image)?.image ||
    null;
  const line = (range.description || "").trim();
  return (
    <Link href={`${productBase}/${range.slug}`} className="ow-feature ow-featurecard" style={{ textDecoration: "none", color: "#fff6ee", background: "var(--sea)", borderRadius: 18, overflow: "hidden", border: "1px solid var(--line)", display: "flex", minHeight: 250 }}>
      <div className="ow-featureimg" style={{ position: "relative", flex: "1 1 46%", minWidth: 130, overflow: "hidden" }}>
        {room ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={room} alt={imageAlt(range, { kind: "installed", swatch: range.swatches[0] })} loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        ) : (
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(140deg, var(--accent), var(--accent2))" }} />
        )}
      </div>
      <div style={{ flex: "1 1 54%", minWidth: 190, padding: "22px 24px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "#d7f0f4" }}>{label}</span>
        <span style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(20px,2.2vw,26px)", letterSpacing: "-.02em", lineHeight: 1.1 }}>{range.name}</span>
        {line && <span style={{ fontSize: 14, lineHeight: 1.55, color: "rgba(255,246,238,.72)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{line}</span>}
        <span style={{ marginTop: 6, display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: 14, color: "#fff6ee" }}>See the range <span aria-hidden>→</span></span>
      </div>
    </Link>
  );
}

// A "Special" feature: same footprint, terracotta ground, leads with the price.
export function SpecialsPanel({ range, productBase = "/product" }: { range: WebsiteRange; productBase?: string }) {
  const special = range.special || range.swatches.map((s) => s.special).find(Boolean) || null;
  const img =
    range.swatches.find((s) => s.installedImage)?.installedImage ||
    range.heroImage ||
    range.swatches.find((s) => s.image)?.image ||
    null;
  return (
    <Link href={`${productBase}/${range.slug}`} className="ow-feature ow-featurecard" style={{ textDecoration: "none", color: "#fff6ee", background: "var(--accent)", borderRadius: 18, overflow: "hidden", border: "1px solid var(--line)", display: "flex", minHeight: 250 }}>
      <div style={{ flex: "1 1 54%", minWidth: 190, padding: "22px 24px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "#ffe9de" }}>On special</span>
        <span style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(20px,2.2vw,26px)", letterSpacing: "-.02em", lineHeight: 1.1 }}>{range.name}</span>
        {special?.price != null && (
          <span style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <span style={{ fontSize: 22, fontWeight: 800 }}>from ${special.price.toFixed(2)}{priceUnitSuffix(range.unit)}</span>
            {special.was != null && <span style={{ textDecoration: "line-through", opacity: 0.75, fontSize: 15 }}>${special.was.toFixed(2)}</span>}
          </span>
        )}
        <span style={{ marginTop: 6, display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: 14, background: "#fff6ee", color: "var(--accent)", padding: "9px 16px", borderRadius: 999, alignSelf: "flex-start" }}>See the range <span aria-hidden>→</span></span>
      </div>
      <div className="ow-featureimg" style={{ position: "relative", flex: "1 1 46%", minWidth: 130, overflow: "hidden" }}>
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={imageAlt(range, { kind: "installed", swatch: range.swatches[0] })} loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        ) : (
          <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,.12)" }} />
        )}
      </div>
    </Link>
  );
}

// "Pairs well with" - complementary products chosen by surface, tone and use
// (see lib/pairs.ts). Each card carries a short reason chip so the shopper can
// see WHY it was suggested. Renders nothing when there is nothing worth showing.
export function PairsWellWith({
  pairs,
  categoryLabels,
  productBase = "/product",
}: {
  pairs: { range: WebsiteRange; reason: string }[];
  categoryLabels?: Record<string, string>;
  /** Where the suggestion cards link - "/product" (public) or the trade base. */
  productBase?: string;
}) {
  if (!pairs.length) return null;
  return (
    <section style={{ marginTop: 66 }}>
      <h2
        style={{
          fontFamily: "var(--font-archivo)",
          fontWeight: 820,
          fontSize: "clamp(24px,3vw,30px)",
          letterSpacing: "-.015em",
          margin: "0 0 4px",
        }}
      >
        Pairs well with<span style={{ color: "var(--accent)" }}>.</span>
      </h2>
      <p style={{ color: "#8a8577", fontSize: 14, margin: "0 0 22px" }}>
        Chosen to complement what you are looking at - by surface, tone and where it is used.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 18 }}>
        {pairs.map(({ range, reason }) => (
          <div key={range.id}>
            <div style={{ marginBottom: 8 }}>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 11px",
                  borderRadius: 99,
                  fontSize: 11.5,
                  fontWeight: 700,
                  background: "color-mix(in oklab, var(--accent) 13%, transparent)",
                  color: "var(--accent)",
                }}
              >
                {reason}
              </span>
            </div>
            <RangeCard range={range} categoryLabels={categoryLabels} productBase={productBase} />
          </div>
        ))}
      </div>
    </section>
  );
}

// Full-width "Technical" spec panel (adapted from the Claude Design), on a
// terracotta ground instead of dark. Three hero stats pulled from the real
// specs, then the full spec list. No invented content (no PDF buttons/origin).
export function TechnicalSpecs({
  specs,
  material,
  documents,
}: {
  specs: { label: string; value: string }[];
  material?: string | null;
  documents?: { name: string; type: string | null; url: string; isExternal: boolean }[];
}) {
  if (!specs?.length && !documents?.length) return null;
  // Top 3 listed specs lead as hero stats; the rest sit below - no duplication.
  const hero = specs.slice(0, 3);
  const rest = specs.slice(3);

  const cream = "#fff6ee";
  const muted = "rgba(255,246,238,.6)";
  const line = "rgba(255,246,238,.18)";
  const eyebrow: CSSProperties = { fontSize: 11, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: muted };

  return (
    <section style={{ marginTop: 64 }}>
      <div
        style={{
          borderRadius: 24,
          padding: "clamp(26px,4vw,44px)",
          background: "color-mix(in oklab, var(--accent) 88%, #1a0d07)",
          color: cream,
        }}
      >
        <div style={eyebrow}>Technical{material ? ` · ${material}` : ""}</div>

        {hero.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24, marginTop: 26 }}>
            {hero.map((s, i) => (
              // Label ABOVE the value (Reagan 2026-11-12): a value that wraps onto two lines no longer
              // pushes its label out of line with the labels beside it.
              <div key={`hero-${i}`}>
                <div style={{ ...eyebrow, marginBottom: 8 }}>{s.label}</div>
                <div style={{ fontFamily: "var(--font-archivo)", fontWeight: 820, fontSize: "clamp(23px,2.9vw,37px)", letterSpacing: "-.02em", lineHeight: 1.08 }}>
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {rest.length > 0 && (
          <>
            <div style={{ height: 1, background: line, margin: "30px 0 26px" }} />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "2px 40px" }}>
              {rest.map((s, i) => (
                <div
                  key={`${s.label}-${i}`}
                  style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 14, padding: "11px 0", borderBottom: `1px solid ${line}` }}
                >
                  <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: muted, flexShrink: 0 }}>{s.label}</span>
                  <span style={{ fontSize: 14, fontWeight: 700, color: cream, textAlign: "right" }}>{s.value}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {documents && documents.length > 0 && (
          <>
            <div style={{ height: 1, background: line, margin: hero.length || rest.length ? "28px 0 22px" : "0 0 22px" }} />
            <div style={{ ...eyebrow, marginBottom: 14 }}>Downloads</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {documents.map((d, i) => {
                // Doc type is the headline (Care Guide / Installation Guide / Warranty); the
                // product/subject sits below. Falls back to the name when there is no useful type.
                const headline = d.type && d.type !== "Document" ? d.type : d.name;
                const sub = d.name && d.name !== headline ? d.name : null;
                return (
                <a
                  key={i}
                  href={d.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: "inline-flex", alignItems: "center", gap: 11, textDecoration: "none", color: cream, border: `1px solid ${line}`, borderRadius: 12, padding: "11px 15px", background: "rgba(255,246,238,.06)" }}
                >
                  <span style={{ display: "grid", placeItems: "center", width: 30, height: 30, borderRadius: 8, background: "rgba(255,246,238,.12)", flexShrink: 0 }}>
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke={cream} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 3v5h5" />
                      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    </svg>
                  </span>
                  <span>
                    <span style={{ display: "block", fontWeight: 700, fontSize: 13.5 }}>{headline}</span>
                    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: muted }}>
                      {sub ? `${sub} · ` : ""}{d.isExternal ? "Supplier ↗" : "Download ↓"}
                    </span>
                  </span>
                </a>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

// Hover/reveal CSS for the department tablets. Exported so any page rendering
// DepartmentTablet can drop it into a <style> block (shop + trade portal).
export const DEPT_TABLET_CSS = `
  .ow-dept { transition: transform .32s ease, box-shadow .32s ease; }
  .ow-dept:hover { transform: translateY(-6px); box-shadow: 0 30px 56px -26px rgba(32,48,58,.52); }
  .ow-dept-img { transition: transform .7s cubic-bezier(.2,.6,.2,1); }
  .ow-dept:hover .ow-dept-img { transform: scale(1.07); }
  .ow-dept-cta { transition: gap .25s ease, opacity .25s ease; opacity: .92; }
  .ow-dept:hover .ow-dept-cta { opacity: 1; gap: 12px; }
  .ow-dept-bar { transform: scaleX(0); transform-origin: left; transition: transform .4s cubic-bezier(.2,.6,.2,1); }
  .ow-dept:hover .ow-dept-bar { transform: scaleX(1); }
`;

// One department "tablet": full-bleed hero image (prefers an installed room shot
// for lifestyle appeal), a legibility scrim, the department name, a live product
// count, category hints and an Explore call-to-action. Links into the department.
// `basePath` lets the trade portal reuse it (links to /trade/catalogue/… instead
// of /shop/…) while looking identical to the public shop.
export function DepartmentTablet({
  dept,
  priority,
  basePath = "/shop",
}: {
  dept: ShopMenuDept;
  priority: boolean;
  basePath?: string;
}) {
  const img = dept.focusImage || dept.image;
  const cats = dept.categories.slice(0, 4);
  const countLabel = `${dept.count} ${dept.count === 1 ? "product" : "products"}`;

  return (
    <Link
      href={`${basePath}/${dept.slug}`}
      className="ow-dept"
      style={{
        display: "block",
        textDecoration: "none",
        color: "inherit",
        borderRadius: 22,
        overflow: "hidden",
        border: "1px solid var(--line)",
        background: "#efece5",
        boxShadow: "0 14px 36px -22px rgba(32,48,58,.4)",
      }}
    >
      <div style={{ position: "relative", aspectRatio: "4 / 5", overflow: "hidden" }}>
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt={dept.label}
            loading={priority ? "eager" : "lazy"}
            className="ow-dept-img"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        ) : (
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(140deg, var(--accent), var(--accent2))" }} />
        )}

        {/* accent reveal bar + legibility scrim */}
        <span className="ow-dept-bar" style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "var(--accent)", zIndex: 3 }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, rgba(14,20,24,.86) 0%, rgba(14,20,24,.30) 44%, rgba(14,20,24,0) 70%)",
          }}
        />

        {/* live count pill */}
        <span
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            padding: "5px 11px",
            borderRadius: 99,
            background: "rgba(255,246,238,.92)",
            color: "var(--ink)",
            fontSize: 11.5,
            fontWeight: 800,
            letterSpacing: ".01em",
            backdropFilter: "blur(4px)",
            WebkitBackdropFilter: "blur(4px)",
          }}
        >
          {countLabel}
        </span>

        {/* identity */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "24px 22px 20px", color: "#fff6ee" }}>
          <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "rgba(255,246,238,.72)" }}>
            Department
          </div>
          <h2
            style={{
              fontFamily: "var(--font-archivo)",
              fontWeight: 820,
              fontSize: "clamp(25px,2.5vw,32px)",
              letterSpacing: "-.02em",
              lineHeight: 1.05,
              margin: "5px 0 0",
            }}
          >
            {dept.label}
          </h2>

          {cats.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
              {cats.map((c) => (
                <span
                  key={c.slug}
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "3px 9px",
                    borderRadius: 99,
                    color: "#fff6ee",
                    background: "rgba(255,246,238,.16)",
                    border: "1px solid rgba(255,246,238,.24)",
                  }}
                >
                  {c.label}
                </span>
              ))}
            </div>
          )}

          <span
            className="ow-dept-cta"
            style={{ display: "inline-flex", alignItems: "center", gap: 7, marginTop: 14, fontWeight: 800, fontSize: 13.5 }}
          >
            Explore the range
            <span aria-hidden style={{ fontSize: 15 }}>→</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

export function EmptyCatalogue({ note }: { note?: string }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "72px 24px",
        borderRadius: 22,
        border: "1px dashed var(--line)",
        background: "color-mix(in oklab, var(--bg) 60%, #fff)",
      }}
    >
      <p style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 20, margin: 0 }}>
        The full range is landing soon
      </p>
      <p style={{ color: "#5a6067", fontSize: 14.5, maxWidth: 460, margin: "10px auto 0", lineHeight: 1.6 }}>
        {note ||
          "We are stocking the online catalogue right now. Visit the Baringa showroom to see everything in person, or check back shortly."}
      </p>
    </div>
  );
}
