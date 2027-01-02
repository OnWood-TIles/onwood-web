import { maskEmail } from "./formInput";

// Sends what someone sent from one of the website's forms to OnWood HQ's Website enquiries (the bell + the "Add to
// OnWood HQ" window, where staff choose whether to add a customer card, an enquiry and OnConnect). Nobody is added
// to OnConnect or Customers from the website itself (Reagan 2027-01-02): their consent (or not) travels with it.
// Fails open: returns the enquiry's id, or null if it didn't reach HQ (the sales@ email still goes).

const ONBASE_API_URL = process.env.ONBASE_API_URL || "https://hq.onwoodtiles.com.au";
const ONBASE_API_KEY = process.env.ONBASE_API_KEY;

export type HqForm = "CONTACT" | "BOOK_VISIT" | "CALCULATOR" | "SAVED_TILES" | "VISION_BOARD" | "SHOWROOM";

export type HqEnquiry = {
  form: HqForm;
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  suburb?: string | null;
  postcode?: string | null;
  /** What they sent, as staff should read it (it becomes the enquiry's notes). */
  message: string;
  productName?: string | null;
  page: string;
  /** OnConnect tags to suggest in the Add window ("Marketing" is added there only if they ticked the box). */
  tags?: string[];
  calendarEventId?: string | null;
  marketingConsent: boolean;
  consentText?: string | null;
  consentIp?: string | null;
};

export async function sendToHq(e: HqEnquiry, logTag: string): Promise<string | null> {
  if (!ONBASE_API_KEY) {
    console.error(`[${logTag}] ONBASE_API_KEY not set: not sent to OnWood HQ. Email: ${maskEmail(e.email)}`);
    return null;
  }
  try {
    const res = await fetch(`${ONBASE_API_URL}/api/v1/website/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${ONBASE_API_KEY}` },
      body: JSON.stringify({ ...e, consentText: e.marketingConsent ? e.consentText ?? null : null }),
    });
    const j = (await res.json().catch(() => ({}))) as { id?: string };
    if (res.ok && j.id) return j.id;
    console.error(`[${logTag}] HQ ${res.status} for ${maskEmail(e.email)}`);
  } catch (err) {
    console.error(`[${logTag}] HQ failed for ${maskEmail(e.email)}:`, err);
  }
  return null;
}

/** The line for the showroom's notification email: the link to add them, or a heads-up that it didn't reach HQ. */
export function hqAddLinkHtml(id: string | null): string {
  return id
    ? `<p><a href="${ONBASE_API_URL}/website-enquiries?open=${id}">Add them to OnWood HQ</a> (customer, enquiry, OnConnect)</p>`
    : `<p style="color:#b45309;font-size:13px">This one didn't reach OnWood HQ, so add them there by hand if you need to.</p>`;
}

/** The mailing-list line for the showroom's notification email. */
export const mailingListHtml = (consent: boolean) =>
  `<p style="color:#8a959b;font-size:13px">Mailing list: ${consent ? "ticked the box to hear from us" : "didn't tick the box"}.</p>`;

/** The visitor's IP, kept with a ticked consent box as the audit record. */
export const requestIp = (request: Request) =>
  (request.headers.get("x-forwarded-for")?.split(",")[0] || request.headers.get("x-real-ip") || "").trim() || undefined;
