"use client";

import Image from "next/image";
import { useRef } from "react";
import { collections } from "@/data/collections";
import { asset } from "@/lib/assets/manifest";
import { gsap, useGSAP } from "@/lib/animations/gsap";

/* fan arrangement on desktop: centre bouquets tallest, outer ones lower */
const FAN = [
  { h: "lg:h-[52%]", lift: "lg:mb-[2%]", rot: -5 },
  { h: "lg:h-[64%]", lift: "lg:mb-[5%]", rot: -2.5 },
  { h: "lg:h-[76%]", lift: "lg:mb-[8%]", rot: -0.8 },
  { h: "lg:h-[76%]", lift: "lg:mb-[8%]", rot: 0.8 },
  { h: "lg:h-[64%]", lift: "lg:mb-[5%]", rot: 2.5 },
  { h: "lg:h-[52%]", lift: "lg:mb-[2%]", rot: 5 },
];

/**
 * Grand finale: the closing scene of the film. A darkened rose garden with a
 * warm key light; all six collections rise into a fan of arched bouquet
 * portraits while the statement resolves above them. Scroll scrubs the light
 * and the rise; there is no pin, so earlier timelines are unaffected.
 */
export default function Finale() {
  const root = useRef<HTMLElement>(null);
  const bg = asset("rose-garden");

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo("[data-fin-bg]", { scale: 1.25, yPercent: -6 }, {
          scale: 1.05, yPercent: 6, ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        });
        gsap.fromTo("[data-fin-light]", { opacity: 0.2 }, {
          opacity: 1, ease: "none",
          scrollTrigger: { trigger: el, start: "top 80%", end: "center center", scrub: true },
        });
        gsap.from("[data-fin-word]", {
          yPercent: 115, rotate: 3, duration: 1.4, ease: "expo.out", stagger: 0.08,
          scrollTrigger: { trigger: "[data-fin-title]", start: "top 82%", once: true },
        });
        gsap.from("[data-fin-fade]", {
          opacity: 0, y: 30, duration: 1.2, ease: "power3.out", stagger: 0.12, delay: 0.3,
          scrollTrigger: { trigger: "[data-fin-title]", start: "top 82%", once: true },
        });
        gsap.utils.toArray<HTMLElement>("[data-fin-card]").forEach((card, i) => {
          const dist = [3, 2, 1, 1, 2, 3][i];
          gsap.fromTo(card, { yPercent: 18 + dist * 10, opacity: 0 }, {
            yPercent: 0, opacity: 1, ease: "power2.out",
            scrollTrigger: { trigger: "[data-fin-fan]", start: "top 95%", end: "top 35%", scrub: 1 },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="finale" aria-labelledby="finale-title" className="relative isolate overflow-hidden bg-[#12070b] text-[#FFF8F1]">
      <div data-fin-bg aria-hidden className="absolute inset-0 -z-20 will-change-transform">
        <Image src={bg.src} alt="" fill sizes="100vw" className="object-cover opacity-25" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-[#12070b] via-[#12070b]/40 to-[#12070b]" />
      <div data-fin-light aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={{ background: "radial-gradient(55% 45% at 50% 70%, rgba(197,164,109,0.32), rgba(121,43,67,0.25) 50%, transparent 78%)" }} />

      <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-32 pb-20 md:pt-44 lg:pb-0">
        <div className="text-center">
          <p data-fin-fade className="eyebrow text-[#C5A46D]">Finale · Six collections, one feeling</p>
          <h2 id="finale-title" data-fin-title className="display mx-auto mt-6 max-w-[14ch] text-[clamp(3.4rem,10.5vw,10.5rem)] leading-[0.92]">
            {["Let", "Your", "Feelings", "Bloom."].map((w, i) => (
              <span key={w} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                <span data-fin-word className={`inline-block ${i === 3 ? "display-italic text-[#ECA8BA]" : ""}`}>{w}</span>
                {i < 3 && <span className="inline-block w-[0.22em]" />}
              </span>
            ))}
          </h2>
          <p data-fin-fade className="mx-auto mt-8 max-w-lg text-[1rem] leading-relaxed text-[#FFF8F1]/70">
            Roses for the words you can&rsquo;t find, sunflowers for the days that shine, lilies for the quiet ones. Whatever you feel, there is a flower that says it best.
          </p>
          <div data-fin-fade className="mt-10 flex flex-wrap justify-center gap-4">
            <a href="#builder" className="rounded-full bg-[#FFF8F1] px-8 py-4 text-[0.78rem] font-semibold tracking-[0.18em] text-[#792B43] uppercase transition-colors duration-500 hover:bg-[#ECA8BA]">Compose a bouquet</a>
            <a href="#collections" className="rounded-full border border-[#FFF8F1]/40 px-8 py-4 text-[0.78rem] font-semibold tracking-[0.18em] uppercase transition-colors duration-500 hover:border-[#C5A46D] hover:text-[#C5A46D]">See the collections</a>
          </div>
        </div>

        <ul data-fin-fan aria-label="The six collections" className="mt-20 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:mt-24 lg:flex lg:h-[min(78vh,760px)] lg:items-end lg:justify-center lg:gap-5">
          {collections.map((c, i) => (
            <li key={c.id} data-fin-card className={`group min-w-0 lg:flex lg:h-full lg:w-[15%] lg:items-end ${FAN[i].lift}`}>
              <a href="#collections" className="block w-full lg:h-full lg:flex lg:flex-col lg:justify-end" style={{ ["--rot" as string]: `${FAN[i].rot}deg` }}>
                <div className={`relative aspect-[3/4] w-full overflow-hidden rounded-t-[999px] ring-1 ring-[#FFF8F1]/10 transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:-translate-y-3 lg:aspect-auto ${FAN[i].h} lg:rotate-[var(--rot)]`}>
                  <Image src={c.bouquet} alt={c.bouquetAlt} fill sizes="(min-width: 1024px) 15vw, (min-width: 640px) 30vw, 46vw" className="object-cover transition-transform duration-[1400ms] group-hover:scale-110" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#12070b]/70 via-transparent to-transparent" />
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 transition-transform duration-700 group-hover:scale-x-100" style={{ background: c.palette.main }} />
                </div>
                <p className="mt-4 text-center">
                  <span className="eyebrow block text-[#FFF8F1]/45">{c.number}</span>
                  <span className="display mt-1 block text-[1.35rem] leading-tight transition-colors duration-500 group-hover:text-[#ECA8BA] lg:text-[clamp(1.1rem,1.6vw,1.6rem)]">{c.name}</span>
                </p>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="h-24 lg:h-32" aria-hidden />
    </section>
  );
}
