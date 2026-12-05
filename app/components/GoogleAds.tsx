"use client";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { ADS_ID, adsOptedOut, adsSkipped, trackConversion } from "../../lib/ads";
import { notCounted } from "../../lib/noTrack";

// Loads the Google tag for Google Ads (lib/ads.ts) on public pages, unless this browser turned advertising
// cookies off on the Privacy Policy page or is a staff device (lib/noTrack.ts). Counts page views as the visitor moves around (for remarketing)
// and a "call" conversion whenever a phone number link is tapped.

export default function GoogleAds() {
  const pathname = usePathname();
  const [on, setOn] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (ADS_ID && !adsOptedOut() && !notCounted() && !adsSkipped(pathname)) setOn(true);
  }, [pathname]);

  // The tag counts the first page itself; later client-side navigations are sent here.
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

  if (!on) return null;
  return (
    <>
      <Script id="google-ads-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(ADS_ID)});`}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ADS_ID)}`} strategy="afterInteractive" />
    </>
  );
}
