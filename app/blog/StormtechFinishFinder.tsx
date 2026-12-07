"use client";
// "Which finish suits your home?" for the Stormtech drain guide ([[stormtech-finish-finder]]).
// Four questions -> a recommended finish, two alternatives and the finishes to avoid, using
// Stormtech's own guidance: electropolish within 5 km of the sea and around every pool, powder coat
// and electroplated finishes indoors only, PVD's warranty excludes coastal exposure, and living
// finishes (bronze, copper) need wax or oil. Each pick links to the builders with the finish set.

import Link from "next/link";
import { useState } from "react";

type Where = "inside" | "covered" | "open" | "pool";
type Coast = "near" | "inland";
type Tap = "chrome" | "nickel" | "black" | "brass" | "gunmetal" | "copper" | "unsure";
type Care = "low" | "living";

type Fin = { key: string; name: string; swatch: string; finish: (w: Where) => string; wave?: boolean };
const FINS: Fin[] = [
  { key: "ep", name: "Electropolished", swatch: "linear-gradient(135deg,#f6f8f9,#cdd3d7 50%,#eef1f3)", finish: (w) => (w === "inside" ? "5" : "11") },
  { key: "ss", name: "Stainless steel", swatch: "linear-gradient(135deg,#e6e9eb,#b9bec2 55%,#d9dcde)", finish: () => "6" },
  { key: "black", name: "Matte black", swatch: "linear-gradient(135deg,#3a3a3a,#1d1d1d)", finish: () => "4" },
  { key: "gun", name: "Gun metal grey", swatch: "linear-gradient(135deg,#6b6f72,#45484b)", finish: () => "7" },
  { key: "brass", name: "Brass (PVD)", swatch: "linear-gradient(135deg,#e3cb8f,#b8975a 55%,#d6bb7c)", finish: () => "1" },
  { key: "bronze", name: "Bronze", swatch: "linear-gradient(135deg,#b48d63,#7e5b3b 55%,#a37b52)", finish: () => "2" },
  { key: "copper", name: "Copper", swatch: "linear-gradient(135deg,#d9926a,#a35d3b 55%,#c97e57)", finish: () => "3" },
  { key: "waveBlack", name: "Wave grate in matte black", swatch: "linear-gradient(135deg,#333,#161616)", finish: () => "9", wave: true },
  { key: "waveGold", name: "Wave grate in beach gold", swatch: "linear-gradient(135deg,#e2c995,#bf9f63)", finish: () => "8", wave: true },
  { key: "waveAl", name: "Wave grate in natural aluminium", swatch: "linear-gradient(135deg,#dfe2e4,#b3b8bb)", finish: () => "10", wave: true },
];

const MATCH: Record<Tap, string[]> = {
  chrome: ["ep", "ss", "waveAl"],
  nickel: ["ss", "ep", "waveAl"],
  black: ["black", "waveBlack"],
  brass: ["brass", "waveGold", "bronze"],
  gunmetal: ["gun", "ss"],
  copper: ["copper", "bronze", "brass"],
  unsure: ["ss", "ep"],
};
const TAP_LABEL: Record<Tap, string> = { chrome: "chrome", nickel: "brushed nickel or stainless", black: "matte black", brass: "brushed brass or gold", gunmetal: "gunmetal", copper: "copper or rose gold", unsure: "" };

const GRATES = [
  { slug: "stormtech-architectural-linear-drain", name: "Architectural", outside: true },
  { slug: "stormtech-traditional-linear-drain", name: "Traditional", outside: true },
  { slug: "stormtech-tile-insert-linear-drain", name: "Tile Insert", outside: false },
  { slug: "stormtech-single-slot-tile-linear-drain", name: "Single Slot Tile", outside: false, noFullEp: true },
  { slug: "stormtech-punched-slot-linear-drain", name: "Punched Slot", outside: false },
  { slug: "stormtech-marc-newson-linear-drain", name: "Marc Newson", outside: false },
];

