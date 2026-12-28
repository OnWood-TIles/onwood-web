import Link from "next/link";
import { SHOWROOM_OPEN, SHOWROOM_OPENING } from "../../../lib/flags";

// Homepage band under the hero while the showroom isn't open yet (SHOWROOM_OPEN in lib/flags.ts):
// the opening date, visits by appointment, and the opening-day signup on /showroom. Renders nothing
// once the flag is flipped on opening day.
export default function OpeningStrip() {
  if (SHOWROOM_OPEN) return null;
  return (
    <section aria-label="Showroom opening" style={{ padding: "0 24px", margin: "28px auto 0", maxWidth: 1240 }}>
      <div className="os-wrap">
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".16em", textTransform: "uppercase", color: "var(--accent)" }}>Showroom opening</div>
          <p style={{ margin: "6px 0 0", fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: "clamp(19px,2.4vw,24px)", letterSpacing: "-.01em", color: "var(--ink)", lineHeight: 1.25 }}>
            Our Baringa showroom opens {SHOWROOM_OPENING.label}.
          </p>
          <p style={{ margin: "4px 0 0", color: "var(--muted)", fontSize: 15, lineHeight: 1.55 }}>
            Visits are by appointment until then, and the online shop is open now.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href="/book" className="os-btn os-primary">Book a visit</Link>
          <Link href="/showroom#register" className="os-btn">Get opening-day updates</Link>
        </div>
      </div>
      <style>{`
        .os-wrap{display:flex;align-items:center;justify-content:space-between;gap:20px 28px;flex-wrap:wrap;padding:20px 24px;border-radius:20px;background:color-mix(in srgb,var(--accent) 8%,var(--surface));border:1px solid color-mix(in srgb,var(--accent) 22%,var(--line))}
        .os-btn{display:inline-flex;align-items:center;padding:12px 22px;border-radius:999px;font-weight:800;font-size:15px;text-decoration:none;color:var(--ink);border:1.5px solid var(--line);background:var(--surface);white-space:nowrap}
        .os-primary{background:var(--accent);color:#fff6ee;border-color:var(--accent)}
        @media(max-width:560px){.os-wrap{padding:18px}.os-btn{flex:1;justify-content:center}}
      `}</style>
    </section>
  );
}
