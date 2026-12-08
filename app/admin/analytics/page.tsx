import type { Metadata } from "next";
import Link from "next/link";
import MarketingNav from "../../components/marketing/MarketingNav";
import MarketingFooter from "../../components/marketing/MarketingFooter";
import { getAnalytics, type TopRow } from "../../../lib/analytics";
import { listRanges } from "../../../lib/onbase/client";
import LiveVisitors from "./LiveVisitors";
import CountThisDevice from "../CountThisDevice";

export const metadata: Metadata = { title: "Analytics", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const RANGES = [7, 30, 90];
const HQ = "https://hq.onwoodtiles.com.au";

// Staff-only traffic dashboard (behind the preview cookie in all modes, like the
// nav + blog editors). Reads Vercel Web Analytics server-side.
export default async function AdminAnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const { days: daysParam } = await searchParams;
  const days = RANGES.includes(Number(daysParam)) ? Number(daysParam) : 30;
  const [a, ranges] = await Promise.all([getAnalytics(days), listRanges().catch(() => [])]);
  const maxViews = Math.max(1, ...a.trend.map((t) => t.pageviews));

  // product slug -> name (a range's own page, or a member colour's page)
  const names: Record<string, string> = {};
  for (const r of ranges) {
    names[r.slug] = r.name;
    for (const s of r.swatches) if (s.slug && !names[s.slug]) names[s.slug] = s.colour ? `${r.name} · ${s.colour}` : r.name;
  }
  const products = a.topProducts.map((p) => ({ ...p, href: `/product/${p.label}`, label: names[p.label] ?? prettySlug(p.label) }));
  const pages = a.topPages.map((p) => ({ ...p, href: p.label.startsWith("/") ? p.label : undefined, label: p.label === "/" ? "Home page (/)" : p.label }));
  const busiest = a.trend.reduce<(typeof a.trend)[number] | null>((b, t) => (!b || t.pageviews > b.pageviews ? t : b), null);

  return (
    <div data-theme="terracotta" style={{ background: "var(--bg)", color: "var(--ink)", minHeight: "100vh" }}>
      <MarketingNav />
      <main style={{ maxWidth: 1040, margin: "0 auto", padding: "150px 28px 90px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div>
            <p style={eyebrow}>Site admin</p>
            <h1 style={h1}>Analytics</h1>
          </div>
          <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
            <Link href="/admin" style={backLink}>← Navigation</Link>
            <Link href="/admin/blog" style={backLink}>Blog editor</Link>
          </div>
        </div>
        <p style={{ color: "#5a6067", fontSize: 15, lineHeight: 1.65, maxWidth: 680, margin: "10px 0 26px" }}>
          Visitor traffic for onwoodtiles.com.au, straight from Vercel: the same numbers as the Vercel dashboard, without leaving your site.
        </p>

        <CountThisDevice />

        {/* Live "visitors right now" - independent of Vercel; updates every ~10s. */}
        <LiveVisitors />

        {!a.configured ? (
          <SetupCard />
        ) : !a.ok ? (
          <Notice title="Couldn't load analytics">
            The traffic service didn&apos;t respond. Check that <Code>VERCEL_TOKEN</Code> is a valid Vercel access token and that Web Analytics is enabled for the project, then refresh.
          </Notice>
        ) : (
          <>
            {/* range selector: changes EVERY number and list below */}
            <div style={{ display: "flex", gap: 8, marginBottom: 22, flexWrap: "wrap", alignItems: "center" }}>
              {RANGES.map((r) => (
                <Link key={r} href={`/admin/analytics?days=${r}`} style={r === days ? chipOn : chip}>
                  Last {r} days
                </Link>
              ))}
              <span style={{ fontSize: 12.5, color: "#8a8577" }}>Everything on this page covers the range you pick. Today is included so far.</span>
            </div>

            {/* headline numbers */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 28 }}>
              <StatCard label="Page views" value={a.totalViews} prev={a.prevViews} days={days}
                help="Every page opened, including someone opening the same page twice." />
              <StatCard label="Visitors" value={a.totalVisitors} prev={a.prevVisitors} days={days}
                help="Each device counted once per day. Vercel forgets a visitor after 24 hours, so someone who comes back on another day counts again." />
              <StatCard label="Pages per visitor" value={a.totalVisitors ? Math.round((a.totalViews / a.totalVisitors) * 10) / 10 : 0}
                prev={a.prevVisitors ? Math.round((a.prevViews / a.prevVisitors) * 10) / 10 : 0} days={days}
                help="Page views divided by visitors: how many pages the average visitor looked at in a day. Higher means people are browsing, not bouncing." />
            </div>

            {/* daily trend */}
            <Panel title="Daily traffic" note={busiest && busiest.pageviews > 0 ? `Busiest day: ${dayLabel(busiest.day)} (${busiest.pageviews} views, ${busiest.visitors} visitors)` : undefined}>
              {a.trend.length === 0 ? (
                <Empty />
              ) : (
                <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 150, padding: "8px 0" }}>
                  {a.trend.map((t) => (
                    <div key={t.day} title={`${dayLabel(t.day)}: ${t.pageviews} views · ${t.visitors} visitors`} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", height: "100%" }}>
                      <div style={{ height: `${(t.pageviews / maxViews) * 100}%`, minHeight: t.pageviews ? 2 : 0, background: "var(--accent)", borderRadius: "3px 3px 0 0", opacity: 0.9 }} />
                    </div>
                  ))}
                </div>
              )}
              {a.trend.length > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#8a8577", marginTop: 6 }}>
                  <span>{dayLabel(a.trend[0].day)}</span>
                  <span>Hover a bar for that day</span>
                  <span>{dayLabel(a.trend[a.trend.length - 1].day)}</span>
                </div>
              )}
            </Panel>

            <div style={grid2}>
              <Panel title="Top pages" note="The actual pages people opened."><TopTable rows={pages} col="Page" /></Panel>
              <Panel title="Top products" note="Product pages only, most viewed first."><TopTable rows={products} col="Product" /></Panel>
            </div>

            <div style={grid2}>
              <Panel title="Where visitors came from" note="Direct = typed the address, used a bookmark, or tapped a link in an app or email."><TopTable rows={a.topReferrers} col="Source" /></Panel>
              <Panel title="Types of page" note="Pages grouped by kind, e.g. all product pages together."><TopTable rows={a.pageTypes} col="Type" /></Panel>
            </div>

            <div style={grid2}>
              {a.devices.length > 0 && <Panel title="Devices"><TopTable rows={a.devices} col="Device" /></Panel>}
              {a.countries.length > 0 && <Panel title="Countries"><TopTable rows={a.countries} col="Country" /></Panel>}
            </div>

            <div style={{ marginTop: 18 }}>
              <Panel title="More in OnWood HQ">
                <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.9, fontSize: 14.5, color: "#3a444a" }}>
                  <li><a href={`${HQ}/reports/online-shop`} style={inlineLink}>Reports → Online shop</a>: carts, how far people get through checkout, and what they searched for on this site.</li>
                  <li><a href={`${HQ}/reports/google`} style={inlineLink}>Reports → Google</a>: what people typed into Google to find you, and where you rank.</li>
                </ul>
              </Panel>
            </div>
          </>
        )}
      </main>
      <MarketingFooter />
    </div>
  );
}