export function recommend(where: Where, coast: Coast, tap: Tap, care: Care) {
  const avoid = new Map<string, string>();
  const outside = where !== "inside";
  for (const k of ["black", "gun"]) if (outside) avoid.set(k, "Powder coat is for inside only.");
  for (const k of ["bronze", "copper"]) {
    if (outside) avoid.set(k, "Electroplated finishes are for inside only.");
    else if (care === "low") avoid.set(k, "A living finish that needs wax or oil to stay even.");
  }
  if (where === "pool") for (const f of FINS) if (f.key !== "ep" && !avoid.has(f.key)) avoid.set(f.key, "Stormtech recommends electropolished grates around every pool.");
  if (coast === "near" && outside && !avoid.has("brass")) avoid.set("brass", "PVD's warranty excludes coastal locations.");

  const pref = MATCH[tap];
  const score = (k: string) => {
    let s = 0;
    const i = pref.indexOf(k);
    if (i >= 0) s += [12, 8, 6][i] ?? 4;
    else if (k === "ss" || k === "ep") s += 3; // goes with anything
    if (coast === "near") s += k === "ep" ? 6 : k === "ss" ? -3 : 0;
    if (outside && k === "ep") s += where === "open" ? 3 : 2;
    if (k.startsWith("wave") && i < 0) s -= 2;
    return s;
  };
  const ranked = FINS.filter((f) => !avoid.has(f.key)).sort((a, b) => score(b.key) - score(a.key));
  const why = (k: string): string[] => {
    const out: string[] = [];
    if (pref.indexOf(k) >= 0 && tap !== "unsure") out.push(pref.indexOf(k) === 0 ? `Matches your ${TAP_LABEL[tap]} tapware.` : `Sits well with your ${TAP_LABEL[tap]} tapware.`);
    if (k === "ep" && (coast === "near" || where === "pool")) out.push(where === "pool" ? "Stormtech's recommendation for every pool, salt or chlorine." : "Stormtech's recommendation within 5 km of the sea: the best defence against tea staining.");
    if (k === "ep" && where !== "inside" && where !== "pool") out.push("Electropolish the grate and the channel outside, where salty water sits in the channel.");
    if (k === "ep" && where === "inside" && coast !== "near") out.push("The brightest, smoothest stainless finish.");
    if (k === "ss") out.push(coast === "near" ? "Included in the price, but keep it rinsed: electropolished is the safer pick this close to the sea." : "Included in the price and the quickest to make.");
    if ((k === "black" || k === "gun") && coast === "near") out.push("Fine inside. Near the coast, give it a gentle clean every three months.");
    if (k === "brass" && coast === "near") out.push("Fine inside, but its warranty excludes coastal exposure, so keep it wiped dry.");
    if (k === "brass" && outside && coast !== "near") out.push("PVD brass is suitable outside.");
    if ((k === "bronze" || k === "copper") && care === "living") out.push("A living finish: it darkens and changes with age, which you said you'd enjoy.");
    if (k.startsWith("wave")) out.push(outside ? "Anodised for inside and out, and the most affordable option." : "Anodised aluminium, and the most affordable option.");
    if (!out.length) out.push("A good all-round match for what you told us.");
    return out;
  };
  return { pick: ranked[0], also: ranked.slice(1, 3), avoid: [...avoid.entries()].filter(([k]) => FINS.some((f) => f.key === k)), why };
}

function Q<T extends string>({ label, value, set, opts }: { label: string; value: T | null; set: (v: T) => void; opts: [T, string][] }) {
  return (
    <fieldset className="sff-q">
      <legend>{label}</legend>
      <div>
        {opts.map(([v, l]) => (
          <button type="button" key={v} aria-pressed={value === v} className={value === v ? "on" : ""} onClick={() => set(v)}>{l}</button>
        ))}
      </div>
    </fieldset>
  );
}

