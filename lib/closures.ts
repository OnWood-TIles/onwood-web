// Showroom closures (holidays, one-off days) from OnWood HQ (Admin > Business > Showroom Closures), delivered with
// the business details (getBusiness). Client-safe. Dates are Brisbane days, "YYYY-MM-DD".

export type Closure = {
  id: string;
  startDate: string;
  endDate: string;
  from?: string; // closed from this time (single day only); no from / to = closed all day
  to?: string;
  note: string;  // what Reagan wants customers to read
  label: string; // ready-made, e.g. "Closed Thu 24 Dec to Mon 4 Jan"
};

/** How far ahead a closure starts showing on the site. */
export const CLOSURE_NOTICE_DAYS = 60;

export const todayInBrisbane = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Brisbane" }).format(now);
const plusDays = (d: string, n: number) => { const x = new Date(d + "T00:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

/** Closures to show now: not over yet, and starting within the next CLOSURE_NOTICE_DAYS. */
export function shownClosures(closures: Closure[] | null | undefined, today = todayInBrisbane()): Closure[] {
  const until = plusDays(today, CLOSURE_NOTICE_DAYS);
  return (closures ?? []).filter((c) => c.endDate >= today && c.startDate <= until);
}

export const isAllDay = (c: Closure) => !c.from && !c.to;

/** Every day the showroom is shut all day because of a closure. */
export function closedDates(closures: Closure[] | null | undefined): Set<string> {
  const out = new Set<string>();
  for (const c of closures ?? []) {
    if (!isAllDay(c)) continue;
    for (let d = c.startDate; d <= c.endDate && out.size < 400; d = plusDays(d, 1)) out.add(d);
  }
  return out;
}
