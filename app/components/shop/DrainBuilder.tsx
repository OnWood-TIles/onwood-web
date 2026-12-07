"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { WebsiteRange } from "../../../lib/onbase/client";
import type { OptionSelection } from "../../../lib/options";
import {
  channelsFor, DRAIN_SIDES, drainDefaults, drainState, describeDrain, finishesFor, normalizeDrain, outletLimits, outletSizesFor, priceDrain, profilesFor,
  type DrainChannel, type DrainOptions, type DrainSide,
} from "../../../lib/drain";
import DrainDrawing from "./DrainDrawing";
import ProductActions from "./ProductActions";
import ResetBuildButton from "./ResetBuildButton";
import { addressWithoutBuild } from "./savedBuild";
import { money2, rrpEx, tradeEx, type TradeBuild } from "../../../lib/tradeBuild";
import TradeBuildActions from "../../trade/(app)/catalogue/TradeBuildActions";

// Made-to-length drain builder (a product whose options are a drain, e.g. Stormtech): grate, where
// it goes (floor or against a wall), channel size, finish, exact length and the outlets, with a plan
// drawn to scale that updates as you type and a live GST-inclusive price. Priced by lib/drain.ts,
// the same rules OnBase uses to re-price the build at checkout.

const money = (n: number) => `$${n.toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const QUICK_LENGTHS = [900, 1200, 1500, 1800, 2400];
const SIDE_NAME: Record<DrainSide, string> = { left: "Left end", rear: "Back", right: "Right end" };

function readQuery(d: DrainOptions, q: Record<string, string>): OptionSelection {
  const sel: OptionSelection = {};
  for (const [k, v] of Object.entries(q)) if (k.startsWith("o_") && v) sel[k.slice(2)] = v;
  return normalizeDrain(d, sel);
}
const toQuery = (sel: OptionSelection) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(sel)) if (typeof v === "string" && v) q.set(`o_${k}`, v);
  return q.toString();
};

/** A number box that lets you type freely and only tidies the value when you leave it. */
function NumField({ value, onChange, onDone, min, max, id, label, suffix = "mm" }: {
  value: number; onChange: (n: number) => void; onDone: () => void; min: number; max: number; id: string; label: string; suffix?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label className="db-num" htmlFor={id}>
      <span>{label}</span>
      <span className="db-num-box">
        <input id={id} className="vb-text" inputMode="numeric" value={draft ?? String(value)}
          onChange={(e) => { const t = e.target.value.replace(/[^\d]/g, "").slice(0, 5); setDraft(t); const n = Number(t); if (t && n >= min && n <= max) onChange(n); }}
          onBlur={() => { setDraft(null); onDone(); }}
          onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} />
        <em>{suffix}</em>
      </span>
    </label>
  );
}

export default function DrainBuilder({ range, query, trade }: { range: WebsiteRange; query: Record<string, string>; trade?: TradeBuild }) {
  const d = range.options!.drain!;
  const fmt = (n: number) => (trade ? money2(tradeEx(n, trade.pct)) : money(n));
  const [sel, setSel] = useState<OptionSelection>(() => readQuery(d, query));
  const [url, setUrl] = useState("");
  const startQ = useMemo(() => toQuery(drainDefaults(d)), [d]);
  // The plan is drawn at its card's real width, so its labels stay readable on a phone.
  const planRef = useRef<HTMLElement>(null);
  const [planW, setPlanW] = useState(760);
  useEffect(() => {
    const el = planRef.current;
    if (!el) return;
    const fitW = () => setPlanW(Math.max(300, Math.min(760, Math.round(el.clientWidth - 36))));
    fitW();
    const ro = new ResizeObserver(fitW);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const atStart = toQuery(sel) === startQ;

  useEffect(() => {
    const q = toQuery(sel);
    const next = `${window.location.pathname}?${q}`;
    setUrl(next);
    window.history.replaceState(null, "", q === startQ ? addressWithoutBuild() : next);
  }, [sel, startQ]);

  const st = drainState(d, sel);
  const priced = useMemo(() => priceDrain(d, sel), [d, sel]);
  // What checkout charges: OnBase rounds the build's ex-GST price to the cent, then adds GST.
  const total = Math.round(Math.round((priced.total / 1.1) * 100) * 1.1) / 100;
  const spec = describeDrain(d, sel);
  const set = (patch: OptionSelection, fit = true) => setSel((s) => normalizeDrain(d, { ...s, ...patch }, fit));
  const live = (patch: OptionSelection) => set(patch, false); // while typing: no tidying yet
  const fit = () => setSel((s) => normalizeDrain(d, s, true));

  const chans = channelsFor(d, st.grate.key);
  const profs = profilesFor(d, st.grate.key, st.channel);
  const fins = finishesFor(d, st.profile);
  const sizes = outletSizesFor(d, st);
  const perMetre = (p = st.profile, f = st.finish) => (p.rates[f.key] ?? 0) + (f.perMetre && !p.inCode?.includes(f.key) ? f.perMetre : 0);
  const enquire = `/contact?product=${encodeURIComponent(range.name)}&build=${encodeURIComponent([...spec, `Price shown: ${money(total)} incl. GST`, url ? `https://onwoodtiles.com.au${url}` : ""].filter(Boolean).join("\n"))}`;
  // The square floor waste that matches this grate, opened in the same finish (and slot pattern).
  const match = d.matching?.[st.grate.key];
  const matchHref = match ? `/product/${match.slug}?o_finish=${st.finish.key}${match.pattern ? `&o_pattern=${st.grate.key}` : ""}` : null;
  const reset = () => { setSel(drainDefaults(d)); document.getElementById("vb-builder")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  let n = 0;

  return (
    <div className="vb" id="vb-builder">
      <style>{DRAIN_CSS}</style>
      <div className="vb-main">
        <div className="vb-mini" aria-hidden="true">
          <DrainDrawing d={d} sel={sel} state={st} width={260} compact />
          <div><span>{st.length} mm {st.grate.label.toLowerCase()}</span><strong>{fmt(total)}</strong><em>Updates as you type</em></div>
        </div>

        <section className="db-plan" ref={planRef} aria-label="Your drain, drawn to scale">
          <div className="db-plan-h"><strong>Your drain, drawn to scale</strong><span>Plan view from above</span></div>
          <DrainDrawing d={d} sel={sel} state={st} width={planW} />
          <p className="db-legend"><i className="db-key-outlet" />Outlets, under the grate{st.channel === "MTLF" && <><i className="db-key-flange" />Flange, kept clear of outlets<i className="db-key-wall" />Wall</>}</p>
        </section>

        {d.grates.length > 1 && (
          <section className="vb-step open">
            <div className="vb-step-h"><span className="vb-num done">{++n}</span><span className="vb-step-t"><strong>Grate pattern</strong></span></div>
            <div className="vb-step-b"><div className="vb-opts">
              {d.grates.map((g) => {
                const on = g.key === st.grate.key;
                const s2 = normalizeDrain(d, { ...sel, grate: g.key });
                return (
                  <button type="button" key={g.key} aria-pressed={on} onClick={() => set({ grate: g.key })} className={`vb-opt ${on ? "on" : ""}`}>
                    <DrainDrawing d={d} sel={s2} width={300} compact lengthMm={420} />
                    <strong>{g.label}</strong>
                  </button>
                );
              })}
            </div></div>
          </section>
        )}

        {chans.length > 1 && (
          <section className="vb-step open">
            <div className="vb-step-h"><span className="vb-num done">{++n}</span><span className="vb-step-t"><strong>Where it goes</strong><small>A drain against a wall has a flange that runs up behind the wall tiles.</small></span></div>
            <div className="vb-step-b">
              <div className="vb-opts">
                {chans.map((c: DrainChannel) => (
                  <button type="button" key={c} aria-pressed={st.channel === c} onClick={() => set({ channel: c })} className={`vb-opt ${st.channel === c ? "on" : ""}`}>
                    <strong>{c === "MTL" ? "In the floor" : "Against a wall"}</strong>
                    <small>{c === "MTL" ? "A standard drain, anywhere in the floor" : "Wall and floor flange, for a drain along a wall"}</small>
                  </button>
                ))}
              </div>
              {st.channel === "MTLF" && (
                <div className="db-sub">
                  <p className="db-label">Which sides are against a wall?</p>
                  <div className="vb-chips">
                    {DRAIN_SIDES.map((s) => {
                      const on = st.walls.includes(s);
                      return <button type="button" key={s} aria-pressed={on} className={`vb-chip ${on ? "on" : ""}`}
                        onClick={() => { const w = on ? st.walls.filter((x) => x !== s) : [...st.walls, s]; if (w.length) set({ walls: w.join(",") }); }}>{SIDE_NAME[s]}</button>;
                    })}
                  </div>
                  <p className="db-label">Wall tile thickness</p>
                  <div className="vb-chips">
                    {d.wallTiles.map((t) => <button type="button" key={t} aria-pressed={st.wallTile === t} className={`vb-chip ${st.wallTile === t ? "on" : ""}`} onClick={() => set({ wallTile: String(t) })}>{t} mm</button>)}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        <section className="vb-step open">
          <div className="vb-step-h"><span className="vb-num done">{++n}</span><span className="vb-step-t"><strong>Channel size</strong><small>Prices are per metre in the finish you've chosen.</small></span></div>
          <div className="vb-step-b"><div className="vb-opts">
            {profs.map((p) => {
              const on = p.key === st.profile.key;
              const f = p.rates[st.finish.key] != null ? st.finish : d.finishes.find((x) => p.rates[x.key] != null)!;
              return (
                <button type="button" key={p.key} aria-pressed={on} onClick={() => set({ profile: p.key })} className={`vb-opt ${on ? "on" : ""}`}>
                  <strong>{p.label}</strong>
                  {p.detail && <small>{p.detail.charAt(0).toUpperCase() + p.detail.slice(1)}</small>}
                  <span>{fmt(perMetre(p, f))} per metre</span>
                </button>
              );
            })}
          </div></div>
        </section>

        <section className="vb-step open">
          <div className="vb-step-h"><span className="vb-num done">{++n}</span><span className="vb-step-t"><strong>Finish</strong><small>{st.finish.lead ? `${st.finish.label}: allow about ${st.finish.lead} to make.` : "Coloured finishes take longer to make."} <Link href="/blog/stormtech-drain-guide#st-finishes" className="db-guide">Which finish suits you?</Link></small></span></div>
          <div className="vb-step-b"><div className="db-fins">
            {fins.map((f) => {
              const on = f.key === st.finish.key;
              const extra = f.perMetre && !st.profile.inCode?.includes(f.key) ? f.perMetre : (st.profile.rates[f.key] ?? 0) - (st.profile.rates[fins[0].key] ?? 0);
              return (
                <button type="button" key={f.key} aria-pressed={on} onClick={() => set({ finish: f.key })} className={`db-fin ${on ? "on" : ""}`}>
                  <i style={{ background: f.swatch ?? "#ccc" }} />
                  <strong>{f.label}</strong>
                  <small>{extra > 0.004 ? `+${fmt(extra)} per metre` : "Included"}{f.lead ? ` · ${f.lead}` : ""}</small>
                </button>
              );
            })}
          </div></div>
        </section>

        <section className="vb-step open">
          <div className="vb-step-h"><span className="vb-num done">{++n}</span><span className="vb-step-t"><strong>Length</strong><small>The finished length you need, to the millimetre.</small></span></div>
          <div className="vb-step-b">
            <div className="db-row">
              <NumField id="db-length" label="Length" value={st.length} min={d.minLengthMm} max={d.maxLengthMm} onChange={(v) => live({ length: String(v) })} onDone={fit} />
              <div className="vb-chips db-quick">{QUICK_LENGTHS.map((L) => <button type="button" key={L} className={`vb-chip ${st.length === L ? "on" : ""}`} onClick={() => set({ length: String(L) })}>{L}</button>)}</div>
            </div>
            <p className="vb-fine">
              From {d.minLengthMm} to {d.maxLengthMm.toLocaleString("en-AU")} mm. Drains shorter than {st.profile.minMm} mm are charged at {st.profile.minMm} mm.
              {d.sectionMm && st.length > d.sectionMm ? ` Over ${d.sectionMm / 1000} m it arrives in sections with a joiner.` : ""}
            </p>
          </div>
        </section>

        <section className="vb-step open">
          <div className="vb-step-h"><span className="vb-num done">{++n}</span><span className="vb-step-t"><strong>Outlets</strong><small>Type where each outlet goes, measured from the left end to its centre.</small></span></div>
          <div className="vb-step-b">
            <div className="vb-chips">
              {[1, 2].map((k) => <button type="button" key={k} aria-pressed={st.outlets.length === k} className={`vb-chip ${st.outlets.length === k ? "on" : ""}`}
                onClick={() => set(k === 2 ? { outlets: "2", o1Pos: String(Math.round(st.length / 4)), o2Pos: String(Math.round((st.length * 3) / 4)) } : { outlets: "1" })}>
                {k === 1 ? "One outlet" : `Two outlets${st.length < d.extraOutletFreeFromMm ? ` (+${fmt(d.extraOutlet)})` : " (no extra cost)"}`}
              </button>)}
            </div>
            {st.outlets.map((o, i) => {
              const k = `o${i + 1}`;
              const lim = outletLimits(d, st, o.size);
              const centred = Math.abs(o.off - lim.centreOff) < 1;
              return (
                <div className="db-outlet" key={k}>
                  {st.outlets.length > 1 && <p className="db-label"><b>{i + 1}</b> Outlet {i + 1}</p>}
                  <div className="db-row">
                    <NumField id={`db-${k}-pos`} label="From the left end" value={o.pos} min={0} max={st.length} onChange={(v) => live({ [`${k}Pos`]: String(v) })} onDone={fit} />
                    <input type="range" className="db-slider" aria-label={`Outlet ${i + 1} position`} min={Math.ceil(lim.minPos)} max={Math.floor(lim.maxPos)} value={o.pos} onChange={(e) => set({ [`${k}Pos`]: e.target.value })} />
                  </div>
                  <p className="db-label">Size</p>
                  <div className="vb-chips">
                    {sizes.map((s) => <button type="button" key={s} aria-pressed={!o.threaded && o.size === s} className={`vb-chip ${!o.threaded && o.size === s ? "on" : ""}`} onClick={() => set({ [`${k}Size`]: String(s), [`${k}Thread`]: undefined })}>{s} mm</button>)}
                    <button type="button" aria-pressed={o.threaded} className={`vb-chip ${o.threaded ? "on" : ""}`} onClick={() => set({ [`${k}Thread`]: o.threaded ? undefined : "yes" })}>2-inch threaded (+{fmt(d.threadedOutlet)})</button>
                  </div>
                  <label className="db-check">
                    <input type="checkbox" checked={centred} onChange={() => set({ [`${k}Off`]: String(Math.round(lim.centreOff) - (centred ? 10 : 0)) })} />
                    Centred across the drain
                  </label>
                  {!centred && <NumField id={`db-${k}-off`} label="From the back edge" value={o.off} min={0} max={st.profile.fullWidth + 60} onChange={(v) => live({ [`${k}Off`]: String(v) })} onDone={fit} />}
                  <p className="vb-fine">Between {Math.ceil(lim.minPos)} and {Math.floor(lim.maxPos)} mm from the left end.</p>
                </div>
              );
            })}
            <p className="vb-fine">Outlet sizes are the outlet&apos;s diameter. Not sure which one? Check with your plumber, or ask us before you order.</p>
          </div>
        </section>
      </div>

      <aside className="vb-side">
        <div className="vb-summary" id="vb-summary">
          <h3 style={{ marginTop: 0 }}>{range.name}</h3>
          <ul>{spec.map((s) => <li key={s}>{s}</li>)}</ul>
          <div className="db-lines">
            {priced.lines.map((l) => <div key={l.label}><span>{l.label}</span><span>{fmt(l.amount)}</span></div>)}
          </div>
          <ResetBuildButton className="vb-reset" disabled={atStart} onReset={reset} />
          {trade && !!trade.pct && <div className="vb-total" style={{ marginBottom: -6 }}><span>RRP</span><s style={{ color: "#8a8577", fontWeight: 600 }}>{money2(rrpEx(priced.total))}</s></div>}
          <div className="vb-total"><span>{trade ? (trade.pct != null ? "Your Price" : "RRP") : "Your drain"}</span><strong>{fmt(total)}</strong></div>
          {!priced.ok && <p className="vb-fine" style={{ color: "#b42318" }}>{priced.errors[0]}</p>}
          <p className="vb-fine">
            {trade ? "Price excludes GST." : "Price includes GST."} Made to order by {d.supplier}{st.finish.lead ? `, allow about ${st.finish.lead} for ${st.finish.label.toLowerCase()}` : ""}.
          </p>
          {trade ? (
            <TradeBuildActions trade={trade} name={range.name} image={range.heroImage ?? null} unitPrice={tradeEx(priced.total, trade.pct)}
              options={sel} spec={spec} href={url || `${trade.base}/${range.slug}`} ok={priced.ok} />
          ) : (
            <ProductActions
              bare
              cartLabel="Add drain to cart"
              cartItem={priced.ok ? {
                kind: "options", href: url || `/product/${range.slug}`, name: range.name, image: range.heroImage ?? null, rangeId: range.id,
                unit: "Per Unit", boxQuantity: 1, coverageM2: null, unitPrice: total, quantity: 1, options: sel, spec,
              } : null}
              wishItem={{ href: url || `/product/${range.slug}`, name: `${range.name} (${st.length} mm)` }}
              enquire={{ href: enquire, label: "Ask us about this drain" }}
              tiles={[
                ...(match && matchHref ? [{ href: matchHref, icon: "grate" as const, title: "Matching floor waste", sub: `${match.name} in ${st.finish.label.toLowerCase()}` }] : []),
                { href: "/book", icon: "pin", title: "See it in the showroom", sub: "Book a visit in Baringa" },
              ]}
            />
          )}
        </div>
      </aside>

      <a href="#vb-summary" className="vb-bar"><span>{range.name}</span><strong>{fmt(total)}</strong><em>View drain</em></a>
    </div>
  );
}

const DRAIN_CSS = `
.db-plan{background:#fff;border:1px solid var(--line);border-radius:18px;padding:16px 18px 12px;margin-bottom:12px}
.db-plan-h{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:8px}
.db-plan-h strong{font-family:var(--font-archivo);font-size:17px;font-weight:800}
.db-plan-h span{font-size:12.5px;color:#7a8085}
.db-plan svg{margin:0 auto}
.db-legend{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;font-size:12px;color:#6a7075;margin:8px 0 0}
.db-legend i{display:inline-block;width:14px;height:14px;border-radius:50%;margin-right:-8px;vertical-align:middle}
.db-key-outlet{border:1.5px dashed #b42318}
.db-key-flange{background:rgba(0,0,0,.12);border-radius:3px!important}
.db-key-wall{height:4px!important;background:#2b2b2b;border-radius:2px!important}
.db-sub{margin-top:14px}
.db-label{font-size:13px;font-weight:700;color:#4f565c;margin:4px 0 8px}
.db-label b{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#b42318;color:#fff;font-size:11px;margin-right:6px}
.db-guide{color:var(--accent);font-weight:700;white-space:nowrap}
.db-fins{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}
.db-fin{font:inherit;display:grid;grid-template-columns:30px 1fr;column-gap:10px;align-items:center;text-align:left;padding:10px 12px;border-radius:14px;border:1.5px solid var(--line);background:#fff;color:var(--ink);cursor:pointer}
.db-fin i{grid-row:span 2;width:30px;height:30px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
.db-fin strong{font-size:14px;line-height:1.25}
.db-fin small{font-size:12px;color:#6a7075}
.db-fin.on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.db-row{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px 18px;margin-bottom:6px}
.db-num{display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:700;color:#4f565c}
.db-num-box{display:flex;align-items:center;gap:8px}
.db-num .vb-text{width:120px;font-size:18px;font-weight:700;padding:9px 12px}
.db-num em{font-style:normal;font-weight:600;color:#7a8085}
.db-quick{margin:0}
.db-slider{flex:1;min-width:180px;accent-color:#b42318}
.db-outlet{border-top:1px solid var(--line);padding-top:12px;margin-top:12px}
.db-check{display:flex;align-items:center;gap:8px;font-size:14px;margin:2px 0 8px;cursor:pointer}
.db-lines{font-size:13px;color:#5a6067;margin-top:12px;display:grid;gap:3px}
.db-lines div{display:flex;justify-content:space-between;gap:12px}
.db-lines span:last-child{font-variant-numeric:tabular-nums;white-space:nowrap}
@media (max-width:900px){.db-plan{padding:12px 10px 10px}.db-num .vb-text{width:104px}}
`;
