import { memo, useId } from "react";
import { gsap } from "@/lib/animations/gsap";

/**
 * A garden rose illustrated as layered vector artwork, seen from slightly
 * above. It is an animated illustration driven by GSAP, not footage.
 *
 * Why it reads as a rose rather than a dahlia:
 *  - petals are few, broad and heavily overlapping, placed on a golden-angle
 *    spiral (137.5°) instead of tidy concentric rings;
 *  - every petal is cupped, with a dark base well, a side-lit body, a notched
 *    tip, and a rolled-back lip that catches the light with a shadow beneath;
 *  - inner petals stand upright, so seen from above they foreshorten into
 *    nested arcs around a tight spiral bud of crescent petals.
 *
 * Each petal's transform is written from a single 0→1 openness value, so the
 * same artwork can be played (intro) or scrubbed (bloom section) and reverses
 * exactly.
 */
export interface RosePalette { deep: string; main: string; light: string; leaf: string }

const PETAL =
  "M0 0 C-22 -3 -50 -22 -56 -52 C-61 -78 -44 -98 -18 -99 C-9 -99 -4 -97 0 -96 C4 -97 9 -99 18 -99 C44 -98 61 -78 56 -52 C50 -22 22 -3 0 0 Z";
const LIP =
  "M-55 -58 C-58 -82 -40 -98 -18 -99 C-9 -99 -4 -97 0 -96 C4 -97 9 -99 18 -99 C40 -98 58 -82 55 -58 C48 -76 30 -86 14 -86 C7 -86 3 -83 0 -81 C-3 -83 -7 -86 -14 -86 C-30 -86 -48 -76 -55 -58 Z";
const LIP_SHADOW = "M-52 -55 C-44 -74 -28 -82 -13 -82 C-6 -82 -2 -79 0 -77 C2 -79 6 -82 13 -82 C28 -82 44 -74 52 -55";
const FOLD = "M0 -6 C-4 -30 -6 -56 -2 -84";

const N = 24;
const GOLDEN = 137.508;
const r3 = (v: number) => Math.round(v * 1000) / 1000;

type Spec = [number, number, number, number, number, number, number, number]; // r0 len0 w0 f0 r1 len1 w1 f1

const SPECS = Array.from({ length: N }, (_, k) => {
  const t = k / (N - 1); // 0 outer → 1 inner
  const e = Math.pow(t, 0.85);
  const spec: Spec = [
    r3(6 - 3 * t), r3(30 - 10 * t), r3(0.62 - 0.08 * t), r3(0.34 - 0.06 * t),
    r3(20 - 15 * e), r3(78 - 52 * e), r3(1.06 - 0.12 * t), r3(1 - 0.62 * Math.pow(t, 0.7)),
  ];
  return { k, angle: r3((k * GOLDEN) % 360), spec, shade: r3(0.04 + 0.38 * Math.pow(t, 1.3)) };
});

const CRESCENTS = Array.from({ length: 7 }, (_, i) => {
  const R = 15 * Math.pow(0.76, i);
  const a0 = (i * -118 * Math.PI) / 180;
  const span = 3.7;
  const inner = R * 0.62;
  const p = (rad: number, a: number) => `${r3(Math.cos(a) * rad)} ${r3(Math.sin(a) * rad)}`;
  const mid = a0 + span / 2;
  const off = R * 0.22;
  return {
    i,
    ox: r3(Math.cos(mid) * -off),
    oy: r3(Math.sin(mid) * -off),
    d: `M${p(R * 0.4, a0)} A${r3(R)} ${r3(R)} 0 1 1 ${p(R * 0.4, a0 + span)} A${r3(inner)} ${r3(inner)} 0 1 0 ${p(R * 0.4, a0)} Z`,
  };
});

function petalTransform(s: number[], p: number) {
  const [r0, len0, w0, f0, r1, len1, w1, f1] = s;
  const L = (a: number, b: number) => a + (b - a) * p;
  const len = L(len0, len1) / 100;
  return `translate(0 ${r3(-L(r0, r1))}) scale(${r3(len * L(w0, w1))} ${r3(len * L(f0, f1))})`;
}

