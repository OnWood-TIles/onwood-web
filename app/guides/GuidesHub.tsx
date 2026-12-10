"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Markdown } from "../../lib/markdown";
import type { HubKind } from "../../lib/guides";
import { HELP_CSS } from "../components/help/helpCss";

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

      <style>{HELP_CSS}</style>
    </>
  );
}
