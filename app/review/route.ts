import { NextResponse } from "next/server";

// Short link for printed QR codes (the reception desk review stand): onwoodtiles.com.au/review -> our Google
// review form. A temporary redirect, so if Google ever changes the link we update it here and every printed
// QR keeps working. Matches OnWood HQ Admin -> Business -> Google review link.
const GOOGLE_REVIEW_URL = "https://g.page/r/CUNPsONdJZGKECE/review";

export function GET() {
  return NextResponse.redirect(GOOGLE_REVIEW_URL, 307);
}
