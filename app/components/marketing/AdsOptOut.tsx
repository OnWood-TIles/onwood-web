"use client";
import { useEffect, useState } from "react";
import { adsOptedOut, setAdsOptOut } from "../../../lib/ads";

// Privacy Policy section 6: lets a visitor turn our Google Ads cookies off (or back on) for this browser.

export default function AdsOptOut() {
  const [off, setOff] = useState<boolean | null>(null);
  useEffect(() => setOff(adsOptedOut()), []);

  const toggle = () => {
    const next = !off;
    setAdsOptOut(next);
    setOff(next);
  };

  return (
    <div style={{ margin: "4px 0 18px", background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 16, padding: "16px 18px", display: "flex", gap: 14, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
      <div style={{ color: "#4a5560", fontSize: 15, lineHeight: 1.6, flex: "1 1 260px" }}>
        <strong style={{ color: "var(--ink)" }}>Advertising cookies on this browser: </strong>
        {off === null ? "checking..." : off ? "Off. Our Google Ads tag will not load." : "On."}
      </div>
      <button
        type="button"
        onClick={toggle}
        disabled={off === null}
        aria-pressed={off === true}
        style={{ background: off ? "var(--accent)" : "transparent", color: off ? "#fff6ee" : "var(--ink)", border: off ? "1.5px solid var(--accent)" : "1.5px solid var(--line)", borderRadius: 999, padding: "10px 18px", fontWeight: 800, fontSize: 14, cursor: "pointer" }}
      >
        {off ? "Turn them back on" : "Turn them off"}
      </button>
    </div>
  );
}
