// Tile cutter hire on the website: the same rules as OnWood HQ (onbase lib/hire.ts), so the calendar can
// grey out days and show the price straight away. OnWood HQ re-checks everything when the booking is sent.
//
// A hire day is a day the showroom is open: collect from opening on the first day, return before closing on
// the last. Closed days in between are free, and a hire never costs more than the week rate per "week" of
// open days. The next open day after each hire is kept free so the cutter can be checked over.
// Dates are Brisbane calendar days, "YYYY-MM-DD".

export type HireDayHours = { day: string; closed: boolean; open: string; close: string };
export type HireData = {
  enabled: boolean; itemName: string; dayRateInc: number; weekRateInc: number; maxDays: number; weekLength: number;
  today: string; firstDate: string; lastDate: string; hours: HireDayHours[]; blockedDates: string[];
  closedDates?: string[]; // all-day showroom closures (holidays): treated like a closed weekday
  units: { busy: string[]; check: string[] }[];
  prefill: { name: string; email: string; phone: string } | null;
};

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const toDate = (s: string) => new Date(s + "T00:00:00Z");

export function addDays(s: string, n: number): string {
  const d = toDate(s);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const weekdayOf = (s: string) => DAYS[(toDate(s).getUTCDay() + 6) % 7];
export function datesBetween(start: string, end: string): string[] {
  const out: string[] = [];
  for (let d = start; d <= end && out.length < 400; d = addDays(d, 1)) out.push(d);
  return out;
}
/** "Sat 19 Dec" */
export const fmtDay = (s: string) => `${weekdayOf(s).slice(0, 3)} ${toDate(s).getUTCDate()} ${MONTHS[toDate(s).getUTCMonth()].slice(0, 3)}`;
/** "Saturday 19 December" */
export const fmtDayLong = (s: string) => `${weekdayOf(s)} ${toDate(s).getUTCDate()} ${MONTHS[toDate(s).getUTCMonth()]}`;
export const monthLabel = (s: string) => `${MONTHS[toDate(s).getUTCMonth()]} ${toDate(s).getUTCFullYear()}`;

/** "10:00" -> "10am", "16:30" -> "4:30pm" */
export function fmtTime(t: string): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t || "");
  if (!m) return t;
  const h = +m[1];
  return `${h % 12 || 12}${m[2] === "00" ? "" : ":" + m[2]}${h >= 12 ? "pm" : "am"}`;
}

const hoursOf = (h: HireData, d: string) => h.hours.find((x) => x.day === weekdayOf(d));
export const isOpenDay = (h: HireData, d: string) => !(hoursOf(h, d)?.closed ?? true) && !h.closedDates?.includes(d);
export const isHireDay = (h: HireData, d: string) => isOpenDay(h, d) && !h.blockedDates.includes(d);
export function nextHireDay(h: HireData, d: string): string | null {
  for (let i = 1; i <= 21; i++) { const x = addDays(d, i); if (isHireDay(h, x)) return x; }
  return null;
}
export const openTime = (h: HireData, d: string) => fmtTime(hoursOf(h, d)?.open ?? "");
export const closeTime = (h: HireData, d: string) => fmtTime(hoursOf(h, d)?.close ?? "");
export const hireDaysIn = (h: HireData, start: string, end: string) => datesBetween(start, end).filter((d) => isOpenDay(h, d)).length;

export function hirePrice(h: HireData, openDays: number): number {
  if (openDays <= 0) return 0;
  if (!(h.weekRateInc > 0)) return openDays * h.dayRateInc;
  const weeks = Math.floor(openDays / h.weekLength);
  return weeks * h.weekRateInc + Math.min((openDays % h.weekLength) * h.dayRateInc, h.weekRateInc);
}

export type DayState = "closed" | "blocked" | "past" | "free" | "check" | "booked";
export function dayState(h: HireData, d: string): DayState {
  if (!isOpenDay(h, d)) return "closed";
  if (h.blockedDates.includes(d)) return "blocked";
  if (d < h.firstDate || d > h.lastDate) return "past";
  if (h.units.some((u) => !u.busy.includes(d) && !u.check.includes(d))) return "free";
  if (h.units.some((u) => !u.busy.includes(d))) return "check";
  return "booked";
}

/** Can the cutter go out from start to end? Same answer OnWood HQ will give (it decides in the end). */
export function checkRange(h: HireData, start: string, end: string): { ok: true; openDays: number; price: number } | { ok: false; error: string } {
  if (end < start) return { ok: false, error: "The return day is before the collection day." };
  if (!isOpenDay(h, end)) return { ok: false, error: `We're closed on ${fmtDay(end)}, so it can't come back that day.` };
  const days = datesBetween(start, end);
  const blocked = days.find((d) => h.blockedDates.includes(d));
  if (blocked) return { ok: false, error: `The cutter isn't available on ${fmtDay(blocked)}.` };
  if (end > h.lastDate) return { ok: false, error: "That's further ahead than we take online bookings. Give us a call." };
  const openDays = hireDaysIn(h, start, end);
  if (openDays > h.maxDays) return { ok: false, error: `Online bookings are up to ${h.maxDays} hire days. Call us for a longer hire.` };
  const checkDay = nextHireDay(h, end);
  const fits = h.units.some((u) => !days.some((d) => u.busy.includes(d) || u.check.includes(d)) && !(checkDay && u.busy.includes(checkDay)));
  if (!fits) {
    // Only check days in the way: say why, it isn't obvious from a calendar.
    if (h.units.every((u) => !days.some((d) => u.busy.includes(d)))) {
      const d = days.find((x) => h.units.every((u) => u.check.includes(x)));
      if (d) return { ok: false, error: `We keep the day after each hire free to check the cutter over, so ${fmtDay(d)} isn't available.` };
      if (checkDay) return { ok: false, error: `Someone collects the cutter on ${fmtDay(checkDay)}, so we need it back a day earlier to check it over.` };
    }
    return { ok: false, error: "Sorry, the cutter is already booked on some of those days. Try other dates." };
  }
  return { ok: true, openDays, price: hirePrice(h, openDays) };
}
