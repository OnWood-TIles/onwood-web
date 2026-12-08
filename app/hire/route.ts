import { NextResponse } from "next/server";

// Short link for signs, QR codes and the counter: onwoodtiles.com.au/hire -> the tile cutter hire page.
// Temporary, so the target can change later without breaking anything already printed.
export function GET(request: Request) {
  return NextResponse.redirect(new URL("/tile-cutter-hire", request.url), 307);
}
