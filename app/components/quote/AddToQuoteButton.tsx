"use client";

import { useState } from "react";
import Link from "next/link";
import { addQuote, type QuoteItem } from "../../../lib/quoteCart";

// "Add to cart" - puts the product (or the current build) in the cart. The quantity /
// m² / waste are set in the cart itself (/cart), so this is one tap.
export default function AddToQuoteButton({ item, label = "Add to cart" }: { item: Omit<QuoteItem, "id">; label?: string }) {
  const [added, setAdded] = useState(false);
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
      <button
        type="button"
        onClick={() => { addQuote(item); setAdded(true); }}
        style={{
          display: "inline-flex", alignItems: "center", gap: 9, cursor: "pointer", fontFamily: "inherit",
          fontWeight: 700, fontSize: 15, padding: "14px 24px", borderRadius: 99, border: "1px solid var(--ink)",
          background: added ? "var(--ink)" : "#fff", color: added ? "#fff6ee" : "var(--ink)", transition: "all .2s ease",
        }}
      >
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 7h12l-1.2 12.5a1.5 1.5 0 0 1-1.5 1.5H8.7a1.5 1.5 0 0 1-1.5-1.5z" /><path d="M9 7a3 3 0 0 1 6 0" />
        </svg>
        {added ? "Added to cart" : label}
      </button>
      {added && <Link href="/cart" style={{ fontWeight: 700, fontSize: 14, color: "var(--accent)" }}>View cart →</Link>}
    </span>
  );
}
