"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { NavItem } from "../../../lib/onbase/client";
import { NAV_PREVIEWS } from "../../../lib/content";
import { rs } from "../../../lib/rs";
import { eyebrow, triggerStyle } from "./ShopMegaMenu";

// Header dropdown for a menu item with children (designed on /admin, e.g. Ideas & Inspiration), built to
// look exactly like the Shop mega-menu: the same trigger, a full-width panel that slides down, big
// staggered rows on the left, and a preview pane on the right that swaps its picture as you move between
// links (pictures + blurbs from NAV_PREVIEWS). Desktop only, like ShopMegaMenu; the phone menu lists the
// children under a collapsible row instead.
export default function NavMegaMenu({ item, panelTop = 70 }: { item: NavItem; panelTop?: number }) {
  const children = item.children ?? [];
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openNow = () => {
    if (timer.current) clearTimeout(timer.current);
    setOpen(true);
  };
  const closeSoon = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 130);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const active = children[Math.min(focus, children.length - 1)];
  const preview = active ? NAV_PREVIEWS[active.href] : undefined;
  const hasPreviews = children.some((c) => NAV_PREVIEWS[c.href]);

  return (
    <div onMouseEnter={openNow} onMouseLeave={closeSoon}>
      <a href={item.href || children[0]?.href || "/"} onFocus={openNow} aria-expanded={open} style={triggerStyle(open)}>
        {item.label}
        <svg
          viewBox="0 0 12 8"
          width="9"
          height="6"
          aria-hidden="true"
          style={{ marginLeft: 5, opacity: 0.55, transform: open ? "rotate(180deg)" : "none", transition: "transform .3s" }}
        >
          <path d="M1 1.5 L6 6.5 L11 1.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>

      <div
        onMouseEnter={openNow}
        onMouseLeave={closeSoon}
        aria-hidden={!open}
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          top: panelTop,
          zIndex: 149,
          overflow: "hidden auto",
          maxHeight: `calc(100vh - ${panelTop}px)`,
          clipPath: open ? "inset(0 0 0 0)" : "inset(0 0 100% 0)",
          transition: "clip-path .55s cubic-bezier(.76,0,.19,1)",
          pointerEvents: open ? "auto" : "none",
          background: "color-mix(in oklab, var(--bg) 94%, #fff)",
          borderBottom: "1px solid var(--line)",
          boxShadow: open ? "0 40px 80px -34px rgba(32,48,58,.5)" : "none",
        }}
      >
        <div
          className="ow-navmega-inner"
          style={{
            maxWidth: 1240,
            margin: "0 auto",
            padding: "28px 28px 32px",
            display: "grid",
            gridTemplateColumns: hasPreviews ? "minmax(0,1fr) minmax(0,1fr)" : "minmax(0,560px)",
            gap: 46,
          }}
        >
          {/* Left: the links */}
          <div>
            <div style={{ ...eyebrow, marginBottom: 6 }}>{item.label}</div>
            {children.map((c, i) => (
              <Link
                key={`${c.label}-${c.href}`}
                href={c.href}
                onMouseEnter={() => setFocus(i)}
                onFocus={() => setFocus(i)}
                onClick={() => setOpen(false)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  width: "100%",
                  textDecoration: "none",
                  color: i === focus ? "var(--accent)" : "var(--ink)",
                  borderBottom: "1px solid var(--line)",
                  padding: "12px 4px",
                  paddingLeft: open && i === focus ? 12 : 4,
                  opacity: open ? 1 : 0,
                  transform: open ? "translateY(0)" : "translateY(18px)",
                  transition: `opacity .5s ${i * 0.04 + 0.05}s, transform .5s ${i * 0.04 + 0.05}s, color .25s, padding-left .25s`,
                  fontFamily: "var(--font-archivo)",
                  fontWeight: 800,
                  fontSize: 17,
                  letterSpacing: "-.01em",
                }}
              >
                <span style={{ flex: 1 }}>{c.label}</span>
                <span aria-hidden style={{ opacity: i === focus ? 1 : 0.35, transition: "opacity .25s" }}>→</span>
              </Link>
            ))}
          </div>

          {/* Right: preview of the hovered link */}
          {hasPreviews && active && (
            <div className="ow-navmega-preview">
              <div style={eyebrow}>{active.label}</div>
              {preview ? (
                <Link
                  href={active.href}
                  onClick={() => setOpen(false)}
                  style={{ display: "block", position: "relative", height: 260, borderRadius: 16, overflow: "hidden", background: "#efece5", border: "1px solid var(--line)", textDecoration: "none" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={active.href}
                    src={rs(preview.image, 828)}
                    alt={active.label}
                    // the panel is closed (and hidden on phones) at first: no <head> preload on every page
                    loading="lazy"
                    style={{ width: "100%", height: "100%", objectFit: preview.contain ? "contain" : "cover", padding: preview.contain ? "16px 0" : 0, display: "block", animation: "owNavMegaFade .5s ease" }}
                  />
                </Link>
              ) : (
                <div style={{ height: 260, borderRadius: 16, background: "#efece5", border: "1px solid var(--line)" }} />
              )}
              {preview?.blurb && <p style={{ margin: "14px 0 0", fontSize: 14.5, lineHeight: 1.6, color: "#5a6067", maxWidth: "52ch" }}>{preview.blurb}</p>}
              <Link
                href={active.href}
                onClick={() => setOpen(false)}
                style={{ display: "inline-block", marginTop: 12, color: "var(--accent)", fontWeight: 700, fontSize: 14, textDecoration: "none" }}
              >
                {preview?.cta ?? `Open ${active.label.toLowerCase()}`} →
              </Link>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes owNavMegaFade{from{opacity:0}to{opacity:1}}
        @media(max-width:900px){
          .ow-navmega-inner{grid-template-columns:1fr!important;gap:18px!important;padding:22px 18px 26px!important}
          .ow-navmega-preview{display:none!important}
        }
      `}</style>
    </div>
  );
}
