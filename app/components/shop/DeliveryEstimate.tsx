"use client";

import { useEffect, useRef, useState } from "react";

// "Delivery estimate" on the quote list and the trade cart: postcode + who's receiving it -> OnBase's
// freight calculator (/api/freight: box weights, cartons or pallets, Australia Post or Mainfreight,
// whichever is cheaper) plus free pickup. Prices are GST incl. Items are quote-list lines (rangeId) or
// trade cart lines (productId).

export type DeliveryType = "home" | "business" | "business_tailgate";
export type FreightItem = { rangeId?: string; productId?: string; colour?: string | null; quantity: number; options?: Record<string, string | string[] | undefined> | null }; // options: a build (sizes a drain's parcel)
type Option = { id: "pickup" | "local" | "auspost" | "mainfreight"; label: string; priceInc: number; detail: string; best?: boolean };
export type FreightResult = { postcode: string; delivery: DeliveryType; location: string | null; weightKg: number; options: Option[]; notes: string[] };

const DELIVERY_LABELS: Record<DeliveryType, string> = {
  home: "A home",
  business: "A business with a forklift",
  business_tailgate: "A building site or business without a forklift",
};
const lbl: React.CSSProperties = { fontSize: 12.5, fontWeight: 800, letterSpacing: ".04em", textTransform: "uppercase", color: "var(--muted, #6a7075)", display: "block", marginBottom: 6 };
const fld: React.CSSProperties = { width: "100%", padding: "11px 14px", borderRadius: 10, border: "1px solid var(--line)", background: "#fff", fontSize: 15, fontWeight: 600, color: "var(--ink)", fontFamily: "inherit", boxSizing: "border-box" };
const money = (n: number) => `$${n.toLocaleString("en-AU", { maximumFractionDigits: 0 })}`;

/** The delivery option a customer would pay for: OnBase marks the cheapest of local delivery and the carriers. */
export function bestDelivery(r: FreightResult | null): Option | null {
  if (!r) return null;
  return r.options.find((o) => o.best) ?? null;
}

export default function DeliveryEstimate({ items, postcode, onPostcode, delivery, onDelivery, onResult, pickup = false }: {
  items: FreightItem[];
  postcode: string;
  onPostcode: (pc: string) => void;
  delivery: DeliveryType;
  onDelivery: (d: DeliveryType) => void;
  onResult?: (r: FreightResult | null) => void;
  pickup?: boolean; // the customer chose pickup: just say it's free
}) {
  const [res, setRes] = useState<FreightResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const cb = useRef(onResult);
  useEffect(() => { cb.current = onResult; });
  const pc = postcode.replace(/\D/g, "").slice(0, 4);
  const ask = JSON.stringify(items.map((i) => [i.rangeId ?? "", i.productId ?? "", i.colour ?? "", i.quantity, i.options ?? null]));

  useEffect(() => {
    if (pickup || pc.length !== 4 || !items.length) { setRes(null); setErr(""); cb.current?.(null); return; }
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true); setErr("");
      try {
        const r = await fetch("/api/freight", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ postcode: pc, delivery, items }), signal: ctl.signal });
        const j = await r.json().catch(() => null);
        if (!r.ok) throw new Error(j?.error || "We couldn't work out delivery just now.");
        setRes(j); cb.current?.(j);
      } catch (e) {
        if (ctl.signal.aborted) return;
        setRes(null); cb.current?.(null);
        setErr(e instanceof Error ? e.message : "We couldn't work out delivery just now.");
      } finally {
        if (!ctl.signal.aborted) setLoading(false);
      }
    }, 450);
    return () => { clearTimeout(t); ctl.abort(); };
    // items are compared by content (ask), not identity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pc, delivery, ask, pickup]);

  const best = bestDelivery(res);
  const others = res?.options.filter((o) => o.id !== "pickup" && o !== best) ?? [];
  const pickupOpt = res?.options.find((o) => o.id === "pickup");

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {!pickup && (
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))" }}>
          <label><span style={lbl}>Delivery postcode</span><input style={fld} value={postcode} onChange={(e) => onPostcode(e.target.value)} inputMode="numeric" autoComplete="postal-code" placeholder="e.g. 4551" maxLength={4} /></label>
          <label><span style={lbl}>Delivering to</span>
            <select style={fld} value={delivery} onChange={(e) => onDelivery(e.target.value as DeliveryType)}>
              {(Object.keys(DELIVERY_LABELS) as DeliveryType[]).map((k) => <option key={k} value={k}>{DELIVERY_LABELS[k]}</option>)}
            </select>
          </label>
        </div>
      )}
      <div aria-live="polite" style={{ fontSize: 14.5, lineHeight: 1.55, color: "#3a444a" }}>
        {pickup ? (
          <p style={{ margin: 0 }}><strong>Pickup is free.</strong> We will let you know when your order is ready to collect.</p>
        ) : pc.length !== 4 ? (
          <p style={{ margin: 0, color: "#5a6067" }}>Enter your postcode to see a delivery estimate.</p>
        ) : loading && !res ? (
          <p style={{ margin: 0, color: "#5a6067" }}>Working out delivery...</p>
        ) : err ? (
          <p style={{ margin: 0, color: "#b42318" }}>{err}</p>
        ) : res ? (
          <div style={{ display: "grid", gap: 8, opacity: loading ? 0.6 : 1 }}>
            {best && (
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 8, padding: "12px 14px", borderRadius: 12, border: "1.5px solid var(--accent)", background: "color-mix(in srgb, var(--accent) 6%, #fff)" }}>
                <span><strong>{best.label}</strong><br /><span style={{ fontSize: 13, color: "#5a6067" }}>{best.detail}</span></span>
                <span style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, fontSize: 22 }}>{money(best.priceInc)} <span style={{ fontSize: 12.5, fontWeight: 600, color: "#5a6067" }}>incl. GST</span></span>
              </div>
            )}
            {others.map((o) => (
              <div key={o.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 13.5, color: "#5a6067" }}><span>{o.label}: {o.detail}</span><span>{money(o.priceInc)}</span></div>
            ))}
            {pickupOpt && <p style={{ margin: 0, fontSize: 13.5, color: "#5a6067" }}>Or pick up free from our Baringa showroom.</p>}
            {res.notes.map((n) => <p key={n} style={{ margin: 0, fontSize: 13.5, color: "#8a5a00" }}>{n}</p>)}
          </div>
        ) : null}
      </div>
    </div>
  );
}
