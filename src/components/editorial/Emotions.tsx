"use client";

import { useRef } from "react";
import { Petal } from "@/components/shared/Petal";
import type { PetalKind } from "@/data/collections";
import { gsap, useGSAP } from "@/lib/animations/gsap";

interface Emotion { word: string; flower: string; kind: PetalKind; base: string; tip: string; verse: string }

const EMOTIONS: Emotion[] = [
  { word: "Love", flower: "The red rose", kind: "rose", base: "#590D22", tip: "#C9184A", verse: "Older than any language, and still the clearest way to say it." },
  { word: "Romance", flower: "The garden peony", kind: "peony", base: "#b8566f", tip: "#FFD6E0", verse: "Slow to open, lavish once it does. A promise of happy years." },
  { word: "Happiness", flower: "The sunflower", kind: "sunflower", base: "#C77D0A", tip: "#FFD166", verse: "It turns to the light all day long, and teaches us to do the same." },
  { word: "Calm", flower: "Lavender", kind: "lavender", base: "#52634B", tip: "#B8B2D6", verse: "A breath held and then released. Stillness you can hold in your hand." },
  { word: "Elegance", flower: "The white lily", kind: "lily", base: "#8a8f73", tip: "#FFF9EE", verse: "Nothing added, nothing missing. Grace that needs no explanation." },
  { word: "Affection", flower: "The tulip", kind: "tulip", base: "#D85C55", tip: "#FFC2A8", verse: "Warm, unguarded and a little shy. The flower of a perfect, easy love." },
];

/**
 * The language of flowers: six emotions on a deep burgundy ground, each with
 * its vector petal drifting softly (CSS keyframes, compositor-only). Rows rise
 * into view; a hover lifts the petal and draws a gold rule under the word.
 */
export default function Emotions() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-emo]", {
          y: 70, opacity: 0, duration: 1.2, ease: "power3.out", stagger: { each: 0.1 },
          scrollTrigger: { trigger: "[data-emo-grid]", start: "top 80%", once: true },
        });
        gsap.from("[data-emo-head] > *", {
          y: 50, opacity: 0, duration: 1.1, ease: "power3.out", stagger: 0.1,
          scrollTrigger: { trigger: "[data-emo-head]", start: "top 80%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="language" aria-labelledby="language-title" className="relative overflow-hidden bg-[#2a0f18] text-[#FFF8F1]">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(60% 50% at 80% 0%, rgba(197,164,109,0.16), transparent 70%), radial-gradient(50% 40% at 0% 100%, rgba(236,168,186,0.12), transparent 70%)" }} />
      <div className="relative mx-auto max-w-[1300px] px-[var(--gutter)] py-28 md:py-40">
        <div data-emo-head className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-end">
          <div>
            <p className="eyebrow text-[#C5A46D]">Floriography</p>
            <h2 id="language-title" className="display mt-5 text-[clamp(3rem,8.5vw,8rem)] leading-[0.92]">
              The language <span className="display-italic text-[#ECA8BA]">of flowers.</span>
            </h2>
          </div>
          <p className="max-w-md text-[1rem] leading-relaxed text-[#FFF8F1]/70">
            Long before letters, people spoke in blossoms. Every stem carried a meaning, and every bouquet was a sentence. These are six of our favourite words.
          </p>
        </div>

        <ol data-emo-grid className="mt-20 grid grid-cols-[minmax(0,1fr)] border-t border-[#FFF8F1]/15 sm:grid-cols-2 lg:grid-cols-3">
          {EMOTIONS.map((e, i) => (
            <li key={e.word} data-emo className="group relative min-w-0 border-b border-[#FFF8F1]/15 px-1 py-12 sm:px-8 sm:[&:nth-child(odd)]:border-r lg:[&:nth-child(odd)]:border-r-0 lg:[&:not(:nth-child(3n))]:border-r sm:border-[#FFF8F1]/15">
              <div className="flex items-start justify-between gap-6">
                <span className="eyebrow text-[#FFF8F1]/45">{String(i + 1).padStart(2, "0")}</span>
                <span aria-hidden className="emo-drift block transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:rotate-6" style={{ animationDelay: `${-i * 1.3}s` }}>
                  <Petal kind={e.kind} base={e.base} tip={e.tip} size={i % 2 ? 48 : 56} />
                </span>
              </div>
              <h3 className="display mt-6 text-[clamp(2.6rem,4.6vw,3.8rem)] leading-none">
                <span className="relative inline-block">
                  {e.word}
                  <span aria-hidden className="absolute -bottom-2 left-0 h-px w-full origin-left scale-x-0 bg-[#C5A46D] transition-transform duration-700 group-hover:scale-x-100" />
                </span>
              </h3>
              <p className="display-italic mt-5 text-xl text-[#ECA8BA]">{e.flower}</p>
              <p className="mt-3 max-w-xs text-[0.95rem] leading-relaxed text-[#FFF8F1]/65">{e.verse}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
