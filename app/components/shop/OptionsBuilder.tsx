"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { WebsiteRange } from "../../../lib/onbase/client";
import {
  choicePrice, defaultSelection, describeOptions, drawMeta, groupShown, isAvailable, many, normalizeSelection, one, priceOptions,
  type OptionChoice, type OptionGroup, type OptionSelection, type ProductOptions,
} from "../../../lib/options";
import ProductActions from "./ProductActions";
import OptionsDrawing from "./OptionsDrawing";
import { DuluxNameInput, duluxPicked, findDulux, solidSwatch, useDulux } from "./dulux";
import { addressWithoutBuild, clearBuild, queryRecord, readBuild, saveBuild } from "./savedBuild";
import ResetBuildButton from "./ResetBuildButton";
import { money2, rrpEx, tradeEx, type TradeBuild } from "../../../lib/tradeBuild";
import TradeBuildActions from "../../trade/(app)/catalogue/TradeBuildActions";

// Customer price builder for any product with options (set up on the OnBase Pricing
// tab), e.g. a Marquis vanity range: one collapsible step per option group (picking
// a choice closes the step and opens the next), a live GST-inclusive total and the
// generated drawing. Choices that change the drawing (mounting, benchtop) show it;
// choices with photos (colours, basins, handles) open larger in a pop-up. A
// calculator only (no checkout): the build lives in the URL so it can be saved,
// shared or sent to us via "Enquire".

const fmtRrp = (n: number) => `$${n.toLocaleString("en-AU", { maximumFractionDigits: 0 })}`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function readQuery(o: ProductOptions, q: Record<string, string>): OptionSelection {
  const sel: OptionSelection = {};
  for (const g of o.groups) {
    const v = q[`o_${g.key}`];
    if (v == null) continue;
    sel[g.key] = g.type === "multi" ? v.split(",").filter(Boolean) : v;
  }
  return normalizeSelection(o, sel);
}

/** The build as URL params (o_<group>=choice), the same form the 3D builder uses. */
function toQuery(o: ProductOptions, sel: OptionSelection): string {
  const q = new URLSearchParams();
  for (const g of o.groups) {
    const v = sel[g.key];
    const s = Array.isArray(v) ? v.join(",") : v;
    if (s) q.set(`o_${g.key}`, s);
  }
  return q.toString();
}

/** Cheapest price that includes this choice ("from"). */
function choiceFrom(o: ProductOptions, g: OptionGroup, c: OptionChoice): number | null {
  const t = o.table;
  if (t?.groups.includes(g.key)) {
    const idx = t.groups.indexOf(g.key);
    const vals = Object.entries(t.cells).filter(([k, v]) => v != null && k.split("|")[idx] === c.key).map(([, v]) => v as number);
    return vals.length ? o.basePrice + Math.min(...vals) : null;
  }
  const p = choicePrice(c, {});
  return p == null ? null : o.basePrice + p;
}

/** Groups asked for this selection: skips a group with nothing on offer, or one only
 *  asked after another pick (e.g. the Dulux colour name once "Dulux colour match" is chosen). */
const visibleGroups = (o: ProductOptions, sel: OptionSelection) =>
  o.groups.filter((g) => groupShown(g, sel) && (g.type === "text" || g.choices.some((c) => isAvailable(o, g, c, sel))));

