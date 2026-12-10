// Reads Vercel Web Analytics (the SAME data as the Vercel dashboard) so staff can
// see site traffic inside /admin without leaving the site. Server-only — the
// access token never reaches the browser. Needs one env var: VERCEL_TOKEN (a
// Vercel access token). The project + team default to OnWood's own ids.
const BASE = "https://api.vercel.com/v1/query/web-analytics";
// Sanitize: env vars set via PowerShell/CLI can pick up a BOM or trailing CR/LF,
// which would corrupt the Bearer header (and 401 the analytics API). Strip
// anything outside printable ASCII and trim - a Vercel token is plain ASCII.
const TOKEN = (process.env.VERCEL_TOKEN ?? "").replace(/[^\x20-\x7E]/g, "").trim();
const TEAM = process.env.VERCEL_TEAM_ID || "team_9BHMFJyfGE39zyKGZYcqvcvW";
const PROJECT = process.env.VERCEL_PROJECT_ID || "prj_Cr9042cHzMHWB0ftJ2tWqyAV2Adu";

/** Whether the VERCEL_TOKEN is set (so the page can show a setup hint if not). */
export const analyticsConfigured = (): boolean => Boolean(TOKEN);

type Row = { pageviews?: number; visitors?: number; timestamp?: string; [k: string]: unknown };

async function q(endpoint: string, params: Record<string, string>): Promise<Row[] | null> {
  if (!TOKEN) return null;
  const usp = new URLSearchParams({ teamId: TEAM, projectId: PROJECT, ...params });
  try {
    const r = await fetch(`${BASE}/${endpoint}?${usp.toString()}`, {
      headers: { Authorization: `Bearer ${TOKEN}` },
      cache: "no-store",
    });
    if (!r.ok) return null; // 401 (bad token) / 403 (analytics not enabled) / etc.
    const j = (await r.json()) as { data?: unknown };
    if (Array.isArray(j.data)) return j.data as Row[];
    return j.data ? [j.data as Row] : [];
  } catch {
    return null;
  }
}

export type Trend = { day: string; pageviews: number; visitors: number };
export type TopRow = { label: string; pageviews: number; visitors: number };
export type Analytics = {
  configured: boolean; // token present
  ok: boolean; // token present AND the API answered
  days: number;
  totalViews: number;
  totalVisitors: number;
  prevViews: number; // the same number of days just before this range
  prevVisitors: number;
  trend: Trend[];
  topPages: TopRow[]; // real addresses (/product/xyz), not page types
  topProducts: TopRow[]; // label = product slug; the page swaps in the product name
  pageTypes: TopRow[];
  topReferrers: TopRow[];
  devices: TopRow[];
  countries: TopRow[];
};

// Vercel counts days in UTC and forgets a visitor after 24 hours, so "visitors"
// over a range = unique visitors each day, added up (checked: the by-day sum and
// any breakdown's sum are identical).
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const num = (v: unknown) => Number(v) || 0;
const asRows = (rows: Row[] | null, key: string, label: (raw: string) => string): TopRow[] => {
  const merged = new Map<string, TopRow>();
  for (const r of rows ?? []) {
    const l = label(r[key] != null ? String(r[key]).trim() : "");
    const m = merged.get(l) ?? { label: l, pageviews: 0, visitors: 0 };
    m.pageviews += num(r.pageviews);
    m.visitors += num(r.visitors);
    merged.set(l, m);
  }
  return [...merged.values()].filter((r) => r.pageviews > 0).sort((a, b) => b.pageviews - a.pageviews);
};

// "Others" is the API's catch-all for rows past the limit.
const referrerLabel = (h: string) =>
  !h ? "Direct (typed in, bookmarks, apps)"
  : h === "Others" ? "Other sites"
  : /(^|\.)google\./.test(h) ? "Google"
  : /(^|\.)bing\.com$/.test(h) ? "Bing"
  : /(^|\.)duckduckgo\.com$/.test(h) ? "DuckDuckGo"
  : /(^|\.)facebook\.com$/.test(h) ? "Facebook"
  : /(^|\.)instagram\.com$/.test(h) ? "Instagram"
  : h === "checkout.stripe.com" ? "Stripe (back from paying)"
  : h.endsWith("lightning.force.com") ? "Salesforce (e.g. Localsearch staff)"
  : h.replace(/^www\./, "");

