"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";

/* ------------------------------------------------------------------ */
/*  Stroke vocabulary taken from the KASKAL "K" mark                   */
/*   · thin 7-unit strokes                                             */
/*   · "nail": wide triangular flare on one end, pointed tip on the    */
/*     other                                                           */
/*   · "bar": thin stroke, pointed or square ends                      */
/*  Every shape is a polygon that can be drawn at progress p (0 → 1),  */
/*  which is what the animation tweens.                                */
/* ------------------------------------------------------------------ */

type Pt = [number, number];
type Geo = (p: number) => Pt[];

const W = 7; // stroke width
const F = 26; // flare width

const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Flare at C, pointed tip at T. */
const nail =
  (C: Pt, T: Pt, o: { fl?: number; tl?: number } = {}): Geo =>
  (p) => {
    const FL = o.fl ?? 17.2; // flare length
    const TL = o.tl ?? 6.9; // tip length
    const full = Math.hypot(T[0] - C[0], T[1] - C[1]);
    const u = mul(sub(T, C), 1 / full);
    const n: Pt = [-u[1], u[0]];
    const len = full * p;
    const s = clamp(p * 2.5, 0, 1); // flare/stroke bloom in over the first 40%
    const fl = Math.min(FL * s, len * 0.6);
    const tl = Math.min(TL * s, len * 0.4);
    const f = (F * s) / 2;
    const w = (W * s) / 2;
    const tip = add(C, mul(u, len));
    return [
      add(C, mul(n, f)),
      sub(C, mul(n, f)),
      sub(add(C, mul(u, fl)), mul(n, w)),
      sub(sub(tip, mul(u, tl)), mul(n, w)),
      tip,
      add(sub(tip, mul(u, tl)), mul(n, w)),
      add(add(C, mul(u, fl)), mul(n, w)),
    ];
  };

/** Thin stroke from A to B. ta / tb = pointed-tip length at each end (0 = square). */
const bar =
  (A: Pt, B: Pt, o: { ta?: number; tb?: number } = {}): Geo =>
  (p) => {
    const TA = o.ta ?? 4;
    const TB = o.tb ?? 4;
    const full = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const u = mul(sub(B, A), 1 / full);
    const n: Pt = [-u[1], u[0]];
    const len = full * p;
    const s = clamp(p * 2.5, 0, 1);
    const ta = Math.min(TA * s, len * 0.4);
    const tb = Math.min(TB * s, len * 0.4);
    const w = (W * s) / 2;
    const end = add(A, mul(u, len));
    return [
      A,
      add(add(A, mul(u, ta)), mul(n, w)),
      add(sub(end, mul(u, tb)), mul(n, w)),
      end,
      sub(sub(end, mul(u, tb)), mul(n, w)),
      sub(add(A, mul(u, ta)), mul(n, w)),
    ];
  };

/* ------------------------------------------------------------------ */
/*  Letters — baseline y = 107.2, cap y = 12 (same units as the logo)  */
/* ------------------------------------------------------------------ */

type PartDef = {
  geo: Geo;
  /** start inside the letter's own timeline (s) */
  at: number;
  /** tween duration (s) */
  dur: number;
};

// K is the exact mark you supplied (x shifted so it starts at 0)
const K = (): PartDef[] => [
  { geo: nail([13, 12], [13, 107.2], { fl: 27.2, tl: 10.88 }), at: 0, dur: 0.5 },
  { geo: nail([73, 14], [28.62, 54.67]), at: 0.2, dur: 0.45 },
  { geo: nail([31, 66], [75.38, 106.67]), at: 0.35, dur: 0.45 },
];

const A = (): PartDef[] => {
  const apex: Pt = [37, 14];
  return [
    { geo: nail([11, 103.2], apex, { tl: 6 }), at: 0, dur: 0.45 },
    { geo: nail([63, 103.2], apex, { tl: 6 }), at: 0.12, dur: 0.45 },
    { geo: bar([18, 76], [56, 76], { ta: 0, tb: 0 }), at: 0.4, dur: 0.2 },
  ];
};

const S = (): PartDef[] => [
  { geo: nail([3.5, 12], [3.5, 60], { fl: 27.2, tl: 3 }), at: 0, dur: 0.45 },
  { geo: bar([0, 15.5], [54, 15.5], { ta: 0, tb: 7 }), at: 0.08, dur: 0.3 },
  { geo: bar([0, 59.6], [54, 59.6], { ta: 0, tb: 0 }), at: 0.3, dur: 0.3 },
  { geo: nail([50.5, 107.2], [50.5, 60], { fl: 27.2, tl: 3 }), at: 0.42, dur: 0.4 },
  { geo: bar([0, 103.7], [54, 103.7], { ta: 7, tb: 0 }), at: 0.55, dur: 0.3 },
];

