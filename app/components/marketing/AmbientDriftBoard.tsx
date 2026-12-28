"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { BOARD_H, BOARD_W, HERO_BOARDS, type BoardPiece, type HeroBoard } from "../../../lib/heroBoards";
import { PaintChipFace } from "./PaintChip";
import { CarpetSwatchFace } from "./CarpetSwatch";
import { FloorSwatchFace } from "./FloorSwatch";
import { rs } from "../../../lib/rs";

// "Ambient Drift" hero showcase (ported from the Claude Design handoff): each
// board's samples float in like dust, magnetise into the assembled vision
// board, hold, then release back into the drift as the next board floats in.
// Pieces are the REAL Vision Board tool samples (PaintChipFace fan-deck chips,
// FloorSwatchFace tiles, CarpetSwatchFace, ABI metal discs) at the tool's
// design sizes - see lib/heroBoards.ts. The hero + feature slots sit in the
// same spot on every board; everything else repositions per board.
//
// All pieces of all boards render once; the engine mutates transform/opacity
// directly on the nodes inside rAF (compositor-only, no React re-renders).

// ---- tunables ---------------------------------------------------------------
const HOLD = 4.5;   // seconds the assembled board holds
const E_DUR = 1.55; // per-piece fly-in duration (s)
const E_STAG = 0.11;
const X_DUR = 1.15; // per-piece release duration (s)
const X_STAG = 0.08;
const DRAMA = 1;    // 0.6 calm … 1.5 wild

// the tool's design sizes (render at these, scale to the piece box - keeps
// punch holes / pills / badges in proportion, same trick as VisionBoard)
const PAINT_W = 120, PAINT_H = 168;
const METAL_W = 112;
const CARPET_W = 210;

const N_MAX = Math.max(...HERO_BOARDS.map((b) => b.pieces.length));
const E_TOTAL = E_DUR + E_STAG * (N_MAX - 1);
const X_TOTAL = X_DUR + X_STAG * (N_MAX - 1);
const SEG = E_TOTAL + HOLD + X_TOTAL + 0.12; // one full board cycle

// deterministic per-piece randomness (no Math.random - stable across renders)
function rnd(seed: number, i: number) {
  let s = (seed + i * 374761393) >>> 0;
  s = (s ^ (s >>> 13)) >>> 0;
  s = (s * 1274126177) >>> 0;
  s = (s ^ (s >>> 16)) >>> 0;
  return s / 4294967296;
}
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// shuffled arrival order per board per cycle
function order(boardIdx: number, segIdx: number, n: number): number[] {
  const seed = 7919 + boardIdx * 104729 + segIdx * 2654435761;
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd(seed, i) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const pos: number[] = new Array(n);
  for (let i = 0; i < n; i++) pos[arr[i]] = i;
  return pos;
}

type Pose = { x: number; y: number; rot: number; op: number; lift: number };

function pose(
  slot: BoardPiece,
  phase: "enter" | "idle" | "exit",
  p: number,
  seed: number,
  now: number,
  reduced: boolean,
  cb: { x: number; y: number },
): Pose {
  let { x, y, rot } = slot;
  let op = 1;
  if (reduced) {
    op = phase === "enter" ? clamp(p * 2) : phase === "exit" ? clamp(1 - p * 2) : 1;
    return { x, y, rot, op, lift: 0 };
  }
  if (phase === "idle") {
    // gentle breathing while assembled
    const amp = (slot.kind === "styling" ? 2.6 : 1.7) * DRAMA;
    x += Math.sin(now * 0.00058 + (seed % 7)) * amp;
    y += Math.cos(now * 0.00047 + (seed % 11)) * amp * 1.2;
    rot += Math.sin(now * 0.00035 + (seed % 5)) * 0.45 * DRAMA;
    return { x, y, rot, op: 1, lift: 0 };
  }
  const pang = rnd(seed, 1) * 6.283;
  const prad = (430 + rnd(seed, 2) * 260) * DRAMA;
  const wob = Math.sin(now * 0.0011 + (seed % 13)) * 16 * DRAMA;
  const wob2 = Math.cos(now * 0.0009 + (seed % 17)) * 13 * DRAMA;
  const e = inOutCubic(p);
  let lift: number;
  if (phase === "enter") {
    // magnetise in from a parking spot on a wide ring, wobble fading as it docks
    const px = cb.x + Math.cos(pang) * prad;
    const py = cb.y + Math.sin(pang) * prad * 0.8;
    x = lerp(px, slot.x, e) + wob * (1 - p);
    y = lerp(py, slot.y, e) + wob2 * (1 - p);
    rot = lerp(slot.rot + (rnd(seed, 3) - 0.5) * 60 * DRAMA, slot.rot, e);
    op = clamp(p * 2.2);
    lift = Math.sin(Math.PI * p) * 0.8;
  } else {
    // release back into the drift, further round the ring
    const qx = cb.x + Math.cos(pang + 2) * prad;
    const qy = cb.y + Math.sin(pang + 2) * prad * 0.8;
    x = lerp(slot.x, qx, e) + wob * p;
    y = lerp(slot.y, qy, e) + wob2 * p;
    rot = lerp(slot.rot, slot.rot + (rnd(seed, 4) - 0.5) * 50, e);
    op = clamp((1 - p) * 1.6);
    lift = Math.sin(Math.PI * p) * 0.8;
  }
  return { x, y, rot, op, lift };
}

