"use client";
import { notCounted } from "./noTrack";

// Cart + checkout progress for Reports -> Online shop in OnBase (and the abandoned cart reminders once the
// customer types their email at checkout). A random id per browser cart, kept in localStorage; each step
// (cart changed, checkout opened, email entered, delivery priced, sent to payment, paid) is posted to
// /api/cart-event with a snapshot of the cart. Best-effort: tracking never gets in the way of shopping.

export type CartStep = "CART" | "CHECKOUT" | "DETAILS" | "DELIVERY" | "PAY" | "PAID";
const KEY = "ow_cart_sid";

export function cartSessionKey(): string {
  if (notCounted()) return ""; // staff device (lib/noTrack.ts): no cart events, searches or PAID mark
  try {
    let k = window.localStorage.getItem(KEY);
    if (!k || !/^[A-Za-z0-9_-]{12,64}$/.test(k)) {
      const a = new Uint8Array(16);
      crypto.getRandomValues(a);
      k = Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
      window.localStorage.setItem(KEY, k);
    }
    return k;
  } catch {
    return "";
  }
}

/** Carry on with a saved cart's id (restored from a reminder email). */
export function adoptCartSession(k: string) {
  try { if (/^[A-Za-z0-9_-]{12,64}$/.test(k)) window.localStorage.setItem(KEY, k); } catch { /* private mode */ }
}

/** A finished order: the next cart is a new one. */
export function newCartSession() {
  try { window.localStorage.removeItem(KEY); } catch { /* private mode */ }
}

export function trackCart(step: CartStep, extra: Record<string, unknown> = {}) {
  const sessionKey = cartSessionKey();
  if (!sessionKey) return;
  try {
    fetch("/api/cart-event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionKey, step, ...extra }), keepalive: true }).catch(() => {});
  } catch { /* offline */ }
}

let timer: ReturnType<typeof setTimeout> | null = null;
/** The cart changed (add / remove / quantity): send a snapshot, at most every couple of seconds. */
export function cartChanged(items: unknown[]) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { if (items.length) trackCart("CART", { items }); }, 2000);
}
