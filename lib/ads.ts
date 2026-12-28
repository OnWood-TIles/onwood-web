// Google Ads tag + conversion tracking (added 2026-12-05). OnWood's Google Ads account and labels are below
// (they are public: they show in the page source anyway); NEXT_PUBLIC_GOOGLE_ADS_ID /
// NEXT_PUBLIC_GOOGLE_ADS_CONVERSIONS in Vercel override them.
//
// Labels come from each conversion action's event snippet ('send_to': 'AW-<id>/<label>'), one per action:
//   "purchase=AbC123,lead=XyZ456,call=Qw789"
// quote / book / enquiry / trade use their own label when there is one, otherwise the "lead" label, so
// Reagan can create just three conversion actions in Google Ads or one per action.
//
// What we send matches the Privacy Policy (section 6): the action, plus the order number and value for a
// purchase. Never names, emails or phone numbers (no enhanced conversions).

import { notCounted } from "./noTrack";

const DEFAULT_ADS_ID = "AW-18614503276";
const DEFAULT_CONVERSIONS = "purchase=MteVCLipvsUdEOyOi6xF,lead=TY5qCJH-usUdEOyOi6xF,call=8X7sCKyEwMUdEOyOi6xF";

export const ADS_ID = (process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || DEFAULT_ADS_ID).trim();

export type Conversion = "purchase" | "quote" | "book" | "hire" | "enquiry" | "trade" | "call";

const LABELS: Record<string, string> = Object.fromEntries(
  (process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSIONS || DEFAULT_CONVERSIONS)
    .split(",")
    .map((pair) => pair.split("=").map((s) => s.trim()))
    .filter(([k, v]) => k && v),
);

// Internal pages never load the tag or count as visits (staff, admin, test pages).
export const ADS_SKIP_PATHS = ["/admin", "/staff", "/debug", "/kitchen-sink", "/floor-scores-editor"];
export const adsSkipped = (pathname: string) => ADS_SKIP_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));

// "Turn off advertising cookies" on the Privacy Policy page, remembered per browser.
const OPT_OUT_KEY = "ow_ads_optout";

export function adsOptedOut(): boolean {
  try { return localStorage.getItem(OPT_OUT_KEY) === "1"; } catch { return false; }
}

type Gtag = (...args: unknown[]) => void;
type AdsWindow = { dataLayer?: unknown[]; gtag?: Gtag };
const gtag = (): Gtag | undefined => (typeof window === "undefined" ? undefined : (window as unknown as AdsWindow).gtag);

/** Window event: "fetch the tag now" (a conversion is queued), instead of waiting for idle time. */
export const ADS_LOAD_NOW = "ow:ads-load-now";

let queued = false;

/** Google's gtag() snippet, as a function: defines window.gtag (which only pushes onto window.dataLayer)
 *  and queues 'js' + 'config' once. Anything sent before gtag/js has downloaded waits in dataLayer and is
 *  sent in order when it arrives, so the tag file itself can load late (app/components/GoogleAds.tsx)
 *  without losing the page view or a conversion. */
export function initGtag(): Gtag {
  const w = window as unknown as AdsWindow;
  const dl = (w.dataLayer = w.dataLayer || []);
  if (!w.gtag) {
    w.gtag = function gtag() {
      // gtag.js reads its commands as `arguments` objects, exactly as in Google's own snippet.
      // eslint-disable-next-line prefer-rest-params
      dl.push(arguments);
    };
  }
  if (!queued) {
    queued = true;
    w.gtag("js", new Date());
    w.gtag("config", ADS_ID);
  }
  return w.gtag;
}

export function setAdsOptOut(off: boolean) {
  try {
    if (off) localStorage.setItem(OPT_OUT_KEY, "1");
    else localStorage.removeItem(OPT_OUT_KEY);
  } catch { /* storage blocked: the browser's own cookie settings still apply */ }
  const consent = off ? "denied" : "granted";
  gtag()?.("consent", "update", { ad_storage: consent, ad_user_data: consent, ad_personalization: consent });
  if (off) {
    // Google's first-party ad cookies on onwoodtiles.com.au (_gcl_au, _gcl_aw, _gcl_gs ...).
    const host = location.hostname.replace(/^www\./, "");
    for (const c of document.cookie.split(";")) {
      const name = c.split("=")[0].trim();
      if (!/^_gcl_|^_gac_/.test(name)) continue;
      for (const domain of ["", `; domain=${host}`, `; domain=.${host}`]) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
      }
    }
  }
}

// Same rules as the tag itself (GoogleAds.tsx). The conversion is queued even when gtag/js hasn't
// downloaded yet (it loads at idle time), and the tag is then fetched straight away to send it.
export function trackConversion(kind: Conversion, opts: { value?: number; transactionId?: string } = {}) {
  if (typeof window === "undefined" || !ADS_ID || adsOptedOut() || notCounted() || adsSkipped(location.pathname)) return;
  const label = LABELS[kind] ?? (kind === "purchase" || kind === "call" ? undefined : LABELS.lead);
  if (!label) return;
  initGtag()("event", "conversion", {
    send_to: `${ADS_ID}/${label}`,
    ...(opts.value != null ? { value: Math.round(opts.value * 100) / 100, currency: "AUD" } : {}),
    ...(opts.transactionId ? { transaction_id: opts.transactionId } : {}),
  });
  window.dispatchEvent(new Event(ADS_LOAD_NOW));
}
