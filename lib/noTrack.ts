// "Don't count this device": staff browsers are left out of the visitor numbers (Vercel Web Analytics, which also
// drives the Trending strip), live visitors, the Online shop report (carts + searches) and Google Ads. The site
// works exactly the same; nothing is blocked, the visits just aren't recorded. Remembered per browser.
// Switched on automatically when someone signs in at /staff or opens Site admin, unless they chose to be counted.

const KEY = "ow_no_track"; // "1" = not counted, "0" = counted (chosen in Site admin), missing = counted

export function notCounted(): boolean {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
}

export function setNotCounted(off: boolean) {
  try { localStorage.setItem(KEY, off ? "1" : "0"); } catch { /* storage blocked */ }
}

/** Staff sign-in / Site admin: stop counting this device, unless someone chose to keep it counted. */
export function autoNotCounted() {
  try { if (localStorage.getItem(KEY) === null) localStorage.setItem(KEY, "1"); } catch { /* storage blocked */ }
}