// Design-size wrapper: render the face at its tool design size, scale to the
// piece box so pills/punch holes/badges keep their proportions.
function Scaled({
  dw,
  dh,
  w,
  children,
}: {
  dw: number;
  dh: number;
  w: number;
  children: React.ReactNode;
}) {
  return (
    <div style={{ width: dw, height: dh, transform: `scale(${w / dw})`, transformOrigin: "top left" }}>
      {children}
    </div>
  );
}

// One piece, rendered exactly like the Vision Board tool renders it.
// The URL a piece's face actually renders (resized per kind), so the preload above fetches the same file.
const FACE_W: Partial<Record<BoardPiece["kind"], number>> = { photo: 640, metal: 320, styling: 480, tile: 480, stone: 480 };
function faceSrc(piece: BoardPiece) {
  const w = FACE_W[piece.kind];
  return w ? rs(piece.src, w) : piece.src || "";
}

function PieceFace({ piece, eager = false, lazy = false }: { piece: BoardPiece; eager?: boolean; lazy?: boolean }) {
  // lazy: a board further down the page (the Vision Board teaser) - its photos wait until the visitor
  // scrolls near, instead of React preloading them in the <head> on page load.
  const loading = lazy && !eager ? ("lazy" as const) : undefined;
  switch (piece.kind) {
    case "photo":
      // the tool's "render" piece: white photo frame
      return (
        <div
          style={{
            position: "relative", width: "100%", height: "100%", padding: 6,
            background: "#fff", borderRadius: 8,
            boxShadow: "0 14px 30px rgba(0,0,0,.34)", boxSizing: "border-box",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={rs(piece.src, 640)} alt="A room styled with OnWood tiles" loading={loading}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", borderRadius: 4 }}
          />
        </div>
      );
    case "paint":
      return (
        <Scaled dw={PAINT_W} dh={PAINT_H} w={piece.w}>
          <PaintChipFace name={piece.name} hex={piece.color || "#ccc"} />
        </Scaled>
      );
    case "timber":
      return (
        <Scaled dw={PAINT_W} dh={PAINT_H} w={piece.w}>
          <PaintChipFace name={piece.name} hex="#cbb79a" image={piece.src} brandLogo={piece.brandLogo} />
        </Scaled>
      );
    case "tile":
    case "stone":
      // labels off (Reagan: only cabinetry + paint keep theirs). Fills the
      // piece's own w x h box so RECTANGLE tiles (timber-look planks) keep their
      // true plank shape instead of being cropped to a square.
      return (
        <FloorSwatchFace
          name={piece.name}
          range={piece.sub || ""}
          url={piece.src || ""}
          showLabel={false}
          radius={piece.radius ?? (piece.kind === "tile" ? 2 : 10)}
          zoom={piece.kind === "tile" ? 1 : 1.14}
          eager={eager}
        />
      );
    case "carpet":
      return (
        <Scaled dw={CARPET_W} dh={CARPET_W} w={piece.w}>
          <CarpetSwatchFace
            colour={piece.name}
            range={piece.sub || ""}
            url={piece.src || ""}
            brandLogo={piece.brandLogo}
            showLabel={false}
          />
        </Scaled>
      );
    case "metal":
      // the ABI disc alone - the embossed ABI branding lives in the photo
      return (
        <Scaled dw={METAL_W} dh={METAL_W} w={piece.w}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={rs(piece.src, 320)} alt={piece.name} loading={loading}
            style={{
              width: "100%", height: "100%", objectFit: "contain", display: "block",
              filter: "drop-shadow(0 3px 5px rgba(30,22,15,.30)) drop-shadow(0 13px 20px rgba(30,22,15,.32))",
            }}
          />
        </Scaled>
      );
    case "styling":
      // background-removed cutout - florals render LARGER here than in the
      // tool on purpose (colour + vibe on the front page)
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={rs(piece.src, 480)} alt={piece.name || "Styling accent"} loading={loading}
          style={{
            width: "100%", height: "100%", objectFit: "contain", objectPosition: "bottom",
            display: "block", filter: "drop-shadow(0 3px 5px rgba(30,22,15,.30)) drop-shadow(0 14px 22px rgba(30,22,15,.32))",
          }}
        />
      );
  }
}

export default function AmbientDriftBoard({
  boards = HERO_BOARDS,
  maxW = 430,
  boardW = BOARD_W,
  boardH = BOARD_H,
  startAssembled = false,
}: {
  boards?: HeroBoard[];
  maxW?: number;
  boardW?: number;
  boardH?: number;
  /** open with the first board already assembled (server-rendered in place),
   *  so the first view is never a half-empty mid-flight scene */
  startAssembled?: boolean;
} = {}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [scale, setScale] = useState(1);
  // How many boards (from the first) are rendered. startAssembled (the homepage hero): only the docked
  // first board is in the page at first; the next board mounts once the page has loaded, and each later
  // one a whole board ahead of its turn, so the first view isn't held up downloading (and laying out) a
  // dozen boards nobody can see yet. Once mounted a board stays; the engine below is unchanged.
  const [mounted, setMounted] = useState(startAssembled ? 1 : boards.length);
  const mountedRef = useRef(mounted);

  // scale the fixed 520x600 board space to the container width
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / boardW));
    ro.observe(el);
    setScale(el.clientWidth / boardW);
    return () => ro.disconnect();
  }, [boardW]);

  useEffect(() => {
    const cb = { x: boardW / 2, y: boardH / 2 + 30 };
    const reduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    // flat piece list mirroring the render order below
    const flat: { bi: number; pi: number; piece: BoardPiece }[] = [];
    boards.forEach((b, bi) => b.pieces.forEach((piece, pi) => flat.push({ bi, pi, piece })));
    const mountUpTo = (n: number) => {
      const m = Math.min(boards.length, n);
      if (m <= mountedRef.current) return;
      mountedRef.current = m;
      setMounted(m);
    };

    // ?heroBoard=N freezes board N fully assembled (screenshots / debugging)
    const dbg = new URLSearchParams(window.location.search).get("heroBoard");
    if (dbg !== null) {
      mountUpTo(boards.length);
      const bi = Math.max(0, Math.min(boards.length - 1, parseInt(dbg, 10) || 0));
      const freeze = () => flat.forEach(({ bi: b, piece }, i) => {
        const node = nodeRefs.current[i];
        if (!node) return;
        if (b === bi) {
          node.style.transform = `translate(${piece.x}px,${piece.y}px) rotate(${piece.rot}deg)`;
          node.style.opacity = "1";
        } else {
          node.style.opacity = "0";
        }
      });
      // re-applied each frame: the other boards' pieces only exist once the mount above has rendered
      let f = 0;
      const hold = () => { freeze(); f = requestAnimationFrame(hold); };
      hold();
      return () => cancelAnimationFrame(f);
    }

    // startAssembled: begin the clock at the hold, so board 0 is already docked
    let t0 = performance.now() - (startAssembled ? E_TOTAL * 1000 : 0);
    let hiddenAt = 0;
    const cache: (string | undefined)[] = new Array(flat.length);
    const ordCache = new Map<string, number[]>();

    const tick = (now: number) => {
      const el = (now - t0) / 1000;
      const segIdx = Math.floor(el / SEG);
      const boardIdx = segIdx % boards.length;
      const tl = el - segIdx * SEG;
      const n = boards[boardIdx].pieces.length;
      const okey = `${boardIdx}-${segIdx}`;
      let ord = ordCache.get(okey);
      if (!ord) {
        if (ordCache.size > 60) ordCache.clear();
        ord = order(boardIdx, segIdx, n);
        ordCache.set(okey, ord);
        // a new board is up: make sure the one after it is mounted (a full board's lead time to load).
        // The very first board's successor waits for the page load instead (below).
        if (segIdx > 0) mountUpTo(boardIdx + 2);
      }
      for (let i = 0; i < flat.length; i++) {
        const node = nodeRefs.current[i];
        if (!node) continue;
        const { bi, pi, piece } = flat[i];
        if (bi !== boardIdx) {
          if (cache[i] !== "hidden") {
            node.style.opacity = "0";
            cache[i] = "hidden";
          }
          continue;
        }
        const oi = ord[pi] || 0;
        const seed = (7919 + boardIdx * 104729 + pi * 1299709 + segIdx * 96557) >>> 0;
        let phase: "enter" | "idle" | "exit";
        let p: number;
        if (tl < E_TOTAL) {
          phase = "enter";
          p = clamp((tl - oi * E_STAG) / E_DUR);
        } else if (tl < E_TOTAL + HOLD) {
          phase = "idle";
          p = 0;
        } else {
          phase = "exit";
          p = clamp((tl - E_TOTAL - HOLD - oi * X_STAG) / X_DUR);
        }
        const ps = pose(piece, phase, p, seed, now, reduced, cb);
        const tr = `translate(${ps.x.toFixed(2)}px,${ps.y.toFixed(2)}px) rotate(${ps.rot.toFixed(2)}deg) scale(${(1 + 0.05 * ps.lift).toFixed(3)})`;
        const sig = `${tr}|${ps.op.toFixed(3)}`;
        if (cache[i] === sig) continue;
        cache[i] = sig;
        node.style.transform = tr;
        node.style.opacity = ps.op.toFixed(3);
      }
    };

    let raf = 0;
    let last = 0;
    const loop = () => {
      const now = performance.now();
      if (now - last >= 12) {
        last = now;
        tick(now);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    // The second board mounts once the page has finished loading, or after 3 s at the latest (it
    // first shows ~6 s in), so its photos never compete with the first board's. (No-op unless
    // startAssembled - otherwise every board is mounted from the start.)
    let soon = 0;
    const mountNext = () => { soon = window.setTimeout(() => mountUpTo(2), 0); };
    if (document.readyState === "complete") mountNext();
    else window.addEventListener("load", mountNext, { once: true });
    const latest = window.setTimeout(() => mountUpTo(2), 3000);
    // pause the cycle while the tab is hidden (shift the clock on return)
    const onVis = () => {
      if (document.hidden) hiddenAt = performance.now();
      else if (hiddenAt) t0 += performance.now() - hiddenAt;
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", mountNext);
      window.clearTimeout(soon);
      window.clearTimeout(latest);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [boards, boardW, boardH, startAssembled]);

  let flatIdx = -1;
  return (
    <div
      ref={wrapRef}
      aria-label="A rotating showcase of OnWood tile and material vision boards"
      role="img"
      style={{
        position: "relative",
        width: `min(${maxW}px, 96%)`,
        aspectRatio: `${boardW} / ${boardH}`,
        margin: "0 auto",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: boardW,
          height: boardH,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
        }}
      >
        {boards.map((b, bi) =>
          b.pieces.map((piece) => {
            flatIdx++;
            const i = flatIdx;
            // not mounted yet (see `mounted`): nothing at all in the page for it, not even an empty layer.
            // The engine skips pieces without a node, so it picks them up as soon as they exist.
            if (bi >= mounted) return null;
            const docked = startAssembled && bi === 0;
            // first-view images: fetch at high priority (the swatch imgs are lazy)
            if (docked && piece.src) preload(faceSrc(piece), { as: "image", fetchPriority: "high" });
            return (
              <div
                key={`${b.id}-${piece.id}`}
                ref={(el) => { nodeRefs.current[i] = el; }}
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: piece.w,
                  height: piece.h,
                  zIndex: piece.z,
                  opacity: docked ? 1 : 0,
                  transform: docked ? `translate(${piece.x}px,${piece.y}px) rotate(${piece.rot}deg)` : undefined,
                  pointerEvents: "none",
                  willChange: "transform, opacity",
                }}
              >
                <PieceFace piece={piece} eager={docked} lazy={!startAssembled} />
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}
