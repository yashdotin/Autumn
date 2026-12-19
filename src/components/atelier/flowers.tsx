import { memo } from "react";
import { SHAPES } from "@/components/shared/Petal";
import { collections, type Collection, type PetalKind } from "@/data/collections";

/**
 * Vector flower heads for the atelier, drawn from the same petal silhouettes
 * used across the site. Every head is centred on (0,0) where its stem meets
 * it, roughly 90 units across, and is coloured by the collection palette via
 * shared gradients declared once in <FlowerDefs/>.
 */

const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** petal path placed so its base sits on the origin and it points up (−y) */
function petalT(kind: PetalKind, angle: number, scale: number, lift = 0) {
  const [, , w, h] = SHAPES[kind].vb.split(" ").map(Number);
  return `rotate(${r3(angle)}) translate(0 ${r3(-lift)}) scale(${r3(scale)}) translate(${r3(-w / 2)} ${r3(-h + 2)})`;
}

const ring = (n: number, offset = 0) => Array.from({ length: n }, (_, i) => offset + (360 / n) * i);

export function FlowerDefs() {
  return (
    <defs>
      {collections.map((c) => (
        <g key={c.id}>
          <linearGradient id={`fl-${c.id}`} x1="0.5" y1="1" x2="0.5" y2="0">
            <stop offset="0" stopColor={c.palette.deep} />
            <stop offset="0.6" stopColor={c.petal === "peony" ? c.palette.main : c.palette.main} />
            <stop offset="1" stopColor={c.palette.light} />
          </linearGradient>
          <linearGradient id={`fl-in-${c.id}`} x1="0.5" y1="1" x2="0.5" y2="0">
            <stop offset="0" stopColor={c.palette.deep} />
            <stop offset="1" stopColor={c.petal === "peony" ? c.palette.deep : c.palette.main} />
          </linearGradient>
        </g>
      ))}
      <radialGradient id="fl-disc" cx="0.45" cy="0.4" r="0.6">
        <stop offset="0" stopColor="#6b4419" />
        <stop offset="1" stopColor="#2e1a08" />
      </radialGradient>
    </defs>
  );
}

function P({ c, angle, scale, lift, inner }: { c: Collection; angle: number; scale: number; lift?: number; inner?: boolean }) {
  return (
    <path
      d={SHAPES[c.petal].d}
      transform={petalT(c.petal, angle, scale, lift)}
      fill={`url(#fl-${inner ? "in-" : ""}${c.id})`}
      stroke={c.palette.deep}
      strokeOpacity="0.35"
      strokeWidth={1.4 / scale}
    />
  );
}

const SUN_DOTS = Array.from({ length: 22 }, (_, i) => {
  const r = 3.2 * Math.sqrt(i + 0.5);
  const a = i * 2.39996;
  return [r3(Math.cos(a) * r), r3(Math.sin(a) * r)];
});

function Head({ c }: { c: Collection }) {
  switch (c.petal) {
    case "rose":
      return (
        <g>
          {ring(5, 10).map((a) => <P key={a} c={c} angle={a} scale={0.42} />)}
          {ring(5, 46).map((a) => <P key={a} c={c} angle={a} scale={0.32} />)}
          {ring(4, 20).map((a) => <P key={a} c={c} angle={a} scale={0.2} inner />)}
          <path d="M0 0 m-7 0 a7 7 0 1 1 7 7 a5 5 0 1 1 -4 -5 a3 3 0 1 1 3 3" fill="none" stroke={c.palette.deep} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case "peony":
      return (
        <g>
          {ring(9, 0).map((a) => <P key={a} c={c} angle={a} scale={0.42} />)}
          {ring(7, 25).map((a) => <P key={a} c={c} angle={a} scale={0.32} />)}
          {ring(6, 10).map((a) => <P key={a} c={c} angle={a} scale={0.22} />)}
          {ring(5, 40).map((a) => <P key={a} c={c} angle={a} scale={0.13} inner />)}
        </g>
      );
    case "sunflower":
      return (
        <g>
          {ring(16, 11).map((a) => <P key={a} c={c} angle={a} scale={0.26} lift={12} inner />)}
          {ring(16, 0).map((a) => <P key={a} c={c} angle={a} scale={0.26} lift={12} />)}
          <circle r="17" fill="url(#fl-disc)" />
          <g fill="#C98B19" fillOpacity="0.55">
            {SUN_DOTS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="0.9" />)}
          </g>
        </g>
      );
    case "lavender":
      return (
        <g>
          {Array.from({ length: 9 }, (_, i) => {
            const y = -i * 9;
            const s = 0.3 - i * 0.018;
            return (
              <g key={i} transform={`translate(0 ${y})`}>
                <P c={c} angle={-28} scale={s} inner={i % 2 === 0} />
                <P c={c} angle={28} scale={s} inner={i % 2 === 1} />
                <P c={c} angle={0} scale={s * 0.9} />
              </g>
            );
          })}
        </g>
      );
    case "lily":
      return (
        <g>
          {ring(3, 30).map((a) => <P key={a} c={c} angle={a} scale={0.27} />)}
          {ring(3, 90).map((a) => <P key={a} c={c} angle={a} scale={0.3} />)}
          <g stroke="#7b8a5c" strokeWidth="1.2" strokeLinecap="round">
            {ring(6, 15).map((a) => (
              <line key={a} x1="0" y1="0" x2={r3(Math.sin((a * Math.PI) / 180) * 20)} y2={r3(-Math.cos((a * Math.PI) / 180) * 20)} />
            ))}
          </g>
          <g fill="#B5713A">
            {ring(6, 15).map((a) => (
              <ellipse key={a} cx={r3(Math.sin((a * Math.PI) / 180) * 21)} cy={r3(-Math.cos((a * Math.PI) / 180) * 21)} rx="2.4" ry="1.4" transform={`rotate(${a} ${r3(Math.sin((a * Math.PI) / 180) * 21)} ${r3(-Math.cos((a * Math.PI) / 180) * 21)})`} />
            ))}
          </g>
        </g>
      );
    case "tulip":
      return (
        <g>
          <P c={c} angle={-16} scale={0.5} inner />
          <P c={c} angle={16} scale={0.5} inner />
          <P c={c} angle={0} scale={0.54} />
        </g>
      );
  }
}

export const FlowerHead = memo(Head);

/** A standalone icon of one flower head, for the picker rows. */
export const FlowerIcon = memo(function FlowerIcon({ c, size = 44 }: { c: Collection; size?: number }) {
  const tall = c.petal === "lavender" || c.petal === "tulip";
  return (
    <svg viewBox={tall ? "-45 -92 90 100" : "-50 -50 100 100"} width={size} height={size} aria-hidden focusable="false">
      <Head c={c} />
    </svg>
  );
});
