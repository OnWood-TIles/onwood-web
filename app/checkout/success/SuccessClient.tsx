"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { clearQuote } from "../../../lib/quoteCart";
import { clearDraftOrder } from "../../../lib/checkoutDraft";
import { newCartSession, trackCart } from "../../../lib/cartTracking";
import { trackConversion } from "../../../lib/ads";

// Back from Stripe: ask until the order is PAID (OnBase finalises it if the webhook is late), then thank
// the customer, show their order number and what happens next, and empty the cart.

type Status = { status: string; reference: string; totalInc: number; email: string; fulfilment: string };
const fmt = (n: number) => `$${n.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const card: React.CSSProperties = { background: "var(--surface, #fff)", border: "1px solid var(--line)", borderRadius: 22, padding: "clamp(22px,4vw,40px)" };

export default function SuccessClient({ sessionId }: { sessionId: string }) {
  const [s, setS] = useState<Status | null>(null);
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    if (!sessionId) { setGaveUp(true); return; }
    let stop = false, tries = 0;
    const tick = async () => {
      tries++;
      try {
        const r = await fetch(`/api/checkout/status?session_id=${encodeURIComponent(sessionId)}`, { cache: "no-store" });
        const j = r.ok ? ((await r.json()) as Status) : null;
        if (j && !stop) {
          setS(j);
          if (j.status === "PAID") { trackCart("PAID", { orderRef: j.reference }); trackConversion("purchase", { value: j.totalInc, transactionId: j.reference }); newCartSession(); clearQuote(); clearDraftOrder(); return; }
        }
      } catch { /* try again */ }
      if (stop) return;
      if (tries >= 15) { setGaveUp(true); return; }
      setTimeout(tick, 2000);
    };
    tick();
    return () => { stop = true; };
  }, [sessionId]);

  const paid = s?.status === "PAID";
  const pickup = s?.fulfilment === "PICKUP";
  return (
    <section style={{ padding: "10px 24px 90px" }}>
      <div style={{ maxWidth: 760, margin: "0 auto", ...card, display: "grid", gap: 18, textAlign: "center" }}>
        <div aria-hidden="true" style={{ width: 64, height: 64, margin: "0 auto", borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", background: paid ? "var(--accent)" : "var(--bg)", color: "#fff6ee", transition: "background .3s" }}>
          {paid
            ? <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            : <span style={{ width: 26, height: 26, borderRadius: 99, border: "3px solid var(--line)", borderTopColor: "var(--accent)", display: "block", animation: "ow-spin 0.9s linear infinite" }} />}
        </div>
        <style>{`@keyframes ow-spin{to{transform:rotate(360deg)}}`}</style>
        <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, letterSpacing: "-.02em", fontSize: "clamp(28px,4.5vw,42px)", margin: 0 }}>
          {paid ? "Thank you, your order is in." : gaveUp ? "We're finishing your order" : "Confirming your payment..."}
        </h1>
        {paid && s ? (
          <>
            <p style={{ margin: 0, fontSize: 17, lineHeight: 1.7, color: "#3a444a" }}>
              Order <strong>{s.reference}</strong> · {fmt(s.totalInc)} paid. A receipt is on its way to <strong>{s.email}</strong>.
            </p>
            <div style={{ display: "grid", gap: 12, textAlign: "left", background: "var(--bg)", borderRadius: 16, padding: "18px 20px" }}>
              <strong style={{ fontSize: 15.5 }}>What happens next</strong>
              <span style={{ fontSize: 15, lineHeight: 1.6 }}><b>1. We check your order.</b> Our team confirms stock and batch numbers, usually within one business day. If anything can&apos;t be supplied, we call you to talk through options or refund it in full.</span>
              <span style={{ fontSize: 15, lineHeight: 1.6 }}><b>2. {pickup ? "Ready to collect." : "On its way."}</b> {pickup ? "We let you know when it's ready to pick up from our Baringa showroom. Bring your order number." : "We let you know when it's dispatched. Someone needs to be there to receive and check it."}</span>
              <span style={{ fontSize: 15, lineHeight: 1.6 }}><b>3. Check your goods.</b> Please check everything on {pickup ? "collection" : "delivery"} and tell us about any damage within 48 hours.</span>
            </div>
          </>
        ) : gaveUp ? (
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: "#3a444a" }}>
            {s?.reference ? <>Your order <strong>{s.reference}</strong> is being finalised. </> : null}If your payment went through, you&apos;ll get an email receipt and an order confirmation shortly. Anything unclear? Call us or email sales@onwoodtiles.com.au and we&apos;ll check for you.
          </p>
        ) : (
          <p style={{ margin: 0, fontSize: 16, color: "#5a6067" }}>This only takes a moment.</p>
        )}
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/shop" style={{ background: "var(--accent)", color: "#fff6ee", fontWeight: 800, fontSize: 15, padding: "13px 26px", borderRadius: 99, textDecoration: "none" }}>Keep browsing</Link>
          <Link href="/contact" style={{ border: "1px solid var(--ink)", color: "var(--ink)", fontWeight: 700, fontSize: 15, padding: "13px 26px", borderRadius: 99, textDecoration: "none" }}>Contact us</Link>
        </div>
      </div>
    </section>
  );
}