export default function StormtechFinishFinder() {
  const [where, setWhere] = useState<Where | null>(null);
  const [coast, setCoast] = useState<Coast | null>(null);
  const [tap, setTap] = useState<Tap | null>(null);
  const [care, setCare] = useState<Care | null>(null);
  const done = where && coast && tap && care;
  const r = done ? recommend(where, coast, tap, care) : null;
  const grates = where && where !== "inside" ? [...GRATES].sort((a, b) => Number(b.outside) - Number(a.outside)) : GRATES;

  const links = (f: Fin) => f.wave
    ? <Link href={`/product/stormtech-wave-linear-drain?o_finish=${f.finish(where!)}`}>Build a Wave drain <span aria-hidden>→</span></Link>
    : grates.filter((g) => !(g.noFullEp && f.finish(where!) === "11")).map((g) => <Link key={g.slug} href={`/product/${g.slug}?o_finish=${f.finish(where!)}`}>{g.name}</Link>);

  return (
    <div id="st-finder" className="sff">
      <div className="sff-qs">
        <Q label="1. Where is the drain going?" value={where} set={setWhere} opts={[["inside", "Inside: bathroom, ensuite or laundry"], ["covered", "Outside, under cover"], ["open", "Outside, open to the weather"], ["pool", "Around a pool"]]} />
        <Q label="2. How close are you to the sea?" value={coast} set={setCoast} opts={[["near", "Within 5 km of the sea or a saltwater canal"], ["inland", "Further inland"]]} />
        <Q label="3. What colour is your tapware?" value={tap} set={setTap} opts={[["chrome", "Chrome"], ["nickel", "Brushed nickel or stainless"], ["black", "Matte black"], ["brass", "Brushed brass or gold"], ["gunmetal", "Gunmetal"], ["copper", "Copper or rose gold"], ["unsure", "Not sure yet"]]} />
        <Q label="4. How much upkeep suits you?" value={care} set={setCare} opts={[["low", "As little as possible"], ["living", "I'd enjoy a finish that ages, with a little care"]]} />
      </div>

      <div className="sff-out" aria-live="polite">
        {!r ? (
          <p className="sff-wait">Answer the four questions and we&rsquo;ll suggest the finish that suits your home.</p>
        ) : (
          <>
            <span className="sff-eyebrow">Our pick for you</span>
            <div className="sff-pick">
              <i style={{ background: r.pick.swatch }} aria-hidden />
              <div>
                <strong>{r.pick.name}</strong>
                <ul>{r.why(r.pick.key).map((w) => <li key={w}>{w}</li>)}</ul>
              </div>
            </div>
            <div className="sff-links"><span>{r.pick.wave ? "" : "Build it in this finish:"}</span>{links(r.pick)}</div>
            {r.also.length > 0 && (
              <>
                <span className="sff-eyebrow">Also a good fit</span>
                <div className="sff-also">
                  {r.also.map((f) => (
                    <div key={f.key}><i style={{ background: f.swatch }} aria-hidden /><span><strong>{f.name}</strong>{r.why(f.key)[0]}</span></div>
                  ))}
                </div>
              </>
            )}
            {r.avoid.length > 0 && (
              <details className="sff-avoid">
                <summary>Finishes we&rsquo;d avoid here ({r.avoid.length})</summary>
                <ul>{r.avoid.map(([k, why]) => <li key={k}><strong>{FINS.find((f) => f.key === k)!.name}:</strong> {why}</li>)}</ul>
              </details>
            )}
            {where !== "inside" && <p className="sff-tip">Outside, pair your finish with the Architectural or Traditional wedge wire grate. They take in the most water in a heavy storm.</p>}
            {where === "inside" && <p className="sff-tip">Want the finish to barely show? A Tile Insert shows only two slim lines of metal.</p>}
          </>
        )}
      </div>

      <style>{`
        .sff{width:min(1060px,calc(100vw - 28px));margin:26px 0 30px 50%;transform:translateX(-50%);display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:16px;align-items:start;scroll-margin-top:110px;font-family:var(--font-manrope),system-ui,sans-serif}
        .sff-qs{display:flex;flex-direction:column;gap:14px;border:1px solid var(--line);border-radius:18px;background:var(--surface);padding:18px}
        .sff-q{border:0;margin:0;padding:0;min-width:0}
        .sff-q legend{font-family:var(--font-archivo);font-weight:800;font-size:16px;color:var(--ink);margin-bottom:8px;padding:0}
        .sff-q div{display:flex;flex-wrap:wrap;gap:7px}
        .sff-q button{font:inherit;font-size:13.5px;font-weight:700;color:#3a444a;background:var(--bg);border:1px solid var(--line);border-radius:999px;padding:8px 13px;cursor:pointer;text-align:left;line-height:1.3}
        .sff-q button:hover{border-color:color-mix(in srgb,var(--accent) 50%,var(--line))}
        .sff-q button.on{background:var(--accent);border-color:var(--accent);color:#fff}
        .sff-out{position:sticky;top:96px;border-radius:18px;background:var(--deep);color:#f3eee6;padding:20px;min-height:200px;display:flex;flex-direction:column;gap:10px}
        .sff-wait{margin:auto 0;font-size:15.5px;line-height:1.6;color:#d9d2c6}
        .sff-eyebrow{font-size:11.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:color-mix(in srgb,var(--accent) 55%,#fff)}
        .sff-pick{display:flex;gap:14px;align-items:flex-start}
        .sff-pick i{flex:none;width:58px;height:58px;border-radius:50%;border:2px solid rgba(255,255,255,.25)}
        .sff .sff-pick strong{display:block;font-family:var(--font-archivo);font-weight:900;font-size:24px;letter-spacing:-.02em;color:#fff;line-height:1.1;margin-bottom:6px}
        .sff-pick ul{margin:0;padding:0;list-style:none}
        .sff-pick li{font-size:14px;line-height:1.5;margin:0 0 4px;color:#e6dfd3}
        .sff-links{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px;color:#cfc7ba}
        .sff-links span:empty{display:none}
        .sff .sff-links a{font-weight:800;text-decoration:none;font-size:13px;color:var(--deep);background:#f6f1e8;padding:6px 12px;border-radius:999px;text-decoration:none}
        .sff .sff-links a:hover{background:#fff}
        .sff-also{display:grid;gap:8px}
        .sff-also div{display:flex;gap:10px;align-items:flex-start}
        .sff-also i{flex:none;width:30px;height:30px;border-radius:50%;border:1px solid rgba(255,255,255,.25);margin-top:2px}
        .sff-also span{font-size:13.5px;line-height:1.45;color:#d9d2c6}
        .sff .sff-also strong{display:block;color:#fff;font-size:14.5px}
        .sff-avoid{font-size:13.5px;color:#d9d2c6}
        .sff-avoid summary{cursor:pointer;font-weight:700;color:#f3eee6}
        .sff-avoid ul{margin:8px 0 0;padding-left:18px}
        .sff-avoid li{margin:0 0 4px;line-height:1.45}
        .sff .sff-avoid strong{color:#fff}
        .sff-tip{margin:4px 0 0;padding-top:10px;border-top:1px solid rgba(255,255,255,.14);font-size:13.5px;line-height:1.5;color:#d9d2c6}
        @media (max-width:820px){.sff{grid-template-columns:1fr}.sff-out{position:static}}
      `}</style>
    </div>
  );
}
