// Made-to-length linear drains (e.g. Stormtech) as a kind of product options: ProductOptions.drain.
// The customer picks the grate, channel size, finish, exact length and where the outlets go; the
// price is the channel per metre (with the supplier's minimum charge), the finish per metre (its own
// minimum) and the outlet extras. Outlet limits follow the supplier's own configurator. Pure
// functions only: an exact copy of OnBase lib/drainOptions.ts, so the website prices a build exactly
// like OnBase does. Prices arrive GST-INCLUSIVE from the feed. Keep the two in sync.
import type { OptionSelection, PricedLine, PricedOptions } from "./options";

export type DrainChannel = "MTL" | "MTLF"; // a standard floor drain | wall + floor flange (against a wall)

export interface DrainGrate { key: string; label: string; code: string; detail?: string | null }

export interface DrainProfile {
  key: string; // supplier profile id
  grate: string; // DrainGrate.key
  channel: DrainChannel;
  width: number; // channel range (38 | 65 | 100)
  fullWidth: number; // overall width, mm
  depth: number; // overall depth, mm
  label: string; // "106 x 23 mm"
  detail?: string | null; // "1.5 mm tile insert, suits tiles up to 10 mm"
  premium?: boolean;
  minMm: number; // shortest length charged (800 / 1000)
  rates: Record<string, number>; // finish key -> price per metre; a finish missing here isn't made in this size
  inCode?: string[]; // finishes made under their own code: the finish is in the rate (no finish charge)
  codes?: Record<string, string>; // finish key -> supplier code (POs + ordering; never sent to the website)
  kgPerMetre?: number; // freight estimate
}

export interface DrainFinish { key: string; label: string; perMetre: number; lead?: string | null; swatch?: string | null }

export interface DrainOptions {
  supplier: string;
  grates: DrainGrate[];
  profiles: DrainProfile[];
  finishes: DrainFinish[];
  finishMinMm: number; // a finish is charged on at least this length
  extraOutlet: number; // a second outlet ...
  extraOutletFreeFromMm: number; // ... is free on drains this long or longer
  threadedOutlet: number; // each 2-inch threaded outlet
  outletSizes: Record<string, number[]>; // outlet diameters (mm) by channel width ("100"), or width + grate code ("100TiX")
  threadedSize: number; // a threaded outlet's diameter (2-inch = 60.5)
  edgeMm: Record<DrainChannel, number>; // closest an outlet may sit to the channel's edge
  sideTrimMm?: { MTL?: Record<string, number>; TiMTLF?: Record<string, number> }; // extra clearance on the far side, by width
  floorFlangeMm: number; // flange width on a side with no wall
  tilingAllowanceMm: number; // a side against a wall: wall tile + this
  wallTiles: number[]; // wall tile thickness choices (mm)
  minLengthMm: number;
  maxLengthMm: number;
  sectionMm?: number; // channels longer than this come in sections with a joiner
  matching?: Record<string, { slug: string; name: string; pattern?: boolean }>; // grate key -> the matching square floor waste product
}

export const DRAIN_SIDES = ["left", "rear", "right"] as const;
export type DrainSide = (typeof DRAIN_SIDES)[number];
export const SIDE_LABEL: Record<DrainSide, string> = { left: "left end", rear: "back", right: "right end" };

/** The selection, read into numbers with every gap filled. */
export interface DrainState {
  grate: DrainGrate;
  channel: DrainChannel;
  profile: DrainProfile;
  finish: DrainFinish;
  length: number;
  walls: DrainSide[]; // wall flange only: the sides against a wall
  wallTile: number;
  outlets: { pos: number; size: number; threaded: boolean; off: number }[];
}

const round4 = (n: number) => Math.round(n * 10000) / 10000;
const round2 = (n: number) => Math.round(n * 100) / 100;
const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const int = (v: string | string[] | undefined) => { const n = Math.round(Number(str(v))); return Number.isFinite(n) && str(v) !== "" ? n : null; };

export const profilesFor = (d: DrainOptions, grate: string, channel: DrainChannel) => d.profiles.filter((p) => p.grate === grate && p.channel === channel);
export const finishesFor = (d: DrainOptions, p: DrainProfile) => d.finishes.filter((f) => p.rates[f.key] != null);
export const channelsFor = (d: DrainOptions, grate: string): DrainChannel[] => (["MTL", "MTLF"] as const).filter((c) => profilesFor(d, grate, c).length > 0);
export function outletSizesFor(d: DrainOptions, st: Pick<DrainState, "profile" | "grate">): number[] {
  return d.outletSizes[`${st.profile.width}${st.grate.code}`] ?? d.outletSizes[String(st.profile.width)] ?? [];
}
const defaultSize = (sizes: number[]) => (sizes.includes(44) ? 44 : sizes[sizes.length - 1] ?? 50);

