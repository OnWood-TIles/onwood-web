"use client";

// Pick up from Baringa (free) or deliver: two equal, side-by-side choices for the cart and checkout, so it's
// obvious delivery isn't the only option.

export type Fulfilment = "PICKUP" | "DELIVERY";

function Option({ on, onPick, icon, title, sub, badge, badgeFree }: { on: boolean; onPick: () => void; icon: React.ReactNode; title: string; sub: string; badge: string; badgeFree?: boolean }) {
  return (
    <button type="button" role="radio" aria-checked={on} onClick={onPick} style={{
      display: "grid", gridTemplateColumns: "44px minmax(0,1fr)", gap: 14, alignItems: "center", width: "100%", textAlign: "left", padding: "16px 18px", borderRadius: 16,
      border: `2px solid ${on ? "var(--accent)" : "var(--line)"}`, background: on ? "color-mix(in srgb, var(--accent) 7%, #fff)" : "#fff", cursor: "pointer", fontFamily: "inherit", color: "var(--ink)",
    }}>
      <span aria-hidden="true" style={{ width: 44, height: 44, borderRadius: 12, display: "inline-flex", alignItems: "center", justifyContent: "center", background: on ? "var(--accent)" : "var(--bg)", color: on ? "#fff6ee" : "var(--ink)" }}>{icon}</span>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
          <strong style={{ fontSize: 16 }}>{title}</strong>
          {badge && <span style={{ fontSize: 12.5, fontWeight: 900, letterSpacing: ".04em", padding: "3px 10px", borderRadius: 99, background: badgeFree ? "#e3f3e6" : "var(--bg)", color: badgeFree ? "#2f6b3a" : "var(--ink)" }}>{badge}</span>}
        </span>
        <span style={{ display: "block", fontSize: 13.5, color: "#5a6067", marginTop: 2 }}>{sub}</span>
      </span>
    </button>
  );
}

const store = <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l1.5-5h15L21 9" /><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z" /><path d="M5 13v7h14v-7" /><path d="M10 20v-4h4v4" /></svg>;
const truck = <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 6h11v10H2z" /><path d="M13 9h4l4 4v3h-8z" /><circle cx="6.5" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg>;

export default function FulfilmentPicker({ value, onChange, pickupAddress, deliveryBadge }: { value: Fulfilment; onChange: (f: Fulfilment) => void; pickupAddress: string; deliveryBadge?: string }) {
  return (
    <div role="radiogroup" aria-label="Pickup or delivery" style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))" }}>
      <Option on={value === "PICKUP"} onPick={() => onChange("PICKUP")} icon={store} title="Pick up from Baringa" sub={`${pickupAddress}. Usually ready in 1 to 5 business days; we'll let you know when it's ready.`} badge="FREE" badgeFree />
      <Option on={value === "DELIVERY"} onPick={() => onChange("DELIVERY")} icon={truck} title="Deliver to me" sub="Australia-wide, priced from your postcode." badge={deliveryBadge ?? ""} />
    </div>
  );
}