const ROUTE_LABELS: Record<string, string> = {
  "/": "Home page",
  "/product/[slug]": "Product pages",
  "/product/[slug]/3d": "3D vanity builder",
  "/shop/[department]": "Shop departments",
  "/tiles/[collection]": "Tile collection pages",
  "/shop": "Shop home",
  "/blog/[slug]": "Blog posts",
  "/blog": "Blog home",
  "/tile-shop/[suburb]": "Suburb pages",
  "/tiles-delivered/[region]": "Country delivery pages",
  "/tiles-delivered": "Country delivery",
  "/buy-tiles-online": "Buy tiles online",
  "/guides": "Guides & help",
  "/brands/[brand]": "Brand pages",
  "/cart": "Cart",
  "/quote": "Quote list",
  "/checkout": "Checkout",
  Others: "Everything else",
};
const routeLabel = (r: string) => ROUTE_LABELS[r] ?? (r || "(unknown)");

const countryNames = (() => {
  try { return new Intl.DisplayNames(["en"], { type: "region" }); } catch { return null; }
})();
const countryLabel = (c: string) => (!c ? "Unknown" : c === "Others" ? "Other countries" : countryNames?.of(c) ?? c);
const deviceLabel = (d: string) => (!d ? "Unknown" : d.charAt(0).toUpperCase() + d.slice(1));

const sumTrend = (rows: Row[] | null) =>
  (rows ?? []).reduce<{ views: number; visitors: number }>((a, r) => ({ views: a.views + num(r.pageviews), visitors: a.visitors + num(r.visitors) }), { views: 0, visitors: 0 });

export async function getAnalytics(days: number): Promise<Analytics> {
  // `days` whole UTC days ending today (today is partial), and the same length before it.
  const today = new Date();
  const dayAgo = (n: number) => ymd(new Date(today.getTime() - n * 86_400_000));
  const range = { since: `${dayAgo(days - 1)}T00:00:00Z`, until: today.toISOString() };
  const prev = { since: `${dayAgo(2 * days - 1)}T00:00:00Z`, until: `${dayAgo(days)}T23:59:59Z` };

  const [byDay, prevDay, paths, routes, referrers, devices, countries] = await Promise.all([
    q("visits/aggregate", { ...range, by: "day", limit: "100" }),
    q("visits/aggregate", { ...prev, by: "day", limit: "100" }),
    q("visits/aggregate", { ...range, by: "requestPath", limit: "100" }),
    q("visits/aggregate", { ...range, by: "route", limit: "12" }),
    q("visits/aggregate", { ...range, by: "referrerHostname", limit: "20" }),
    q("visits/aggregate", { ...range, by: "deviceType", limit: "6" }),
    q("visits/aggregate", { ...range, by: "country", limit: "8" }),
  ]);

  const trend: Trend[] = (byDay ?? []).map((r) => ({
    day: String(r.timestamp ?? "").slice(0, 10),
    pageviews: num(r.pageviews),
    visitors: num(r.visitors),
  }));
  const pathRows = asRows(paths, "requestPath", (p) => p || "(unknown)").filter((r) => r.label !== "Others");
  const before = sumTrend(prevDay);

  return {
    configured: analyticsConfigured(),
    ok: byDay !== null,
    days,
    totalViews: trend.reduce((a, t) => a + t.pageviews, 0),
    totalVisitors: trend.reduce((a, t) => a + t.visitors, 0),
    prevViews: before.views,
    prevVisitors: before.visitors,
    trend,
    topPages: pathRows.slice(0, 12),
    topProducts: asRows(
      (paths ?? []).filter((r) => /^\/product\/[^/]+/.test(String(r.requestPath ?? ""))),
      "requestPath",
      (p) => decodeURIComponent(p.replace(/^\/product\//, "").split(/[/?#]/)[0]),
    ).slice(0, 10),
    pageTypes: asRows(routes, "route", routeLabel),
    topReferrers: asRows(referrers, "referrerHostname", referrerLabel).slice(0, 8),
    devices: asRows(devices, "deviceType", deviceLabel),
    countries: asRows(countries, "country", countryLabel),
  };
}

// ── Product popularity (homepage "Currently on trend") ────────────────────────
/** Unique visitors per product page over the last `days`, keyed by product slug
 *  (from /product/<slug>). Empty map when analytics isn't configured or errors,
 *  so callers can fall back gracefully. The API caps a breakdown at 100 rows;
 *  that's the 100 busiest paths site-wide, plenty to pick a top six from. */
export async function getProductViews(days = 30): Promise<Record<string, number>> {
  const until = new Date();
  const since = new Date(until.getTime() - days * 86_400_000);
  const rows = await q("visits/aggregate", { since: ymd(since), until: ymd(until), by: "requestPath", limit: "100" });
  const out: Record<string, number> = {};
  for (const r of rows ?? []) {
    const m = /^\/product\/([^/?#]+)/.exec(String(r.requestPath ?? ""));
    if (!m) continue;
    const slug = decodeURIComponent(m[1]);
    out[slug] = (out[slug] ?? 0) + (Number(r.visitors) || 0);
  }
  return out;
}