/** How far from each edge the flange keeps an outlet (wall flange only). */
export function flange(d: DrainOptions, st: Pick<DrainState, "channel" | "walls" | "wallTile">, side: DrainSide): number {
  if (st.channel !== "MTLF") return 0;
  return st.walls.includes(side) ? st.wallTile + d.tilingAllowanceMm : d.floorFlangeMm;
}

/** Where outlet i may go: position from the left end, offset from the back edge (mm, to its centre). */
export function outletLimits(d: DrainOptions, st: Omit<DrainState, "outlets">, size: number) {
  const edge = d.edgeMm[st.channel] ?? 0;
  const w = String(st.profile.width);
  const trim = (st.channel === "MTLF" && /^Ti/i.test(st.grate.code) ? d.sideTrimMm?.TiMTLF?.[w] ?? 0 : 0) + (st.channel === "MTL" ? d.sideTrimMm?.MTL?.[w] ?? 0 : 0);
  const r = size / 2;
  return {
    minPos: flange(d, st, "left") + edge + r,
    maxPos: st.length - (flange(d, st, "right") + edge + r),
    minOff: flange(d, st, "rear") + r + edge,
    maxOff: st.profile.fullWidth + flange(d, st, "rear") - trim - edge - r,
    centreOff: flange(d, st, "rear") + st.profile.fullWidth / 2,
  };
}

const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), Math.max(lo, hi));

/** Read a selection (anything missing or no longer offered falls back to the first option). */
export function drainState(d: DrainOptions, sel: OptionSelection): DrainState {
  const grate = d.grates.find((g) => g.key === str(sel.grate)) ?? d.grates[0];
  const chans = channelsFor(d, grate.key);
  const channel = (chans.find((c) => c === str(sel.channel)) ?? chans[0] ?? "MTL") as DrainChannel;
  const profs = profilesFor(d, grate.key, channel);
  const prev = d.profiles.find((x) => x.key === str(sel.profile)); // e.g. switching to the wall flange: keep the width
  const profile = profs.find((p) => p.key === prev?.key) ?? profs.find((p) => p.width === prev?.width) ?? profs[0] ?? d.profiles[0];
  const fins = finishesFor(d, profile);
  const finish = fins.find((f) => f.key === str(sel.finish)) ?? fins[0] ?? d.finishes[0];
  const length = clamp(int(sel.length) ?? 1200, d.minLengthMm, d.maxLengthMm);
  const walls = channel === "MTLF" ? DRAIN_SIDES.filter((s) => str(sel.walls).split(",").includes(s)) : [];
  const wallTile = d.wallTiles.includes(int(sel.wallTile) ?? -1) ? int(sel.wallTile)! : d.wallTiles.includes(10) ? 10 : d.wallTiles[0] ?? 10;
  const base = { grate, channel, profile, finish, length, walls: channel === "MTLF" && !walls.length ? (["rear"] as DrainSide[]) : walls, wallTile };
  const sizes = outletSizesFor(d, base);
  const count = str(sel.outlets) === "2" ? 2 : 1;
  const outlets = Array.from({ length: count }, (_, i) => {
    const k = `o${i + 1}`;
    const threaded = str(sel[`${k}Thread`]) === "yes";
    const size = threaded ? d.threadedSize : sizes.includes(int(sel[`${k}Size`]) ?? -1) ? int(sel[`${k}Size`])! : defaultSize(sizes);
    const lim = outletLimits(d, base, size);
    const fallbackPos = count === 1 ? Math.round(length / 2) : Math.round(i === 0 ? length / 4 : (length * 3) / 4);
    return { pos: int(sel[`${k}Pos`]) ?? fallbackPos, size, threaded, off: int(sel[`${k}Off`]) ?? Math.round(lim.centreOff) };
  });
  return { ...base, outlets };
}

/** The selection written back in its tidy form (used after every change). `fit` pulls outlets back
 *  inside their limits (e.g. after the drain is made shorter). */
