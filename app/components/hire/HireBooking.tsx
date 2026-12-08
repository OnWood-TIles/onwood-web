"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import MarketingConsent, { MARKETING_CONSENT_TEXT } from "../marketing/MarketingConsent";
import { trackConversion } from "../../../lib/ads";
import {
  addDays, checkRange, closeTime, dayState, fmtDay, fmtDayLong, monthLabel, openTime, weekdayOf,
  type DayState, type HireData,
} from "../../../lib/hire";

// Tile cutter hire booking (same look as Book-a-Visit): 01 pick the collect and return days on a calendar
// that greys out booked, check and closed days -> 02 your details + hire terms -> Hire pass + Book.
// OnWood HQ re-checks the days and makes the booking (app/api/hire).

const INK = "#14262A";
const ACCENT = "#D65A31";
const CREAM = "#F6F1E8";
const CARD = "#FBF8F1";
const GREEN = "#5C8A5E";
const MONO = "'Space Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
const mono = (size: number, ls = 0.14, color = "rgba(23,40,43,.5)"): CSSProperties => ({ fontFamily: MONO, fontSize: size, letterSpacing: `${ls}em`, color });
const aud = (n: number) => "$" + (n % 1 ? n.toFixed(2) : String(n));

const TILE_SIZES = ["300 x 600 or smaller", "600 x 600", "600 x 1200", "Longer than 1200 mm", "Not sure yet"];

