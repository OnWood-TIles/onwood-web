"use client";

// What the customer has typed so far for checkout (postcode and delivery type from the cart's estimate,
// contact and address details), kept in this browser so the cart -> checkout -> back trip loses nothing.
// A per-viewer convenience only: the order itself lives in OnBase once they pay.

import type { DeliveryType } from "../app/components/shop/DeliveryEstimate";

export type CheckoutDraft = {
  fulfilment: "PICKUP" | "DELIVERY";
  delivery: DeliveryType;
  name: string; email: string; phone: string; company: string;
  street: string; suburb: string; state: string; postcode: string;
  instructions: string; notes: string;
  when: "asap" | "date"; // "When do you want it?"
  neededBy: string; // the "not before" date (YYYY-MM-DD) when when = "date"
};

const KEY = "ow_checkout_v1";
export const EMPTY_DRAFT: CheckoutDraft = {
  fulfilment: "DELIVERY", delivery: "home", name: "", email: "", phone: "", company: "",
  street: "", suburb: "", state: "QLD", postcode: "", instructions: "", notes: "", when: "asap", neededBy: "",
};

export function loadDraft(): CheckoutDraft {
  try {
    const raw = window.localStorage.getItem(KEY);
    const d = raw ? JSON.parse(raw) : null;
    return d && typeof d === "object" ? { ...EMPTY_DRAFT, ...d } : { ...EMPTY_DRAFT };
  } catch {
    return { ...EMPTY_DRAFT };
  }
}

export function saveDraft(patch: Partial<CheckoutDraft>): void {
  try { window.localStorage.setItem(KEY, JSON.stringify({ ...loadDraft(), ...patch })); } catch { /* private mode */ }
}

export function clearDraftOrder(): void {
  // keep contact + address for next time, forget this order's notes
  saveDraft({ notes: "", neededBy: "", when: "asap", instructions: "" });
}
