"use client";

import { useRef, useState } from "react";
import { VectorRose, buildBloom } from "@/components/shared/VectorRose";
import { gsap, useGSAP } from "@/lib/animations/gsap";
import { scroller } from "@/components/shared/SmoothScroll";

const PALETTE = { deep: "#590D22", main: "#A4133C", light: "#FFB3C1", leaf: "#52634B" };
const LETTERS = "BLOOM".split("");

/**
 * Opening sequence (~2.8s): a vector rose unfurls ring by ring, the BLOOM
 * wordmark rises letter by letter, then the curtain lifts. Skippable, shown
 * once per session, skipped entirely under reduced motion.
 */
export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || sessionStorage.getItem("bloom-intro")) {
        setDone(true);
        return;
      }
      document.documentElement.style.overflow = "hidden";
      scroller.lenis?.stop();
      const finish = () => {
        sessionStorage.setItem("bloom-intro", "1");
        document.documentElement.style.overflow = "";
        scroller.lenis?.start();
        setDone(true);
      };

      const bloom = buildBloom(el, 1.6);
      const tl = gsap.timeline({ onComplete: finish });
      tl.add(bloom.play(), 0)
        .from("[data-intro-letter]", { yPercent: 110, duration: 0.7, ease: "power3.out", stagger: 0.07 }, 1.0)
        .from("[data-intro-tag]", { autoAlpha: 0, y: 10, duration: 0.5 }, 1.5)
        .to("[data-intro-rose]", { scale: 1.6, autoAlpha: 0, duration: 0.7, ease: "power2.in" }, 2.15)
        .to("[data-intro-word]", { autoAlpha: 0, y: -20, duration: 0.5, ease: "power2.in" }, 2.2)
        .to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.75, ease: "power3.inOut" }, 2.3);
      tlRef.current = tl;
      return () => {
        document.documentElement.style.overflow = "";
        scroller.lenis?.start();
      };
    },
    { scope: root },
  );

  if (done) return null;

  return (
    <div
      ref={root}
      role="dialog"
      aria-label="BLOOM opening"
      className="fixed inset-0 z-[100] grid place-items-center bg-[var(--color-ivory,#FFF8F1)]"
      style={{ clipPath: "inset(0 0 0 0)" }}
    >
      <div className="flex flex-col items-center">
        <div data-intro-rose>
          <VectorRose size={260} palette={PALETTE} />
        </div>
        <div data-intro-word className="mt-2 text-center">
          <p className="display flex overflow-hidden text-[#792B43]" style={{ fontSize: "clamp(3rem, 12vw, 6.5rem)", lineHeight: 1 }}>
            {LETTERS.map((l, i) => (
              <span key={i} data-intro-letter className="inline-block">{l}</span>
            ))}
          </p>
          <p data-intro-tag className="eyebrow mt-3 text-[#52634B]">The Art of Flowers</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => tlRef.current?.progress(1)}
        className="eyebrow absolute bottom-8 right-8 text-[#792B43]/70 underline-offset-4 hover:underline"
      >
        Skip intro
      </button>
    </div>
  );
}