export default function HireBooking({ hire, inviteToken, address, phone }: { hire: HireData; inviteToken: string | null; address: string; phone: string }) {
  const [month, setMonth] = useState(hire.firstDate.slice(0, 8) + "01");
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [name, setName] = useState(hire.prefill?.name ?? "");
  const [email, setEmail] = useState(hire.prefill?.email ?? "");
  const [tel, setTel] = useState(hire.prefill?.phone ?? "");
  const [tileSize, setTileSize] = useState("");
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState(false);
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState(""); // honeypot
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booked, setBooked] = useState<{ code: string } | null>(null);

  const cells = useMemo(() => {
    const lead = (new Date(month + "T00:00:00Z").getUTCDay() + 6) % 7;
    const daysIn = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).getUTCDate();
    return [...Array.from({ length: lead }, () => null), ...Array.from({ length: daysIn }, (_, i) => addDays(month, i))];
  }, [month]);
  const shiftMonth = (n: number) => { const d = new Date(month + "T00:00:00Z"); d.setUTCMonth(d.getUTCMonth() + n); setMonth(d.toISOString().slice(0, 8) + "01"); };
  const canPrev = month > hire.firstDate.slice(0, 8) + "01";
  const canNext = month < hire.lastDate.slice(0, 8) + "01";

  const range = start && end ? checkRange(hire, start, end) : null;
  const phoneOk = tel.replace(/\D/g, "").length >= 8;
  const ready = !!(range?.ok && name.trim() && /.+@.+\..+/.test(email) && phoneOk && terms);

  function pick(d: string) {
    setError(null);
    if (!start || end) { setStart(d); setEnd(null); return; }
    if (d < start) { setStart(d); return; }
    setEnd(d);
  }

  async function book() {
    if (!ready || sending || !start || !end) return;
    setSending(true); setError(null);
    try {
      const res = await fetch("/api/hire", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startDate: start, endDate: end, name: name.trim(), email: email.trim(), phone: tel.trim(), tileSize, notes: notes.trim(),
          termsAccepted: terms, marketingConsent: consent, consentText: MARKETING_CONSENT_TEXT, inviteToken, company,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.ok) throw new Error(d.error || "Something went wrong. Please call us or try again.");
      trackConversion("hire");
      setBooked({ code: d.code || "" });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(false);
    }
  }

  function addToCalendar() {
    if (!start || !end) return;
    const at = (d: string, t: string) => d.replace(/-/g, "") + "T" + (t || "10:00").replace(":", "") + "00";
    const h = (d: string) => hire.hours.find((x) => x.day === weekdayOf(d));
    const ev = (d: string, from: string, to: string, title: string, kind: string) => ["BEGIN:VEVENT", `UID:hire-${kind}-${d}@onwoodtiles.com.au`, `DTSTART:${at(d, from)}`, `DTEND:${at(d, to)}`, `SUMMARY:${title}`, `LOCATION:${address}`, "END:VEVENT"];
    const o = h(start)?.open ?? "10:00", c = h(end)?.close ?? "17:00";
    const back = `${String(Math.max(0, +c.slice(0, 2) - 1)).padStart(2, "0")}:${c.slice(3)}`;
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//OnWood Tiles//Hire//EN",
      ...ev(start, o, `${String(+o.slice(0, 2) + 1).padStart(2, "0")}:${o.slice(3)}`, "Collect the tile cutter - OnWood Tiles", "collect"),
      ...ev(end, back, c, "Return the tile cutter by closing - OnWood Tiles", "return"), "END:VCALENDAR"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "onwood-tile-cutter-hire.ics";
    a.click();
  }

  const sectionNum = (n: string, title: string) => (
    <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 16 }}>
      <span style={mono(11, 0.16, ACCENT)}>{n}</span>
      <span style={{ fontSize: 20, fontWeight: 750, letterSpacing: "-.01em" }}>{title}</span>
    </div>
  );
  const cellStyle = (st: DayState, sel: boolean, inRange: boolean): CSSProperties => {
    const usable = st === "free";
    return {
      appearance: "none", width: "100%", height: "100%", borderRadius: 11, fontFamily: "inherit", fontSize: 13.5, fontWeight: 600,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, transition: "all .16s",
      cursor: usable || (start && !end && st !== "closed" && st !== "past") ? "pointer" : "default",
      border: `1px solid ${sel ? ACCENT : inRange ? "rgba(214,90,49,.35)" : "rgba(23,40,43,.13)"}`,
      background: sel ? ACCENT : inRange ? "rgba(214,90,49,.12)" : st === "booked" || st === "check" || st === "blocked" ? "#EFEBE3" : "#fff",
      color: sel ? CREAM : usable || inRange ? "#17282B" : "rgba(23,40,43,.35)",
      textDecoration: st === "booked" ? "line-through" : "none",
      opacity: st === "closed" || st === "past" ? 0.45 : 1,
    };
  };

  if (!hire.enabled) {
    return (
      <div style={{ background: CARD, border: "1px solid rgba(23,40,43,.12)", borderRadius: 20, padding: 24 }}>
        <p style={{ fontSize: 17, fontWeight: 750, margin: 0 }}>Online booking is paused for now.</p>
        <p style={{ fontSize: 15, color: "#5a6067", lineHeight: 1.6, margin: "8px 0 0" }}>Give us a call{phone ? ` on ${phone}` : ""} and we&apos;ll check the dates and book it in for you.</p>
      </div>
    );
  }

  return (
    <div style={{ overflowX: "clip" }}>
      <div className="ow-hire-grid" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 340px", gap: 40, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
          {/* 01 days */}
          <div>
            {sectionNum("01", "Pick your days")}
            <div style={{ background: CARD, border: "1px solid rgba(23,40,43,.12)", borderRadius: 20, padding: 20, maxWidth: 520 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <button type="button" onClick={() => canPrev && shiftMonth(-1)} disabled={!canPrev} aria-label="Previous month"
                  style={{ appearance: "none", cursor: canPrev ? "pointer" : "default", border: "1px solid rgba(23,40,43,.2)", background: "#fff", borderRadius: "50%", width: 34, height: 34, fontSize: 15, color: "#17282B", opacity: canPrev ? 1 : 0.35 }}>←</button>
                <span style={{ fontSize: 15, fontWeight: 750 }}>{monthLabel(month)}</span>
                <button type="button" onClick={() => canNext && shiftMonth(1)} disabled={!canNext} aria-label="Next month"
                  style={{ appearance: "none", cursor: canNext ? "pointer" : "default", border: "1px solid rgba(23,40,43,.2)", background: "#fff", borderRadius: "50%", width: 34, height: 34, fontSize: 15, color: "#17282B", opacity: canNext ? 1 : 0.35 }}>→</button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 6, marginBottom: 6 }}>
                {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((d) => <span key={d} style={{ textAlign: "center", ...mono(9, 0.06, "rgba(23,40,43,.45)") }}>{d}</span>)}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 6 }}>
                {cells.map((d, i) => {
                  if (!d) return <div key={i} style={{ aspectRatio: "1/1" }} />;
                  const st = dayState(hire, d);
                  const sel = d === start || d === end;
                  const inRange = !!(start && end && d > start && d < end);
                  // Picking the return day: any open day from the collection day on (the range check explains a clash).
                  const clickable = !start || end ? st === "free" : d >= start ? st !== "closed" && st !== "past" && st !== "blocked" : st === "free";
                  return (
                    <div key={i} style={{ aspectRatio: "1/1" }}>
                      <button type="button" disabled={!clickable} onClick={() => pick(d)} style={cellStyle(st, sel, inRange)}
                        aria-label={`${fmtDayLong(d)}${st === "free" ? "" : st === "closed" ? ", closed" : st === "check" ? ", check day" : st === "booked" ? ", booked" : ""}`}>
                        <span>{+d.slice(8)}</span>
                        <span style={{ width: 5, height: 5, borderRadius: "50%", background: sel ? CREAM : st === "free" ? GREEN : "transparent" }} />
                      </button>
                    </div>
                  );
                })}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 14, ...mono(9, 0.08) }}>
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 6, height: 6, borderRadius: "50%", background: GREEN }} />AVAILABLE</span>
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: "#EFEBE3", border: "1px solid rgba(23,40,43,.15)" }} />BOOKED</span>
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: ACCENT }} />YOUR DAYS</span>
              </div>
            </div>
            <p style={{ ...mono(10.5, 0.04, "rgba(23,40,43,.6)"), lineHeight: 1.7, margin: "14px 0 0", maxWidth: 520 }}>
              {!start ? "TAP THE DAY YOU'LL COLLECT IT." : !end ? "NOW TAP THE DAY YOU'LL BRING IT BACK (THE SAME DAY IS FINE)." : range?.ok ? `${range.openDays} HIRE DAY${range.openDays === 1 ? "" : "S"} · ${aud(range.price)} INCL. GST` : ""}
            </p>
            {range && !range.ok && <p style={{ fontSize: 14, color: "#b0563a", margin: "8px 0 0", maxWidth: 520, lineHeight: 1.5 }}>{range.error}</p>}
          </div>

          {/* 02 details */}
          <div>
            {sectionNum("02", "Your details")}
            {hire.prefill && <p style={{ fontSize: 14, color: "#5a6067", margin: "-6px 0 14px" }}>We&apos;ve filled in your details from your link. Change anything that&apos;s out of date.</p>}
            <div className="ow-hire-details" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" autoComplete="name" style={{ ...inputStyle, gridColumn: "span 2" }} />
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" autoComplete="email" style={inputStyle} />
              <input value={tel} onChange={(e) => setTel(e.target.value)} placeholder="Mobile" type="tel" autoComplete="tel" style={inputStyle} />
              <select value={tileSize} onChange={(e) => setTileSize(e.target.value)} style={{ ...inputStyle, gridColumn: "span 2", color: tileSize ? "#17282B" : "rgba(23,40,43,.5)" }} aria-label="Tile size">
                <option value="">What size tiles are you cutting? (optional)</option>
                {TILE_SIZES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              {tileSize === "Longer than 1200 mm" && (
                <p style={{ gridColumn: "span 2", margin: 0, fontSize: 13.5, lineHeight: 1.55, color: "#8a4a26", background: "#FBEFE6", borderRadius: 12, padding: "10px 14px" }}>
                  The cutter scores up to 1250 mm in a straight line. For anything longer, give us a call first and we&apos;ll talk it through.
                </p>
              )}
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything else? (the job, a pickup time, questions)" rows={3} style={{ ...inputStyle, gridColumn: "span 2", resize: "vertical" }} />
              <div style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }} aria-hidden="true">
                <label htmlFor="hire-company">Company</label>
                <input id="hire-company" name="company" type="text" value={company} onChange={(e) => setCompany(e.target.value)} tabIndex={-1} autoComplete="off" />
              </div>
            </div>
            <label style={{ display: "flex", gap: 11, cursor: "pointer", alignItems: "flex-start", marginTop: 16 }}>
              <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} style={{ marginTop: 2, width: 18, height: 18, accentColor: ACCENT, flexShrink: 0, cursor: "pointer" }} />
              <span style={{ fontSize: 14, lineHeight: 1.5, color: "#17282B" }}>
                I&apos;ve read and accept the <Link href="/tile-cutter-hire/terms" target="_blank" style={{ color: ACCENT, fontWeight: 700 }}>tile cutter hire terms</Link>. I&apos;ll bring photo ID and sign the hire agreement when I collect it.
              </span>
            </label>
            <MarketingConsent checked={consent} onChange={setConsent} style={{ marginTop: 14 }} />
          </div>
        </div>

        {/* Right rail: hire pass + book */}
        <div className="ow-hire-rail" style={{ position: "sticky", top: 100, display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: INK, color: CREAM, borderRadius: 14, padding: "16px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <span style={{ width: 8, height: 8, background: ACCENT, borderRadius: 2, transform: "rotate(45deg)" }} />
                <span style={{ fontFamily: "var(--font-archivo)", fontWeight: 850, letterSpacing: ".12em", fontSize: 11 }}>ONWOOD</span>
              </span>
              <span style={mono(8.5, 0.2, "rgba(246,241,232,.5)")}>HIRE PASS</span>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, marginTop: 14 }}>
              <div><div style={mono(8, 0.16, "rgba(246,241,232,.5)")}>COLLECT</div><div style={{ fontSize: 16, fontWeight: 800, marginTop: 2 }}>{start ? fmtDay(start) : "—"}</div><div style={mono(9, 0.06, "rgba(246,241,232,.6)")}>{start ? `FROM ${openTime(hire, start).toUpperCase()}` : ""}</div></div>
              <div style={{ textAlign: "right" }}><div style={mono(8, 0.16, "rgba(246,241,232,.5)")}>RETURN</div><div style={{ fontSize: 16, fontWeight: 800, marginTop: 2 }}>{end ? fmtDay(end) : "—"}</div><div style={mono(9, 0.06, "rgba(246,241,232,.6)")}>{end ? `BY ${closeTime(hire, end).toUpperCase()}` : ""}</div></div>
            </div>
            <div style={{ margin: "14px -18px 0", borderTop: "1.5px dashed rgba(246,241,232,.25)" }} />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
              <div><div style={mono(8, 0.16, "rgba(246,241,232,.5)")}>HIRE DAYS</div><div style={{ fontSize: 15, fontWeight: 750, marginTop: 2 }}>{range?.ok ? range.openDays : "—"}</div></div>
              <div style={{ textAlign: "right" }}><div style={mono(8, 0.16, "rgba(246,241,232,.5)")}>PAID AT PICKUP</div><div style={{ fontSize: 20, fontWeight: 850, marginTop: 2 }}>{range?.ok ? aud(range.price) : "—"}</div></div>
            </div>
          </div>

          <button type="button" onClick={book} disabled={!ready || sending}
            style={{ appearance: "none", border: "none", cursor: ready && !sending ? "pointer" : "default", color: CREAM, background: ready ? ACCENT : "rgba(23,40,43,.3)", borderRadius: 999, padding: 16, fontFamily: "inherit", fontSize: 15, fontWeight: 750, transition: "background .3s" }}>
            {sending ? "Booking…" : "Book the tile cutter"}
          </button>
          {error && <p style={{ fontSize: 13.5, color: "#b0563a", textAlign: "center", margin: 0, lineHeight: 1.5 }}>{error}</p>}
          {!ready && !error && (
            <p style={{ ...mono(9.5, 0.06), lineHeight: 1.6, textAlign: "center", margin: 0 }}>
              {!range?.ok ? "PICK YOUR DAYS" : !name.trim() || !/.+@.+\..+/.test(email) || !phoneOk ? "ADD YOUR NAME, EMAIL AND MOBILE" : "TICK THE HIRE TERMS"}
            </p>
          )}
          <p style={{ ...mono(9.5, 0.06), lineHeight: 1.6, textAlign: "center", margin: 0 }}>NO BOND. PAY BY CARD OR CASH WHEN YOU COLLECT IT.<br />PICKUP ONLY, FROM OUR BARINGA SHOWROOM.</p>
        </div>
      </div>

      {booked && start && end && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(16,28,30,.55)", backdropFilter: "blur(8px)", display: "grid", placeItems: "center", padding: 24 }}>
          <div role="dialog" aria-modal="true" style={{ background: CARD, borderRadius: 26, padding: "clamp(28px,4vw,44px)", maxWidth: 460, width: "100%", textAlign: "center", boxShadow: "0 40px 90px -30px rgba(16,28,30,.6)" }}>
            <svg width="66" height="66" viewBox="0 0 72 72" style={{ margin: "0 auto" }} aria-hidden>
              <circle cx="36" cy="36" r="33" fill="none" stroke={GREEN} strokeWidth="3" opacity=".3" />
              <path d="M22 37 L32 47 L51 26" fill="none" stroke={GREEN} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{ ...mono(10, 0.2, "#B5451F"), marginTop: 18 }}>BOOKED{booked.code ? ` · ${booked.code}` : ""}</div>
            <h2 style={{ margin: "8px 0 0", fontFamily: "var(--font-archivo)", fontSize: 28, fontWeight: 830, letterSpacing: "-.02em" }}>It&apos;s yours, {name.split(" ")[0] || "there"}.</h2>
            <div style={{ background: "#fff", border: "1px solid rgba(23,40,43,.12)", borderRadius: 16, padding: 18, marginTop: 20, textAlign: "left", display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span style={mono(10, 0.1)}>COLLECT</span><span style={{ fontSize: 13.5, fontWeight: 650, textAlign: "right" }}>{fmtDayLong(start)}, from {openTime(hire, start)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span style={mono(10, 0.1)}>RETURN</span><span style={{ fontSize: 13.5, fontWeight: 650, textAlign: "right" }}>{fmtDayLong(end)}, by {closeTime(hire, end)}</span></div>
              {range?.ok && <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span style={mono(10, 0.1)}>HIRE</span><span style={{ fontSize: 13.5, fontWeight: 650 }}>{aud(range.price)} incl. GST, at pickup</span></div>}
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span style={mono(10, 0.1)}>WHERE</span><span style={{ fontSize: 13.5, fontWeight: 650, textAlign: "right" }}>{address}</span></div>
            </div>
            <p style={{ fontSize: 13.5, color: "#5a6067", lineHeight: 1.6, margin: "14px 0 0" }}>We&apos;ve emailed your booking to {email}. Bring photo ID when you collect it.</p>
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button type="button" onClick={addToCalendar} style={{ appearance: "none", border: "none", cursor: "pointer", flex: 1, background: INK, color: CREAM, borderRadius: 999, padding: 14, fontFamily: "inherit", fontSize: 13.5, fontWeight: 700 }}>Add to calendar</button>
              <Link href="/shop/accessories" style={{ border: "1.5px solid rgba(23,40,43,.25)", borderRadius: 999, padding: "14px 18px", fontSize: 13.5, fontWeight: 700, color: "#17282B", textDecoration: "none" }}>Tiling tools</Link>
            </div>
          </div>
        </div>
      )}

      <style>{`@media (max-width: 900px){.ow-hire-grid{grid-template-columns:1fr !important}.ow-hire-rail{position:static !important}}@media (max-width: 520px){.ow-hire-details{grid-template-columns:1fr !important}.ow-hire-details > *{grid-column:auto !important}}`}</style>
    </div>
  );
}

const inputStyle: CSSProperties = {
  appearance: "none", background: "#fff", border: "1px solid rgba(23,40,43,.18)", borderRadius: 12,
  padding: "14px 16px", fontFamily: "inherit", fontSize: 14.5, color: "#17282B", width: "100%", boxSizing: "border-box",
};
