"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Markdown } from "../../lib/markdown";
import type { HubKind } from "../../lib/guides";

// Interactive body of /guides (layout from Reagan's Claude Design mock-up, on our theme): search with popular
// searches, four quick tools, a topic list beside a compact list of guides, quick answers and "ask a real
// person". Every row is in the HTML (hidden when filtered out) so search engines see every guide link.
// A topic can be linked to with a hash, e.g. /guides#diy.

export type HubItem = { id: string; title: string; kind: HubKind; topic: string; href: string; search: string; start: boolean };
export type HubTopic = { id: string; label: string; sub: string; count: number };
type QuickTool = { title: string; sub: string; href: string; icon: "calc" | "clips" | "quiz" | "drain" };

const ICONS: Record<QuickTool["icon"], React.ReactNode> = {
  calc: <><rect x="5" y="3" width="14" height="18" rx="2" /><rect x="8" y="6" width="8" height="3.5" rx=".5" /><path d="M8.5 13h1M12 13h1M15 13h.5M8.5 16.5h1M12 16.5h1M15 16.5h.5" /></>,
  clips: <><rect x="3.5" y="3.5" width="7" height="7" rx="1" /><rect x="13.5" y="3.5" width="7" height="7" rx="1" /><rect x="3.5" y="13.5" width="7" height="7" rx="1" /><rect x="13.5" y="13.5" width="7" height="7" rx="1" /></>,
  quiz: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6" /><path d="M12 17h.01" /></>,
  drain: <><rect x="3" y="8" width="18" height="8" rx="1.5" /><path d="M6.5 11v2M9.5 11v2M12.5 11v2M15.5 11v2M18 11v2" /></>,
};
const TINT: Record<QuickTool["icon"], string> = {
  calc: "color-mix(in oklab, var(--accent) 16%, #fff)",
  clips: "color-mix(in oklab, var(--accent) 16%, #fff)",
  quiz: "color-mix(in oklab, var(--sea) 14%, #fff)",
  drain: "color-mix(in oklab, var(--sea) 14%, #fff)",
};
const BADGE: Record<HubKind, React.CSSProperties> = {
  Guide: { background: "color-mix(in oklab, var(--sea) 12%, #fff)", color: "var(--sea)" },
  Calculator: { background: "color-mix(in oklab, var(--accent) 15%, #fff)", color: "color-mix(in oklab, var(--accent) 80%, #000)" },
  Tool: { background: "#efe7d8", color: "#6b5a3e" },
  Help: { background: "#e9edf0", color: "#4a5862" },
};