export function normalizeDrain(d: DrainOptions, sel: OptionSelection, fit = true): OptionSelection {
  const st = drainState(d, sel);
  const out: OptionSelection = {
    grate: st.grate.key, channel: st.channel, profile: st.profile.key, finish: st.finish.key, length: String(st.length),
    outlets: String(st.outlets.length),
  };
  if (st.channel === "MTLF") { out.walls = st.walls.join(","); out.wallTile = String(st.wallTile); }
  st.outlets.forEach((o, i) => {
    const lim = outletLimits(d, st, o.size);
    const k = `o${i + 1}`;
    out[`${k}Pos`] = String(fit ? Math.round(clamp(o.pos, Math.ceil(lim.minPos), Math.floor(lim.maxPos))) : o.pos);
    out[`${k}Off`] = String(fit ? Math.round(clamp(o.off, Math.ceil(lim.minOff), Math.floor(lim.maxOff))) : o.off);
    if (o.threaded) out[`${k}Thread`] = "yes"; else out[`${k}Size`] = String(o.size);
  });
  // Two outlets, kept in order left to right and apart.
  if (fit && st.outlets.length === 2) {
    const [a, b] = [Number(out.o1Pos), Number(out.o2Pos)];
    if (a > b) { out.o1Pos = String(b); out.o2Pos = String(a); }
  }
  return out;
}

export const drainDefaults = (d: DrainOptions): OptionSelection => normalizeDrain(d, {});

/** Problems with a build, in the customer's words (empty = OK to order). */
export function drainErrors(d: DrainOptions, sel: OptionSelection): string[] {
  const errors: string[] = [];
  const raw = int(sel.length);
  if (raw == null || raw < d.minLengthMm || raw > d.maxLengthMm) errors.push(`Enter a length between ${d.minLengthMm} and ${d.maxLengthMm} mm`);
  const st = drainState(d, sel);
  if (!st.profile.rates[st.finish.key] && st.profile.rates[st.finish.key] !== 0) errors.push(`${st.finish.label} isn't made in this size`);
  if (str(sel.grate) && str(sel.grate) !== st.grate.key) errors.push("Choose a grate");
  if (str(sel.profile) && str(sel.profile) !== st.profile.key) errors.push("That channel size isn't made with this grate");
  if (str(sel.finish) && str(sel.finish) !== st.finish.key) errors.push("That finish isn't made in this size");
  const sizes = outletSizesFor(d, st);
  st.outlets.forEach((o, i) => {
    const n = st.outlets.length > 1 ? ` ${i + 1}` : "";
    const k = `o${i + 1}`;
    if (!o.threaded && str(sel[`${k}Size`]) && !sizes.includes(int(sel[`${k}Size`]) ?? -1)) errors.push(`Outlet${n}: choose one of the sizes shown`);
    const lim = outletLimits(d, st, o.size);
    if (o.pos < lim.minPos - 0.5 || o.pos > lim.maxPos + 0.5) errors.push(`Outlet${n} must be between ${Math.ceil(lim.minPos)} and ${Math.floor(lim.maxPos)} mm from the left end`);
    if (o.off < lim.minOff - 0.5 || o.off > lim.maxOff + 0.5) errors.push(`Outlet${n} must be between ${Math.ceil(lim.minOff)} and ${Math.floor(lim.maxOff)} mm from the back edge`);
  });
  if (st.outlets.length === 2) {
    const [a, b] = st.outlets;
    if (Math.abs(a.pos - b.pos) < (a.size + b.size) / 2) errors.push("The two outlets overlap: move them further apart");
  }
  return errors;
}

/** Price of a build (ex GST in OnBase, inc GST on the website). */
export function priceDrain(d: DrainOptions, sel: OptionSelection): PricedOptions {
  const errors = drainErrors(d, sel);
  const st = drainState(d, sel);
  const lines: PricedLine[] = [];
  const rate = st.profile.rates[st.finish.key] ?? 0;
  const chargedMm = Math.max(st.length, st.profile.minMm);
  lines.push({ label: `${st.grate.label} drain, ${st.length} mm${chargedMm > st.length ? ` (${chargedMm} mm minimum charge)` : ""}`, amount: round4((rate * chargedMm) / 1000) });
  if (st.finish.perMetre && !st.profile.inCode?.includes(st.finish.key)) {
    lines.push({ label: `Finish: ${st.finish.label}`, amount: round4((st.finish.perMetre * Math.max(st.length, d.finishMinMm)) / 1000) });
  }
  if (st.outlets.length > 1 && st.length < d.extraOutletFreeFromMm && d.extraOutlet) lines.push({ label: "Second outlet", amount: d.extraOutlet });
  const threaded = st.outlets.filter((o) => o.threaded).length;
  if (threaded && d.threadedOutlet) lines.push({ label: threaded > 1 ? `Threaded outlets x ${threaded}` : "Threaded outlet", amount: round4(d.threadedOutlet * threaded) });
  const total = round4(lines.reduce((a, l) => a + l.amount, 0));
  return { ok: errors.length === 0, errors, lines, total, totalIncGst: round2(total * 1.1) };
}

