"use client";

import { useEffect, useState } from "react";
import { NAV_LINKS, SHOP } from "../../../lib/content";
import { SPECIALS_ENABLED, SHOWROOM_OPEN } from "../../../lib/flags";
import { useNavConfig } from "./NavConfigProvider";
import { useShopMenu } from "./ShopMenuProvider";
import ShopMegaMenu from "./ShopMegaMenu";
import NavMegaMenu from "./NavMegaMenu";
import type { NavItem } from "../../../lib/onbase/client";
import styles from "./marketingNav.module.css";
import SiteSearch from "./SiteSearch";

// Fixed marketing header transcribed from .refwork/tiles-sections/00-header-header.html.
// Adds a scrolled state (background/blur intensify past 12px) and a mobile
// hamburger that toggles a dropdown of the same links. Anchor links scroll the
// current page; /specials is an internal route via next/link.
// The link set comes from the /admin nav designer (NavConfigProvider); until
// something is designed there, the built-in NAV_LINKS + Specials render.
export default function MarketingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [subOpen, setSubOpen] = useState<string | null>(null); // phone menu: which dropdown item is expanded
  const closeMenu = () => { setOpen(false); setShopOpen(false); setSubOpen(null); };
  const designed = useNavConfig();
  const shopDepts = useShopMenu();
  const rawItems: NavItem[] = designed.length
    ? designed.filter((i) => SPECIALS_ENABLED || i.href !== "/specials")
    : [...NAV_LINKS.map((l) => ({ label: l.label, href: l.href })), ...(SPECIALS_ENABLED ? [{ label: "Specials", href: "/specials" }] : [])];
  // The Shop mega-menu is always rendered as the shop entry, so drop any "Shop"
  // item from the designed/built-in list to avoid a duplicate Shop button.
  const listed: NavItem[] = rawItems
    .filter((i) => (i.label || "").trim().toLowerCase() !== "shop" && i.href !== "/shop")
    // Until opening day the Showroom link goes to the opening page (date, appointments, opening-day signup).
    .map((i) => (!SHOWROOM_OPEN && i.href === "/#showroom" ? { ...i, href: "/showroom" } : i));
  // The HQ-designed menu has no Showroom link, so add one (before Contact) until opening day.
  const hasShowroom = listed.some((i) => i.href === "/showroom" || (i.label || "").trim().toLowerCase() === "showroom");
  const at = listed.findIndex((i) => (i.label || "").trim().toLowerCase() === "contact");
  const items: NavItem[] = SHOWROOM_OPEN || hasShowroom
    ? listed
    : [...listed.slice(0, at < 0 ? listed.length : at), { label: "Showroom", href: "/showroom" }, ...listed.slice(at < 0 ? listed.length : at)];
  const tel = `tel:${SHOP.phone.replace(/[^0-9+]/g, "")}`;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const linkStyle: React.CSSProperties = {
    textDecoration: "none",
    color: "inherit",
    fontWeight: 600,
    fontSize: 14,
    padding: "8px 12px",
    borderRadius: 9,
    opacity: 0.8,
  };

  return (
    <>
    <header
      className={styles.header}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 150,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 28px",
        background: scrolled
          ? "color-mix(in oklab, var(--bg) 88%, transparent)"
          : "color-mix(in oklab, var(--bg) 62%, transparent)",
        backdropFilter: scrolled ? "blur(20px)" : "blur(16px)",
        WebkitBackdropFilter: scrolled ? "blur(20px)" : "blur(16px)",
        borderBottom: "1px solid var(--line)",
        boxShadow: scrolled ? "0 10px 30px -22px rgba(32,48,58,.4)" : "none",
        transition: "background .3s ease, backdrop-filter .3s ease, box-shadow .3s ease",
      }}
    >
      {/* Brand: roof mark + ONWOOD wordmark */}
      <a
        href="/"
        aria-label="OnWood Tiles home"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 11,
          textDecoration: "none",
          color: "inherit",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/onwood-logo-ink-sm.png" alt="OnWood Tiles" style={{ height: 44, width: "auto", display: "block" }} />
      </a>

      {/* Desktop nav */}
      <nav className={styles.desktopNav} aria-label="Primary">
        <ShopMegaMenu depts={shopDepts} />
        {items.map((item) =>
          item.children?.length ? (
            // Dropdown item: the same full-width panel as the Shop menu.
            <NavMegaMenu key={item.label} item={item} />
          ) : (
            <a
              key={item.label}
              href={item.href || "/"}
              style={{ ...linkStyle, ...(item.label === "Specials" ? { color: "var(--accent)", fontWeight: 700, opacity: 1 } : {}) }}
            >
              {item.label}
            </a>
          ),
        )}
        <a href={tel} className={styles.callBtn} aria-label={`Call ${SHOP.phone}`} title={`Call ${SHOP.phone}`}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" /></svg>
        </a>
        <SiteSearch variant="icon" />
        <a
          href="/book"
          style={{
            textDecoration: "none",
            color: "#fff",
            background: "var(--ink)",
            fontWeight: 700,
            fontSize: 14,
            padding: "10px 20px",
            borderRadius: 100,
            marginLeft: 6,
            whiteSpace: "nowrap",
          }}
        >
          Book a visit
        </a>
      </nav>

      {/* Mobile: search, tap to call, then the hamburger */}
      <div className={styles.searchMobile}><SiteSearch variant="bar" /></div>
      <a href={tel} className={`${styles.callBtn} ${styles.callBtnMobile}`} aria-label={`Call ${SHOP.phone}`}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" /></svg>
      </a>
      <button
        type="button"
        className={styles.burger}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          {open ? (
            <path
              d="M6 6 L18 18 M18 6 L6 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M4 7 H20 M4 12 H20 M4 17 H20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}
        </svg>
      </button>

    </header>

      {/* Mobile full-screen menu - rendered OUTSIDE the <header> on purpose: the
          header's backdrop-filter makes any position:fixed child position/stack
          relative to the header (a ~68px bar), which trapped this menu behind the
          page. As a sibling it covers the viewport with its own high z-index. */}
      {open ? (
        <div className={styles.mobileMenu}>
          {shopDepts.length > 0 && (
            <div>
              <button
                type="button"
                className={styles.mobileLink}
                aria-expanded={shopOpen}
                onClick={() => setShopOpen((v) => !v)}
                style={{ width: "100%", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}
              >
                <span>Shop</span>
                <svg viewBox="0 0 12 8" width="14" height="10" aria-hidden="true" style={{ opacity: 0.5, transform: shopOpen ? "rotate(180deg)" : "none", transition: "transform .25s ease" }}>
                  <path d="M1 1.5 L6 6.5 L11 1.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {shopOpen && (
                <div className={styles.mobileSubWrap}>
                  {shopDepts.map((d) => (
                    <a key={d.slug} href={`/shop/${d.slug}`} className={styles.mobileSub} onClick={closeMenu}>
                      {d.label} <span style={{ opacity: 0.5 }}>({d.count})</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
          {items.map((item) =>
            item.children?.length ? (
              // Collapsible, like Shop above.
              <div key={item.label}>
                <button
                  type="button"
                  className={styles.mobileLink}
                  aria-expanded={subOpen === item.label}
                  onClick={() => setSubOpen((v) => (v === item.label ? null : item.label))}
                  style={{ width: "100%", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}
                >
                  <span>{item.label}</span>
                  <svg viewBox="0 0 12 8" width="14" height="10" aria-hidden="true" style={{ opacity: 0.5, transform: subOpen === item.label ? "rotate(180deg)" : "none", transition: "transform .25s ease" }}>
                    <path d="M1 1.5 L6 6.5 L11 1.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {subOpen === item.label && (
                  <div className={styles.mobileSubWrap}>
                    {item.children.map((c) => (
                      <a key={`${c.label}-${c.href}`} href={c.href} className={styles.mobileSub} onClick={closeMenu}>{c.label}</a>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <a
                key={item.label}
                href={item.href || "/"}
                className={`${styles.mobileLink} ${item.label === "Specials" ? styles.mobileSpecials : ""}`}
                onClick={closeMenu}
              >
                {item.label}
              </a>
            ),
          )}
          <div style={{ marginTop: 8 }}><SiteSearch variant="mobile" /></div>
          <a href={tel} className={styles.mobileLink} onClick={closeMenu}>
            <span>Call {SHOP.phone}</span>
          </a>
          <a href="/book" className={styles.mobileBook} onClick={closeMenu}>Book a visit</a>
        </div>
      ) : null}
    </>
  );
}
