"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { SUPPLY } from "./quickPick";
import type { WebsiteRange } from "../../../lib/onbase/client";
import {
  choicePrice, describeOptions, groupShown, isAvailable, many, normalizeSelection, priceOptions,
  type OptionGroup, type OptionSelection,
} from "../../../lib/options";
import ProductActions from "./ProductActions";

// Compact picker for a product with only a few options (e.g. a frameless mirror: 2-4
// sizes and an LED backlight). Sits beside the photos under the name, like the colour
// chips on a tile, instead of the full step-by-step builder (kept for vanities).

const fmt = (n: number) => `$${n.toLocaleString("en-AU", { maximumFractionDigits: 0 })}`;

export default function OptionsQuickPick({ range, query, description }: { range: WebsiteRange; query: Record<string, string>; description?: ReactNode }) {
  const o = range.options!;
  const [sel, setSel] = useState<OptionSelection>(() => {
    const s: OptionSelection = {};
    for (const g of o.groups) { const v = query[`o_${g.key}`]; if (v != null) s[g.key] = g.type === "multi" ? v.split(",").filter(Boolean) : v; }
    return normalizeSelection(o, s);
  });
  const [url, setUrl] = useState("");
  useEffect(() => {
    const q = new URLSearchParams();
    for (const g of o.groups) { const v = sel[g.key]; const s = Array.isArray(v) ? v.join(",") : v; if (s) q.set(`o_${g.key}`, s); }
    const next = `${window.location.pathname}?${q.toString()}`;
    window.history.replaceState(null, "", next);
    setUrl(next);
  }, [sel, o.groups]);

  const priced = useMemo(() => priceOptions(o, sel), [o, sel]);
  const spec = describeOptions(o, sel);
  const pick = (g: OptionGroup, v: string | string[] | undefined) => setSel((s) => normalizeSelection(o, { ...s, [g.key]: v }));
  // Supply lines go live before the supplier price list: a $0 build reads "Price on request".
  const supply = SUPPLY.has(range.department ?? "");
  const onRequest = supply && !(priced.total > 0);
  // The picked choice with a photo (e.g. a trim finish) swaps the main gallery photo.
  useEffect(() => {
    let img: string | null = null;
    for (const g of o.groups) for (const k of many(sel[g.key])) { const c = g.choices.find((x) => x.key === k); if (c?.image) img = c.image; }
    if (img) window.dispatchEvent(new CustomEvent("vb-photo", { detail: img }));
  }, [sel, o.groups]);

  return (
    <div className="vb-qp">
      {onRequest
        ? <div style={{ margin: "4px 0 18px" }}><strong style={{ display: "block", fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 22, color: "var(--ink)" }}>Price on request</strong><span style={{ display: "block", marginTop: 4, fontSize: 13, color: "#8a8577" }}>Add it to your quote or ask us, and we will come back to you with a price.</span></div>
        : <div className="vb-qp-price"><strong>{fmt(priced.total)}</strong><span>incl. GST</span></div>}
      {o.groups.filter((g) => groupShown(g, sel)).map((g) => {
        // Typed answers (e.g. a Dulux colour name when "Dulux colour match" is picked).
        if (g.type === "text") {
          const val = typeof sel[g.key] === "string" ? (sel[g.key] as string) : "";
          return (
            <div key={g.key} className="vb-qp-g">
              <p className="vb-qp-l">{g.label}{g.required ? "" : " (optional)"}</p>
              <input className="vb-qp-text" value={val} placeholder={g.placeholder ?? ""} onChange={(e) => pick(g, e.target.value || undefined)} />
              {g.help && <p className="vb-fine" style={{ marginTop: 6 }}>{g.help}</p>}
            </div>
          );
        }
        const avail = g.choices.filter((c) => isAvailable(o, g, c, sel));
        if (!avail.length) return null;
        const picked = many(sel[g.key]);
        // A single fixed choice (e.g. the only size) is shown as a fact, not a button.
        if (g.type === "single" && avail.length === 1 && g.required) {
          return <p key={g.key} className="vb-qp-fact"><span>{g.label}</span>{avail[0].label}{avail[0].detail ? ` (${avail[0].detail})` : ""}</p>;
        }
        const pickedChoice = g.type === "single" ? g.choices.find((c) => c.key === picked[0]) : undefined;
        // A long list of plain choices (a trim's 17 sizes) is a dropdown, so the finishes sit
        // right under it instead of a screen further down on a phone.
        if (g.type === "single" && avail.length > 6 && !avail.some((c) => c.image)) {
          const tableish = g.required;
          return (
            <div key={g.key} className="vb-qp-g">
              <label className="vb-qp-l" style={{ display: "block" }} htmlFor={`qp-${g.key}`}>{g.label}</label>
              <select id={`qp-${g.key}`} className="vb-qp-select" value={picked[0] ?? ""} onChange={(e) => pick(g, e.target.value || undefined)}>
                {(!g.required || !picked[0]) && <option value="">{g.required ? `Choose a ${g.label.toLowerCase()}` : "None"}</option>}
                {avail.map((c) => { const p = choicePrice(c, sel); return <option key={c.key} value={c.key}>{c.label}{p && !onRequest ? ` · ${tableish ? fmt(o.basePrice + p) : `+${fmt(p)}`}` : ""}</option>; })}
              </select>
            </div>
          );
        }
        return (
          <div key={g.key} className="vb-qp-g">
            {/* Same look as the colour/variation picker on standard product pages: "Size: 10 mm". */}
            <p className="vb-qp-l">{g.type === "multi" ? "Add" : g.label}{pickedChoice ? <>: <span>{pickedChoice.label}</span></> : null}</p>
            {/* Phones: the picked finish shown big right here (the main photo is a screen above). */}
            {pickedChoice?.image && <div className="vb-qp-preview"><img src={pickedChoice.image} alt={`${range.name} in ${pickedChoice.label}`} /></div>}
            <div className="vb-qp-chips">
              {avail.map((c) => {
                const on = picked.includes(c.key);
                const p = choicePrice(c, sel);
                const tableish = g.type === "single" && g.required;
                return (
                  <button type="button" key={c.key} aria-pressed={on} className={`vb-qp-chip ${c.image ? "card" : ""} ${on ? "on" : ""}`} title={c.label}
                    onClick={() => pick(g, g.type === "multi" ? (on ? picked.filter((k) => k !== c.key) : [...picked, c.key]) : on && !g.required ? undefined : c.key)}>
                    {c.image && <img src={c.image} alt="" />}
                    <span>{c.label}</span>
                    {p && !onRequest ? <em>{tableish ? fmt(o.basePrice + p) : `+${fmt(p)}`}</em> : null}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {!priced.ok && <p className="vb-fine" style={{ color: "#b42318" }}>{priced.errors[0]}</p>}
      {description}
      {/* Same buy box as standard product pages; Add to cart is greyed out until every required choice is made. */}
      <ProductActions
        cartItem={priced.ok ? {
          kind: "options", href: url || `/product/${range.slug}`, name: range.name, image: range.heroImage ?? null, rangeId: range.id,
          unit: "Per Unit", boxQuantity: 1, coverageM2: null, unitPrice: onRequest ? null : priced.total, quantity: 1, options: sel, spec,
        } : null}
        wishItem={{ href: url || `/product/${range.slug}`, name: range.name }}
        enquire={{ href: `/contact?product=${encodeURIComponent(range.name)}`, label: "Enquire about this product" }}
        tiles={[{ href: "/book", icon: "pin", title: "See it in the showroom", sub: "Book a visit in Baringa" }]}
      />
      <p className="vb-fine">{supply ? (o.source?.edition ? `${o.source.edition} ` : "") : o.source?.supplier ? `Made to order by ${o.source.supplier}. ` : ""}We confirm stock and timing after you order.</p>
    </div>
  );
}