// ── pieces ──────────────────────────────────────────────────────────────────
const prettySlug = (s: string) => { const t = s.replace(/-/g, " "); return t.charAt(0).toUpperCase() + t.slice(1); };
const dayLabel = (ymd: string) => {
  const d = new Date(`${ymd}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? ymd : d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
};

function StatCard({ label, value, prev, days, help }: { label: string; value: number; prev: number; days: number; help: string }) {
  const change = prev > 0 ? Math.round(((value - prev) / prev) * 100) : null;
  return (
    <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 16, padding: "18px 20px" }}>
      <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: "#8a8577" }}>{label}</div>
      <div style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 34, letterSpacing: "-.02em", marginTop: 4 }}>{value.toLocaleString()}</div>
      <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2, color: change == null ? "#8a8577" : change >= 0 ? "#2f7d4f" : "#b4532a" }}>
        {change == null ? `No data for the ${days} days before` : `${change >= 0 ? "▲" : "▼"} ${Math.abs(change)}% vs the ${days} days before (${prev.toLocaleString()})`}
      </div>
      <p style={{ fontSize: 12.5, lineHeight: 1.5, color: "#6b6f74", margin: "8px 0 0" }}>{help}</p>
    </div>
  );
}

function Panel({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 16, padding: "18px 20px", minWidth: 0 }}>
      <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 16, margin: note ? "0 0 4px" : "0 0 14px" }}>{title}</h2>
      {note && <p style={{ fontSize: 12.5, color: "#8a8577", margin: "0 0 12px" }}>{note}</p>}
      {children}
    </section>
  );
}

function TopTable({ rows, col }: { rows: (TopRow & { href?: string })[]; col: string }) {
  if (!rows.length) return <Empty />;
  const max = Math.max(1, ...rows.map((r) => r.pageviews));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase", color: "#8a8577" }}>
        <span>{col}</span><span>Views · visitors</span>
      </div>
      {rows.map((r) => (
        <div key={r.label} style={{ position: "relative", padding: "7px 10px", borderRadius: 8, background: "#faf7f2", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, width: `${(r.pageviews / max) * 100}%`, background: "color-mix(in oklab, var(--accent) 12%, transparent)" }} />
          <div style={{ position: "relative", display: "flex", justifyContent: "space-between", gap: 12, fontSize: 13.5 }}>
            {r.href ? (
              <a href={r.href} target="_blank" rel="noreferrer" title={r.label} style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 600, color: "inherit", textDecoration: "none" }}>{r.label}</a>
            ) : (
              <span title={r.label} style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 600 }}>{r.label}</span>
            )}
            <span style={{ fontWeight: 700, whiteSpace: "nowrap" }}>{r.pageviews.toLocaleString()}<span style={{ color: "#8a8577", fontWeight: 600 }}> · {r.visitors.toLocaleString()}</span></span>
          </div>
        </div>
      ))}
    </div>
  );
}

const Empty = () => <p style={{ color: "#8a8577", fontSize: 14, margin: 0 }}>No data for this range yet. Check back once visitors have been through.</p>;
const Code = ({ children }: { children: React.ReactNode }) => <code style={{ background: "#f0ece3", padding: "2px 6px", borderRadius: 5, fontSize: 13 }}>{children}</code>;

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 16, padding: "22px 24px" }}>
      <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 18, margin: "0 0 8px" }}>{title}</h2>
      <p style={{ color: "#5a6067", fontSize: 14.5, lineHeight: 1.65, margin: 0 }}>{children}</p>
    </div>
  );
}

function SetupCard() {
  return (
    <Notice title="One quick setup step">
      To show your traffic here, I need a read-only Vercel access token:
      <ol style={{ margin: "12px 0 0", paddingLeft: 20, lineHeight: 1.8 }}>
        <li>In Vercel: <strong>Account Settings → Tokens → Create Token</strong> (scope it to the OnWood team; read access is enough).</li>
        <li>Add it as an environment variable <Code>VERCEL_TOKEN</Code> on the <Code>onwood-web</Code> project (Production).</li>
        <li>Redeploy, then this page fills in automatically.</li>
      </ol>
      <span style={{ display: "block", marginTop: 12, color: "#8a8577", fontSize: 13.5 }}>Send me the token and I&apos;ll set it up and deploy for you.</span>
    </Notice>
  );
}

// ── styles ──────────────────────────────────────────────────────────────────
const eyebrow: React.CSSProperties = { fontSize: 12, fontWeight: 800, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--accent)", margin: 0 };
const h1: React.CSSProperties = { fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(28px,4vw,42px)", letterSpacing: "-.02em", margin: "6px 0 0" };
const backLink: React.CSSProperties = { fontSize: 14, fontWeight: 700, color: "var(--accent)", textDecoration: "none" };
const inlineLink: React.CSSProperties = { fontWeight: 700, color: "var(--accent)", textDecoration: "none" };
const chip: React.CSSProperties = { fontSize: 13.5, fontWeight: 700, color: "var(--ink)", background: "#fff", border: "1px solid var(--line)", borderRadius: 999, padding: "8px 16px", textDecoration: "none" };
const chipOn: React.CSSProperties = { ...chip, background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" };
const grid2: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 18, marginTop: 18 };
