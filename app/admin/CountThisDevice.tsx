"use client";
import { useEffect, useState } from "react";
import { autoNotCounted, notCounted, setNotCounted } from "../../lib/noTrack";

// Site admin: this browser isn't counted in the visitor numbers, live visitors, the Online shop report or
// Google Ads (lib/noTrack.ts). Opening Site admin switches it on; the button turns counting back on, e.g. to
// test the cart reports.
export default function CountThisDevice() {
  const [off, setOff] = useState<boolean | null>(null);
  useEffect(() => { autoNotCounted(); setOff(notCounted()); }, []);
  if (off === null) return null;
  const flip = () => { setNotCounted(!off); setOff(!off); };
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap", background: "#fff", border: "1px solid var(--line)", borderRadius: 14, padding: "12px 16px", margin: "0 0 26px", fontSize: 14, lineHeight: 1.5 }}>
      <span>
        <b>{off ? "This device isn't counted." : "This device is counted."}</b>{" "}
        <span style={{ color: "#5a6067" }}>
          {off
            ? "Your visits here are left out of the visitor numbers, live visitors, the Online shop report and Google Ads. The site works as normal."
            : "Your visits here show in the visitor numbers, live visitors, the Online shop report and Google Ads, like a customer's."}
        </span>
      </span>
      <button type="button" onClick={flip} style={{ fontSize: 13, fontWeight: 800, color: "var(--accent)", background: "#fff", border: "1px solid var(--line)", borderRadius: 999, padding: "7px 15px", cursor: "pointer", whiteSpace: "nowrap" }}>
        {off ? "Count this device" : "Don't count this device"}
      </button>
    </div>
  );
}