function RoseSvg({ size, palette, className }: { size: number | string; palette: RosePalette; className?: string }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <div className={`relative ${className ?? ""}`} style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="-100 -100 200 200" width="100%" height="100%" overflow="visible" focusable="false">
        <defs>
          <radialGradient id={`b${u}`} cx="0.5" cy="1" r="1.05" fx="0.5" fy="1">
            <stop offset="0" stopColor={palette.deep} />
            <stop offset="0.38" stopColor={palette.deep} />
            <stop offset="0.72" stopColor={palette.main} />
            <stop offset="1" stopColor={palette.light} />
          </radialGradient>
          <linearGradient id={`s${u}`} x1="0" y1="0" x2="1" y2="0.3">
            <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.7" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.34" />
          </linearGradient>
          <linearGradient id={`l${u}`} x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0" stopColor={palette.light} />
            <stop offset="1" stopColor={palette.main} />
          </linearGradient>
          <radialGradient id={`c${u}`} cx="0.35" cy="0.3" r="0.9">
            <stop offset="0" stopColor={palette.main} />
            <stop offset="1" stopColor={palette.deep} />
          </radialGradient>
          <radialGradient id={`h${u}`}>
            <stop offset="0" stopColor="#1a0208" stopOpacity="0.9" />
            <stop offset="1" stopColor={palette.deep} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`g${u}`} x1="0.5" y1="1" x2="0.5" y2="0">
            <stop offset="0" stopColor={palette.leaf} />
            <stop offset="1" stopColor="#8fa47f" />
          </linearGradient>
        </defs>
        <g data-rose>
          {[18, 90, 162, 234, 306].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <g data-sepal transform="translate(0 -46) scale(0.34 0.62)">
                <path d="M0 0 C-14 -20 -16 -60 0 -100 C16 -60 14 -20 0 0 Z" fill={`url(#g${u})`} />
                <path d="M0 -4 C-1 -40 -1 -70 0 -96" stroke="#2f3d2a" strokeOpacity="0.35" fill="none" vectorEffect="non-scaling-stroke" strokeWidth="0.6" />
              </g>
            </g>
          ))}
          {SPECS.map((s) => (
            <g key={s.k} transform={`rotate(${s.angle})`}>
              <g data-pt data-k={s.k} data-spec={s.spec.join(",")} transform={petalTransform(s.spec, 1)}>
                <path d={PETAL} fill={`url(#b${u})`} />
                <path d={PETAL} fill={`url(#s${u})`} />
                <path d={FOLD} fill="none" stroke={palette.deep} strokeOpacity="0.35" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
                <path d={LIP_SHADOW} fill="none" stroke="#1a0208" strokeOpacity="0.35" strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
                <path d={LIP} fill={`url(#l${u})`} opacity="0.72" />
                <path d={PETAL} fill="#14020a" opacity={s.shade} />
                <path d={PETAL} fill="none" stroke={palette.deep} strokeOpacity="0.55" strokeWidth="0.7" vectorEffect="non-scaling-stroke" />
              </g>
            </g>
          ))}
          <g data-heart>
            <circle r="17" fill={`url(#h${u})`} />
            {CRESCENTS.map((c) => (
              <g key={c.i} transform={`translate(${c.ox} ${c.oy})`}>
                <path d={c.d} fill={`url(#c${u})`} stroke={palette.light} strokeOpacity={r3(0.5 - c.i * 0.05)} strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
              </g>
            ))}
            <circle r="1.4" fill="#1a0208" opacity="0.8" />
          </g>
        </g>
      </svg>
    </div>
  );
}

export const VectorRose = memo(RoseSvg);

/**
 * Build a paused bloom timeline for a rendered VectorRose, `duration` long.
 * Outer petals unfurl first; the inner cup opens last while the spiral heart
 * loosens. Works played (intro) or scrubbed (bloom section).
 */
export function buildBloom(scope: Element, duration = 1) {
  const tl = gsap.timeline({ paused: true });
  const petals = Array.from(scope.querySelectorAll<SVGGElement>("[data-pt]"));
  const sepals = Array.from(scope.querySelectorAll<SVGGElement>("[data-sepal]"));
  const rose = scope.querySelector<SVGGElement>("[data-rose]");
  const heart = scope.querySelector<SVGGElement>("[data-heart]");

  petals.forEach((el) => {
    const spec = (el.dataset.spec ?? "").split(",").map(Number);
    const t = Number(el.dataset.k) / (petals.length - 1);
    const hidden = t < 0.55; // outer petals are tucked inside the bud
    const st = { p: 0 };
    const draw = () => {
      el.setAttribute("transform", petalTransform(spec, st.p));
      if (hidden) el.style.opacity = String(Math.min(1, st.p * 4));
    };
    draw();
    tl.to(st, { p: 1, duration: 0.5 * duration, ease: "power2.inOut", onUpdate: draw }, (0.04 + t * 0.42) * duration);
  });

  sepals.forEach((el) => {
    const st = { p: 0 };
    const draw = () => el.setAttribute("transform", `translate(0 ${r3(-10 - 36 * st.p)}) scale(${r3(0.32 + 0.02 * st.p)} ${r3(0.5 + 0.12 * st.p)})`);
    draw();
    tl.to(st, { p: 1, duration: 0.6 * duration, ease: "power2.out", onUpdate: draw }, 0);
  });

  if (heart) {
    const h = { s: 0.82, r: -30 };
    const draw = () => heart.setAttribute("transform", `rotate(${r3(h.r)}) scale(${r3(h.s)})`);
    draw();
    tl.to(h, { s: 1, r: 0, duration: 0.6 * duration, ease: "power1.inOut", onUpdate: draw }, 0.4 * duration);
  }
  if (rose) {
    const g = { s: 0.78, r: -50 };
    const draw = () => rose.setAttribute("transform", `rotate(${r3(g.r)}) scale(${r3(g.s)})`);
    draw();
    tl.to(g, { s: 1, r: 0, duration, ease: "power1.inOut", onUpdate: draw }, 0);
  }
  return tl;
}
