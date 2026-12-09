import { shownClosures, type Closure } from "../../../lib/closures";

// Upcoming showroom closures (holidays etc., set in OnWood HQ > Admin > Business), shown wherever the site lists
// opening hours. Renders nothing when there's no closure in the next 60 days. Plain component (no data fetching),
// so client and server pages can both use it: pass business.closures from getBusiness().
export default function ClosureNotice({ closures, tone = "light", style }: { closures: Closure[] | null | undefined; tone?: "light" | "dark"; style?: React.CSSProperties }) {
  const list = shownClosures(closures);
  if (!list.length) return null;
  const dark = tone === "dark";
  return (
    <div role="note" style={{
      borderRadius: 12, padding: "10px 13px", fontSize: 13.5, lineHeight: 1.5,
      background: dark ? "rgba(255,246,238,.1)" : "color-mix(in oklab, var(--accent) 9%, var(--surface, #fff))",
      border: `1px solid ${dark ? "rgba(255,246,238,.22)" : "color-mix(in oklab, var(--accent) 30%, transparent)"}`,
      color: dark ? "#fff6ee" : "var(--ink)", ...style,
    }}>
      {list.map((c) => (
        <div key={c.id} style={{ marginTop: c === list[0] ? 0 : 6 }}>
          <strong>{c.label}.</strong>{c.note ? ` ${c.note}` : ""}
        </div>
      ))}
    </div>
  );
}
