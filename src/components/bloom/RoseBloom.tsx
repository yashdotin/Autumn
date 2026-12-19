"use client";

import { useRef } from "react";
import { VectorRose, buildBloom } from "@/components/shared/VectorRose";
import { gsap, useGSAP } from "@/lib/animations/gsap";

const PALETTE = { deep: "#4a0a1c", main: "#A4133C", light: "#FFB3C1", leaf: "#52634B" };
const WORDS = "Beautiful things take time to bloom.".split(" ");
const STAGES = ["Bud", "Unfurling", "Full bloom"];

/**
 * Pinned scroll scene: an illustrated rose (layered vector + GSAP, disclosed
 * in the caption) unfolds petal by petal as the visitor scrolls, and the line
 * reveals word by word in step. Scrubbed, so it reverses naturally.
 * Without motion (reduced motion / before hydration) the open rose and the
 * full line are shown statically.
 */
export default function RoseBloom() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const rose = el.querySelector("[data-bloom-rose]")!;
        const words = el.querySelectorAll("[data-word]");
        const stages = el.querySelectorAll<HTMLElement>("[data-stage]");
        const bloom = buildBloom(rose, 1);
        const mark = (p: number) => {
          const s = p < 0.3 ? 0 : p < 0.75 ? 1 : 2;
          stages.forEach((n, i) => n.toggleAttribute("data-on", i === s));
        };
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 1.7)}`,
            pin: el.querySelector("[data-bloom-stage]"),
            scrub: 0.5,
            invalidateOnRefresh: true,
            onUpdate: (self) => mark(self.progress),
            onRefresh: (self) => mark(self.progress),
          },
        });
        tl.to(bloom, { progress: 1, duration: 1 }, 0)
          .fromTo(rose, { scale: 0.7, y: 40 }, { scale: 1, y: 0, duration: 1 }, 0)
          .fromTo(el.querySelector("[data-glow]"), { opacity: 0.15, scale: 0.6 }, { opacity: 1, scale: 1.15, duration: 1 }, 0)
          .fromTo(words, { opacity: 0.08, y: 24, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", stagger: 0.09, duration: 0.25 }, 0.15)
          .fromTo(el.querySelector("[data-bloom-sub]"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.15 }, 0.82)
          .to({}, { duration: 0.1 });
        mark(tl.scrollTrigger?.progress ?? 0);
        return () => { bloom.kill(); mark(1); };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="bloom-title" className="relative bg-[#16060c] text-ivory">
      <div data-bloom-stage className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 py-20">
        <div
          data-glow
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 size-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(164,19,60,.38) 0%, rgba(121,43,67,.18) 40%, transparent 70%)" }}
        />
        <div className="grain pointer-events-none absolute inset-0 opacity-40" aria-hidden />

        <p className="eyebrow relative z-10 mb-4 text-blush/80">Chapter I · The Bloom</p>

        <div data-bloom-rose className="relative z-10 drop-shadow-[0_30px_60px_rgba(0,0,0,.55)]">
          <VectorRose size="min(50vmin, 400px)" palette={PALETTE} />
        </div>

        <h2 id="bloom-title" className="display relative z-10 mt-6 max-w-[14ch] text-center text-[clamp(2.2rem,5.5vw,4.75rem)] leading-[0.95]">
          {WORDS.map((w, i) => (
            <span key={i} data-word className={`inline-block pr-[0.25em] ${w === "bloom." ? "display-italic text-blush" : ""}`}>
              {w}
            </span>
          ))}
        </h2>
        <p data-bloom-sub className="relative z-10 mt-5 max-w-md text-center text-sm leading-relaxed text-ivory/70">
          Every stem in our studio is given the hours it needs: cut at dawn, rested in cool water, opened by hand.
        </p>

        <ol className="relative z-10 mt-6 flex gap-6 text-[11px] uppercase tracking-[0.28em]" aria-hidden>
          {STAGES.map((s, i) => (
            <li key={s} data-stage data-on={i === 2 ? "" : undefined} className="text-ivory/35 transition-colors duration-500 data-[on]:text-gold">
              {s}
            </li>
          ))}
        </ol>
        <p className="absolute bottom-4 right-5 z-10 text-[10px] uppercase tracking-[0.24em] text-ivory/40">
          Illustrated animation · vector &amp; GSAP
        </p>
      </div>
    </section>
  );
}
