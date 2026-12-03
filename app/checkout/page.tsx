import type { Metadata } from "next";
import MarketingNav from "../components/marketing/MarketingNav";
import MarketingFooter from "../components/marketing/MarketingFooter";
import { SHOP } from "../../lib/content";
import CheckoutClient from "./CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout | OnWood Tiles",
  robots: { index: false, follow: false },
};

const eyebrow: React.CSSProperties = { fontSize: 12, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: "var(--accent)" };

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ cancelled?: string }> }) {
  const { cancelled } = await searchParams;
  return (
    <div data-theme="terracotta" style={{ background: "var(--bg)", color: "var(--ink)", minHeight: "100vh" }}>
      <MarketingNav />
      <main>
        <section style={{ padding: "clamp(96px,16vw,140px) 24px 18px" }}>
          <div style={{ maxWidth: 1140, margin: "0 auto" }}>
            <p style={eyebrow}>Secure checkout</p>
            <h1 style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, letterSpacing: "-.03em", fontSize: "clamp(32px,5vw,50px)", lineHeight: 1.03, margin: "12px 0 0" }}>Checkout</h1>
          </div>
        </section>
        <CheckoutClient pickupAddress={`${SHOP.street}, Baringa`} cancelled={cancelled === "1"} />
      </main>
      <MarketingFooter />
    </div>
  );
}
