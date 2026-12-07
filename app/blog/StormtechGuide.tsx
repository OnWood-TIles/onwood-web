// The Stormtech drain guide's rich blocks (post slug "stormtech-drain-guide"), rendered in the post
// body by markdown directives: [[stormtech-facts]], [[stormtech-grates]], [[stormtech-compare]] and
// [[stormtech-finishes]] (the finish finder is the client component beside this file).
// Prices, sizes and wall flange availability are read live from the drain builders (getRange), so
// they follow every Stormtech price sync; the editorial (pros, cons, care) is written here from
// Stormtech's own product pages, care + warranty guide, slip rating guide and flow rate guide.
// Server components (no hooks).

import Link from "next/link";
import { getRange } from "../../lib/onbase/client";
import type { DrainOptions } from "../../lib/drain";

type Grate = {
  slug: string; name: string; tag: string; img: string; look: string;
  pros: string[]; cons: string[]; best: string;
  intake: string; slip: string; gap: string; // compare table
  grates?: string[]; // grate keys inside a shared product (punched slot patterns): all of them
};

export const GRATES: Grate[] = [
  {
    slug: "stormtech-tile-insert-linear-drain", name: "Tile Insert", tag: "The drain that disappears", img: "/images/stormtech/100tii20mtl.jpg",
    look: "A stainless tray that takes the same tile as your floor, so only two slim lines of metal show.",
    pros: ["The most seamless look: your floor tile carries straight across", "The slip rating is your tile's slip rating", "Standard 1.5 mm insert, or the stiffer premium 3 mm insert for thick porcelain and stone", "Wall flange version for drains along a wall"],
    cons: ["Takes in the least water of any grate: easily enough for a shower, but not the pick for open outdoor areas", "Your tiler cuts and fits tile into the tray, so allow a little extra time", "The narrow gaps either side need a wipe now and then"],
    best: "Modern bathrooms, large format tiles and walk-in showers.",
    intake: "0.7", slip: "As your tile", gap: "Slim gaps each side",
  },
  {
    slug: "stormtech-single-slot-tile-linear-drain", name: "Single Slot Tile", tag: "Even less metal", img: "/images/stormtech/100tixi20mtl.jpg",
    look: "A tile insert with one drainage slot along a single edge instead of two, so the tile runs almost edge to edge.",
    pros: ["The cleanest line of any Stormtech drain", "The slip rating is your tile's slip rating", "The floor reads as one continuous surface"],
    cons: ["100 mm only, with no wall flange version", "Takes the larger 76 or 89 mm outlets only, so check with your plumber first", "Electropolishing is for the grate only", "The same lower water intake as the Tile Insert"],
    best: "Minimal bathrooms where the floor tile is the feature.",
    intake: "0.7", slip: "As your tile", gap: "One slim slot",
  },
  {
    slug: "stormtech-architectural-linear-drain", name: "Architectural", tag: "The fine-line original", img: "/images/stormtech/100ari20mtl.jpg",
    look: "Fine 2 mm wedge wires with 2.5 mm gaps. Stormtech's original premium grate.",
    pros: ["Takes in the most water, about 6 litres a second per metre", "The narrowest gaps in the range, kind to heels and little feet", "Slip rated P2 / R9", "Every width including the slim 38 mm, plus a wall flange version"],
    cons: ["The dearest grate in the range", "Lots of fine wires to keep clean", "A crisper, more technical look than a tile insert"],
    best: "Showers, alfresco areas, balconies and pool surrounds (electropolished).",
    intake: "6.0", slip: "P2 / R9", gap: "2.5 mm",
  },
  {
    slug: "stormtech-traditional-linear-drain", name: "Traditional", tag: "The tough all-rounder", img: "/images/stormtech/100tri20mtl.jpg",
    look: "Stronger 3 mm wedge wires with 5 mm gaps. Stormtech calls it the Standard grate.",
    pros: ["Takes in as much water as the Architectural", "Slip rated P2 / R9", "Hard-wearing, and costs less than the Architectural", "Wall flange version available"],
    cons: ["Wider 5 mm gaps, so you see more of the channel below", "A more practical than decorative look", "No 38 mm size"],
    best: "Laundries, outdoor showers, courtyards and balconies.",
    intake: "6.0", slip: "P2 / R9", gap: "5 mm",
  },
  {
    slug: "stormtech-punched-slot-linear-drain", name: "Punched Slot", tag: "The best value in stainless", img: "/images/stormtech/100psi20mtl.jpg",
    look: "A flat stainless plate with punched slots, in three patterns: along the drain, angled, or across it.",
    pros: ["The lowest price in 316 stainless", "A flat top that wipes clean in seconds", "Three slot patterns to suit the room", "Every width (38 mm in straight slots) and a wall flange version"],
    cons: ["Not slip rated. That's fine in a home bathroom, where your foot is wider than the drain", "Takes in less water than wedge wire", "A simpler, plainer look"],
    best: "Family bathrooms, ensuites, laundries and covered balconies.",
    intake: "4.0", slip: "Not rated*", gap: "Slots",
  },
  {
    slug: "stormtech-marc-newson-linear-drain", name: "Marc Newson", tag: "The designer piece", img: "/images/stormtech/100mndi20mtl.jpg",
    look: "A tessellated triangle pattern designed by Marc Newson, the Australian industrial designer.",
    pros: ["A genuine design feature, with Good Design and ICFF awards behind it", "Sits well in modern and traditional rooms alike", "A mid-range price for a designer grate"],
    cons: ["Not slip rated (fine in a home bathroom)", "No wall flange version or 38 mm size", "A busy pattern won't suit every tile"],
    best: "Feature bathrooms, ensuites and powder rooms.",
    intake: "4.0", slip: "Not rated*", gap: "Pattern",
  },
  {
    slug: "stormtech-wave-linear-drain", name: "Wave", tag: "Clever and affordable", img: "/images/stormtech/100aai20mtl-bg.jpg",
    look: "An anodised aluminium grate whose wave profile hides the channel below, over a 316 stainless channel. A 2023 Good Design Award winner.",
    pros: ["The lowest price in the range", "You see the wave, not the drain", "Slip rated P2 / R9", "Natural, matte black or beach gold, anodised for inside and out, with a 7 year warranty in homes"],
    cons: ["The grate is aluminium, not stainless steel", "No wall flange version or 38 mm size", "Three colours only"],
    best: "Great value bathrooms, outdoor areas and investment properties.",
    intake: "4.0", slip: "P2 / R9", gap: "2.7 mm",
  },
];

