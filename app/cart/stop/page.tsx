import type { Metadata } from "next";
import Link from "next/link";
import MarketingNav from "../../components/marketing/MarketingNav";
import MarketingFooter from "../../components/marketing/MarketingFooter";

// "Don't want cart reminders? Stop them here" from an abandoned cart email.
export const metadata: Metadata = { title: "Cart reminders stopped | OnWood Tiles", robots: { index: false, follow: false } };

const ONBASE_API_URL = process.env.ONBASE_API_URL || "https://hq.onwoodtiles.com.au";
const ONBASE_API_KEY = process.env.ONBASE_API_KEY;

export default async function StopCartRemindersPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  let ok = false;
  if (ONBASE_API_KEY && typeof token === "string" && /^[A-Za-z0-9_-]{16,64}$/.test(token)) {
    try {
      const res = await fetch(`${ONBASE_API_URL}/api/v1/website/cart-events`, {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${ONBASE_API_KEY}` },
        body: JSON.stringify({ action: "stop", token }), cache: "no-store",
      });
      ok = !!(await res.json().catch(() => null))?.ok;
    } catch { /* show the fallback */ }
  }
  return (
    <div data-theme="terracotta" style={{ background: "var(--bg)", color: "var(--ink)", minHeight: "100vh" }}>
      <MarketingNav />
      <main style={{ padding: "clamp(110px,16vw,160px) 24px 90px" }}>
        <div style={{ maxWidth: 640, margin: "0 auto", background: "var(--surface, #fff)", border: "1px solid var(--line)", borderRadius: 22, padding: "clamp(22px,4vw,40px)", textAlign: "center" }}>
          <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, fontSize: "clamp(26px,4vw,36px)", margin: "0 0 12px" }}>{ok ? "Cart reminders stopped" : "We couldn't find that cart"}</h1>
          <p style={{ fontSize: 16, lineHeight: 1.7, color: "#3a444a", margin: "0 0 20px" }}>
            {ok ? "You won't get any more reminders about this cart. Your cart is still saved in this browser if you change your mind." : "The link may have expired. If you're still getting reminders, reply to one and we'll stop them for you."}
          </p>
          <Link href="/shop" style={{ fontWeight: 800, color: "var(--accent)" }}>Back to the shop</Link>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
