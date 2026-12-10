"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Markdown } from "../../lib/markdown";
import type { FaqCategory } from "../../lib/faq";
import { HELP_CSS } from "../components/help/helpCss";

// The FAQ page body, in the same help-centre layout as /guides (Reagan 2026-12-10: the old page was ~45
// questions down one long page): search with popular searches, the three tips, topics beside one topic's
// questions at a time, and "ask a real person". Every question stays in the HTML (hidden when filtered out)
// so the FAQPage data and search engines see them all. A topic can be linked with a hash, e.g. /faq#delivery.

const POPULAR = [
  { label: "Samples", q: "sample" },
  { label: "Delivery", q: "deliver" },
  { label: "Trade pricing", q: "trade" },
  { label: "Returns", q: "return" },
  { label: "Outdoor & pools", q: "outdoor" },
  { label: "Vanities", q: "vanit" },
];

export default function FaqClient({ categories, intro, tips, phone, email, hours }: {
  categories: FaqCategory[];
  intro: string;
  tips: string[];
  phone: string;
  email: string;
  hours: string;
}) {
  const [topic, setTopic] = useState(categories[0]?.slug ?? "");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    if (h && categories.some((c) => c.slug === h)) setTopic(h);
  }, [categories]);
  const pick = (slug: string) => {
    setTopic(slug);
    setQ("");
    setOpen(null);
    try { history.replaceState(null, "", `#${slug}`); } catch { /* fine */ }
  };

  const all = useMemo(() => categories.flatMap((c) => c.items.map((it, i) => ({ ...it, key: `${c.slug}:${i}`, cat: c.slug, catTitle: c.title, hay: `${it.q} ${it.a} ${c.title}`.toLowerCase() }))), [categories]);
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (it: (typeof all)[number]) => (words.length ? words.every((w) => it.hay.includes(w)) : it.cat === topic);
  const qHits = (it: (typeof all)[number]) => words.filter((w) => it.q.toLowerCase().includes(w)).length;
  // Searching: matches only, question matches first. Browsing: every question in the HTML, hidden by topic.
  const list = words.length ? all.filter(matches).sort((a, b) => qHits(b) - qHits(a)) : all;
  const count = words.length ? list.length : all.filter(matches).length;
  const cur = categories.find((c) => c.slug === topic) ?? categories[0];
  const telHref = `tel:${phone.replace(/[^0-9+]/g, "")}`;

  return (
    <>
      {/* ── HERO: search ── */}
      <section style={{ background: "var(--ink)", color: "#fff6ee", padding: "34px 0 84px" }}>
        <div className="gh-wrap">
          <nav style={{ fontSize: 13, color: "rgba(255,246,238,.65)", marginBottom: 14 }} aria-label="Breadcrumb">
            <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>Home</Link>
            <span style={{ margin: "0 8px" }}>/</span>
            <Link href="/guides" style={{ color: "inherit", textDecoration: "none" }}>Guides &amp; help</Link>
            <span style={{ margin: "0 8px" }}>/</span>
            <span style={{ color: "#fff6ee", fontWeight: 600 }}>Questions</span>
          </nav>
          <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, letterSpacing: "-.03em", fontSize: "clamp(32px,5vw,52px)", lineHeight: 1.05, margin: 0 }}>Questions, answered.</h1>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: "rgba(255,246,238,.8)", margin: "14px 0 22px", maxWidth: "64ch" }}>{intro}</p>
          <label className="gh-search">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <span className="gh-sr">Search the questions</span>
            <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setOpen(null); }} placeholder="Try 'samples', 'delivery' or 'deposit'" />
          </label>
          <div className="gh-pops">
            <span style={{ fontSize: 13.5, color: "rgba(255,246,238,.7)", marginRight: 2, flexShrink: 0 }}>Popular:</span>
            {POPULAR.map((p) => (
              <button key={p.q} type="button" className="gh-pop" onClick={() => { setQ(p.q); setOpen(null); }}>{p.label}</button>
            ))}
          </div>
        </div>
      </section>

      <div className="gh-wrap">
        {/* ── Three things worth doing ── */}
        {tips.length > 0 && (
          <div className="gh-tips" aria-label="Three things worth doing">
            {tips.map((t, i) => (
              <div key={t} className="gh-tip"><span className="gh-tip-n">{i + 1}</span><span>{t}</span></div>
            ))}
          </div>
        )}

        {/* ── Topics + questions ── */}
        <div className="gh-main">
          <aside>
            <p className="gh-topics-head">Topics</p>
            <div className="gh-topics" role="tablist" aria-label="Topics">
              {categories.map((c) => {
                const on = !words.length && c.slug === topic;
                return (
                  <button key={c.slug} type="button" role="tab" aria-selected={on} className={`gh-topic${on ? " on" : ""}`} onClick={() => pick(c.slug)}>
                    <span>{c.title}</span>
                    <span className="gh-count">{c.items.length}</span>
                  </button>
                );
              })}
            </div>
          </aside>
          <section aria-live="polite" style={{ minWidth: 0 }}>
            <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(22px,2.6vw,28px)", letterSpacing: "-.02em", margin: "0 0 4px" }}>
              {words.length ? `${count} result${count === 1 ? "" : "s"} for "${q.trim()}"` : cur?.title}
            </h2>
            <p style={{ fontSize: 15, color: "#5a6067", margin: "0 0 16px" }}>{words.length ? "Searching every question and answer." : `${count} question${count === 1 ? "" : "s"}. Tap one to see the answer.`}</p>
            <div className="gh-list">
              {list.map((it) => {
                const isOpen = open === it.key;
                return (
                  <div key={it.key} className="gh-fitem" hidden={!matches(it)}>
                    <h3 style={{ margin: 0 }}>
                      <button type="button" className="gh-q" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : it.key)}>
                        <span>
                          {it.q}
                          {words.length > 0 && <span className="gh-fcat">{it.catTitle}</span>}
                        </span>
                        <span aria-hidden style={{ color: "var(--accent)", fontSize: 24, lineHeight: 1, flexShrink: 0, transform: isOpen ? "rotate(45deg)" : "none", transition: "transform .2s ease" }}>+</span>
                      </button>
                    </h3>
                    {isOpen && <div className="gh-a"><Markdown source={it.a} /></div>}
                  </div>
                );
              })}
              {count === 0 && (
                <p style={{ margin: 0, padding: "22px 20px", fontSize: 15, color: "#5a6067" }}>
                  No question matches that yet. Try another word, browse our <Link href="/guides" style={{ color: "var(--accent)", fontWeight: 700 }}>guides</Link>, or ask us below.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* ── Ask a real person ── */}
        <section className="gh-band">
          <div>
            <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(22px,2.6vw,28px)", letterSpacing: "-.02em", margin: "0 0 6px" }}>Still have a question? Ask a real person.</h2>
            <p style={{ fontSize: 15.5, lineHeight: 1.6, margin: 0, color: "rgba(255,246,238,.88)" }}>
              Send through your room sizes or plans and we&apos;ll work out quantities, wastage and the bits your tiler needs.{hours ? ` Showroom hours: ${hours}.` : ""}
            </p>
          </div>
          <div className="gh-band-ctas">
            <a href={telHref} className="gh-btn gh-btn-solid">Call {phone}</a>
            <Link href="/contact" className="gh-btn">Send an enquiry</Link>
            <a href={`mailto:${email}`} className="gh-btn">Email us</a>
          </div>
        </section>

        <p style={{ margin: "26px 0 0", fontSize: 15, color: "#5a6067" }}>
          Want the longer answers? <Link href="/guides" style={{ color: "var(--accent)", fontWeight: 700 }}>Browse our tiling guides and calculators</Link>.
        </p>
      </div>

      <style>{HELP_CSS}</style>
    </>
  );
}
