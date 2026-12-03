"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useQuoteCart, type QuoteItem } from "../../lib/quoteCart";
import { roundUpToBox } from "../../lib/boxQty";
import { loadDraft, saveDraft, type CheckoutDraft, EMPTY_DRAFT } from "../../lib/checkoutDraft";
import MarketingConsent, { MARKETING_CONSENT_TEXT } from "../components/marketing/MarketingConsent";
import type { DeliveryType } from "../components/shop/DeliveryEstimate";
import CartSuggestions from "../components/shop/CartSuggestions";
import { cartSessionKey, trackCart } from "../../lib/cartTracking";

// Checkout: 1 your details, 2 pickup or delivery, 3 review and pay. The order summary on the right is
// priced by OnBase (/api/checkout preview) - the same prices and delivery the customer is charged - and
// "Pay securely" opens Stripe's payment page. Stripe brings them back to /checkout/success.

type Preview = { lines: { title: string; qty: string; totalInc: number | null }[]; freight: { label: string; detail: string; priceInc: number } | null; subtotalInc: number; freightInc: number; totalInc: number };

const STATES = ["QLD", "NSW", "VIC", "ACT", "SA", "WA", "TAS", "NT"];
const DELIVERY_LABELS: Record<DeliveryType, string> = { home: "A home", business: "A business with a forklift", business_tailgate: "A building site or business without a forklift" };
const fmt = (n: number) => `$${n.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** YYYY-MM-DD in Brisbane, n days from today (date picker limits). */
const dayFromNow = (n: number) => new Date(Date.now() + n * 86400000).toLocaleDateString("en-CA", { timeZone: "Australia/Brisbane" });
const lbl: React.CSSProperties = { fontSize: 12.5, fontWeight: 800, letterSpacing: ".04em", textTransform: "uppercase", color: "var(--muted, #6a7075)", display: "block", marginBottom: 6 };
const fld: React.CSSProperties = { width: "100%", padding: "12px 14px", borderRadius: 10, border: "1px solid var(--line)", background: "#fff", fontSize: 15.5, fontWeight: 600, color: "var(--ink)", fontFamily: "inherit", boxSizing: "border-box" };
const card: React.CSSProperties = { background: "var(--surface, #fff)", border: "1px solid var(--line)", borderRadius: 18, padding: "clamp(18px,3vw,28px)" };

function Step({ n, title, children, done }: { n: number; title: string; children: React.ReactNode; done?: boolean }) {
  return (
    <section style={{ ...card, display: "grid", gap: 16 }}>
      <h2 style={{ display: "flex", alignItems: "center", gap: 12, margin: 0, fontFamily: "var(--font-archivo)", fontWeight: 900, fontSize: 22, letterSpacing: "-.01em" }}>
        <span aria-hidden="true" style={{ width: 32, height: 32, borderRadius: 99, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 15, background: done ? "var(--accent)" : "var(--ink)", color: "#fff6ee", flex: "none" }}>{done ? "✓" : n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Choice({ on, onPick, title, sub, right }: { on: boolean; onPick: () => void; title: string; sub: string; right: React.ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={on} onClick={onPick} style={{
      textAlign: "left", display: "flex", alignItems: "center", gap: 14, width: "100%", padding: "16px 18px", borderRadius: 14, cursor: "pointer", fontFamily: "inherit",
      border: `2px solid ${on ? "var(--accent)" : "var(--line)"}`, background: on ? "color-mix(in srgb, var(--accent) 6%, #fff)" : "#fff", color: "var(--ink)",
    }}>
      <span aria-hidden="true" style={{ width: 20, height: 20, borderRadius: 99, border: `2px solid ${on ? "var(--accent)" : "#b9bec2"}`, display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
        {on && <span style={{ width: 10, height: 10, borderRadius: 99, background: "var(--accent)" }} />}
      </span>
      <span style={{ flex: 1, minWidth: 0 }}><strong style={{ fontSize: 16 }}>{title}</strong><br /><span style={{ fontSize: 13.5, color: "#5a6067" }}>{sub}</span></span>
      <span style={{ fontWeight: 900, fontSize: 16, whiteSpace: "nowrap" }}>{right}</span>
    </button>
  );
}

export default function CheckoutClient({ pickupAddress, cancelled }: { pickupAddress: string; cancelled: boolean }) {
  const items = useQuoteCart();
  const [d, setD] = useState<CheckoutDraft>(EMPTY_DRAFT);
  const [ready, setReady] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [previewErr, setPreviewErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [agree, setAgree] = useState(false);
  const [consent, setConsent] = useState(false);
  const [paying, setPaying] = useState(false);
  const [err, setErr] = useState("");
  const [hp, setHp] = useState("");
  const errRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => { setD(loadDraft()); setReady(true); }, []);
  const set = <K extends keyof CheckoutDraft>(k: K, v: CheckoutDraft[K]) => { setD((x) => ({ ...x, [k]: v })); saveDraft({ [k]: v } as Partial<CheckoutDraft>); };
  const txt = (k: keyof CheckoutDraft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(k, e.target.value as never);

  const boxed = (i: QuoteItem) => (i.kind === "standard" ? roundUpToBox(i.quantity, i.boxQuantity) : i.quantity);
  const cartItems = items.map((i) => ({ rangeId: i.rangeId, colour: i.colour, quantity: boxed(i), areaM2: i.areaM2, wastePct: i.areaM2 ? i.wastePct : null, options: i.options }));
  const onRequest = items.filter((i) => i.unitPrice == null).length;
  const pc = d.postcode.replace(/\D/g, "").slice(0, 4);
  const delivering = d.fulfilment === "DELIVERY";
  const ask = JSON.stringify([cartItems, d.fulfilment, delivering ? pc : "", delivering ? d.delivery : ""]);

  // the server-priced summary
  useEffect(() => {
    if (!ready || !items.length || onRequest) return;
    if (delivering && pc.length !== 4) { setPreview(null); setPreviewErr(""); return; }
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal, body: JSON.stringify({ preview: true, items: cartItems, fulfilment: d.fulfilment, address: { postcode: pc }, delivery: d.delivery }) });
        const j = await r.json().catch(() => null);
        if (!r.ok) throw new Error(j?.error || "We couldn't price your order just now.");
        setPreview(j); setPreviewErr("");
      } catch (e) {
        if (ctl.signal.aborted) return;
        setPreview(null); setPreviewErr(e instanceof Error ? e.message : "We couldn't price your order just now.");
      } finally { if (!ctl.signal.aborted) setLoading(false); }
    }, 400);
    return () => { clearTimeout(t); ctl.abort(); };
    // compared by content (ask)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask, ready, onRequest]);

  // ── progress for Reports -> Online shop + abandoned cart reminders (lib/cartTracking.ts) ──
  const sentCheckout = useRef(false);
  useEffect(() => { if (ready && items.length && !sentCheckout.current) { sentCheckout.current = true; trackCart("CHECKOUT", { items }); } }, [ready, items]);
  const validEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email.trim());
  useEffect(() => {
    if (!ready || !validEmail || !items.length) return;
    const t = setTimeout(() => trackCart("DETAILS", { email: d.email.trim(), name: d.name.trim(), phone: d.phone.trim(), items }), 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, validEmail, d.email, d.name, d.phone]);
  useEffect(() => {
    if (!preview || (delivering && !preview.freight)) return;
    trackCart("DELIVERY", { fulfilment: d.fulfilment, postcode: delivering ? pc : undefined, delivery: delivering ? d.delivery : undefined, freightInc: preview.freightInc, items });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview]);

  async function pay() {
    setErr("");
    const fail = (m: string) => { setErr(m); setTimeout(() => errRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 0); };
    if (!d.name.trim()) return fail("Please add your name.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email.trim())) return fail("Please add a valid email address.");
    if (d.phone.replace(/\D/g, "").length < 8) return fail("Please add a phone number, so we can reach you about your order.");
    if (delivering && (!d.street.trim() || !d.suburb.trim() || pc.length !== 4)) return fail("Please add your full delivery address, or choose pickup.");
    if (d.when === "date" && (!d.neededBy || d.neededBy < dayFromNow(0) || d.neededBy > dayFromNow(56))) return fail("Please pick the date you want it, within the next 8 weeks.");
    if (!preview) return fail(previewErr || "We're still working out your total. Please try again in a moment.");
    if (!agree) return fail("Please tick to agree to our Terms of Sale.");
    setPaying(true);
    trackCart("PAY", { email: d.email.trim(), name: d.name.trim(), phone: d.phone.trim(), items });
    try {
      const r = await fetch("/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: d.name, email: d.email, phone: d.phone, company: d.company, company2: hp, marketingConsent: consent, consentText: MARKETING_CONSENT_TEXT,
          fulfilment: d.fulfilment, address: delivering ? { street: d.street, suburb: d.suburb, state: d.state, postcode: pc } : null, delivery: d.delivery,
          instructions: delivering ? d.instructions : "", when: d.when, neededBy: d.when === "date" ? d.neededBy : "", notes: d.notes, items: cartItems, cartSession: cartSessionKey(),
        }),
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.url) throw new Error(j?.error || "We couldn't start checkout just now. Please try again, or call us.");
      window.location.assign(j.url);
    } catch (e) {
      setPaying(false);
      fail(e instanceof Error ? e.message : "We couldn't start checkout just now.");
    }
  }

  if (ready && !items.length) {
    return (
      <section style={{ padding: "10px 24px 90px" }}>
        <div style={{ maxWidth: 720, margin: "0 auto", ...card, textAlign: "center" }}>
          <p style={{ fontSize: 16, color: "#3a444a" }}>Your cart is empty.</p>
          <Link href="/shop" style={{ fontWeight: 700, color: "var(--accent)" }}>Browse the shop</Link>
        </div>
      </section>
    );
  }
  if (ready && onRequest) {
    return (
      <section style={{ padding: "10px 24px 90px" }}>
        <div style={{ maxWidth: 720, margin: "0 auto", ...card, textAlign: "center" }}>
          <p style={{ fontSize: 16, color: "#3a444a", lineHeight: 1.6 }}>Your cart has {onRequest === 1 ? "an item" : "items"} priced on request, which can&apos;t be paid online. Remove {onRequest === 1 ? "it" : "them"}, or send your cart as a quote request.</p>
          <Link href="/cart" style={{ fontWeight: 700, color: "var(--accent)" }}>Back to your cart</Link>
        </div>
      </section>
    );
  }

  const delPrice = preview?.freight ? fmt(preview.freight.priceInc) : delivering && pc.length === 4 && loading ? "..." : "";
  return (
    <section style={{ padding: "10px 24px 90px" }}>
      <style>{`.co-grid{display:grid;gap:22px;align-items:start;max-width:1140px;margin:0 auto}@media(min-width:960px){.co-grid{grid-template-columns:minmax(0,1fr) 380px}.co-aside{position:sticky;top:96px}}.co-two{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr))}`}</style>
      {cancelled && (
        <div style={{ maxWidth: 1140, margin: "0 auto 18px", ...card, background: "#fff8ec", borderColor: "#f0d9a8", padding: "14px 18px", fontSize: 15, color: "#5a4a26" }}>
          Payment cancelled, nothing was charged. Your cart is still here whenever you&apos;re ready.
        </div>
      )}
      <div className="co-grid">
        <div style={{ display: "grid", gap: 18 }}>
          <Step n={1} title="Your details" done={!!(d.name && d.email && d.phone)}>
            <div className="co-two">
              <label><span style={lbl}>Full name</span><input style={fld} value={d.name} onChange={txt("name")} autoComplete="name" /></label>
              <label><span style={lbl}>Phone</span><input style={fld} type="tel" value={d.phone} onChange={txt("phone")} autoComplete="tel" inputMode="tel" /></label>
            </div>
            <div className="co-two">
              <label><span style={lbl}>Email</span><input style={fld} type="email" value={d.email} onChange={txt("email")} autoComplete="email" /></label>
              <label><span style={lbl}>Business name (optional)</span><input style={fld} value={d.company} onChange={txt("company")} autoComplete="organization" /></label>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: "#5a6067" }}>Your receipt and order updates go to this email. If you don&apos;t finish checking out, we&apos;ll email you a link back to your cart.</p>
          </Step>

          <Step n={2} title="Pickup or delivery" done={d.fulfilment === "PICKUP" || !!preview?.freight}>
            <div role="radiogroup" aria-label="Pickup or delivery" style={{ display: "grid", gap: 10 }}>
              <Choice on={delivering} onPick={() => set("fulfilment", "DELIVERY")} title="Deliver to me" sub="Australia-wide. Fragile tiles travel on a pallet." right={delPrice} />
              <Choice on={!delivering} onPick={() => set("fulfilment", "PICKUP")} title="Pick up from our showroom" sub={pickupAddress} right="Free" />
            </div>
            {delivering ? (
              <div style={{ display: "grid", gap: 14 }}>
                <label><span style={lbl}>Street address</span><input style={fld} value={d.street} onChange={txt("street")} autoComplete="street-address" placeholder="e.g. 12 Example Street" /></label>
                <div className="co-two">
                  <label><span style={lbl}>Suburb</span><input style={fld} value={d.suburb} onChange={txt("suburb")} autoComplete="address-level2" /></label>
                  <label><span style={lbl}>State</span><select style={fld} value={d.state} onChange={txt("state")} autoComplete="address-level1">{STATES.map((s) => <option key={s}>{s}</option>)}</select></label>
                  <label><span style={lbl}>Postcode</span><input style={fld} value={d.postcode} onChange={txt("postcode")} autoComplete="postal-code" inputMode="numeric" maxLength={4} /></label>
                </div>
                <label><span style={lbl}>Delivering to</span>
                  <select style={fld} value={d.delivery} onChange={(e) => set("delivery", e.target.value as DeliveryType)}>
                    {(Object.keys(DELIVERY_LABELS) as DeliveryType[]).map((k) => <option key={k} value={k}>{DELIVERY_LABELS[k]}</option>)}
                  </select>
                </label>
                {preview?.freight && (
                  <div style={{ padding: "12px 14px", borderRadius: 12, background: "var(--bg)", fontSize: 14, lineHeight: 1.55, color: "#3a444a" }}>
                    <strong>{preview.freight.label}: {fmt(preview.freight.priceInc)}</strong> incl. GST<br /><span style={{ color: "#5a6067" }}>{preview.freight.detail}. Someone needs to be there to receive it; delivery is to the kerb or nearest accessible point.</span>
                  </div>
                )}
                {previewErr && <p style={{ margin: 0, padding: "12px 14px", borderRadius: 12, background: "#fff8ec", border: "1px solid #f0d9a8", fontSize: 14, lineHeight: 1.55, color: "#5a4a26" }}>{previewErr}</p>}
                <label><span style={lbl}>Delivery notes (optional)</span><textarea style={{ ...fld, minHeight: 74, resize: "vertical" }} value={d.instructions} onChange={txt("instructions")} placeholder="Gate code, stairs, where to leave it, a good time to call..." /></label>
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.6, color: "#3a444a" }}>We will let you know as soon as your order is ready to collect. Please bring your order number.</p>
            )}
            <div style={{ display: "grid", gap: 10 }}>
              <span style={{ ...lbl, marginBottom: 0 }}>When do you want it?</span>
              <div role="radiogroup" aria-label="When do you want it?" style={{ display: "grid", gap: 10 }}>
                <Choice on={d.when !== "date"} onPick={() => set("when", "asap")} title="As soon as it's ready" sub={delivering ? "We send it once stock is confirmed and packed." : "We let you know as soon as it's ready to collect."} right="" />
                <Choice on={d.when === "date"} onPick={() => set("when", "date")} title="Not before a date" sub="Site not ready yet? We hold your order until then." right="" />
              </div>
              {d.when === "date" && (
                <label style={{ display: "grid", gap: 4 }}>
                  <span style={lbl}>{delivering ? "Deliver on or after" : "Ready to collect on or after"}</span>
                  <input style={{ ...fld, maxWidth: 260 }} type="date" min={dayFromNow(1)} max={dayFromNow(56)} value={d.neededBy} onChange={txt("neededBy")} />
                  <span style={{ fontSize: 13, color: "#5a6067" }}>Any date in the next 8 weeks. Need longer? Call us and we&apos;ll sort something out.</span>
                </label>
              )}
            </div>
          </Step>

          <Step n={3} title="Review and pay">
            <label><span style={lbl}>Anything else we should know? (optional)</span><textarea style={{ ...fld, minHeight: 74, resize: "vertical" }} value={d.notes} onChange={txt("notes")} placeholder="Laying date, questions about your order..." /></label>
            <input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />
            <MarketingConsent checked={consent} onChange={setConsent} />
            <label style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: 14.5, lineHeight: 1.55, cursor: "pointer" }}>
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ width: 20, height: 20, marginTop: 1, accentColor: "var(--accent)", flex: "none" }} />
              <span>I agree to the <Link href="/terms-of-sale" target="_blank" style={{ color: "var(--accent)", fontWeight: 700 }}>Terms of Sale</Link>, including that tile shade and batch can vary, and that minor breakage in transit is normal for tile.</span>
            </label>
            {err && <p ref={errRef} role="alert" style={{ margin: 0, color: "#b42318", fontWeight: 700 }}>{err}</p>}
            <button type="button" onClick={pay} disabled={paying || loading} style={{
              display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 10, width: "100%", padding: "18px 24px", borderRadius: 99, border: "none",
              background: "var(--accent)", color: "#fff6ee", fontWeight: 900, fontSize: 18, cursor: paying ? "wait" : "pointer", fontFamily: "inherit", opacity: paying || loading ? 0.75 : 1,
            }}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
              {paying ? "Opening secure payment..." : preview ? `Pay ${fmt(preview.totalInc)} securely` : "Pay securely"}
            </button>
            <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.6, color: "#5a6067", textAlign: "center" }}>Secure payment by Stripe: Visa, Mastercard, Amex, Apple Pay and Google Pay. We never see or store your card number.</p>
          </Step>
        </div>

        <aside className="co-aside" style={{ display: "grid", gap: 14 }}>
          <div style={{ ...card, display: "grid", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <h2 style={{ margin: 0, fontFamily: "var(--font-archivo)", fontWeight: 900, fontSize: 20 }}>Your order</h2>
              <Link href="/cart" style={{ fontSize: 13.5, fontWeight: 700, color: "var(--accent)" }}>Edit cart</Link>
            </div>
            <div style={{ display: "grid", gap: 10, opacity: loading ? 0.6 : 1, transition: "opacity .2s" }}>
              {(preview?.lines ?? items.map((i) => ({ title: i.name + (i.colour && i.colour !== i.name ? ` - ${i.colour}` : ""), qty: `${boxed(i)} ${i.unit}`, totalInc: i.unitPrice != null ? i.unitPrice * boxed(i) : null }))).map((l, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 14.5 }}>
                  <span style={{ minWidth: 0 }}><strong style={{ display: "block", overflowWrap: "anywhere" }}>{l.title}</strong><span style={{ fontSize: 13, color: "#5a6067" }}>{l.qty}</span></span>
                  <span style={{ fontWeight: 700, whiteSpace: "nowrap" }}>{l.totalInc != null ? fmt(l.totalInc) : ""}</span>
                </div>
              ))}
            </div>
            <div style={{ borderTop: "1px solid var(--line)", paddingTop: 12, display: "grid", gap: 6, fontSize: 14.5 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Subtotal</span><span>{preview ? fmt(preview.subtotalInc) : "..."}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>{delivering ? "Delivery" : "Pickup"}</span><span>{!delivering ? "Free" : preview?.freight ? fmt(preview.freight.priceInc) : pc.length === 4 ? (previewErr ? "To confirm" : "...") : "Add postcode"}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 6 }}>
                <strong style={{ fontSize: 16 }}>Total</strong>
                <span><strong style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, fontSize: 26 }}>{preview ? fmt(preview.totalInc) : "..."}</strong> <span style={{ fontSize: 12.5, color: "#5a6067" }}>incl. GST</span></span>
              </div>
            </div>
          </div>
          <CartSuggestions items={items} compact max={2} />
          <div style={{ ...card, display: "grid", gap: 10, fontSize: 14, lineHeight: 1.55, color: "#3a444a" }}>
            <strong style={{ fontSize: 15 }}>What happens next</strong>
            <span><b>1.</b> You&apos;ll get an email receipt straight away.</span>
            <span><b>2.</b> We check stock and batch numbers and confirm your order, usually within one business day. If anything can&apos;t be supplied, we call you and refund it in full.</span>
            <span><b>3.</b> We let you know when it&apos;s ready to collect or on its way.</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