const money = (n: number) => `$${Math.round(n).toLocaleString("en-AU")}`;

type Live = { from: number | null; widths: number[]; flange: boolean; finishes: number };

/** The builder's options, read into the few facts the guide shows (all prices GST inclusive). */
function liveOf(d: DrainOptions | null | undefined): Live {
  if (!d) return { from: null, widths: [], flange: false, finishes: 0 };
  const rates = d.profiles.filter((p) => p.channel === "MTL").flatMap((p) => Object.values(p.rates));
  return {
    from: rates.length ? Math.min(...rates) : null,
    widths: [...new Set(d.profiles.map((p) => p.width))].sort((a, b) => b - a),
    flange: d.profiles.some((p) => p.channel === "MTLF"),
    finishes: d.finishes.length,
  };
}

async function liveAll(): Promise<{ live: Record<string, Live>; drains: Record<string, DrainOptions | null> }> {
  const ranges = await Promise.all(GRATES.map((g) => getRange(g.slug).catch(() => null)));
  const drains = Object.fromEntries(GRATES.map((g, i) => [g.slug, ranges[i]?.options?.drain ?? null]));
  return { live: Object.fromEntries(GRATES.map((g) => [g.slug, liveOf(drains[g.slug])])), drains };
}

export function StormtechFacts() {
  const facts = [
    ["Since 1989", "Family owned and Australian made"],
    ["316", "Marine grade stainless steel, the grade for coastal homes"],
    ["10 yr", "Warranty on stainless and electropolished drains in homes"],
    ["± 2 mm", "Made to your length, from 300 mm to 6 metres"],
  ];
  return (
    <div className="stg-facts">
      {facts.map(([big, small]) => (
        <div key={big} className="stg-fact"><strong>{big}</strong><span>{small}</span></div>
      ))}
      <style>{`
        .stg-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:28px 0}
        .stg-fact{border:1px solid var(--line);border-radius:14px;background:var(--surface);padding:16px 16px 14px;display:flex;flex-direction:column;gap:4px}
        .stg-facts .stg-fact strong{font-family:var(--font-archivo);font-weight:900;font-size:30px;letter-spacing:-.02em;line-height:1;color:var(--accent)}
        .stg-fact span{font-size:13.5px;line-height:1.45;color:#5a6067}
      `}</style>
    </div>
  );
}

