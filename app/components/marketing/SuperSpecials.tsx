import Link from "next/link";
import Reveal from "../ui/Reveal";

// "Super specials" band at the top of /specials: a few big, loud cards (room photo, big price, % off) built
// on the page from live catalogue specials + the copy in SPECIALS_PAGE.superSpecials (lib/content.ts).
export type SuperSpecialCard = {
  key: string;
  title: string;
  size: string;
  line: string;
  image: string | null;
  now: string; // "$16.95/m²" or "from $30.72/m²"
  was: string | null;
  pct: number;
  href: string;
  cta: string;
};

export default function SuperSpecials({ eyebrow, title, items }: { eyebrow: string; title: string; items: SuperSpecialCard[] }) {
  if (!items.length) return null;
  return (
    <section style={{ maxWidth: 1240, margin: "0 auto", padding: "4px 28px 52px" }}>
      <div style={{ textAlign: "center", marginBottom: 22 }}>
        <span style={{ display: "inline-block", background: "var(--accent)", color: "#fff6ee", fontWeight: 900, fontSize: 12.5, letterSpacing: ".18em", textTransform: "uppercase", padding: "7px 14px", borderRadius: 999 }}>{eyebrow}</span>
        <h2 style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, fontSize: "clamp(28px,4vw,44px)", letterSpacing: "-.02em", margin: "12px 0 0" }}>{title}</h2>
      </div>
      <div className="ss-super-grid">
        {items.map((it, i) => (
          <Reveal key={it.key} delay={i * 0.06}>
            <article className="ss-super-card">
              <Link href={it.href} style={{ position: "relative", display: "block", aspectRatio: "4 / 3", background: "#e7ddcd", overflow: "hidden" }}>
                {it.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.image} alt={it.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                ) : null}
                <span className="ss-super-badge">
                  <span style={{ fontSize: 28, lineHeight: 1 }}>{it.pct}%</span>
                  <span style={{ fontSize: 11, letterSpacing: ".12em" }}>OFF</span>
                </span>
              </Link>
              <div style={{ padding: "20px 22px 24px", display: "flex", flexDirection: "column", flex: 1 }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--muted)" }}>{it.size}</div>
                <h3 style={{ fontFamily: "var(--font-archivo)", fontWeight: 800, fontSize: 23, lineHeight: 1.15, margin: "6px 0 10px" }}>{it.title}</h3>
                <div style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "4px 10px", marginBottom: 10 }}>
                  <strong style={{ fontFamily: "var(--font-archivo)", fontWeight: 900, fontSize: 34, letterSpacing: "-.02em", color: "var(--accent)" }}>{it.now}</strong>
                  {it.was && <span style={{ fontSize: 15, color: "var(--muted)", textDecoration: "line-through" }}>{it.was}</span>}
                </div>
                <p style={{ fontSize: 14.5, lineHeight: 1.6, color: "#5a6067", margin: "0 0 18px", flex: 1 }}>{it.line}</p>
                <Link href={it.href} style={{ alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: 8, background: "var(--accent)", color: "#fff6ee", fontWeight: 800, fontSize: 14.5, textDecoration: "none", padding: "12px 22px", borderRadius: 999 }}>
                  {it.cta} <span aria-hidden>→</span>
                </Link>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      <style>{`
        .ss-super-grid { display: grid; grid-template-columns: 1fr; gap: 22px; }
        @media (min-width: 900px) { .ss-super-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        .ss-super-card { height: 100%; display: flex; flex-direction: column; border-radius: 22px; overflow: hidden; background: var(--surface); border: 2px solid color-mix(in oklab, var(--accent) 45%, var(--line)); box-shadow: 0 24px 56px -30px rgba(32,48,58,.45); }
        .ss-super-badge { position: absolute; top: 14px; left: 14px; width: 82px; height: 82px; border-radius: 50%; background: var(--accent); color: #fff; font-family: var(--font-archivo); font-weight: 900; display: flex; flex-direction: column; align-items: center; justify-content: center; transform: rotate(-8deg); box-shadow: 0 12px 26px rgba(0,0,0,.3); }
      `}</style>
    </section>
  );
}
