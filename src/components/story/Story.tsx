"use client";

import Image from "next/image";
import { useRef } from "react";
import { asset } from "@/lib/assets/manifest";
import { gsap, useGSAP } from "@/lib/animations/gsap";

interface Scene { key: string; numeral: string; kicker: string; title: string; em: string; body: string; mask: string; pos?: string }

const SCENES: Scene[] = [
  { key: "sunrise-garden", numeral: "I", kicker: "Dawn", title: "It begins", em: "before sunrise.", body: "Our growers walk the beds while the air is still cool and the light is low and gold.", mask: "inset(50% 0 50% 0)", pos: "50% 60%" },
  { key: "dew-rose", numeral: "II", kicker: "Dew", title: "Kissed by", em: "the morning.", body: "Petals are cut with the dew still on them, when they are fullest and most fragrant.", mask: "circle(0% at 50% 50%)" },
  { key: "florist-studio", numeral: "III", kicker: "Selection", title: "Chosen", em: "stem by stem.", body: "Each stem is turned in the hand and checked for its line, its colour and its strength.", mask: "inset(0 100% 0 0)" },
  { key: "florist-hands", numeral: "IV", kicker: "The studio", title: "Where flowers", em: "become feelings.", body: "On long oak tables, our florists compose by eye, one quiet decision after another.", mask: "inset(100% 30% 0 30% round 50% 50% 0 0)", pos: "40% 50%" },
  { key: "ribbon-gift", numeral: "V", kicker: "Wrapping", title: "Satin, silk", em: "and a single knot.", body: "Layers of tissue and wrap, then one ribbon tied by hand. Nothing is rushed.", mask: "inset(50% 50% 50% 50% round 24px)" },
  { key: "romance", numeral: "VI", kicker: "The gift", title: "Given", em: "with love.", body: "And then it leaves us, to be opened by someone who will remember the moment.", mask: "inset(0 0 0 100%)", pos: "50% 45%" },
];

const OPEN = ["inset(0% 0 0% 0)", "circle(75% at 50% 50%)", "inset(0 0% 0 0)", "inset(0% 0% 0 0% round 0% 0% 0 0)", "inset(0% 0% 0% 0% round 0px)", "inset(0 0 0 0%)"];

/**
 * Six cinematic scenes. With motion, the section pins and each scene is
 * revealed through its own mask (slit, iris, wipe, arch, frame, wipe) while
 * the one beneath recedes and darkens; images drift with a slow zoom and
 * parallax. Without motion the scenes simply stack, so all copy stays readable.
 * Photographs share one grade (warm sepia + burgundy wash) for continuity.
 */