export async function StormtechGrates() {
  const { live } = await liveAll();
  return (
    <div id="st-grates" className="stg-grates">
      {GRATES.map((g) => {
        const l = live[g.slug];
        return (
          <article key={g.slug} className="stg-grate">
            <Link href={`/product/${g.slug}`} className="stg-gphoto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.img} alt={`Stormtech ${g.name} linear drain`} loading="lazy" />
            </Link>
            <div className="stg-gbody">
              <span className="stg-gtag">{g.tag}</span>
              <h3>{g.name}</h3>
              <p className="stg-glook">{g.look}</p>
              <div className="stg-gcols">
                <div><span className="stg-gh stg-pro">Why you'd choose it</span><ul>{g.pros.map((x) => <li key={x}>{x}</li>)}</ul></div>
                <div><span className="stg-gh stg-con">Worth knowing</span><ul>{g.cons.map((x) => <li key={x}>{x}</li>)}</ul></div>
              </div>
              <p className="stg-gbest"><strong>Best for:</strong> {g.best}</p>
              <div className="stg-gfoot">
                <span>{l.from != null ? <>From <strong>{money(l.from)}</strong> per metre</> : "Price as you build"}{l.widths.length ? ` · ${l.widths.map((w) => `${w}`).join(", ")} mm` : ""}</span>
                <Link href={`/product/${g.slug}`}>Build it <span aria-hidden>→</span></Link>
              </div>
            </div>
          </article>
        );
      })}
      <p className="stg-fine">Prices include GST, for a stainless steel drain in the standard channel, and update with Stormtech&rsquo;s price list. A finish other than stainless adds a charge per metre. Drains shorter than the minimum (800 or 1000 mm) are charged at the minimum.</p>
      <style>{`
        .stg-grates{width:min(1060px,calc(100vw - 28px));margin:30px 0 30px 50%;transform:translateX(-50%);display:grid;gap:16px;scroll-margin-top:110px}
        .stg-grate{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);border:1px solid var(--line);border-radius:18px;background:var(--surface);overflow:hidden}
        .stg-gphoto{display:block;background:#f4f5f6}
        .stg-gphoto img{width:100%;height:100%;min-height:220px;object-fit:cover;display:block}
        .stg-gbody{padding:20px 22px 18px;display:flex;flex-direction:column;gap:8px;min-width:0}
        .stg-grates .stg-gphoto{text-decoration:none}
        .stg-gtag{font-size:11.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--accent)}
        .stg-gbody h3{font-family:var(--font-archivo);font-weight:900;font-size:24px;letter-spacing:-.02em;margin:0;color:var(--ink);line-height:1.1}
        .stg-glook{margin:0;font-size:15px;line-height:1.55;color:#3a444a}
        .stg-gcols{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:4px}
        .stg-gh{display:block;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px}
        .stg-pro{color:#3f7d5c}.stg-con{color:#a8623a}
        .stg-gcols ul{margin:0;padding:0;list-style:none}
        .stg-gcols li{position:relative;padding-left:20px;margin:0 0 6px;font-size:14px;line-height:1.5;color:#3a444a}
        .stg-gcols div:first-child li::before{content:"+";position:absolute;left:2px;top:-1px;font-weight:900;color:#3f7d5c}
        .stg-gcols div:last-child li::before{content:"";position:absolute;left:3px;top:10px;width:8px;height:2px;background:#a8623a}
        .stg-gbest{margin:2px 0 0;font-size:14px;line-height:1.5;color:#3a444a}
        .stg-gfoot{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:auto;padding-top:12px;border-top:1px solid var(--line);font-size:14px;color:#5a6067}
        .stg-gfoot strong{color:var(--ink)}
        .stg-grates .stg-gfoot a{font-weight:800;color:#fff;background:var(--accent);padding:9px 16px;border-radius:999px;text-decoration:none}
        .stg-fine{font-size:13px;line-height:1.55;color:var(--muted);margin:2px 4px 0}
        @media (max-width:720px){
          .stg-grate{grid-template-columns:1fr}
          .stg-gphoto img{aspect-ratio:16/9;min-height:0;height:auto}
          .stg-gcols{grid-template-columns:1fr;gap:8px}
        }
      `}</style>
    </div>
  );
}