const fmtOutlet = (d: DrainOptions, o: DrainState["outlets"][number]) => (o.threaded ? "2-inch threaded" : `${o.size} mm`);

/** Spec lines for documents and the cart. */
export function describeDrain(d: DrainOptions, sel: OptionSelection): string[] {
  const st = drainState(d, sel);
  const out = [
    `Grate: ${st.grate.label}`,
    `Channel: ${st.profile.label}${st.profile.detail ? ` (${st.profile.detail})` : ""}`,
    `Length: ${st.length} mm`,
    `Finish: ${st.finish.label}${st.finish.lead ? ` (${st.finish.lead})` : ""}`,
  ];
  if (st.channel === "MTLF") out.push(`Wall flange: ${st.walls.map((s) => SIDE_LABEL[s]).join(" + ")} against the wall, ${st.wallTile} mm wall tiles`);
  st.outlets.forEach((o, i) => {
    const lim = outletLimits(d, st, o.size);
    const centred = Math.abs(o.off - lim.centreOff) < 1;
    out.push(`Outlet${st.outlets.length > 1 ? ` ${i + 1}` : ""}: ${fmtOutlet(d, o)}, centre ${o.pos} mm from the left end${centred ? ", centred across the width" : `, ${o.off} mm from the back edge`}`);
  });
  return out;
}

/** The supplier's product code for this build (shown on POs, never to customers). */
export function drainCode(d: DrainOptions, sel: OptionSelection): string | null {
  const st = drainState(d, sel);
  return st.profile.codes?.[st.finish.key] ?? null;
}

/** Cheapest build at its minimum charge: the "from" price. */
export function drainFrom(d: DrainOptions): number {
  let best = Infinity;
  for (const p of d.profiles) for (const [f, rate] of Object.entries(p.rates)) {
    const fin = d.finishes.find((x) => x.key === f);
    const finish = fin?.perMetre && !p.inCode?.includes(f) ? (fin.perMetre * Math.max(p.minMm, d.finishMinMm)) / 1000 : 0;
    best = Math.min(best, (rate * p.minMm) / 1000 + finish);
  }
  return best === Infinity ? 0 : round4(best);
}

/** Convert every amount (e.g. ex GST -> inc GST for the website). */
export function mapDrainPrices(d: DrainOptions, f: (n: number) => number): DrainOptions {
  return {
    ...d,
    profiles: d.profiles.map((p) => ({ ...p, rates: Object.fromEntries(Object.entries(p.rates).map(([k, v]) => [k, f(v)])) })),
    finishes: d.finishes.map((x) => ({ ...x, perMetre: f(x.perMetre) })),
    extraOutlet: f(d.extraOutlet),
    threadedOutlet: f(d.threadedOutlet),
  };
}

/** What the website may see: no supplier codes. */
export const publicDrain = (d: DrainOptions): DrainOptions => ({ ...d, profiles: d.profiles.map((p) => ({ ...p, codes: undefined })) });

/** The build's own grate, size and finish only (no supplier codes): frozen on a document line
 *  (LineConfig.drain) so quotes and POs can draw the plan after prices or sizes change. */
export function drainForLine(d: DrainOptions, sel: OptionSelection): DrainOptions {
  const st = drainState(d, sel);
  const { codes: _codes, ...profile } = st.profile; // eslint-disable-line @typescript-eslint/no-unused-vars
  return { ...d, grates: [st.grate], profiles: [profile], finishes: [st.finish], matching: undefined };
}

/** One built drain as shipped: weight and carton (channels over sectionMm come in sections). */
export function drainParcel(d: DrainOptions, sel: OptionSelection): { kg: number; lengthCm: number; widthCm: number; heightCm: number } {
  const st = drainState(d, sel);
  const longest = Math.min(st.length, d.sectionMm ?? st.length);
  const kg = ((st.profile.kgPerMetre ?? 3) * st.length) / 1000 + 0.35 * st.outlets.length + 0.3 + (0.15 * longest) / 1000;
  return { kg: Math.round(kg * 10) / 10, lengthCm: Math.ceil(longest / 10 + 8), widthCm: Math.ceil(st.profile.fullWidth / 10 + 6), heightCm: Math.ceil(Math.max(st.profile.depth, 20) / 10 + 6) };
}
