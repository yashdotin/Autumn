"use client";

import { useRef } from "react";
import { Petal } from "@/components/shared/Petal";
import { collections, petalColors } from "@/data/collections";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "@/lib/animations/gsap";

const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** Three depth layers: far (small, faint, slow), mid, near (large, fast). */
const LAYERS = [
  { count: 18, mobile: 8, size: [14, 24], speed: 0.7, opacity: 0.45, z: 1 },
  { count: 14, mobile: 7, size: [26, 40], speed: 1, opacity: 0.8, z: 2 },
  { count: 10, mobile: 5, size: [46, 72], speed: 1.45, opacity: 1, z: 4 },
] as const;

const PETALS = LAYERS.flatMap((L, li) =>
  Array.from({ length: L.count }, (_, i) => {
    const n = li * 31 + i;
    const c = collections[(n * 7) % collections.length];
    return {
      id: `${li}-${i}`, layer: li, mobileHidden: i >= L.mobile,
      c, depth: (i % 2) as 0 | 1,
      left: r3(((n * 61) % 100) + ((n * 13) % 7) / 10 - 2),
      start: r3(((n * 37) % 100) / 100), // initial vertical phase (0–1)
      size: Math.round(L.size[0] + ((n * 17) % (L.size[1] - L.size[0] + 1))),
      rot: (n * 53) % 360,
      spin: r3((((n * 29) % 7) - 3) * 120 + (n % 2 ? 90 : -90)),
      sway: r3(((n * 11) % 9) - 4) * 8,
      speed: L.speed, opacity: L.opacity, z: L.z,
    };
  }),
);

/**
 * Scroll-controlled petal waterfall. A tall section holds a sticky viewport
 * (no extra pin, so it cannot interfere with the Story/Gallery pins). One
 * scrubbed timeline moves every petal with transforms only: depth layers fall
 * at different speeds, each petal spins and sways at its own rate. Near the
 * end the petals part and "Let life bloom." rises from a warm glow.
 * Fewer petals render on small screens; reduced motion shows a still scene.
 */
export default function PetalWaterfall() {
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const petals = gsap.utils.toArray<HTMLElement>("[data-wp]", el).filter((p) => p.offsetParent !== null);
        const words = el.querySelectorAll("[data-word]");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.4, invalidateOnRefresh: true },
        });
        petals.forEach((p) => {
          const speed = Number(p.dataset.speed);
          const start = Number(p.dataset.start);
          // Long travel, wrapped into the viewport band, so the cascade keeps
          // falling for the whole scene instead of draining away half-way.
          const travel = () => window.innerHeight * (2.2 + speed * 2.4);
          const band = (v: string) => {
            const h = window.innerHeight;
            return `${gsap.utils.wrap(-0.18 * h, 1.12 * h, parseFloat(v))}px`;
          };
          tl.fromTo(p,
            { y: () => -window.innerHeight * 0.2 + start * window.innerHeight - window.innerHeight * 0.9 * speed, x: 0, rotate: Number(p.dataset.rot) },
            { y: () => -window.innerHeight * 0.2 + start * window.innerHeight - window.innerHeight * 0.9 * speed + travel(), x: Number(p.dataset.sway) * 6, rotate: Number(p.dataset.rot) + Number(p.dataset.spin) * speed, duration: 1, modifiers: { y: band } },
            0);
        });
        tl.fromTo("[data-glow]", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.45, ease: "power2.out" }, 0.4)
          .fromTo("[data-wf-kicker]", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.15 }, 0.5)
          .fromTo(words, { yPercent: 110, opacity: 0, rotate: 4 }, { yPercent: 0, opacity: 1, rotate: 0, duration: 0.22, stagger: 0.07, ease: "power3.out" }, 0.55)
          .fromTo("[data-wf-line]", { scaleX: 0 }, { scaleX: 1, duration: 0.2, ease: "power2.inOut" }, 0.8);
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [reduce] },
  );

  return (
    <section ref={root} aria-labelledby="waterfall-title" className={`relative bg-[#2a0f18] ${reduce ? "" : "h-[220vh]"}`}>
      <div className="sticky top-0 h-svh min-h-[560px] overflow-hidden" style={{ background: "linear-gradient(180deg, #2a0f18 0%, #4a1626 55%, #792B43 100%)" }}>
        <div data-glow aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(42% 38% at 50% 52%, rgba(236,168,186,0.55), rgba(197,164,109,0.18) 55%, transparent 75%)" }} />

        {PETALS.map((p) => {
          const col = petalColors(p.c, p.depth);
          const still = reduce ? { transform: `translate3d(0, ${r3(p.start * 90)}vh, 0) rotate(${p.rot}deg)` } : { transform: `translate3d(0, -30vh, 0) rotate(${p.rot}deg)` };
          return (
            <span
              key={p.id} aria-hidden data-wp data-speed={p.speed} data-start={p.start} data-rot={p.rot} data-spin={p.spin} data-sway={p.sway}
              className={`petal ${p.mobileHidden ? "hidden md:block" : ""}`}
              style={{ left: `${p.left}%`, opacity: p.opacity, zIndex: p.z, ...still }}
            >
              <Petal kind={p.c.petal} base={col.base} tip={col.tip} size={p.size} />
            </span>
          );
        })}

        <div className="relative z-[3] flex h-full flex-col items-center justify-center px-[var(--gutter)] text-center text-[#FFF8F1]">
          <p data-wf-kicker className="eyebrow text-[#C5A46D]">A moment of petals</p>
          <h2 id="waterfall-title" className="display mt-6 text-[clamp(3.6rem,13vw,12rem)] leading-[0.95]">
            {["Let", "life", "bloom."].map((w, i) => (
              <span key={w} className="inline-block overflow-hidden pb-[0.18em] align-bottom">
                <span data-word className={`inline-block ${i === 2 ? "display-italic pr-[0.1em] text-[#ECA8BA]" : ""}`}>{w}</span>
                {i < 2 && <span className="inline-block w-[0.22em]" />}
              </span>
            ))}
          </h2>
          <span data-wf-line aria-hidden className="mt-8 block h-px w-32 origin-center bg-[#C5A46D]" />
        </div>
      </div>
    </section>
  );
}
