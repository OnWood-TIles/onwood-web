"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { addQuote, type QuoteItem } from "../../../lib/quoteCart";
import type { Suggestion } from "../../api/suggestions/route";

// "You might also need" in the cart and checkout (/api/suggestions): spacers / clips / wedges worked out for
// the tiles in the cart, then the products picked per department in OnBase. One tap adds; products with
// colours or sizes to choose link to their page.

const fmt = (n: number) => `$${n.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function CartSuggestions({ items, compact = false, max = 4 }: { items: QuoteItem[]; compact?: boolean; max?: number }) {
  const [list, setList] = useState<Suggestion[]>([]);
  const [added, setAdded] = useState<string[]>([]);
  const ask = JSON.stringify(items.map((i) => [i.rangeId, i.quantity]));

  useEffect(() => {
    if (!items.length) { setList([]); return; }
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch("/api/suggestions", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal, body: JSON.stringify({ items: items.map((i) => ({ rangeId: i.rangeId, quantity: i.quantity })) }) })
        .then((r) => (r.ok ? r.json() : null)).then((d) => { if (d?.suggestions) setList(d.suggestions); }).catch(() => {});
    }, 500);
    return () => { clearTimeout(t); ctl.abort(); };
    // compared by content (ask)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask]);

  const shown = list.filter((s) => !added.includes(s.key)).slice(0, max);
  if (!shown.length) return null;
  return (
    <div style={{ background: "var(--surface, #fff)", border: "1px solid var(--line)", borderRadius: 18, padding: compact ? 18 : "clamp(16px,3vw,24px)", display: "grid", gap: 12 }}>
      <h2 style={{ margin: 0, fontFamily: "var(--font-archivo)", fontWeight: 900, fontSize: compact ? 17 : 22 }}>You might also need</h2>
      <div style={{ display: "grid", gap: 10, gridTemplateColumns: compact ? "1fr" : "repeat(auto-fill,minmax(260px,1fr))" }}>
        {shown.map((s) => (
          <div key={s.key} style={{ display: "grid", gridTemplateColumns: "54px minmax(0,1fr)", gap: 12, alignItems: "start", padding: 12, borderRadius: 14, border: "1px solid var(--line)", background: "#fff" }}>
            <div style={{ width: 54, height: 54, borderRadius: 10, overflow: "hidden", background: "var(--bg)" }}>
              {s.image && <img src={s.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
            </div>
            <div style={{ minWidth: 0, display: "grid", gap: 3 }}>
              <Link href={s.href} style={{ fontWeight: 800, fontSize: 14.5, color: "var(--ink)", textDecoration: "none", overflowWrap: "anywhere" }}>{s.title}</Link>
              {s.detail && <span style={{ fontSize: 12.5, color: "#5a6067" }}>{s.detail}</span>}
              {s.reason && !compact && <span style={{ fontSize: 12.5, color: "#5a6067", fontStyle: "italic" }}>{s.reason}</span>}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 4 }}>
                <span style={{ fontWeight: 800, fontSize: 14 }}>{s.priceInc != null ? (s.add ? fmt(s.priceInc) : `From ${fmt(s.priceInc)}`) : ""}</span>
                {s.add
                  ? <button type="button" onClick={() => { s.add!.forEach((it) => addQuote(it)); setAdded((a) => [...a, s.key]); }} style={{ background: "var(--ink)", color: "#fff6ee", border: "none", borderRadius: 99, padding: "8px 16px", fontWeight: 800, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>Add</button>
                  : <Link href={s.href} style={{ border: "1px solid var(--ink)", color: "var(--ink)", borderRadius: 99, padding: "7px 14px", fontWeight: 800, fontSize: 13, textDecoration: "none" }}>Choose</Link>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
