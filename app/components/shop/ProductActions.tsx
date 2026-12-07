"use client";

import { useState } from "react";
import Link from "next/link";
import { addQuote, type QuoteItem } from "../../../lib/quoteCart";
import { toggleWish, useWishHas, type WishItem } from "../../../lib/wishlist";

// The buy box on a product page: one card with Add to cart (the main action) beside a
// heart to save it, Enquire under it at the same width, then the showroom visit and the
// brochure as two equal tiles, and the call-us line at the foot. Once added, the main
// button becomes "View cart" (quantity, m² and waste are set in the cart).

const Icon = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const BAG = "M6 7h12l-1.2 12.5a1.5 1.5 0 0 1-1.5 1.5H8.7a1.5 1.5 0 0 1-1.5-1.5zM9 7a3 3 0 0 1 6 0";
const TICK = "M5 12.5l4.5 4.5L19 7.5";
const HEART = "M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z";
const MAIL = "M3.5 6.5h17v11h-17zM4 7l8 6 8-6";
const PIN = "M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z";
const DOC = "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M12 11v6M9.5 14.5 12 17l2.5-2.5";
const PHONE = "M4 5c0 8.3 6.7 15 15 15 .6 0 1-.4 1-1v-2.4c0-.5-.3-.9-.8-1l-3-.6c-.4-.1-.9.1-1.1.5l-1 1.6a12 12 0 0 1-5-5l1.6-1c.4-.2.6-.7.5-1.1l-.6-3c-.1-.5-.5-.8-1-.8H5c-.6 0-1 .4-1 1z";

export default function ProductActions({
  cartItem,
  wishItem,
  enquireHref,
  enquireLabel,
  brochureHref,
}: {
  cartItem: Omit<QuoteItem, "id">;
  wishItem: WishItem;
  enquireHref: string;
  enquireLabel: string;
  brochureHref: string;
}) {
  const [added, setAdded] = useState(false);
  const saved = useWishHas(wishItem.href);

  return (
    <div className="ow-pa">
      <div className="ow-pa-row">
        {added ? (
          <Link href="/cart" className="ow-pa-btn ow-pa-primary ow-pa-added">
            <Icon d={TICK} /> Added. View cart <span className="ow-pa-arrow" aria-hidden="true">→</span>
          </Link>
        ) : (
          <button type="button" className="ow-pa-btn ow-pa-primary" onClick={() => { addQuote(cartItem); setAdded(true); }}>
            <Icon d={BAG} /> Add to cart
          </button>
        )}
        <button
          type="button"
          className={`ow-pa-heart${saved ? " is-saved" : ""}`}
          onClick={() => toggleWish(wishItem)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${wishItem.name} from saved` : `Save ${wishItem.name}`}
          title={saved ? "Saved" : "Save for later"}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={HEART} />
          </svg>
        </button>
      </div>

      <Link href={enquireHref} className="ow-pa-btn ow-pa-secondary">
        <Icon d={MAIL} /> {enquireLabel}
      </Link>

      <div className="ow-pa-tiles">
        <Link href="/book" className="ow-pa-tile">
          <span className="ow-pa-tile-icon"><Icon d={PIN} size={19} /></span>
          <span>
            <span className="ow-pa-tile-title">See it in the showroom</span>
            <span className="ow-pa-tile-sub">Book a visit in Baringa</span>
          </span>
        </Link>
        <Link href={brochureHref} className="ow-pa-tile">
          <span className="ow-pa-tile-icon"><Icon d={DOC} size={19} /></span>
          <span>
            <span className="ow-pa-tile-title">Download brochure</span>
            <span className="ow-pa-tile-sub">Print or save it as a PDF</span>
          </span>
        </Link>
      </div>

      <p className="ow-pa-foot">
        <Icon d={PHONE} size={14} />
        <span>
          <a href="tel:+61753755853">Call 07 5375 5853</a> or drop in to the Baringa showroom and we will have it ready to view.
        </span>
      </p>

      <style>{`
        .ow-pa { margin-top: 30px; padding: 18px; background: var(--surface); border: 1px solid var(--line); border-radius: 22px; box-shadow: 0 18px 40px -30px rgba(32,48,58,.45); display: grid; gap: 10px; }
        .ow-pa-row { display: flex; gap: 10px; }
        .ow-pa-btn { flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 54px; padding: 0 22px; border-radius: 99px; font: inherit; font-weight: 700; font-size: 15.5px; text-decoration: none; cursor: pointer; transition: transform .15s ease, box-shadow .2s ease, background .2s ease, border-color .2s ease; }
        .ow-pa-btn:active { transform: scale(.98); }
        .ow-pa-primary { border: none; background: var(--accent); color: #fff6ee; box-shadow: 0 14px 28px -14px rgba(208,106,69,.75); }
        .ow-pa-primary:hover { background: color-mix(in oklab, var(--accent) 88%, #000); box-shadow: 0 16px 30px -12px rgba(208,106,69,.8); }
        .ow-pa-added { background: var(--ink); box-shadow: 0 14px 28px -16px rgba(32,48,58,.7); }
        .ow-pa-added:hover { background: color-mix(in oklab, var(--ink) 85%, #fff); box-shadow: none; }
        .ow-pa-arrow { transition: transform .2s ease; }
        .ow-pa-btn:hover .ow-pa-arrow { transform: translateX(3px); }
        .ow-pa-secondary { border: 1.5px solid var(--ink); background: transparent; color: var(--ink); }
        .ow-pa-secondary:hover { background: var(--ink); color: #fff6ee; }
        .ow-pa-heart { flex: none; width: 54px; height: 54px; display: grid; place-items: center; border-radius: 99px; border: 1.5px solid var(--line); background: #fff; color: var(--ink); cursor: pointer; transition: all .2s ease; }
        .ow-pa-heart:hover { border-color: var(--accent); color: var(--accent); }
        .ow-pa-heart.is-saved { border-color: var(--accent); color: var(--accent); background: color-mix(in oklab, var(--accent) 10%, #fff); }
        .ow-pa-tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 4px; }
        .ow-pa-tile { display: flex; align-items: center; gap: 12px; padding: 13px 14px; border-radius: 16px; border: 1px solid var(--line); background: color-mix(in oklab, var(--bg) 70%, #fff); color: var(--ink); text-decoration: none; transition: border-color .2s ease, background .2s ease, transform .15s ease; }
        .ow-pa-tile:hover { border-color: color-mix(in oklab, var(--accent) 55%, transparent); background: #fff; transform: translateY(-1px); }
        .ow-pa-tile-icon { flex: none; width: 38px; height: 38px; display: grid; place-items: center; border-radius: 12px; background: color-mix(in oklab, var(--accent) 12%, #fff); color: var(--accent); }
        .ow-pa-tile-title { display: block; font-weight: 700; font-size: 14.5px; line-height: 1.25; }
        .ow-pa-tile-sub { display: block; font-size: 12.5px; color: #8a8577; margin-top: 2px; line-height: 1.3; }
        .ow-pa-foot { display: flex; align-items: flex-start; gap: 8px; margin: 4px 2px 0; font-size: 12.5px; line-height: 1.5; color: #8a8577; }
        .ow-pa-foot svg { flex: none; margin-top: 2px; }
        .ow-pa-foot a { color: var(--ink); font-weight: 700; text-decoration: none; }
        .ow-pa-foot a:hover { color: var(--accent); }
        @media (max-width: 480px) {
          .ow-pa { padding: 14px; border-radius: 18px; }
          .ow-pa-tiles { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