const L = (): PartDef[] => [
  { geo: nail([13, 12], [13, 107.2], { fl: 27.2, tl: 3 }), at: 0, dur: 0.5 },
  { geo: bar([9.5, 103.7], [62, 103.7], { ta: 0, tb: 7 }), at: 0.3, dur: 0.35 },
];

/* ------------------------------------------------------------------ */
/*  Layout: place letters left → right using their real bounding boxes */
/* ------------------------------------------------------------------ */

const GAP = 12;
const STAGGER = 0.22; // delay between letters
const INTRO = 0.6; // fade-in before the first letter

type Piece = {
  letter: number;
  at: number;
  dur: number;
  build: (p: number) => string;
};

const PIECES: Piece[] = [];
let cursor = 0;

[K, A, S, K, A, L].forEach((make, li) => {
  const parts = make();
  const xs = parts.flatMap((part) => part.geo(1).map((pt) => pt[0]));
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const dx = cursor - minX;

  parts.forEach((part) => {
    PIECES.push({
      letter: li,
      at: part.at,
      dur: part.dur,
      build: (p) =>
        "M" +
        part
          .geo(p)
          .map(([x, y]) => `${(x + dx).toFixed(2)} ${y.toFixed(2)}`)
          .join("L") +
        "Z",
    });
  });

  cursor += maxX - minX + GAP;
});

const VIEW_W = cursor - GAP;
const VIEW_BOX = `-2 2.4 ${VIEW_W + 4} 106.8`;
const LAST_LETTER = 5;
const BUILD_END = INTRO + STAGGER * LAST_LETTER + 0.9;

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

type Props = {
  /** replaces the default "bg-background text-primary" — the logo uses currentColor */
  className?: string;
  /** loop like the Netflix intro (default true) */
  loop?: boolean;
  /** small line fading in under the logo */
  tagline?: string;
  /** click to replay (only when loop is false, default true) */
  replayOnClick?: boolean;
  /** fires when a non-looping run finishes */
  onComplete?: () => void;
};

export default function KaskalLogo({
  className = "bg-background text-primary",
  loop = true,
  tagline,
  replayOnClick = true,
  onComplete,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const resetRef = useRef<() => void>(() => {});
  const onCompleteRef = useRef(onComplete);

  useIsoLayoutEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const paths = Array.from(el.querySelectorAll<SVGPathElement>("path[data-kk]"));

    // every piece starts collapsed to a point
    const reset = () => paths.forEach((path, i) => path.setAttribute("d", PIECES[i].build(0)));
    resetRef.current = reset;
    reset();

    const ctx = gsap.context(() => {
      const master = gsap.timeline({
        repeat: loop ? -1 : 0,
        repeatDelay: 1,
        onRepeat: reset,
        onComplete: () => {
          if (!loop) onCompleteRef.current?.();
        },
      });
      tl.current = master;

      // fade in + gentle settle
      master
        .from(".kk-svg", { opacity: 0, duration: INTRO }, 0)
        .from(".kk-svg", { scale: 1.12, duration: 2, ease: "power3.out" }, INTRO);

      // draw every piece: flare blooms, then the stroke extends to its tip
      PIECES.forEach((piece, i) => {
        const state = { p: 0 };
        master.to(
          state,
          {
            p: 1,
            duration: piece.dur,
            ease: "power2.out",
            onUpdate: () => paths[i].setAttribute("d", piece.build(state.p)),
          },
          INTRO + piece.letter * STAGGER + piece.at
        );
      });

      if (tagline) {
        master.fromTo(
          ".kk-tagline",
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" },
          BUILD_END
        );
      }

      if (loop) {
        master.to(".kk-svg, .kk-tagline", { opacity: 0, duration: 0.5 }, BUILD_END + 2);
      }
    }, el);

    return () => {
      ctx.revert();
      tl.current = null;
    };
  }, [loop, tagline]);

  const interactive = !loop && replayOnClick;

  return (
    <div
      ref={root}
      onClick={
        interactive
          ? () => {
              resetRef.current();
              tl.current?.restart();
            }
          : undefined
      }
      className={`flex flex-col items-center justify-center p-8 ${
        interactive ? "cursor-pointer" : ""
      } ${className}`}
    >
      <svg
        viewBox={VIEW_BOX}
        className="kk-svg h-auto w-full max-w-3xl overflow-visible fill-current"
        role="img"
        aria-label="KASKAL"
      >
        {PIECES.map((piece, i) => (
          <path key={i} data-kk d={piece.build(1)} />
        ))}
      </svg>

      {tagline && (
        <p className="kk-tagline mt-8 font-sans text-sm font-semibold uppercase tracking-[0.5em] text-muted">
          {tagline}
        </p>
      )}
    </div>
  );
}