export async function StormtechCompare() {
  const { live } = await liveAll();
  const yes = <span className="stg-yes" aria-label="Yes">✓</span>;
  const no = <span className="stg-no">No</span>;
  return (
    <div className="stg-cmp">
      <div className="stg-cmpwrap" role="region" aria-label="Stormtech grates compared" tabIndex={0}>
        <table>
          <thead>
            <tr><th>Grate</th><th>Gaps</th><th>Water intake<small>litres a second per metre</small></th><th>Slip rating</th><th>Widths</th><th>Wall flange</th><th>From<small>per metre</small></th></tr>
          </thead>
          <tbody>
            {GRATES.map((g) => {
              const l = live[g.slug];
              return (
                <tr key={g.slug}>
                  <th scope="row"><Link href={`/product/${g.slug}`}>{g.name}</Link></th>
                  <td>{g.gap}</td>
                  <td><span className="stg-flow"><i style={{ width: `${Math.max(6, (Number(g.intake) / 6) * 100)}%` }} />{g.intake}</span></td>
                  <td>{g.slip}</td>
                  <td>{l.widths.length ? `${l.widths.join(", ")} mm` : "-"}</td>
                  <td>{l.flange ? yes : no}</td>
                  <td><strong>{l.from != null ? money(l.from) : "-"}</strong></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="stg-fine">Water intake and slip ratings are from Stormtech&rsquo;s flow rate and slip rating guides, for the 65 and 100 mm grates. *Stormtech doesn&rsquo;t slip rate punched grates and recommends them for homes: bathrooms and balconies that don&rsquo;t need a rating. Prices include GST, in stainless steel.</p>
      <style>{`
        .stg-cmp{width:min(1060px,calc(100vw - 28px));margin:26px 0 30px 50%;transform:translateX(-50%)}
        .stg-cmpwrap{overflow-x:auto;border:1px solid var(--line);border-radius:16px;background:var(--surface);-webkit-overflow-scrolling:touch}
        .stg-cmp table{border-collapse:collapse;width:100%;min-width:760px;font-family:var(--font-manrope),system-ui,sans-serif;font-size:14.5px}
        .stg-cmp thead th{background:var(--deep);color:#f6f1e8;font-size:11.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;padding:12px 12px;text-align:left;vertical-align:bottom}
        .stg-cmp thead small{display:block;text-transform:none;letter-spacing:0;font-weight:600;opacity:.75;font-size:11px;margin-top:2px}
        .stg-cmp tbody tr{border-top:1px solid var(--line)}
        .stg-cmp tbody tr:nth-child(even){background:color-mix(in srgb,var(--ink) 3%,var(--surface))}
        .stg-cmp tbody th{text-align:left;padding:12px;font-family:var(--font-archivo);font-weight:800;font-size:15.5px;white-space:nowrap}
        .stg-cmp tbody th a{color:var(--ink);text-decoration:none;font-weight:800}
        .stg-cmp tbody th a:hover{color:var(--accent);text-decoration:underline}
        .stg-cmp td{padding:12px;color:#3a444a;white-space:nowrap}
        .stg-flow{position:relative;display:inline-flex;align-items:center;justify-content:flex-end;width:96px;height:20px;padding-right:8px;border-radius:999px;background:#ece7dd;overflow:hidden;font-weight:800;font-size:12.5px;color:#2f3a40}
        .stg-flow i{position:absolute;left:0;top:0;bottom:0;border-radius:999px;background:color-mix(in srgb,var(--sea) 60%,#fff)}
        .stg-flow{isolation:isolate}.stg-flow i{z-index:-1}
        .stg-yes{color:#3f7d5c;font-weight:900}.stg-no{color:#9aa0a5}
        .stg-fine{font-size:13px;line-height:1.55;color:var(--muted);margin:10px 4px 0}
      `}</style>
    </div>
  );
}

type Finish = {
  name: string; how: string; swatch: string; outside: boolean; warranty: string; lead: string;
  cost: (x: Costs) => string; pros: string[]; cons: string[]; pair: string;
};
type Costs = { ep: number | null; epc: number | null; pc: number | null; metal: number | null; waveBlack: number | null; waveGold: number | null };
const per = (n: number | null) => (n != null && n > 0.5 ? `+${money(n)} per metre` : "Included");

export const FINISHES: Finish[] = [
  {
    name: "Stainless steel", how: "Stormtech's standard 316 marine grade finish", swatch: "linear-gradient(135deg,#e6e9eb,#b9bec2 55%,#d9dcde)",
    outside: true, warranty: "10 year", lead: "Quickest", cost: () => "Included",
    pros: ["Included in the price, and the quickest to make", "Suits chrome, nickel and most tapware", "Fine inside and outside"],
    cons: ["Within 5 km of the sea or near a pool, upgrade to electropolished to keep tea staining away"],
    pair: "Chrome, brushed nickel and stainless tapware, or any tile.",
  },
  {
    name: "Electropolished", how: "Stainless steel polished electrochemically to a bright, smooth surface", swatch: "linear-gradient(135deg,#f6f8f9,#cdd3d7 50%,#eef1f3)",
    outside: true, warranty: "10 year", lead: "About 4 weeks", cost: (x) => (x.ep != null && x.epc != null ? `+${money(x.ep)}/m for the grate, or +${money(x.epc)}/m for grate and channel` : "Priced as you build"),
    pros: ["The best protection against salt, chlorine and tea staining", "Stormtech's pick for every pool and every home within 5 km of the ocean", "The brightest, smoothest and most hygienic finish"],
    cons: ["Adds about 4 weeks", "Costs more, so it's only worth it near the sea or a pool"],
    pair: "Chrome and polished tapware, coastal homes and pools.",
  },
  {
    name: "Matte black", how: "Powder coat over stainless steel", swatch: "linear-gradient(135deg,#3a3a3a,#1d1d1d)",
    outside: false, warranty: "5 year", lead: "About 3 weeks", cost: (x) => per(x.pc),
    pros: ["Matches matte black tapware and fittings", "Disappears into dark tiles, or makes a bold line on light ones"],
    cons: ["Indoors only", "Dried soap and hard water show more than on stainless", "Avoid harsh cleaners and scourers"],
    pair: "Matte black tapware, dark or terrazzo tiles.",
  },
  {
    name: "Gun metal grey", how: "Powder coat over stainless steel", swatch: "linear-gradient(135deg,#6b6f72,#45484b)",
    outside: false, warranty: "5 year", lead: "About 3 weeks", cost: (x) => per(x.pc),
    pros: ["A soft, modern charcoal metallic", "Sits beautifully with concrete-look tiles, stone and darker tapware"],
    cons: ["Indoors only", "Avoid harsh cleaners and scourers"],
    pair: "Gunmetal or brushed graphite tapware, concrete and stone-look tiles.",
  },
  {
    name: "Brass", how: "PVD coated: brass bonded to the stainless steel at a molecular level", swatch: "linear-gradient(135deg,#e3cb8f,#b8975a 55%,#d6bb7c)",
    outside: true, warranty: "5 year", lead: "About 4 weeks", cost: (x) => per(x.metal),
    pros: ["The warm look of solid brass on a stainless drain", "A hard-wearing, high performance coating", "Suitable inside and out"],
    cons: ["One of the dearest finishes", "No scourers or abrasive cleaners", "Its warranty excludes hard water and coastal locations, so near the sea choose electropolished"],
    pair: "Brushed brass and gold tapware, warm timber and terracotta tones.",
  },
  {
    name: "Bronze", how: "Electroplated: a living finish", swatch: "linear-gradient(135deg,#b48d63,#7e5b3b 55%,#a37b52)",
    outside: false, warranty: "5 year", lead: "About 4 weeks", cost: (x) => per(x.metal),
    pros: ["A rich, burnished tone with real character", "Ages and darkens naturally, like real bronze"],
    cons: ["Indoors only", "It will change colour over time: that's the point, but it's not for everyone", "A little wax or oil now and then keeps it even"],
    pair: "Aged brass and bronze tapware, heritage and earthy bathrooms.",
  },
  {
    name: "Copper", how: "Electroplated: a living finish", swatch: "linear-gradient(135deg,#d9926a,#a35d3b 55%,#c97e57)",
    outside: false, warranty: "5 year", lead: "About 4 weeks", cost: (x) => per(x.metal),
    pros: ["A striking, warm metallic glow", "Patinas naturally over time"],
    cons: ["Indoors only", "Darkens and changes colour as it ages", "Needs occasional wax or oil"],
    pair: "Copper and rose gold tapware, warm neutral tiles.",
  },
  {
    name: "Wave grate colours", how: "Anodised aluminium in natural, matte black or beach gold", swatch: "linear-gradient(135deg,#cfd3d6 0 33%,#262626 33% 66%,#d2b57e 66%)",
    outside: true, warranty: "7 year", lead: "Made to order", cost: (x) => (x.waveBlack != null && x.waveGold != null ? `Natural included, black +${money(x.waveBlack)}/m, beach gold +${money(x.waveGold)}/m` : "Priced as you build"),
    pros: ["Anodised colour that's suitable inside and out", "The most affordable way to a black or gold drain"],
    cons: ["Wave grate only"],
    pair: "Black or gold tapware on a budget, outdoor showers and alfresco areas.",
  },
];

export async function StormtechFinishes() {
  const { drains } = await liveAll();
  const ar = drains["stormtech-architectural-linear-drain"];
  const wave = drains["stormtech-wave-linear-drain"];
  const fin = (label: string) => ar?.finishes.find((f) => f.label === label)?.perMetre ?? null;
  const w100 = wave?.profiles.find((p) => p.width === 100 && p.channel === "MTL");
  const waveRate = (label: string) => {
    const k = wave?.finishes.find((f) => f.label === label)?.key;
    const base = wave?.finishes.find((f) => f.label === "Aluminium")?.key;
    return w100 && k && base && w100.rates[k] != null && w100.rates[base] != null ? w100.rates[k] - w100.rates[base] : null;
  };
  const costs: Costs = {
    ep: fin("Electropolished, grate only"), epc: fin("Electropolished, grate and channel"), pc: fin("Matte black"), metal: fin("Brass"),
    waveBlack: waveRate("Matte black"), waveGold: waveRate("Beach gold"),
  };
  return (
    <div id="st-finishes" className="stg-fins">
      {FINISHES.map((f) => (
        <article key={f.name} className="stg-fin">
          <div className="stg-fhead">
            <i style={{ background: f.swatch }} aria-hidden />
            <div><h3>{f.name}</h3><span>{f.how}</span></div>
          </div>
          <div className="stg-chips">
            <span className={f.outside ? "ok" : "in"}>{f.outside ? "Inside and out" : "Inside only"}</span>
            <span>{f.lead}</span>
            <span>{f.warranty} warranty</span>
          </div>
          <ul className="stg-fpro">{f.pros.map((x) => <li key={x}>{x}</li>)}</ul>
          <ul className="stg-fcon">{f.cons.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="stg-fpair"><strong>Pairs with:</strong> {f.pair}</p>
          <p className="stg-fcost">{f.cost(costs)}</p>
        </article>
      ))}
      <p className="stg-fine">Warranty periods are Stormtech&rsquo;s for homes (commercial periods differ) and need the drain installed and cared for as Stormtech describes. A finish charge applies to at least one metre. Prices include GST and follow Stormtech&rsquo;s price list.</p>
      <style>{`
        .stg-fins{width:min(1060px,calc(100vw - 28px));margin:30px 0 30px 50%;transform:translateX(-50%);display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:14px;scroll-margin-top:110px}
        .stg-fin{border:1px solid var(--line);border-radius:16px;background:var(--surface);padding:18px 18px 16px;display:flex;flex-direction:column;gap:10px}
        .stg-fhead{display:flex;gap:12px;align-items:center}
        .stg-fhead i{flex:none;width:46px;height:46px;border-radius:50%;border:1px solid rgba(0,0,0,.12);box-shadow:inset 0 2px 6px rgba(255,255,255,.35)}
        .stg-fhead h3{font-family:var(--font-archivo);font-weight:900;font-size:19px;letter-spacing:-.015em;margin:0;color:var(--ink);line-height:1.15}
        .stg-fhead span{display:block;font-size:13px;line-height:1.4;color:#6a7075;margin-top:2px}
        .stg-chips{display:flex;flex-wrap:wrap;gap:6px}
        .stg-chips span{font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;background:color-mix(in srgb,var(--ink) 6%,var(--surface));color:#3a444a}
        .stg-chips .ok{background:#e3efe6;color:#2f6b4b}
        .stg-chips .in{background:#f6e7dc;color:#93512c}
        .stg-fin ul{margin:0;padding:0;list-style:none}
        .stg-fin li{position:relative;padding-left:20px;margin:0 0 5px;font-size:14px;line-height:1.5;color:#3a444a}
        .stg-fpro li::before{content:"+";position:absolute;left:2px;top:-1px;font-weight:900;color:#3f7d5c}
        .stg-fcon li::before{content:"";position:absolute;left:3px;top:10px;width:8px;height:2px;background:#a8623a}
        .stg-fpair{margin:0;font-size:13.5px;line-height:1.5;color:#3a444a}
        .stg-fcost{margin:auto 0 0;padding-top:10px;border-top:1px solid var(--line);font-size:13.5px;font-weight:700;color:var(--ink)}
        .stg-fins .stg-fine{grid-column:1/-1;font-size:13px;line-height:1.55;color:var(--muted);margin:0 4px}
      `}</style>
    </div>
  );
}
