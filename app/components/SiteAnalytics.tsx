"use client";
import { Analytics } from "@vercel/analytics/next";
import { notCounted } from "../../lib/noTrack";

// Vercel Web Analytics, minus staff devices (lib/noTrack.ts).
export default function SiteAnalytics() {
  return <Analytics beforeSend={(event) => (notCounted() ? null : event)} />;
}
