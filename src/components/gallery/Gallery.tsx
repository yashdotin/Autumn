"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { collections, petalColors } from "@/data/collections";
import { Petal } from "@/components/shared/Petal";
import { gsap, useGSAP } from "@/lib/animations/gsap";

/* deterministic petal layout, rounded for hydration safety */
const r3 = (n: number) => Math.round(n * 1000) / 1000;
const PETALS = Array.from({ length: 6 }, (_, i) => ({
  left: r3(8 + ((i * 37) % 84)),
  top: r3(10 + ((i * 53) % 76)),
  size: 22 + ((i * 11) % 26),
  rot: (i * 67) % 360,
  depth: r3(0.4 + ((i * 29) % 60) / 100),
}));

/**
 * "Six flowers. Infinite feelings." Desktop (>=1024px, motion allowed): the
 * section pins and vertical scroll drives a horizontal track. Elsewhere it's a
 * native horizontal snap scroller (never traps vertical scroll) with real
 * prev/next buttons.
 */
export default function Gallery() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);

  useGSAP(
    () => {
      const el = root.current!;
      const tr = track.current!;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        el.dataset.pinned = "";
        const dist = () => tr.scrollWidth - window.innerWidth;
        const move = gsap.to(tr, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: el, pin: true, start: "top top", end: () => "+=" + dist(),
            scrub: 0.5, invalidateOnRefresh: true,
          },
        });
        el.querySelectorAll<HTMLElement>("[data-panel]").forEach((p) => {
          const st = { trigger: p, containerAnimation: move, start: "left right", end: "right left", scrub: true };
          gsap.fromTo(p.querySelector("[data-img]"), { xPercent: -8, scale: 1.12 }, { xPercent: 8, scale: 1.02, ease: "none", scrollTrigger: st });
          gsap.fromTo(p.querySelector("[data-name]"), { xPercent: 14 }, { xPercent: -14, ease: "none", scrollTrigger: st });
          p.querySelectorAll<HTMLElement>("[data-float]").forEach((f) => {
            const d = Number(f.dataset.float);
            gsap.fromTo(f, { x: 160 * d, rotate: 0 }, { x: -160 * d, rotate: 90 * d, ease: "none", scrollTrigger: st });
          });
          const rib = p.querySelector<SVGPathElement>("[data-ribbon]");
          if (rib) {
            const L = rib.getTotalLength();
            gsap.fromTo(rib, { strokeDasharray: L, strokeDashoffset: L }, {
              strokeDashoffset: 0, ease: "none",
              scrollTrigger: { trigger: p, containerAnimation: move, start: "left 90%", end: "center center", scrub: true },
            });
          }
        });
        return () => { delete el.dataset.pinned; };
      });
    },
    { scope: root },
  );

  const nudge = (dir: number) => {
    const tr = track.current;
    if (!tr) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const to = Math.max(0, Math.min(collections.length, Math.round(tr.scrollLeft / tr.clientWidth) + dir));
    tr.scrollTo({ left: to * tr.clientWidth, behavior: reduce ? "auto" : "smooth" });
  };
  const onScroll = () => {
    const tr = track.current;
    if (tr) setIdx(Math.round(tr.scrollLeft / tr.clientWidth));
  };

  return (
    <section ref={root} id="collections" aria-labelledby="collections-title" className="group relative overflow-hidden bg-[#1a0a10] text-[#FFF8F1]">
      <div
        ref={track}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] group-data-[pinned]:snap-none group-data-[pinned]:overflow-visible [&::-webkit-scrollbar]:hidden"
        tabIndex={0}
        aria-label="Collection gallery, scroll horizontally"
      >
        <header className="relative flex min-h-[70svh] w-screen shrink-0 snap-start flex-col justify-center px-[7vw] lg:h-svh lg:min-h-0 lg:w-[60vw]">
          <p className="eyebrow text-[#C5A46D]">Chapter III · The Collection</p>
          <h2 id="collections-title" className="display mt-5 text-[clamp(3rem,9vw,8.5rem)] leading-[0.92]">
            Six flowers.<br /><span className="display-italic text-[#ECA8BA]">Infinite feelings.</span>
          </h2>
          <p className="mt-6 max-w-md text-[#FFF8F1]/70">Each bouquet carries its own palette and its own feeling. Scroll, or swipe, through the six.</p>
        </header>

        {collections.map((c, i) => {
          const pc = petalColors(c);
          return (
            <article
              key={c.id}
              data-panel
              aria-label={`${c.number} of 06: ${c.name}`}
              className="relative flex min-h-svh w-screen shrink-0 snap-start items-center overflow-hidden lg:h-svh lg:min-h-0"
              style={{ background: `radial-gradient(120% 90% at 30% 40%, ${c.palette.light} 0%, ${c.palette.main} 45%, ${c.palette.deep} 100%)`, color: c.inkOnLight }}
            >
              {PETALS.map((p, j) => (
                <span key={j} aria-hidden data-float={p.depth} className={`pointer-events-none absolute ${j > 3 ? "hidden lg:block" : ""}`} style={{ left: `${p.left}%`, top: `${p.top}%`, transform: `rotate(${p.rot}deg)`, opacity: 0.55 + p.depth * 0.4, zIndex: p.depth > 0.7 ? 3 : 1 }}>
                  <Petal kind={c.petal} {...pc} size={p.size} />
                </span>
              ))}

              <svg aria-hidden viewBox="0 0 1000 600" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-[1] size-full opacity-50 lg:z-[2] lg:opacity-100">
                <path data-ribbon d={`M-20 ${420 - i * 20} C 220 ${300 + i * 15}, 380 560, 560 420 S 860 ${180 + i * 10}, 1020 260`} fill="none" stroke={c.palette.light} strokeOpacity="0.75" strokeWidth="10" strokeLinecap="round" />
                <path d={`M-20 ${428 - i * 20} C 220 ${308 + i * 15}, 380 568, 560 428 S 860 ${188 + i * 10}, 1020 268`} fill="none" stroke={c.palette.deep} strokeOpacity="0.25" strokeWidth="3" />
              </svg>

              <div className="relative z-[2] mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-6 px-[6vw] py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:py-0">
                <div className="relative mx-auto aspect-[4/5] w-[min(78vw,340px)] overflow-hidden rounded-t-full border border-white/40 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)] lg:w-[min(36vw,62svh)]">
                  <Image data-img src={c.bouquet} alt={c.bouquetAlt} fill sizes="(min-width:1024px) 36vw, 78vw" quality={75} className="object-cover" />
                </div>
                <div className="text-center lg:text-left">
                  <p className="eyebrow tabular-nums opacity-80">{c.number} / 06</p>
                  <h3 data-name className="display mt-3 text-[clamp(3rem,10vw,9rem)] leading-[0.88]">{c.name}</h3>
                  <p className="display-italic mt-4 text-[clamp(1.4rem,2.4vw,2.2rem)]">{c.line}</p>
                  <p className="mx-auto mt-4 max-w-md text-[0.95rem] leading-relaxed opacity-85 lg:mx-0">{c.description}</p>
                </div>
              </div>
              <span aria-hidden className="display pointer-events-none absolute -bottom-[0.18em] right-[2vw] z-0 text-[clamp(10rem,30vw,28rem)] leading-none opacity-[0.12]">{c.number}</span>
            </article>
          );
        })}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex items-center justify-center gap-4 lg:hidden group-data-[pinned]:hidden">
        <button type="button" onClick={() => nudge(-1)} disabled={idx === 0} aria-label="Previous gallery panel" className="pointer-events-auto grid size-11 place-items-center rounded-full border border-current/30 bg-[#1a0a10]/35 text-[#FFF8F1] backdrop-blur-sm transition-opacity hover:bg-[#1a0a10]/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D] disabled:opacity-30"><ChevronLeft aria-hidden /></button>
        <p aria-live="polite" className="eyebrow min-w-[4.5rem] rounded-full bg-[#1a0a10]/35 px-3 py-1.5 text-center tabular-nums text-[#FFF8F1] backdrop-blur-sm">{idx === 0 ? "Intro" : `0${idx} / 06`}</p>
        <button type="button" onClick={() => nudge(1)} disabled={idx === collections.length} aria-label="Next gallery panel" className="pointer-events-auto grid size-11 place-items-center rounded-full border border-current/30 bg-[#1a0a10]/35 text-[#FFF8F1] backdrop-blur-sm transition-opacity hover:bg-[#1a0a10]/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D] disabled:opacity-30"><ChevronRight aria-hidden /></button>
      </div>
    </section>
  );
}
