import { memo, useId } from "react";
import type { PetalKind } from "@/data/collections";

/**
 * Vector petals. Each kind has a botanically-inspired silhouette drawn in a
 * 100×140 box, base at bottom-centre. Shading = base→tip linear gradient,
 * a radial "cup" shadow for curvature, a translucent rim and fine veins.
 */
export const SHAPES: Record<PetalKind, { d: string; veins: string[]; vb: string }> = {
  rose: {
    vb: "0 0 100 120",
    d: "M50 118 C30 112 10 92 6 66 C2 40 14 16 30 8 C38 4 44 10 50 6 C56 10 62 4 70 8 C86 16 98 40 94 66 C90 92 70 112 50 118 Z",
    veins: ["M50 116 C49 90 48 50 50 12", "M50 104 C40 84 28 60 22 30", "M50 104 C60 84 72 60 78 30", "M50 92 C38 80 22 72 12 60", "M50 92 C62 80 78 72 88 60"],
  },
  peony: {
    vb: "0 0 100 120",
    d: "M50 118 C32 114 14 98 8 74 C4 56 6 36 14 24 C18 18 22 22 24 16 C28 10 34 14 38 8 C42 4 46 10 50 6 C54 10 58 4 62 8 C66 14 72 10 76 16 C78 22 82 18 86 24 C94 36 96 56 92 74 C86 98 68 114 50 118 Z",
    veins: ["M50 116 C50 86 50 46 50 10", "M50 108 C42 86 32 56 24 22", "M50 108 C58 86 68 56 76 22", "M50 100 C36 88 22 74 12 56", "M50 100 C64 88 78 74 88 56"],
  },
  sunflower: {
    vb: "0 0 60 160",
    d: "M30 158 C22 150 14 120 12 90 C10 60 16 30 26 8 C28 3 32 3 34 8 C44 30 50 60 48 90 C46 120 38 150 30 158 Z",
    veins: ["M30 156 C30 120 30 60 30 10", "M30 140 C24 110 20 70 22 30", "M30 140 C36 110 40 70 38 30"],
  },
  lavender: {
    vb: "0 0 60 70",
    d: "M30 68 C24 64 22 56 23 50 C14 50 6 42 8 32 C10 24 18 22 22 26 C18 16 22 6 30 4 C38 6 42 16 38 26 C42 22 50 24 52 32 C54 42 46 50 37 50 C38 56 36 64 30 68 Z",
    veins: ["M30 66 C30 50 30 30 30 8", "M30 48 C24 40 16 34 10 32", "M30 48 C36 40 44 34 50 32"],
  },
  lily: {
    vb: "0 0 70 170",
    d: "M35 168 C24 160 12 130 8 96 C4 64 12 34 28 8 C31 2 39 2 42 8 C58 34 66 64 62 96 C58 130 46 160 35 168 Z",
    veins: ["M35 166 C35 120 35 60 35 8", "M35 150 C28 120 22 80 24 40", "M35 150 C42 120 48 80 46 40", "M35 130 C22 110 14 90 12 70", "M35 130 C48 110 56 90 58 70"],
  },
  tulip: {
    vb: "0 0 90 130",
    d: "M45 128 C26 124 10 104 8 76 C6 48 14 22 28 10 C34 5 40 8 45 4 C50 8 56 5 62 10 C76 22 84 48 82 76 C80 104 64 124 45 128 Z",
    veins: ["M45 126 C45 96 45 50 45 8", "M45 116 C36 94 28 64 26 26", "M45 116 C54 94 62 64 64 26"],
  },
};

export interface PetalProps {
  kind: PetalKind;
  base: string;   // colour at the petal base
  tip: string;    // colour at the petal edge/tip
  size?: number;  // rendered width in px
  className?: string;
  style?: React.CSSProperties;
}

function PetalSvg({ kind, base, tip, size = 40, className, style }: PetalProps) {
  const uid = useId().replace(/:/g, "");
  const s = SHAPES[kind];
  const [, , w, h] = s.vb.split(" ").map(Number);
  return (
    <svg
      viewBox={s.vb}
      width={size}
      height={(size * h) / w}
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`g${uid}`} x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0" stopColor={base} />
          <stop offset="0.55" stopColor={tip} />
          <stop offset="1" stopColor={tip} stopOpacity="0.92" />
        </linearGradient>
        {/* cup shadow — gives the impression of curvature */}
        <radialGradient id={`c${uid}`} cx="0.38" cy="0.62" r="0.7">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity={kind === "peony" ? 0.48 : 0.32} />
        </radialGradient>
        {/* translucent rim: fade alpha towards the outline */}
        <radialGradient id={`r${uid}`} cx="0.5" cy="0.55" r="0.62">
          <stop offset="0.72" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.55" />
        </radialGradient>
        <mask id={`m${uid}`}>
          <path d={s.d} fill={`url(#r${uid})`} />
        </mask>
      </defs>
      <g mask={`url(#m${uid})`}>
        <path d={s.d} fill={`url(#g${uid})`} />
        <path d={s.d} fill={`url(#c${uid})`} />
        <g fill="none" stroke={base} strokeOpacity="0.32" strokeWidth="0.6" strokeLinecap="round">
          {s.veins.map((v, i) => (
            <path key={i} d={v} strokeWidth={i === 0 ? 0.9 : 0.5} />
          ))}
        </g>
        {kind === "lily" && (
          <g fill={base} fillOpacity="0.35">
            <circle cx="33" cy="120" r="1.2" /><circle cx="39" cy="112" r="1" /><circle cx="30" cy="104" r="0.9" />
            <circle cx="40" cy="128" r="1" /><circle cx="36" cy="96" r="0.8" />
          </g>
        )}
        {(kind === "rose" || kind === "peony") && (
          <>
            {/* central fold: the petal bends along its midline */}
            <path d="M50 116 C46 90 44 50 48 14" fill="none" stroke="#000" strokeOpacity="0.16" strokeWidth="5" strokeLinecap="round" />
            {/* rolled lip: light band with its shadow just below */}
            <path d="M12 52 C18 30 34 20 50 22 C66 20 82 30 88 52" fill="none" stroke="#000" strokeOpacity="0.22" strokeWidth="3" strokeLinecap="round" />
            <path d="M10 46 C16 24 32 13 50 15 C68 13 84 24 90 46" fill="none" stroke="#fff" strokeOpacity="0.38" strokeWidth="4" strokeLinecap="round" />
          </>
        )}
      </g>
      {/* edge: deeper outline on peony so pale petals separate from light grounds */}
      <path d={s.d} fill="none" stroke={kind === "peony" ? base : "#fff"} strokeOpacity={kind === "peony" ? 0.55 : 0.25} strokeWidth={kind === "peony" ? 1.1 : 0.7} />
    </svg>
  );
}

export const Petal = memo(PetalSvg);
