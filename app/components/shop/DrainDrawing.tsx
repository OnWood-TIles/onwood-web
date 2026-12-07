import { drainState, flange, type DrainOptions, type DrainState } from "../../../lib/drain";
import type { OptionSelection } from "../../../lib/options";

// Plan view of a made-to-length drain, drawn to scale from the build: the channel and grate
// pattern, wall flange allowances (shaded) and walls, each outlet where it was typed (dashed,
// under the grate) and the measurements. A copy of OnBase components/products/DrainDrawing.tsx:
// keep the two in step.

const INK = "#2b2b2b", MUTED = "#8a8577", TILE = "#ece7dd";

function GratePattern({ id, code, s, metal, ink }: { id: string; code: string; s: number; metal: string; ink: string }) {
  const px = (mm: number, min: number) => Math.max(mm * s, min);
  const c = code.toUpperCase();
  if (c === "TI" || c === "FT" || c === "TIX") {
    // Tile insert: the floor tile carries on across the drain (joints every 300 mm). Flat top: a plain plate.
    const step = px(300, 40);
    return (
      <pattern id={id} patternUnits="userSpaceOnUse" width={step} height={step}>
        <rect width={step} height={step} fill={c === "FT" ? metal : TILE} />
        {c !== "FT" && <path d={`M${step} 0V${step}`} stroke="#d6cfc2" strokeWidth="1" />}
      </pattern>
    );
  }
  if (c === "AR" || c === "TR") {
    const g = px(c === "AR" ? 4.5 : 6, 2.6); // wedge wire bars along the length
    return <pattern id={id} patternUnits="userSpaceOnUse" width={8} height={g}><rect width={8} height={g} fill={metal} /><path d={`M0 ${g / 2}H8`} stroke={ink} strokeOpacity=".55" strokeWidth={Math.max(g * 0.38, 0.8)} /></pattern>;
  }
  if (c === "PS" || c === "PPS" || c === "PAS") {
    const w = px(14, 5), h = px(14, 5);
    const slot = c === "PS" ? `M${w * 0.15} ${h / 2}H${w * 0.85}` : c === "PPS" ? `M${w / 2} ${h * 0.15}V${h * 0.85}` : `M${w * 0.2} ${h * 0.8}L${w * 0.8} ${h * 0.2}`;
    return <pattern id={id} patternUnits="userSpaceOnUse" width={w} height={h}><rect width={w} height={h} fill={metal} /><path d={slot} stroke={ink} strokeOpacity=".6" strokeWidth={Math.max(px(2.5, 1), 1)} strokeLinecap="round" /></pattern>;
  }
  if (c === "MND") {
    const w = px(10, 4.5);
    return <pattern id={id} patternUnits="userSpaceOnUse" width={w} height={w}><rect width={w} height={w} fill={metal} /><circle cx={w / 2} cy={w / 2} r={Math.max(w * 0.2, 0.9)} fill={ink} fillOpacity=".55" /></pattern>;
  }
  if (c === "AA") {
    const w = px(24, 9), h = px(8, 3.5);
    return <pattern id={id} patternUnits="userSpaceOnUse" width={w} height={h}><rect width={w} height={h} fill={metal} /><path d={`M0 ${h / 2}Q${w / 4} 0 ${w / 2} ${h / 2}T${w} ${h / 2}`} fill="none" stroke={ink} strokeOpacity=".5" strokeWidth=".9" /></pattern>;
  }
  const w = px(10, 4); // anything else: a plain grid
  return <pattern id={id} patternUnits="userSpaceOnUse" width={w} height={w}><rect width={w} height={w} fill={metal} /><path d={`M0 0H${w}M0 0V${w}`} stroke={ink} strokeOpacity=".35" strokeWidth=".8" /></pattern>;
}

