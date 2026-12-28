import type { Metadata } from "next";
import { Archivo, Manrope, Newsreader } from "next/font/google";
import "./globals.css";
import { ThemeProvider, themeNoFlashScript } from "./components/ui/ThemeProvider";
import { NavConfigProvider } from "./components/marketing/NavConfigProvider";
import { ShopMenuProvider } from "./components/marketing/ShopMenuProvider";
import WishlistFab from "./components/wishlist/WishlistFab";
import ShowroomBanner from "./components/marketing/ShowroomBanner";
import PresenceBeacon from "./components/PresenceBeacon";
import SiteAnalytics from "./components/SiteAnalytics";
import GoogleAds from "./components/GoogleAds";
import { getNav, getShopMenu, getBusiness } from "../lib/onbase/client";
import { laticreteLinkOk, SHOWROOM_OPEN } from "../lib/flags";
import { GOOGLE_PROFILE_URL } from "../lib/content";
import { isAllDay, todayInBrisbane } from "../lib/closures";

// Headings / labels
const archivo = Archivo({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-archivo",
  display: "swap",
});

// Body / UI
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

// Italic accent word ("soon.", shine words)
const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic"],
  variable: "--font-newsreader",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://onwoodtiles.com.au"),
  title: {
    default: "Tile Shop Sunshine Coast | Tiles, Stone & Vanities | OnWood Tiles",
    template: "%s | OnWood Tiles",
  },
  description:
    "Sunshine Coast tile shop in Baringa: floor, wall and outdoor tiles, stone cladding, and Marquis vanities, basins and mirrors. Prices online and local delivery.",
  openGraph: {
    title: "OnWood Tiles",
    description: "The Sunshine Coast's new home for all things tiles.",
    // No url here: pages without their own openGraph would all claim to be the homepage when shared.
    siteName: "OnWood Tiles",
    locale: "en_AU",
    type: "website",
  },
  // The share image is supplied by app/opengraph-image.tsx + app/twitter-image.tsx.
  twitter: {
    card: "summary_large_image",
    title: "OnWood Tiles",
    description: "The Sunshine Coast's new home for all things tiles.",
  },
  // Google Search Console verification. Set GOOGLE_SITE_VERIFICATION in Vercel to
  // the token from Search Console's "HTML tag" method; if unset, no tag renders.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    // Pinterest domain claim. Set PINTEREST_DOMAIN_VERIFY in Vercel to the code
    // from Pinterest -> Claim website -> "Add HTML tag" (the content= value).
    // Renders <meta name="p:domain_verify" ...> only when the env var is set.
    ...(process.env.PINTEREST_DOMAIN_VERIFY
      ? { other: { "p:domain_verify": process.env.PINTEREST_DOMAIN_VERIFY } }
      : {}),
  },
};

// Same as the Google Business Profile and OnBase (Admin > Business): Tue-Fri 10-5, Sat 10-4.
const OPENING_HOURS = [
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "10:00",
    closes: "17:00",
  },
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: "Saturday",
    opens: "10:00",
    closes: "16:00",
  },
];

// Site name for Google results ("OnWood Tiles" rather than the domain).
const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "OnWood Tiles",
  alternateName: ["OnWood", "onwoodtiles.com.au"],
  url: "https://onwoodtiles.com.au/",
};

// LocalBusiness structured data (site-wide).
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HomeGoodsStore",
  name: "OnWood Tiles",
  description:
    "Sunshine Coast tile shop in Baringa: floor, wall and outdoor tiles, stone cladding, and Marquis vanities, basins and mirrors. Prices online and local delivery.",
  url: "https://onwoodtiles.com.au",
  email: "sales@onwoodtiles.com.au",
  telephone: "+61 7 5375 5853",
  // The storefront first: Google shows a LocalBusiness's image in results.
  image: ["https://onwoodtiles.com.au/images/showroom/onwood-showroom-street-corner-day.jpg", "https://onwoodtiles.com.au/onwood-logo-ink.png"],
  // The dark logo: the white one disappears on Google's white background.
  logo: "https://onwoodtiles.com.au/onwood-logo-ink.png",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Unit 1/24-26 Hancock Way",
    addressLocality: "Baringa",
    addressRegion: "QLD",
    postalCode: "4551",
    addressCountry: "AU",
  },
  areaServed: "Sunshine Coast, Queensland",
  // The Google Business Profile pin.
  geo: { "@type": "GeoCoordinates", latitude: -26.8057854, longitude: 153.0701384 },
  hasMap: GOOGLE_PROFILE_URL,
  priceRange: "$$",
  // Trading hours only once the showroom is open (SHOWROOM_OPEN in lib/flags.ts); until then visits are by appointment.
  ...(SHOWROOM_OPEN ? { openingHoursSpecification: OPENING_HOURS } : {}),
  sameAs: [
    "https://www.instagram.com/onwood_tiles",
    "https://www.facebook.com/share/18qX1BsNrf/",
    "https://au.pinterest.com/OnWoodTiles/",
    GOOGLE_PROFILE_URL,
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // /admin-designed navigation (cached ~5 min; [] -> built-in nav fallback) +
  // the shop taxonomy that drives the Shop mega-menu.
  const [rawNavItems, shopDepts, business] = await Promise.all([getNav(), getShopMenu(), getBusiness()]);
  // Holiday closures from OnWood HQ go into the structured data too, so Google can show "Closed" on those days.
  const today = todayInBrisbane();
  const shut = (business?.closures ?? []).filter((c) => isAllDay(c) && c.endDate >= today);
  const ld = shut.length
    ? { ...jsonLd, specialOpeningHoursSpecification: shut.map((c) => ({ "@type": "OpeningHoursSpecification", validFrom: c.startDate, validThrough: c.endDate, opens: "00:00", closes: "00:00" })) }
    : jsonLd;
  // LATICRETE links come out here on the server, so they are not even in the page source (lib/flags.ts).
  const navItems = rawNavItems
    .filter((i) => laticreteLinkOk(i.href ?? ""))
    .map((i) => (i.children ? { ...i, children: i.children.filter((c) => laticreteLinkOk(c.href)) } : i));
  return (
    <html
      lang="en-AU"
      suppressHydrationWarning
      className={`${archivo.variable} ${manrope.variable} ${newsreader.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeNoFlashScript }} />
        {/* No-JS fallback: scroll-reveal elements must not stay invisible. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }} />
      </head>
      <body>
        {/* Accessibility (WCAG 2.4.1): first focusable element lets keyboard /
            screen-reader users jump the fixed nav straight to page content.
            Hidden off-screen until focused (see .skip-link in globals.css). */}
        <a href="#main" className="skip-link">Skip to content</a>
        <ThemeProvider>
          <NavConfigProvider items={navItems}>
            <ShopMenuProvider depts={shopDepts}>
              {/* Focus target for the skip link. tabIndex=-1 lets it receive
                  programmatic focus without joining the tab order. Pages render
                  their own <main>, so this is a neutral wrapper. */}
              <div id="main" tabIndex={-1}>
                {children}
              </div>
            </ShopMenuProvider>
            <WishlistFab />
            <ShowroomBanner />
          </NavConfigProvider>
        </ThemeProvider>
        {/* Cookieless traffic analytics (no consent banner required). */}
        <SiteAnalytics />
        {/* Google Ads tag + conversions: only once NEXT_PUBLIC_GOOGLE_ADS_ID is set (lib/ads.ts). */}
        <GoogleAds />
        {/* Live-visitor heartbeat for the /admin dashboard (no cookies, no PII). */}
        <PresenceBeacon />
      </body>
    </html>
  );
}
