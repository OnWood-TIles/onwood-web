import type { Metadata } from "next";
import MarketingNav from "../../components/marketing/MarketingNav";
import MarketingFooter from "../../components/marketing/MarketingFooter";
import SuccessClient from "./SuccessClient";

export const metadata: Metadata = {
  title: "Order received | OnWood Tiles",
  robots: { index: false, follow: false },
};

export default async function CheckoutSuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  const sid = typeof session_id === "string" && /^cs_[A-Za-z0-9_]+$/.test(session_id) ? session_id : "";
  return (
    <div data-theme="terracotta" style={{ background: "var(--bg)", color: "var(--ink)", minHeight: "100vh" }}>
      <MarketingNav />
      <main style={{ paddingTop: "clamp(96px,16vw,140px)" }}>
        <SuccessClient sessionId={sid} />
      </main>
      <MarketingFooter />
    </div>
  );
}
