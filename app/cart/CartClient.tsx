"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuoteCart, updateQuote, removeQuote, clearQuote, replaceQuote, type QuoteItem } from "../../lib/quoteCart";
import { adoptCartSession, trackCart } from "../../lib/cartTracking";
import { trackConversion } from "../../lib/ads";
import { coveragePerUnit, hasBoxes, roundUpToBox, stepQty, unitLabel, unitsForArea, boxesFor } from "../../lib/boxQty";
import MarketingConsent, { MARKETING_CONSENT_TEXT } from "../components/marketing/MarketingConsent";
import DeliveryEstimate, { bestDelivery, type DeliveryType, type FreightResult } from "../components/shop/DeliveryEstimate";
import { loadDraft, saveDraft } from "../../lib/checkoutDraft";
import CartSuggestions from "../components/shop/CartSuggestions";
import FulfilmentPicker, { type Fulfilment } from "../components/shop/FulfilmentPicker";

// The cart: quantities (by m² + waste for tiles), a delivery estimate from the postcode, then Checkout.
// Anything priced on request (or a customer who'd rather talk first) can still go as a quote request.

const card: React.CSSProperties = { background: "var(--surface, #fff)", border: "1px solid var(--line)", borderRadius: 18, padding: "clamp(16px,3vw,24px)" };
const label: React.CSSProperties = { fontSize: 12.5, fontWeight: 800, letterSpacing: ".04em", textTransform: "uppercase", color: "var(--muted, #6a7075)", display: "block", marginBottom: 6 };
const input: React.CSSProperties = { width: "100%", padding: "11px 14px", borderRadius: 10, border: "1px solid var(--line)", background: "#fff", fontSize: 15, fontWeight: 600, color: "var(--ink)", fontFamily: "inherit", boxSizing: "border-box" };
const small: React.CSSProperties = { ...input, width: 110, padding: "9px 10px" };
const stepBtn: React.CSSProperties = { width: 38, height: 38, borderRadius: 10, border: "1px solid var(--line)", background: "#fff", fontSize: 18, fontWeight: 700, cursor: "pointer", color: "var(--ink)" };
const fmt = (n: number) => `$${n.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const WASTE = [0, 5, 10, 15];

function Line({ it }: { it: QuoteItem }) {
  const [areaText, setAreaText] = useState(it.areaM2 ? String(it.areaM2) : "");
  const canArea = it.kind === "standard" && !!coveragePerUnit(it.unit, it.coverageM2);
  const waste = it.wastePct ?? 10;
  const applyArea = (a: number, w: number) => {
    const q = unitsForArea(a * (1 + w / 100), it.unit, it.coverageM2, it.boxQuantity);
    if (q) updateQuote(it.id, { quantity: q, areaM2: a, wastePct: w, spareAdded: false });
  };
  const unit = unitLabel(it.unit, it.quantity);
  const boxes = hasBoxes(it.boxQuantity) ? boxesFor(it.quantity, it.boxQuantity) : null;
  const line = it.unitPrice != null ? it.unitPrice * it.quantity : null;

  return (
    <div style={{ ...card, display: "grid", gridTemplateColumns: "72px minmax(0,1fr)", gap: 16 }}>
      <div style={{ width: 72, height: 72, borderRadius: 12, background: "var(--bg)", overflow: "hidden" }}>
        {it.image && <img src={it.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
          <div style={{ minWidth: 0 }}>
            <Link href={it.href} style={{ fontWeight: 800, fontSize: 16.5, color: "var(--ink)", textDecoration: "none", overflowWrap: "anywhere" }}>{it.name}</Link>
            {it.colour && it.colour !== it.name && <div style={{ fontSize: 14, color: "#5a6067" }}>{it.colour}</div>}
            {it.spec?.length ? <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: 13.5, color: "#5a6067", lineHeight: 1.55 }}>{it.spec.map((s) => <li key={s}>{s}</li>)}</ul> : null}
          </div>
          <button type="button" onClick={() => removeQuote(it.id)} style={{ background: "none", border: "none", color: "#9a3b2b", fontWeight: 700, cursor: "pointer", fontSize: 13.5, flex: "none" }}>Remove</button>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "flex-end", marginTop: 14 }}>
          {canArea && (
            <>
              <label style={{ fontSize: 13.5 }}><span style={label}>Area (m²)</span>
                <input inputMode="decimal" value={areaText} placeholder="e.g. 12.5" style={small}
                  onChange={(e) => setAreaText(e.target.value)}
                  onBlur={() => { const a = parseFloat(areaText); if (a > 0) applyArea(a, waste); }} />
              </label>
              <label style={{ fontSize: 13.5 }}><span style={label}>Add for waste</span>
                <select value={waste} style={{ ...small, width: 120 }} onChange={(e) => { const w = Number(e.target.value); const a = parseFloat(areaText); if (a > 0) applyArea(a, w); else updateQuote(it.id, { wastePct: w }); }}>
                  {WASTE.map((w) => <option key={w} value={w}>{w === 0 ? "None" : `${w}%`}</option>)}
                </select>
              </label>
            </>
          )}
          <div>
            <span style={label}>Quantity</span>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button type="button" aria-label="Less" style={stepBtn} onClick={() => updateQuote(it.id, { quantity: it.kind === "options" ? Math.max(1, it.quantity - 1) : stepQty(it.quantity, it.boxQuantity, -1), areaM2: null })}>−</button>
              <span style={{ minWidth: 86, textAlign: "center", fontWeight: 800 }}>{it.quantity} {unit}</span>
              <button type="button" aria-label="More" style={stepBtn} onClick={() => updateQuote(it.id, { quantity: it.kind === "options" ? it.quantity + 1 : stepQty(it.quantity, it.boxQuantity, 1), areaM2: null })}>+</button>
            </div>
          </div>
          <div style={{ marginLeft: "auto", textAlign: "right" }}>
            <span style={label}>Price</span>
            <strong style={{ fontSize: 17 }}>{line != null ? fmt(line) : "Price on request"}</strong>
          </div>
        </div>
        {(boxes || it.areaM2) && (
          <p style={{ margin: "8px 0 0", fontSize: 13, color: "#5a6067" }}>
            {boxes ? `${boxes} box${boxes === 1 ? "" : "es"} (sold in multiples of ${it.boxQuantity} ${unitLabel(it.unit, it.boxQuantity)})` : ""}
            {it.areaM2 ? `${boxes ? " · " : ""}for ${it.areaM2} m²${it.wastePct ? ` + ${it.wastePct}% waste` : ""}, rounded up to whole boxes` : ""}
          </p>
        )}
        {it.kind === "options" && <Link href={it.href} style={{ display: "inline-block", marginTop: 8, fontSize: 13.5, fontWeight: 700, color: "var(--accent)" }}>Change this build</Link>}
        {it.kind === "standard" && /^m2$|^m²$/i.test(it.unit) && hasBoxes(it.boxQuantity) && it.unitPrice != null && (
          it.spareAdded
            ? <p style={{ margin: "10px 0 0", fontSize: 13.5, fontWeight: 700, color: "#2f6b3a" }}>✓ Spare box added for future repairs</p>
            : (
              <button type="button" onClick={() => updateQuote(it.id, { quantity: roundUpToBox(it.quantity + it.boxQuantity, it.boxQuantity), spareAdded: true, areaM2: it.areaM2 })}
                style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12, width: "100%", textAlign: "left", padding: "10px 12px", borderRadius: 12, border: "1px dashed var(--line)", background: "var(--bg)", cursor: "pointer", fontFamily: "inherit", color: "var(--ink)" }}>
                <span aria-hidden="true" style={{ width: 26, height: 26, borderRadius: 99, background: "var(--accent)", color: "#fff6ee", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 900, flex: "none" }}>+</span>
                <span style={{ fontSize: 13.5, lineHeight: 1.45 }}><strong>Add a spare box ({fmt(it.unitPrice * it.boxQuantity)})</strong><br /><span style={{ color: "#5a6067" }}>Batches change, so a matching box is hard to find later for repairs.</span></span>
              </button>
            )
        )}
      </div>
    </div>
  );
}

export default function CartClient({ pickupAddress }: { pickupAddress: string }) {
  const items = useQuoteCart();
  const [postcode, setPostcode] = useState("");
  const [delivery, setDelivery] = useState<DeliveryType>("home");
  const [fulfilment, setFulfilment] = useState<Fulfilment>("DELIVERY");
  const [freight, setFreight] = useState<FreightResult | null>(null);
  const [showQuote, setShowQuote] = useState(false);
  useEffect(() => { const d = loadDraft(); setPostcode(d.postcode); setDelivery(d.delivery); setFulfilment(d.fulfilment); }, []);
  // Reports -> Online shop: where this shopper is and what delivery cost them (lib/cartTracking.ts)
  useEffect(() => {
    if (!freight || !items.length) return;
    const delivering = fulfilment === "DELIVERY";
    trackCart("CART", { items, postcode: freight.postcode, area: freight.location ?? undefined, fulfilment, delivery: delivering ? freight.delivery : undefined, freightInc: delivering ? bestDelivery(freight)?.priceInc : undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [freight, fulfilment]);
  // "Return to your cart" from a reminder email: /cart?restore=<token> rebuilds the saved cart
  const [restored, setRestored] = useState<"" | "ok" | "paid" | "fail">("");
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("restore");
    if (!token) return;
    fetch(`/api/cart-event?token=${encodeURIComponent(token)}`).then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (d?.paid) setRestored("paid");
      else if (Array.isArray(d?.items) && d.items.length) { replaceQuote(d.items); adoptCartSession(d.sessionKey); setRestored("ok"); }
      else setRestored("fail");
    }).catch(() => setRestored("fail")).finally(() => window.history.replaceState(null, "", "/cart"));
  }, []);
  const restoreNote = restored === "ok" ? "Welcome back! Your saved cart is ready." : restored === "paid" ? "Good news: that order has already been paid. Thank you!" : restored === "fail" ? "We couldn't find that saved cart. It may have expired." : "";

  const priced = items.filter((i) => i.unitPrice != null);
  const total = priced.reduce((s, i) => s + (i.unitPrice ?? 0) * i.quantity, 0);
  const onRequest = items.length - priced.length;
  const boxed = (i: QuoteItem) => (i.kind === "standard" ? roundUpToBox(i.quantity, i.boxQuantity) : i.quantity);
  const freightItems = items.map((i) => ({ rangeId: i.rangeId, colour: i.colour, quantity: boxed(i), options: i.options ?? null }));
  const pickingUp = fulfilment === "PICKUP";
  const del = pickingUp ? null : bestDelivery(freight);

  if (!items.length) {
    return (
      <section style={{ padding: "26px 24px 90px" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", ...card, textAlign: "center" }}>
          {restoreNote && <p style={{ fontSize: 15, fontWeight: 700, color: "#5a4a26" }}>{restoreNote}</p>}
          <p style={{ fontSize: 16, color: "#3a444a" }}>Your cart is empty. Tap <strong>Add to cart</strong> on any product to start.</p>
          <Link href="/shop" style={{ fontWeight: 700, color: "var(--accent)" }}>Browse the shop</Link>
        </div>
      </section>
    );
  }

  return (
    <section style={{ padding: "26px 24px 90px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gap: 14 }}>
        {restoreNote && <div style={{ ...card, background: "#f1f8f2", borderColor: "#cfe5d3", padding: "14px 18px", fontSize: 15, fontWeight: 700, color: "#2f6b3a" }}>{restoreNote}</div>}
        {items.map((it) => <Line key={it.id} it={it} />)}
        <CartSuggestions items={items} />

        <div style={{ ...card, display: "grid", gap: 16 }}>
          <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, fontSize: 22, margin: 0 }}>Pickup or delivery</h2>
          <FulfilmentPicker value={fulfilment} onChange={(f) => { setFulfilment(f); saveDraft({ fulfilment: f }); }} pickupAddress={pickupAddress}
            deliveryBadge={bestDelivery(freight) ? fmt(bestDelivery(freight)!.priceInc) : ""} />
          {pickingUp
            ? <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.6, color: "#3a444a" }}><strong>Free pickup</strong> from our Baringa showroom. We&apos;ll let you know as soon as your order is ready to collect.</p>
            : <DeliveryEstimate items={freightItems} postcode={postcode} delivery={delivery}
                onPostcode={(pc) => { setPostcode(pc); saveDraft({ postcode: pc.replace(/\D/g, "").slice(0, 4) }); }}
                onDelivery={(d) => { setDelivery(d); saveDraft({ delivery: d }); }} onResult={setFreight} />}
        </div>

        <div style={{ ...card, display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <span style={label}>{onRequest ? "Total for priced items" : "Subtotal"}</span>
            <strong style={{ fontFamily: "var(--font-archivo)", fontSize: 30, fontWeight: 900 }}>{fmt(total)}</strong>
            <span style={{ fontSize: 13.5, color: "#5a6067", marginLeft: 8 }}>incl. GST</span>
            {!onRequest && (pickingUp
              ? <span style={{ display: "block", fontSize: 14, color: "#3a444a", marginTop: 6 }}>Pickup is free, so that&apos;s your total.</span>
              : del ? <span style={{ display: "block", fontSize: 14, color: "#3a444a", marginTop: 6 }}>Plus delivery {fmt(del.priceInc)} = <strong>{fmt(total + del.priceInc)}</strong> incl. GST</span> : null)}
          </div>
          {onRequest ? (
            <div style={{ maxWidth: 440, fontSize: 14.5, lineHeight: 1.55, color: "#5a4a26", background: "#fff8ec", border: "1px solid #f0d9a8", borderRadius: 12, padding: "12px 14px" }}>
              {onRequest === 1 ? "One item is" : `${onRequest} items are`} priced on request, so this cart can&apos;t be paid online yet. Remove {onRequest === 1 ? "it" : "them"} to check out, or <button type="button" onClick={() => setShowQuote(true)} style={{ background: "none", border: "none", padding: 0, color: "var(--accent)", fontWeight: 800, cursor: "pointer", fontFamily: "inherit", fontSize: "inherit" }}>send your cart as a quote request</button>.
            </div>
          ) : (
            <Link href="/checkout" style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "var(--accent)", color: "#fff6ee", fontWeight: 800, fontSize: 17, padding: "16px 34px", borderRadius: 99, textDecoration: "none" }}>
              Checkout
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          )}
        </div>

        <div style={{ textAlign: "center", fontSize: 14, color: "#5a6067" }}>
          {!showQuote
            ? <>Big job, or rather talk it through first? <button type="button" onClick={() => setShowQuote(true)} style={{ background: "none", border: "none", padding: 0, color: "var(--accent)", fontWeight: 800, cursor: "pointer", fontFamily: "inherit", fontSize: "inherit" }}>Send this cart as a quote request</button> instead.</>
            : null}
        </div>
        {showQuote && <QuoteRequestForm items={items} boxed={boxed} pickupAddress={pickupAddress} delivery={delivery} />}
      </div>
    </section>
  );
}

/** The old "Send me a quote": the cart goes to OnBase as a draft job sheet for the team to check and quote. */
function QuoteRequestForm({ items, boxed, pickupAddress, delivery }: { items: QuoteItem[]; boxed: (i: QuoteItem) => number; pickupAddress: string; delivery: DeliveryType }) {
  const [f, setF] = useState({ name: "", email: "", phone: "", street: "", suburb: "", state: "QLD", postcode: "", neededBy: "", notes: "", company: "" });
  const [pickup, setPickup] = useState(false);
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  useEffect(() => { const d = loadDraft(); setF((x) => ({ ...x, name: d.name, email: d.email, phone: d.phone, street: d.street, suburb: d.suburb, state: d.state || "QLD", postcode: d.postcode })); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (!f.name.trim()) return setErr("Please add your name.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) return setErr("Please enter a valid email address.");
    if (!pickup && (!f.street.trim() || !f.suburb.trim() || !f.postcode.trim())) return setErr("Please add the delivery address, or tick pick-up.");
    setSending(true);
    try {
      const res = await fetch("/api/quote-request", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.name, email: f.email, phone: f.phone, company: f.company, pickup,
          address: pickup ? null : { street: f.street, suburb: f.suburb, state: f.state, postcode: f.postcode },
          delivery, neededBy: f.neededBy, notes: f.notes.trim(), marketingConsent: consent, consentText: MARKETING_CONSENT_TEXT,
          items: items.map((i) => ({ rangeId: i.rangeId, colour: i.colour, quantity: boxed(i), areaM2: i.areaM2, wastePct: i.areaM2 ? i.wastePct : null, options: i.options, name: i.name, unit: i.unit, unitPrice: i.unitPrice, spec: i.spec })),
        }),
      });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j?.ok) throw new Error(j?.error || "send");
      clearQuote();
      trackConversion("quote");
      setDone(j.reference ?? "");
    } catch (e2) {
      setErr(e2 instanceof Error && e2.message !== "send" ? e2.message : "Something went wrong. Please try again, or call the showroom.");
    } finally { setSending(false); }
  }

  if (done !== null) {
    return (
      <div style={{ ...card, textAlign: "center" }}>
        <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, fontSize: 28, margin: 0 }}>Thanks, your request is in.</h2>
        <p style={{ fontSize: 16, lineHeight: 1.7, color: "#3a444a" }}>We have emailed you a copy{done ? ` (reference ${done})` : ""}. Our team will check stock, batches and freight and send your quote, usually within one business day.</p>
        <Link href="/shop" style={{ fontWeight: 700, color: "var(--accent)" }}>Keep browsing</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} style={{ ...card, display: "grid", gap: 14 }}>
      <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, fontSize: 24, margin: 0 }}>Send me a quote</h2>
      <p style={{ margin: 0, fontSize: 14.5, color: "#5a6067", lineHeight: 1.6 }}>We will check stock, batch numbers and freight and email you a proper quote, usually within one business day. Nothing is charged.</p>
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }}>
        <label><span style={label}>Name</span><input style={input} value={f.name} onChange={set("name")} autoComplete="name" required /></label>
        <label><span style={label}>Email</span><input style={input} type="email" value={f.email} onChange={set("email")} autoComplete="email" required /></label>
        <label><span style={label}>Phone</span><input style={input} type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" /></label>
      </div>
      <label style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "14px 16px", borderRadius: 12, border: `1.5px solid ${pickup ? "var(--accent)" : "var(--line)"}`, cursor: "pointer", background: "#fff" }}>
        <input type="checkbox" checked={pickup} onChange={(e) => setPickup(e.target.checked)} style={{ width: 20, height: 20, marginTop: 2, accentColor: "var(--accent)" }} />
        <span><strong>I will pick up from the OnWood Tiles showroom in Baringa</strong><br /><span style={{ fontSize: 14, color: "#5a6067" }}>{pickupAddress}. We will let you know when your order is ready to collect.</span></span>
      </label>
      {!pickup && (
        <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))" }}>
          <label style={{ gridColumn: "1 / -1" }}><span style={label}>Delivery address</span><input style={input} value={f.street} onChange={set("street")} autoComplete="street-address" placeholder="Street address" /></label>
          <label><span style={label}>Suburb</span><input style={input} value={f.suburb} onChange={set("suburb")} autoComplete="address-level2" /></label>
          <label><span style={label}>State</span><input style={input} value={f.state} onChange={set("state")} autoComplete="address-level1" /></label>
          <label><span style={label}>Postcode</span><input style={input} value={f.postcode} onChange={set("postcode")} autoComplete="postal-code" inputMode="numeric" /></label>
        </div>
      )}
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }}>
        <label><span style={label}>Needed by (optional)</span><input style={input} type="date" value={f.neededBy} onChange={set("neededBy")} /></label>
      </div>
      <label><span style={label}>Anything else we should know? (optional)</span><textarea style={{ ...input, minHeight: 90, resize: "vertical" }} value={f.notes} onChange={set("notes")} placeholder="Site access, stairs, a rough laying date, questions..." /></label>
      <input tabIndex={-1} autoComplete="off" value={f.company} onChange={set("company")} aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />
      <p style={{ margin: 0, fontSize: 13, color: "#5a6067" }}>We only use your details to prepare and follow up this quote. See our <Link href="/privacy-policy" style={{ color: "inherit" }}>privacy policy</Link>.</p>
      <MarketingConsent checked={consent} onChange={setConsent} />
      {err && <p style={{ margin: 0, color: "#b42318", fontWeight: 600 }}>{err}</p>}
      <div><button type="submit" disabled={sending} style={{ background: "var(--ink)", color: "#fff6ee", fontWeight: 800, fontSize: 16, padding: "15px 30px", borderRadius: 99, border: "none", cursor: "pointer", fontFamily: "inherit" }}>{sending ? "Sending..." : "Send me a quote"}</button></div>
    </form>
  );
}
