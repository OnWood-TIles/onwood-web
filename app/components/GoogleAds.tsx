"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ADS_ID, ADS_LOAD_NOW, adsOptedOut, adsSkipped, initGtag, trackConversion } from "../../lib/ads";
import { notCounted } from "../../lib/noTrack";

// Loads the Google tag for Google Ads (lib/ads.ts) on public pages, unless this browser turned advertising
// cookies off on the Privacy Policy page or is a staff device (lib/noTrack.ts). Counts page views as the visitor moves around (for remarketing)
// and a "call" conversion whenever a phone number link is tapped.
//
// Speed (2026-12-28): gtag() and its 'js' + 'config' commands are queued as soon as the page is interactive
// (lib/ads.ts initGtag, same as Google's snippet), but the ~170 KB gtag/js file is only fetched once the page
// has finished loading and the browser is idle, so it no longer competes with the page itself. Everything
// queued before then (the page view, a conversion) is sent when it arrives. It is fetched at once instead
// when the visitor landed from an ad click (so the click id in the address is read before they move on), or
// when a conversion is waiting.

const TAG_ID = "google-ads-tag";
const AD_CLICK = /[?&](gclid|gbraid|wbraid|gclsrc|dclid|gad_source)=/i;

function loadTag() {
  if (document.getElementById(TAG_ID)) return;
  const s = document.createElement("script");
  s.id = TAG_ID;
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ADS_ID)}`;
  document.head.appendChild(s);
}

export default function GoogleAds() {
  const pathname = usePathname();
  const [on, setOn] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (ADS_ID && !adsOptedOut() && !notCounted() && !adsSkipped(pathname)) setOn(true);
  }, [pathname]);

  // Queue the tag's own commands now; fetch gtag/js after load + idle (or now, see above).
  useEffect(() => {
    if (!on) return;
    initGtag();
    window.addEventListener(ADS_LOAD_NOW, loadTag);
    if (AD_CLICK.test(location.search)) loadTag();
    let idle = 0;
    let timer = 0;
    const later = () => {
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(loadTag, { timeout: 3000 });
      else timer = window.setTimeout(loadTag, 1);
    };
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return () => {
      window.removeEventListener(ADS_LOAD_NOW, loadTag);
      window.removeEventListener("load", later);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, [on]);

  // The tag counts the first page itself (the queued 'config'); later client-side navigations are sent here.
  useEffect(() => {
    if (!on) return;
    if (first.current) { first.current = false; return; }
    if (adsSkipped(pathname) || adsOptedOut()) return;
    (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.("event", "page_view", {
      send_to: ADS_ID, page_location: location.href,
    });
  }, [on, pathname]);

  useEffect(() => {
    if (!on) return;
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('a[href^="tel:"]')) trackConversion("call");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [on]);

  return null;
}