export default function DrainDrawing({ d, sel, state, width = 640, compact = false, lengthMm }: {
  d: DrainOptions; sel: OptionSelection; state?: DrainState; width?: number; compact?: boolean;
  lengthMm?: number; // draw this length instead (e.g. a short sample of the grate on a choice card)
}) {
  const st0 = state ?? drainState(d, sel);
  const st = lengthMm ? { ...st0, length: lengthMm } : st0;
  const L = st.length, W = st.profile.fullWidth;
  const fl = { left: flange(d, st, "left"), rear: flange(d, st, "rear"), right: flange(d, st, "right") };
  const depth = fl.rear + W;
  const padX = compact ? 6 : 34, top = compact ? 6 : 16 + 16 * st.outlets.length, bottom = compact ? 6 : 40;
  const s = Math.min((width - padX * 2 - (compact ? 0 : 46)) / L, (compact ? 54 : 120) / depth);
  const Lp = L * s, Dp = depth * s;
  const h = top + Dp + bottom;
  const metal = st.finish.swatch || "#c3c7ca";
  // Flange allowances are shaded darker on a light finish, lighter on a dark one (matte black).
  const rgb = /^#([0-9a-f]{6})$/i.exec(metal)?.[1].match(/../g)?.map((h) => parseInt(h, 16)) ?? [200, 200, 200];
  const dark = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255 < 0.4;
  const shade = { fill: dark ? "#fff" : "#000", fillOpacity: dark ? 0.28 : 0.08 };
  const frame = Math.max(3 * s, 1.6);
  const gx = fl.left * s + frame, gy = fl.rear * s + frame, gw = (L - fl.left - fl.right) * s - frame * 2, gh = W * s - frame * 2;
  const walls = st.channel === "MTLF" ? st.walls : [];
  const fmt = (mm: number) => `${Math.round(mm).toLocaleString("en-AU")} mm`;
  // Pattern id from what the pattern depends on (no hooks: this also renders on printed documents).
  const uid = [st.grate.code, st.finish.key, Math.round(s * 1e4), dark ? 1 : 0].join("-").replace(/[^\w-]/g, "");
  return (
    <svg viewBox={`0 0 ${width} ${h}`} width="100%" role="img" aria-label={`Plan of a ${L} mm drain with ${st.outlets.length} outlet${st.outlets.length > 1 ? "s" : ""}`} style={{ display: "block", maxWidth: width }}>
      <defs><GratePattern id={`g${uid}`} code={st.grate.code} s={s} metal={metal} ink={dark ? "#f4f4f4" : INK} /></defs>
      <g transform={`translate(${padX} ${top})`}>
        {/* the channel, with the wall flange allowances shaded */}
        <rect x="0" y="0" width={Lp} height={Dp} fill={metal} stroke={INK} strokeWidth="1.2" rx="1" />
        {fl.rear > 0 && <rect x="0" y="0" width={Lp} height={fl.rear * s} {...shade} />}
        {fl.left > 0 && <rect x="0" y="0" width={fl.left * s} height={Dp} {...shade} />}
        {fl.right > 0 && <rect x={Lp - fl.right * s} y="0" width={fl.right * s} height={Dp} {...shade} />}
        <rect x={gx} y={gy} width={Math.max(gw, 1)} height={Math.max(gh, 1)} fill={`url(#g${uid})`} stroke={INK} strokeOpacity=".5" strokeWidth=".8" />
        {st.grate.code.toUpperCase() === "TIX" && <path d={`M${gx} ${gy + gh / 2}H${gx + gw}`} stroke={INK} strokeWidth={Math.max(4 * s, 1.4)} />}
        {/* walls */}
        {walls.includes("rear") && <path d={`M-4 -3H${Lp + 4}`} stroke={INK} strokeWidth="3" />}
        {walls.includes("left") && <path d={`M-3 -4V${Dp + 4}`} stroke={INK} strokeWidth="3" />}
        {walls.includes("right") && <path d={`M${Lp + 3} -4V${Dp + 4}`} stroke={INK} strokeWidth="3" />}
        {/* outlets, under the grate */}
        {!lengthMm && st.outlets.map((o, i) => (
          <g key={i}>
            <circle cx={o.pos * s} cy={o.off * s} r={Math.max((o.size / 2) * s, 3)} fill="#fff" fillOpacity=".55" stroke="#b42318" strokeWidth="1.4" strokeDasharray="3 2" />
            {!compact && <text x={o.pos * s} y={o.off * s + 3.5} textAnchor="middle" fontSize="10" fontWeight="700" fill="#b42318">{i + 1}</text>}
          </g>
        ))}
        {!compact && (
          <>
            {/* outlet positions from the left end */}
            {st.outlets.map((o, i) => {
              const y = -10 - 16 * (st.outlets.length - 1 - i);
              return (
                <g key={i} fontSize="11" fill={INK}>
                  <path d={`M0 ${y - 4}V${y + 4}M0 ${y}H${o.pos * s}M${o.pos * s} ${y - 4}V${Math.min(o.off * s, Dp)}`} stroke="#b42318" strokeWidth=".9" strokeDasharray={undefined} />
                  <text x={o.pos * s < 120 ? 0 : (o.pos * s) / 2} y={y - 3} textAnchor={o.pos * s < 120 ? "start" : "middle"} fill="#b42318">Outlet{st.outlets.length > 1 ? ` ${i + 1}` : ""}: {fmt(o.pos)}</text>
                </g>
              );
            })}
            {/* overall length */}
            <g stroke={MUTED} strokeWidth=".9">
              <path d={`M0 ${Dp + 6}V${Dp + 24}M${Lp} ${Dp + 6}V${Dp + 24}M0 ${Dp + 18}H${Lp}`} />
            </g>
            <text x={Lp / 2} y={Dp + 34} textAnchor="middle" fontSize="12" fontWeight="700" fill={INK}>{fmt(L)}</text>
            {/* overall width */}
            <g stroke={MUTED} strokeWidth=".9"><path d={`M${Lp + 8} 0H${Lp + 22}M${Lp + 8} ${Dp}H${Lp + 22}M${Lp + 17} 0V${Dp}`} /></g>
            <text x={Lp + 26} y={Dp / 2 + 4} fontSize="11" fill={INK}>{fmt(depth)}</text>
            {walls.length > 0 && <text x={walls.includes("rear") ? Lp / 2 : 0} y={walls.includes("rear") ? -8 - 16 * st.outlets.length : -6} textAnchor={walls.includes("rear") ? "middle" : "start"} fontSize="10" fill={MUTED} letterSpacing=".08em">WALL</text>}
          </>
        )}
      </g>
    </svg>
  );
}