export default function GuidesHub({ items, topics, popular, tools, faqs, phone, email, hours }: {
  items: HubItem[];
  topics: HubTopic[];
  popular: { label: string; q: string }[];
  tools: QuickTool[];
  faqs: { q: string; a: string }[];
  phone: string;
  email: string;
  hours: string;
}) {
  const [topic, setTopic] = useState("start");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(0);

  // /guides#diy opens that topic.
  useEffect(() => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    if (h && topics.some((t) => t.id === h)) setTopic(h);
  }, [topics]);
  const pick = (id: string) => {
    setTopic(id);
    setQ("");
    try { history.replaceState(null, "", id === "start" ? window.location.pathname : `#${id}`); } catch { /* fine */ }
  };

  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visible = useMemo(() => {
    const show = (it: HubItem) => (words.length ? words.every((w) => it.search.includes(w)) : topic === "start" ? it.start : it.topic === topic);
    return new Set(items.filter(show).map((it) => it.id));
  }, [items, topic, words.join(" ")]); // eslint-disable-line react-hooks/exhaustive-deps
  const cur = topics.find((t) => t.id === topic) ?? topics[0];
  const labelOf = Object.fromEntries(topics.map((t) => [t.id, t.label]));
  const telHref = `tel:${phone.replace(/[^0-9+]/g, "")}`;
  const titleHits = (it: HubItem) => words.filter((w) => it.title.toLowerCase().includes(w)).length;
  const ranked = items.filter((it) => visible.has(it.id)).sort((a, b) => titleHits(b) - titleHits(a));

  return (
    <>
      {/* ── HERO: search ── */}
      <section style={{ background: "var(--ink)", color: "#fff6ee", padding: "34px 0 84px" }}>
        <div className="gh-wrap">
          <nav style={{ fontSize: 13, color: "rgba(255,246,238,.65)", marginBottom: 14 }} aria-label="Breadcrumb">
            <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>Home</Link>
            <span style={{ margin: "0 8px" }}>/</span>
            <span style={{ color: "#fff6ee", fontWeight: 600 }}>Guides &amp; help</span>
          </nav>
          <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, letterSpacing: "-.03em", fontSize: "clamp(32px,5vw,52px)", lineHeight: 1.05, margin: 0 }}>What do you need help with?</h1>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: "rgba(255,246,238,.8)", margin: "14px 0 22px", maxWidth: "64ch" }}>
            Straight answers from a real tile shop. Search, pick a topic, or grab a calculator.
          </p>
          <label className="gh-search">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <span className="gh-sr">Search guides and help</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try 'slip rating', 'grout colour' or 'returns'" />
          </label>
          <div className="gh-pops">
            <span style={{ fontSize: 13.5, color: "rgba(255,246,238,.7)", marginRight: 2, flexShrink: 0 }}>Popular:</span>
            {popular.map((p) => (
              <button key={p.q} type="button" className="gh-pop" onClick={() => setQ(p.q)}>{p.label}</button>
            ))}
          </div>
        </div>
      </section>

      <div className="gh-wrap">
        {/* ── Quick tools ── */}
        <div className="gh-tools">
          {tools.map((t) => (
            <Link key={t.href} href={t.href} className="gh-tool">
              <span style={{ flexShrink: 0, width: 40, height: 40, borderRadius: 10, display: "grid", placeItems: "center", background: TINT[t.icon], color: "var(--ink)" }}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[t.icon]}</svg>
              </span>
              <span style={{ minWidth: 0 }}>
                <span style={{ display: "block", fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 15, lineHeight: 1.25 }}>{t.title}</span>
                <span style={{ display: "block", fontSize: 13, color: "#5a6067", marginTop: 2 }}>{t.sub}</span>
              </span>
            </Link>
          ))}
        </div>

        {/* ── Topics + list ── */}
        <div className="gh-main">
          <aside>
            <p className="gh-topics-head">Topics</p>
            <div className="gh-topics" role="tablist" aria-label="Topics">
              {topics.map((t) => {
                const on = !words.length && t.id === topic;
                return (
                  <button key={t.id} type="button" role="tab" aria-selected={on} className={`gh-topic${on ? " on" : ""}`} onClick={() => pick(t.id)}>
                    <span>{t.label}</span>
                    <span className="gh-count">{t.count}</span>
                  </button>
                );
              })}
            </div>
          </aside>
          <section aria-live="polite" style={{ minWidth: 0 }}>
            <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(22px,2.6vw,28px)", letterSpacing: "-.02em", margin: "0 0 4px" }}>
              {words.length ? `${visible.size} result${visible.size === 1 ? "" : "s"} for "${q.trim()}"` : cur.label}
            </h2>
            <p style={{ fontSize: 15, color: "#5a6067", margin: "0 0 16px" }}>{words.length ? "Searching every guide, calculator and help page." : cur.sub}</p>
            <div className="gh-list">
              {/* Searching: matches only, title matches first. Browsing: every row stays in the HTML, hidden by topic. */}
              {(words.length ? ranked : items).map((it) => (
                <Link key={it.id} href={it.href} className="gh-row" hidden={!visible.has(it.id)}>
                  <span className="gh-badge" style={BADGE[it.kind]}>{it.kind}</span>
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <span style={{ display: "block", fontFamily: "var(--font-archivo)", fontWeight: 700, fontSize: 15.5, lineHeight: 1.3, color: "var(--ink)" }}>{it.title}</span>
                    <span style={{ display: "block", fontSize: 13, color: "#7a7f84", marginTop: 2 }}>{labelOf[it.topic]}</span>
                  </span>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, color: "#9aa0a5" }}><path d="m9 6 6 6-6 6" /></svg>
                </Link>
              ))}
              {visible.size === 0 && (
                <p style={{ margin: 0, padding: "22px 20px", fontSize: 15, color: "#5a6067" }}>
                  Nothing matches that yet. Try another word, check our <Link href="/faq" style={{ color: "var(--accent)", fontWeight: 700 }}>common questions</Link>, or ask us below.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* ── Quick answers ── */}
        {faqs.length > 0 && (
          <div className="gh-main gh-faq">
            <div>
              <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(22px,2.6vw,28px)", letterSpacing: "-.02em", margin: "0 0 8px" }}>Quick answers</h2>
              <p style={{ fontSize: 15, lineHeight: 1.6, color: "#5a6067", margin: 0 }}>The questions we get asked most, answered in a line or two. <Link href="/faq" style={{ color: "var(--accent)", fontWeight: 700, whiteSpace: "nowrap" }}>All questions</Link></p>
            </div>
            <div style={{ borderTop: "1px solid var(--line)" }}>
              {faqs.map((f, i) => {
                const isOpen = open === i;
                return (
                  <div key={f.q} style={{ borderBottom: "1px solid var(--line)" }}>
                    <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)} className="gh-q">
                      <span>{f.q}</span>
                      <span aria-hidden style={{ color: "var(--accent)", fontSize: 24, lineHeight: 1, flexShrink: 0, transform: isOpen ? "rotate(45deg)" : "none", transition: "transform .2s ease" }}>+</span>
                    </button>
                    {isOpen && <div className="gh-a"><Markdown source={f.a} /></div>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Ask a real person ── */}
        <section className="gh-band">
          <div>
            <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(22px,2.6vw,28px)", letterSpacing: "-.02em", margin: "0 0 6px" }}>Still stuck? Ask a real person.</h2>
            <p style={{ fontSize: 15.5, lineHeight: 1.6, margin: 0, color: "rgba(255,246,238,.88)" }}>
              Tell us the tile, the room and the problem.{hours ? ` Showroom hours: ${hours}.` : ""}
            </p>
          </div>
          <div className="gh-band-ctas">
            <a href={telHref} className="gh-btn gh-btn-solid">Call {phone}</a>
            <a href={`mailto:${email}`} className="gh-btn">Email us</a>
            <Link href="/book" className="gh-btn">Book a visit</Link>
          </div>
        </section>

        <p style={{ margin: "26px 0 0", fontSize: 15, color: "#5a6067" }}>
          Looking for ideas rather than answers? <Link href="/blog" style={{ color: "var(--accent)", fontWeight: 700 }}>Browse Ideas &amp; Inspiration</Link>.
        </p>
      </div>

      <style>{`
        .gh-wrap { max-width: 1240px; margin: 0 auto; padding: 0 28px; }
        .gh-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
        .gh-search { display: flex; align-items: center; gap: 12px; max-width: 620px; background: #fff; color: #6b7177; border-radius: 12px; padding: 0 16px; box-shadow: 0 10px 30px -18px rgba(0,0,0,.5); }
        .gh-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font: inherit; font-size: 16px; color: var(--ink); padding: 15px 0; }
        .gh-search:focus-within { box-shadow: 0 0 0 3px color-mix(in oklab, var(--accent) 45%, transparent); }
        .gh-pops { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 16px; }
        .gh-pop { flex-shrink: 0; font: inherit; font-size: 13.5px; font-weight: 600; color: #fff6ee; background: rgba(255,246,238,.08); border: 1px solid rgba(255,246,238,.28); border-radius: 999px; padding: 7px 14px; cursor: pointer; }
        .gh-pop:hover { background: rgba(255,246,238,.16); }
        .gh-tools { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-top: -46px; position: relative; }
        .gh-tool { display: flex; align-items: center; gap: 12px; background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 16px; text-decoration: none; color: var(--ink); box-shadow: 0 14px 30px -24px rgba(32,48,58,.45); transition: border-color .15s, transform .15s; }
        .gh-tool:hover { border-color: color-mix(in oklab, var(--accent) 45%, var(--line)); transform: translateY(-2px); }
        .gh-main { display: grid; grid-template-columns: 230px minmax(0, 1fr); gap: 36px; margin-top: 44px; align-items: start; }
        .gh-main > * { min-width: 0; } /* lets the phone topic chips scroll instead of widening the page */
        .gh-topics-head { font-size: 11.5px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: #7a7f84; margin: 4px 10px 10px; }
        .gh-topics { display: flex; flex-direction: column; gap: 2px; }
        .gh-topic { display: flex; justify-content: space-between; align-items: center; gap: 10px; font: inherit; font-size: 14.5px; font-weight: 600; text-align: left; color: var(--ink); background: transparent; border: 0; border-radius: 9px; padding: 10px 12px; cursor: pointer; }
        .gh-topic:hover { background: color-mix(in oklab, var(--ink) 6%, transparent); }
        .gh-topic.on { background: var(--ink); color: #fff6ee; }
        .gh-count { font-size: 12.5px; opacity: .55; }
        .gh-list { background: #fff; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
        .gh-row { display: flex; align-items: center; gap: 16px; padding: 14px 18px; text-decoration: none; transition: background .12s; }
        .gh-row:hover { background: color-mix(in oklab, var(--accent) 5%, #fff); }
        .gh-row[hidden] { display: none; }
        /* a line between visible rows only (hidden rows stay in the HTML) */
        .gh-row:not([hidden]) ~ .gh-row:not([hidden]) { border-top: 1px solid var(--line); }
        .gh-badge { flex-shrink: 0; width: 92px; text-align: center; font-size: 10.5px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; border-radius: 6px; padding: 5px 0; }
        .gh-faq { margin-top: 64px; }
        .gh-q { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 16px; font: inherit; font-family: var(--font-archivo); font-weight: 700; font-size: 16.5px; text-align: left; color: var(--ink); background: none; border: 0; padding: 18px 2px; cursor: pointer; }
        .gh-a { font-size: 15.5px; line-height: 1.7; color: #3a444a; padding: 0 2px 16px; max-width: 72ch; }
        .gh-a p { margin: 0 0 10px; }
        .gh-a a { color: var(--accent); font-weight: 700; }
        .gh-band { display: flex; justify-content: space-between; align-items: center; gap: 24px; flex-wrap: wrap; margin-top: 60px; border-radius: 18px; padding: 28px 30px; background: var(--accent); color: #fff6ee; }
        .gh-band-ctas { display: flex; flex-wrap: wrap; gap: 10px; }
        .gh-btn { display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 14.5px; text-decoration: none; color: #fff6ee; border: 1px solid rgba(255,246,238,.6); border-radius: 10px; padding: 12px 18px; }
        .gh-btn:hover { background: rgba(255,246,238,.12); }
        .gh-btn-solid { background: #fff; color: var(--ink); border-color: #fff; }
        .gh-btn-solid:hover { background: #fff6ee; }
        @media (max-width: 980px) {
          .gh-tools { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 760px) {
          .gh-wrap { padding: 0 18px; }
          .gh-main { grid-template-columns: 1fr; gap: 18px; margin-top: 30px; }
          .gh-topics-head { display: none; }
          .gh-topics { flex-direction: row; overflow-x: auto; gap: 8px; padding-bottom: 6px; margin: 0 -18px; padding-left: 18px; padding-right: 18px; scrollbar-width: none; }
          .gh-topics::-webkit-scrollbar { display: none; }
          .gh-topic { flex-shrink: 0; border: 1px solid var(--line); background: #fff; border-radius: 999px; padding: 8px 14px; white-space: nowrap; }
          .gh-topic.on { border-color: var(--ink); }
          .gh-row { padding: 13px 14px; gap: 12px; }
          .gh-badge { width: auto; padding: 4px 7px; font-size: 9.5px; }
          .gh-faq { margin-top: 44px; }
          .gh-band { padding: 24px 20px; }
        }
        @media (max-width: 760px) {
          .gh-pops { flex-wrap: nowrap; overflow-x: auto; margin: 16px -18px 0; padding: 0 18px 4px; scrollbar-width: none; }
          .gh-pops::-webkit-scrollbar { display: none; }
        }
        /* Phones: the four tools sit 2 x 2, title only, so the guides list is closer to the top. */
        @media (max-width: 460px) {
          .gh-tools { gap: 10px; }
          .gh-tool { padding: 12px; gap: 10px; }
          .gh-tool > span:first-child { width: 34px !important; height: 34px !important; }
          .gh-tool > span:last-child > span:last-child { display: none !important; }
          .gh-tool > span:last-child > span:first-child { font-size: 13.5px !important; }
        }
      `}</style>
    </>
  );
}