export default function Story() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        el.setAttribute("data-pinned", "");
        const scenes = gsap.utils.toArray<HTMLElement>("[data-scene]", el);
        const imgs = scenes.map((s) => s.querySelector("[data-img]"));
        const texts = scenes.map((s) => s.querySelectorAll("[data-rise]"));
        const dots = gsap.utils.toArray<HTMLElement>("[data-dot]", el);
        const bar = el.querySelector("[data-bar]");

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * (scenes.length - 1) * 0.8)}`,
            pin: true,
            scrub: 0.5,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const i = Math.min(scenes.length - 1, Math.round(self.progress * (scenes.length - 1)));
              dots.forEach((d, j) => d.toggleAttribute("data-on", j === i));
            },
          },
        });

        gsap.set(scenes.slice(1), { clipPath: (i) => SCENES[i + 1].mask });
        gsap.set(texts.slice(1).flatMap((t) => Array.from(t)), { opacity: 0, y: 50 });
        tl.fromTo(imgs[0], { scale: 1.08, yPercent: -3 }, { scale: 1.18, yPercent: 3, duration: 1.6 }, 0);

        scenes.forEach((scene, i) => {
          if (i === 0) return;
          const at = i - 1 + 0.45; // hold each scene before the next reveal
          tl.to(scene, { clipPath: OPEN[i], duration: 0.75, ease: "power2.inOut" }, at + 0.15)
            .to(scenes[i - 1], { scale: 0.92, filter: "brightness(0.45)", duration: 0.75, ease: "power2.inOut" }, at + 0.15)
            .to(texts[i - 1], { opacity: 0, y: -40, stagger: 0.03, duration: 0.3 }, at + 0.05)
            .fromTo(imgs[i], { scale: 1.25, yPercent: -4 }, { scale: 1.06, yPercent: 4, duration: 1.4 }, at + 0.15)
            .to(texts[i], { opacity: 1, y: 0, stagger: 0.06, duration: 0.35, ease: "power2.out" }, at + 0.6);
        });
        tl.to({}, { duration: 0.4 });
        tl.to(bar, { scaleX: 1, duration: tl.duration() }, 0);

        return () => el.removeAttribute("data-pinned");
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      id="story"
      ref={root}
      aria-labelledby="story-title"
      className="group/story relative bg-[#120509] text-ivory data-[pinned]:h-svh data-[pinned]:overflow-hidden"
    >
      <h2 id="story-title" className="sr-only">Our story, from garden to gift</h2>
      <div className="relative group-data-[pinned]/story:absolute group-data-[pinned]/story:inset-0">
        {SCENES.map((s, i) => {
          const a = asset(s.key);
          return (
            <article
              key={s.key}
              data-scene
              aria-label={`Scene ${s.numeral}: ${s.kicker}`}
              className="relative h-svh overflow-hidden will-change-[clip-path] group-data-[pinned]/story:absolute group-data-[pinned]/story:inset-0"
              style={{ zIndex: i + 1 }}
            >
              <div data-img className="absolute inset-0 will-change-transform">
                <Image
                  src={a.src}
                  alt=""
                  fill
                  sizes="100vw"
                  quality={75}
                  className="object-cover"
                  style={{ objectPosition: s.pos ?? "50% 50%", filter: "sepia(.18) saturate(.92) contrast(1.04)" }}
                />
              </div>
              {/* shared grade + legibility wash */}
              <div aria-hidden className="absolute inset-0 bg-[#3b0d1c]/25 mix-blend-multiply" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#120509]/90 via-[#120509]/25 to-[#120509]/40" />
              <div aria-hidden className="grain absolute inset-0 opacity-30" />

              <div className={`absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-[1280px] flex-col px-6 pb-16 md:px-12 md:pb-20 ${i % 2 ? "md:items-end md:text-right" : ""}`}>
                <p data-rise className="eyebrow mb-4 flex items-center gap-3 text-gold">
                  <span className="display text-2xl normal-case tracking-normal">{s.numeral}</span>
                  <span className="h-px w-10 bg-gold/60" />
                  {s.kicker}
                </p>
                <h3 data-rise className="display max-w-[12ch] text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.92]">
                  {s.title} <span className="display-italic text-blush">{s.em}</span>
                </h3>
                <p data-rise className="mt-5 max-w-sm text-sm leading-relaxed text-ivory/80 md:text-base">{s.body}</p>
              </div>
              <p className="absolute right-4 top-24 z-10 text-[10px] tracking-[0.2em] text-ivory/45 [writing-mode:vertical-rl]">
                Photo · {a.photographer ?? "Pexels"}
              </p>
            </article>
          );
        })}
      </div>

      {/* progress (only meaningful while pinned) */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-20 hidden group-data-[pinned]/story:block">
        <div data-bar className="h-px origin-left scale-x-0 bg-gold/70" />
        <ol className="absolute left-6 top-1/2 flex -translate-y-1/2 flex-col gap-3 md:left-10" style={{ top: "50vh" }}>
          {SCENES.map((s) => (
            <li key={s.numeral} data-dot className="display text-sm text-ivory/30 transition-all duration-500 data-[on]:translate-x-1 data-[on]:text-gold">
              {s.numeral}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