export default function OptionsBuilder({ range, query, trade }: { range: WebsiteRange; query: Record<string, string>; trade?: TradeBuild }) {
  const o = range.options!;
  // Trade portal: every price is their price ex GST (RRP less their %), not RRP inc GST.
  const fmt = (n: number) => (trade ? money2(tradeEx(n, trade.pct)) : fmtRrp(n));
  const [sel, setSel] = useState<OptionSelection>(() => readQuery(o, query));
  const [width, setWidth] = useState<number | null>(null);
  const [url, setUrl] = useState("");
  const [open, setOpen] = useState<string | null>(o.groups[0]?.key ?? null);
  const [popup, setPopup] = useState<string | null>(null);
  const scrollTo = useRef<string | null>(null);

  // A build saved in this browser comes back: always after the 3D builder (its buttons, or the
  // browser Back button, also when the page is restored from the back/forward cache), and on a
  // later visit that has no build in the URL. Runs before the URL sync below.
  useEffect(() => {
    const restore = (fresh: boolean) => {
      const s = readBuild(range.slug); if (!s) return;
      const hasBuild = [...new URLSearchParams(window.location.search).keys()].some((k) => k.startsWith("o_"));
      if (s.from3d || (fresh && !hasBuild)) { setSel(readQuery(o, queryRecord(s.q))); if (s.q) saveBuild(range.slug, s.q); else clearBuild(range.slug); }
    };
    restore(true);
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) restore(false); };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Coming back from the 3D builder (#vb-builder): land on the builder, ready to quote.
  // Runs before the URL sync below, which drops the hash.
  useEffect(() => {
    if (window.location.hash !== "#vb-builder") return;
    const t = setTimeout(() => document.getElementById("vb-builder")?.scrollIntoView({ block: "start" }), 300);
    return () => clearTimeout(t);
  }, []);

  // The starting build (a fresh visit, or "Reset build"): the same picks as a visit with no build
  // in the address. It is kept out of the address and the browser, so nothing old comes back.
  const startQ = useMemo(() => toQuery(o, defaultSelection(o)), [o]);
  const atStart = toQuery(o, sel) === startQ;

  useEffect(() => {
    const q = toQuery(o, sel);
    const next = `${window.location.pathname}?${q}`;
    setUrl(next); // links (quote, wishlist, enquiry) always carry the whole build
    if (q === startQ) {
      window.history.replaceState(null, "", addressWithoutBuild());
      clearBuild(range.slug);
      return;
    }
    window.history.replaceState(null, "", next);
    saveBuild(range.slug, q);
  }, [sel, o, startQ, range.slug]);

  // After a pick moves on to the next step, bring that step into view.
  useEffect(() => {
    if (!open || scrollTo.current !== open) return;
    scrollTo.current = null;
    document.getElementById(`vb-step-${open}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [open]);

  const priced = useMemo(() => priceOptions(o, sel), [o, sel]);
  const spec = describeOptions(o, sel);
  // A Dulux colour match named from the Dulux range paints the drawing in that colour.
  // (before a colour is named: a plain paint colour, not the multi-colour swatch)
  const isDulux = duluxPicked(o, sel), dulux = useDulux(isDulux), duluxHit = findDulux(dulux, sel);
  const meta0 = drawMeta(o, sel), meta = isDulux ? { ...meta0, cabinetImage: solidSwatch(duluxHit?.[2] ?? "#e4e1da") } : meta0;
  const steps = visibleGroups(o, sel);
  const draws = o.drawing !== "none";
  const lead = o.groups[0];
  const sizeCards = !!lead && lead.type === "single" && draws && lead.choices.some((c) => c.draw?.width);
  const widths = sizeCards ? [...new Set(lead.choices.map((c) => c.draw?.width).filter((w): w is number => !!w))].sort((a, b) => a - b) : [];
  const supplier = o.source?.supplier;
  const enquire = `/contact?product=${encodeURIComponent(range.name)}&build=${encodeURIComponent([...spec, `Price shown: ${fmtRrp(priced.total)} incl. GST`, url ? `https://onwoodtiles.com.au${url}` : ""].filter(Boolean).join("\n"))}`;

  /** Set a group's value; a single pick closes this step and opens the next one. */
  const pick = (g: OptionGroup, v: string | string[] | undefined, advance = g.type === "single") => {
    const next = normalizeSelection(o, { ...sel, [g.key]: v });
    setSel(next);
    if (!advance) return;
    const after = visibleGroups(o, next);
    const k = after[after.findIndex((x) => x.key === g.key) + 1]?.key ?? null;
    scrollTo.current = k;
    setOpen(k);
  };
  /** "Reset build": back to a fresh visit's picks, with the first step open and the builder in view. */
  const reset = () => {
    const first = o.groups[0]?.key ?? null;
    setSel(defaultSelection(o));
    setOpen(first);
    setWidth(null);
    setPopup(null);
    scrollTo.current = null;
    requestAnimationFrame(() => (document.getElementById(`vb-step-${first}`) ?? document.getElementById("vb-builder"))?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const toggle = (g: OptionGroup, c: OptionChoice, picked: string[]) => {
    const on = picked.includes(c.key);
    if (g.type === "multi") pick(g, on ? picked.filter((k) => k !== c.key) : [...picked, c.key]);
    else pick(g, on && !g.required ? undefined : c.key);
  };

  const priceLabel = (g: OptionGroup, c: OptionChoice) => {
    if (o.table?.groups.includes(g.key)) {
      const p = priceOptions(o, normalizeSelection(o, { ...sel, [g.key]: c.key }));
      return p.ok ? fmt(p.total) : "";
    }
    const p = choicePrice(c, sel);
    return p ? `${p > 0 ? "+" : "-"}${fmt(Math.abs(p))}` : g.type === "single" && !g.required ? "Included" : "";
  };

  /** What the closed step shows: the current choice(s). */
  const summary = (g: OptionGroup) => {
    if (g.type === "text") return String(one(sel[g.key]) ?? "").trim() || (g.required ? "Please fill in" : "Optional");
    const cs = many(sel[g.key]).map((k) => g.choices.find((c) => c.key === k)).filter((c): c is OptionChoice => !!c);
    // "Standard" only where every choice is a paid upgrade (e.g. benchtop thickness).
    const upgrades = g.choices.every((c) => c.price || c.priceBy);
    if (!cs.length) return g.type === "multi" ? "None added" : g.required ? "Choose one" : upgrades ? "Standard" : "Not chosen yet";
    return cs.map((c) => (c.section && g.type === "single" && !c.label.includes(c.section) ? `${c.label} (${c.section})` : c.label)).join(", ");
  };
  const summaryImg = (g: OptionGroup) => g.choices.find((c) => c.key === one(sel[g.key]))?.image ?? null;

  const popGroup = popup ? o.groups.find((g) => g.key === popup) ?? null : null;

  return (
    <div className="vb" id="vb-builder">
      <div className="vb-main">
        {draws && (
          <div className="vb-mini" aria-hidden="true">
            <OptionsDrawing style={o.drawing} meta={meta} size={130} />
            <div>
              <span>{range.name}</span>
              <strong>{fmt(priced.total)}</strong>
              <em>Updates as you choose</em>
            </div>
          </div>
        )}
        {steps.map((g, gi) => {
          const isOpen = open === g.key;
          const avail = g.type === "text" ? [] : g.choices.filter((c) => isAvailable(o, g, c, sel));
          const picked = many(sel[g.key]);
          // Colour photos (finishes, basins, handles, overflow rings) or a long list: compact swatches
          // + a larger pop-up. A few explainer pictures (tap holes, extras) show as picture cards instead.
          const swatches = avail.filter((c) => c.image).length > 6 || g.choices.length > 10 || g.choices.some((c) => c.section);
          const img = !isOpen ? summaryImg(g) : null;
          return (
            <section className={`vb-step ${isOpen ? "open" : ""}`} key={g.key} id={`vb-step-${g.key}`}>
              <button type="button" className="vb-step-h" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : g.key)}>
                <span className={`vb-num ${picked.length || (g.type === "text" && one(sel[g.key])) ? "done" : ""}`}>{gi + 1}</span>
                <span className="vb-step-t">
                  <strong>{gi === 0 && sizeCards ? `Choose your ${g.label.toLowerCase()}` : g.label}</strong>
                  {!isOpen && <small>{img && <img src={img} alt="" />}{summary(g)}</small>}
                  {isOpen && g.help && <small>{g.help}</small>}
                </span>
                <span className="vb-step-c">{isOpen ? "Close" : picked.length ? "Change" : "Choose"}</span>
              </button>

              {isOpen && (
                <div className="vb-step-b">
                  {g.type === "text" ? (
                    g.key === "duluxName" ? <DuluxNameInput list={dulux} sel={sel} setSel={setSel} className="vb-text" id={`vb-${g.key}`} /> : <input className="vb-text" value={String(one(sel[g.key]) ?? "")} placeholder={g.placeholder} onChange={(e) => setSel((s) => ({ ...s, [g.key]: e.target.value }))} />
                  ) : gi === 0 && sizeCards ? (
                    <>
                      {widths.length > 1 && (
                        <div className="vb-chips" role="group" aria-label="Filter by width">
                          <button type="button" className={`vb-chip ${width === null ? "on" : ""}`} onClick={() => setWidth(null)}>All</button>
                          {widths.map((w) => <button type="button" key={w} className={`vb-chip ${width === w ? "on" : ""}`} onClick={() => setWidth(w)}>{w}mm</button>)}
                        </div>
                      )}
                      <div className="vb-models">
                        {(width ? avail.filter((c) => c.draw?.width === width) : avail).map((c) => {
                          const from = choiceFrom(o, g, c);
                          return (
                            <button type="button" key={c.key} onClick={() => pick(g, c.key)} className={`vb-card ${picked.includes(c.key) ? "on" : ""}`}>
                              {c.image ? <img src={c.image} alt="" className="vb-card-img" /> : <OptionsDrawing style={o.drawing} meta={drawMeta(o, normalizeSelection(o, { [g.key]: c.key }))} size={150} />}
                              <strong>{c.label}</strong>
                              {c.detail && <span>{c.detail}</span>}
                              {from != null && <em>from {fmt(from)}</em>}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  ) : swatches ? (
                    <Swatches g={g} avail={avail} picked={picked} priceOf={(c) => { const p = choicePrice(c, sel); return p ? `${p > 0 ? "+" : "-"}${fmt(Math.abs(p))}` : ""; }}
                      onPick={(c) => toggle(g, c, picked)} onLarger={() => setPopup(g.key)} />
                  ) : draws && g.type === "single" && avail.some((c) => c.draw) ? (
                    // Choices that change the drawing: show each one drawn on the current build.
                    <div className="vb-opts vb-drawn">
                      {!g.required && (
                        <button type="button" aria-pressed={!picked.length} onClick={() => pick(g, undefined)} className={`vb-opt ${!picked.length ? "on" : ""}`}>
                          <OptionsDrawing style={o.drawing} meta={drawMeta(o, normalizeSelection(o, { ...sel, [g.key]: undefined }))} size={170} />
                          <strong>Standard</strong>
                          <span>Included</span>
                        </button>
                      )}
                      {avail.map((c) => {
                        const on = picked.includes(c.key);
                        return (
                          <button type="button" key={c.key} aria-pressed={on} onClick={() => pick(g, c.key)} className={`vb-opt ${on ? "on" : ""}`}>
                            <OptionsDrawing style={o.drawing} meta={drawMeta(o, normalizeSelection(o, { ...sel, [g.key]: c.key }))} size={170} />
                            <strong>{c.label}</strong>
                            {c.detail && <small>{c.detail}</small>}
                            <span>{priceLabel(g, c)}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="vb-opts">
                      {avail.map((c) => {
                        const on = picked.includes(c.key);
                        return (
                          <button type="button" key={c.key} aria-pressed={on} onClick={() => toggle(g, c, picked)} className={`vb-opt ${on ? "on" : ""} ${c.image ? "pic" : ""}`}>
                            {c.image && <img src={c.image} alt="" loading="lazy" className="vb-opt-img" />}
                            <strong>{c.label}</strong>
                            {c.detail && <small>{c.detail}</small>}
                            <span>{priceLabel(g, c)}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {(g.type !== "single" || !g.required) && (
                    <button type="button" className="vb-next" onClick={() => { const k = steps[gi + 1]?.key ?? null; scrollTo.current = k; setOpen(k); }}>
                      {steps[gi + 1] ? `Next: ${steps[gi + 1].label}` : "Done"}
                    </button>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <aside className="vb-side">
        <div className="vb-summary" id="vb-summary">
          {draws ? (
            <div className="vb-draw"><OptionsDrawing style={o.drawing} meta={meta} size={300} /><small>Your build (illustration only)</small></div>
          ) : range.heroImage ? (
            <div className="vb-draw"><img src={range.heroImage} alt={range.name} style={{ maxWidth: "100%", borderRadius: 12 }} /></div>
          ) : null}
          <h3>{range.name}</h3>
          <ul>{spec.map((s) => <li key={s}>{cap(s)}</li>)}</ul>
          <ResetBuildButton className="vb-reset" disabled={atStart} onReset={reset} />
          {trade && !!trade.pct && (
            <div className="vb-total" style={{ marginBottom: -6 }}><span>RRP</span><s style={{ color: "#8a8577", fontWeight: 600 }}>{money2(rrpEx(priced.total))}</s></div>
          )}
          <div className="vb-total"><span>{trade ? (trade.pct != null ? "Your Price" : "RRP") : "Your build"}</span><strong>{fmt(priced.total)}</strong></div>
          {!priced.ok && <p className="vb-fine" style={{ color: "#b42318" }}>{priced.errors[0]}</p>}
          <p className="vb-fine">
            {trade
              ? `Price excludes GST${trade.pct ? `, ${trade.pct}% off RRP` : ""}.${supplier ? ` Made to order by ${supplier}.` : ""}`
              : `Price includes GST.${supplier ? ` Made to order by ${supplier}.` : ""}`}
          </p>
          {trade ? (
            <TradeBuildActions trade={trade} name={range.name} image={range.heroImage ?? null} unitPrice={tradeEx(priced.total, trade.pct)}
              options={sel} spec={spec} href={url || `${trade.base}/${range.slug}`} ok={priced.ok} />
          ) : null}
          {trade && priced.ok && trade.pct != null && range.department === "vanities" && (
            // Opens the trade 3D builder with the email form up: the renders are made there.
            <a href={`${trade.base}/${range.slug}/3d?email=1`} className="vb-link" style={{ display: "block", fontWeight: 700, marginTop: 10 }}
              onClick={(e) => { e.preventDefault(); const q = new URLSearchParams(window.location.search); q.set("email", "1"); window.location.href = `${trade.base}/${range.slug}/3d?${q}`; }}>
              Email me my vanity, with 3D views
            </a>
          )}
          {!trade && (
            // Same buy box as standard product pages, inside the summary card. Add is greyed out
            // until the build is complete; the brochure (vanities + tallboys) moved here from the heading.
            <ProductActions
              bare
              cartLabel="Add build to cart"
              cartItem={priced.ok ? {
                kind: "options", href: url || `/product/${range.slug}`, name: range.name, image: range.heroImage ?? null, rangeId: range.id,
                unit: "Per Unit", boxQuantity: 1, coverageM2: null, unitPrice: priced.total, quantity: 1, options: sel, spec,
              } : null}
              wishItem={{ href: url || `/product/${range.slug}`, name: `${range.name} (your build)` }}
              enquire={{ href: enquire, label: "Ask us about this build" }}
              tiles={[
                ...(priced.ok && range.department === "vanities" ? [{
                  // Opens the 3D builder with the email form up: the renders are made there.
                  href: `/product/${range.slug}/3d?email=1`, icon: "cube" as const, title: "Email me my vanity", sub: "With 3D views of your build",
                  onClick: (e: React.MouseEvent<HTMLAnchorElement>) => { e.preventDefault(); const q = new URLSearchParams(window.location.search); q.set("email", "1"); window.location.href = `/product/${range.slug}/3d?${q}`; },
                }] : []),
                { href: "/book", icon: "pin", title: "See it in the showroom", sub: "Book a visit in Baringa" },
                ...(o.drawing === "vanity" || o.drawing === "tallboy" ? [{ href: `/brochure/${range.slug}`, icon: "doc" as const, title: "Download brochure", sub: "Every size and option, with drawings", newTab: true }] : []),
              ]}
            />
          )}
        </div>
      </aside>

      <a href="#vb-summary" className="vb-bar"><span>{range.name}</span><strong>{fmt(priced.total)}</strong><em>View build</em></a>

      {popGroup && (
        <SwatchPopup g={popGroup} avail={popGroup.choices.filter((c) => isAvailable(o, popGroup, c, sel))} picked={many(sel[popGroup.key])}
          priceOf={(c) => { const p = choicePrice(c, sel); return p ? `${p > 0 ? "+" : "-"}${fmt(Math.abs(p))}` : ""; }}
          onPick={(c) => { setPopup(null); toggle(popGroup, c, many(sel[popGroup.key])); }} onClose={() => setPopup(null)} />
      )}
    </div>
  );
}

type SwatchProps = { g: OptionGroup; avail: OptionChoice[]; picked: string[]; priceOf: (c: OptionChoice) => string; onPick: (c: OptionChoice) => void };
const sectionsOf = (avail: OptionChoice[]) => [...new Set(avail.map((c) => c.section ?? ""))];

/** Small swatches inside the step, with a button to see them larger. */
function Swatches({ avail, picked, priceOf, onPick, onLarger }: SwatchProps & { onLarger: () => void }) {
  const photos = avail.some((c) => c.image); // no photos: plain text chips, no pop-up
  return (
    <>
      {photos && <button type="button" className="vb-larger" onClick={onLarger}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
        View all {avail.length} larger
      </button>}
      {sectionsOf(avail).map((sec) => (
        <div key={sec || "all"} className="vb-sec">
          {sec && <p className="vb-sec-h">{sec}</p>}
          <div className="vb-swatches">
            {avail.filter((c) => (c.section ?? "") === sec).map((c) => {
              const on = picked.includes(c.key);
              const p = priceOf(c);
              return (
                <button type="button" key={c.key} aria-pressed={on} title={c.detail ?? c.label} onClick={() => onPick(c)} className={`vb-sw ${c.image ? "img" : ""} ${on ? "on" : ""}`}>
                  {c.image && <img src={c.image} alt="" loading="lazy" />}
                  <span>{c.label}{p ? ` ${p}` : ""}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}

/** Larger swatches in a pop-up, so colours, basins and handles are easy to compare. */
function SwatchPopup({ g, avail, picked, priceOf, onPick, onClose }: SwatchProps & { onClose: () => void }) {
  const secs = sectionsOf(avail);
  const [tab, setTab] = useState<string | null>(null);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", key); };
  }, [onClose]);
  const shown = secs.filter((s) => tab === null || s === tab);
  return (
    <div className="vb-pop" role="dialog" aria-modal="true" aria-label={g.label} onClick={onClose}>
      <div className="vb-pop-panel" onClick={(e) => e.stopPropagation()}>
        <div className="vb-pop-h">
          <h2>{g.label}</h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        {secs.length > 1 && (
          <div className="vb-chips vb-pop-tabs" role="group" aria-label="Filter">
            <button type="button" className={`vb-chip ${tab === null ? "on" : ""}`} onClick={() => setTab(null)}>All</button>
            {secs.map((s) => <button type="button" key={s} className={`vb-chip ${tab === s ? "on" : ""}`} onClick={() => setTab(s)}>{s || "Other"}</button>)}
          </div>
        )}
        <div className="vb-pop-body">
          {shown.map((sec) => (
            <div key={sec || "all"} className="vb-sec">
              {sec && secs.length > 1 && <p className="vb-sec-h">{sec}</p>}
              <div className="vb-pop-grid">
                {avail.filter((c) => (c.section ?? "") === sec).map((c) => {
                  const on = picked.includes(c.key);
                  const p = priceOf(c);
                  return (
                    <button type="button" key={c.key} aria-pressed={on} onClick={() => onPick(c)} className={`vb-pop-tile ${on ? "on" : ""}`}>
                      {c.image && <img src={c.image} alt="" loading="lazy" />}
                      <strong>{c.label}</strong>
                      {c.detail && <small>{c.detail}</small>}
                      {p && <span>{p}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
