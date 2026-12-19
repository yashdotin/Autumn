"use client";

import Image from "next/image";
import { useRef } from "react";
import { asset } from "@/lib/assets/manifest";
import { gsap, useGSAP } from "@/lib/animations/gsap";

type Layout = "left" | "right" | "wide";
interface Campaign {
  key: string; issue: string; kicker: string; title: string; em: string;
  body: string; caption: string; layout: Layout; tone: string; pos?: string;
}

const CAMPAIGNS: Campaign[] = [
  { key: "birthday", issue: "01", kicker: "Birthdays", title: "Another year,", em: "in full bloom.", body: "Bright stems gathered loosely, as if picked on the way over. A bouquet that arrives like a song sung slightly too loud, and all the better for it.", caption: "Ranunculus, garden roses and sweet pea", layout: "left", tone: "#ECA8BA" },
  { key: "wedding", issue: "02", kicker: "Weddings", title: "Ivory, silk", em: "and forever.", body: "White blooms bound with satin, carried down an aisle and kept for years in a book. Composed to hold their shape from the first vow to the last dance.", caption: "Peony, lily and trailing eucalyptus", layout: "right", tone: "#C5A46D" },
  { key: "romance", issue: "03", kicker: "Romance", title: "Said in", em: "red.", body: "Some things are easier to give than to say. Deep roses, cut at dawn, for the words that stay folded in a pocket.", caption: "Eternal roses, hand-tied", layout: "wide", tone: "#792B43", pos: "50% 40%" },
  { key: "celebration", issue: "04", kicker: "Celebrations", title: "Raise a glass,", em: "raise a bloom.", body: "Generous, overflowing arrangements for tables where everyone is talking at once. Colour that matches the noise of a good evening.", caption: "Sunflower, dahlia and wild grasses", layout: "left", tone: "#C5A46D" },
  { key: "thank-you", issue: "05", kicker: "Thank you", title: "Gratitude,", em: "gently wrapped.", body: "A small, considered bouquet in soft tissue. Quieter than a speech, and remembered for far longer.", caption: "Tulips and spray roses in tissue", layout: "right", tone: "#52634B" },
  { key: "just-because", issue: "06", kicker: "Just because", title: "No reason", em: "at all.", body: "The best flowers are often the unexpected ones: a Tuesday, a doorstep, a name written by hand. No occasion required.", caption: "Seasonal stems, florist's choice", layout: "left", tone: "#ECA8BA" },
];

/**
 * Editorial campaigns: six magazine-style spreads with asymmetric columns,
 * oversized type and photographs revealed through a slow mask wipe. Each
 * photograph drifts on a gentle parallax and responds to hover with a slow
 * zoom and an unfurling caption rule. Reduced motion shows everything static.
 */
export default function Campaigns() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-spread]", root.current).forEach((s) => {
          const frame = s.querySelector("[data-frame]");
          const img = s.querySelector("[data-img]");
          const rise = s.querySelectorAll("[data-rise]");
          const from = s.dataset.spread === "right" ? "inset(0 0 0 100%)" : s.dataset.spread === "wide" ? "inset(50% 0 50% 0)" : "inset(0 100% 0 0)";
          gsap.fromTo(frame, { clipPath: from }, {
            clipPath: "inset(0 0% 0 0%)", duration: 1.5, ease: "expo.inOut",
            scrollTrigger: { trigger: s, start: "top 78%", once: true },
          });
          gsap.fromTo(img, { yPercent: -7, scale: 1.14 }, {
            yPercent: 7, ease: "none",
            scrollTrigger: { trigger: s, start: "top bottom", end: "bottom top", scrub: true },
          });
          gsap.from(rise, {
            y: 60, opacity: 0, duration: 1.1, ease: "power3.out", stagger: 0.09,
            scrollTrigger: { trigger: s, start: "top 72%", once: true },
          });
          const num = s.querySelector("[data-num]");
          if (num) gsap.fromTo(num, { yPercent: 30 }, { yPercent: -30, ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "bottom top", scrub: true } });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="occasions" aria-labelledby="occasions-title" className="relative overflow-hidden bg-[#FBF3EC] text-[#1d0f13]">
      <div className="mx-auto max-w-[1300px] px-[var(--gutter)] pt-28 pb-10 md:pt-40">
        <div className="hairline-b flex flex-wrap items-end justify-between gap-6 pb-10">
          <div>
            <p className="eyebrow text-[#792B43]">The Campaigns · Volume I</p>
            <h2 id="occasions-title" className="display mt-5 text-[clamp(3rem,9vw,8.5rem)] leading-[0.92]">
              For every <span className="display-italic text-[#792B43]">occasion.</span>
            </h2>
          </div>
          <p className="max-w-sm text-[0.95rem] leading-relaxed text-[#1d0f13]/70">
            Six stories, six moments worth marking. Each one composed in the studio and photographed in natural light.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1300px] px-[var(--gutter)] pb-24 md:pb-36">
        {CAMPAIGNS.map((c) => <Spread key={c.key} c={c} />)}
      </div>
    </section>
  );
}

function Spread({ c }: { c: Campaign }) {
  const a = asset(c.key);
  const wide = c.layout === "wide";
  const right = c.layout === "right";

  const photo = (
    <figure className={`group/fig relative min-w-0 ${wide ? "" : right ? "md:col-start-6 md:col-end-13 md:row-start-1" : "md:col-start-1 md:col-end-8 md:row-start-1"}`}>
      <div data-frame className={`relative overflow-hidden bg-[#e9dccf] ${wide ? "aspect-[4/5] sm:aspect-[16/9]" : "aspect-[4/5]"}`}>
        <div data-img className="absolute inset-0 will-change-transform">
          <Image
            src={a.src} alt={`${c.kicker}: ${c.caption}`} fill
            sizes={wide ? "(min-width: 1300px) 1300px, 100vw" : "(min-width: 768px) 58vw, 100vw"}
            className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(.2,.7,.2,1)] group-hover/fig:scale-[1.06]"
            style={{ objectPosition: c.pos ?? "50% 50%" }}
          />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1d0f13]/35 via-transparent to-transparent opacity-70 transition-opacity duration-700 group-hover/fig:opacity-100" />
        <span aria-hidden className="eyebrow absolute top-5 left-5 text-[#FFF8F1]/85">No. {c.issue}</span>
      </div>
      <figcaption className="mt-4 flex items-center gap-4 text-[0.78rem] tracking-[0.08em] text-[#1d0f13]/60 uppercase">
        <span aria-hidden className="h-px w-8 bg-current transition-all duration-700 group-hover/fig:w-20" style={{ color: c.tone }} />
        {c.caption}
      </figcaption>
    </figure>
  );

  const copy = (
    <div className={`relative z-10 min-w-0 ${wide ? "mt-10 grid gap-6 md:mt-14 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-16" : right ? "mt-10 md:col-start-1 md:col-end-6 md:row-start-1 md:mt-0 md:self-center md:pr-6" : "mt-10 md:col-start-8 md:col-end-13 md:row-start-1 md:mt-0 md:self-end md:pb-20 md:pl-10"}`}>
      <div>
        <p data-rise className="eyebrow" style={{ color: c.tone === "#ECA8BA" ? "#b8566f" : c.tone }}>{c.issue} — {c.kicker}</p>
        <h3 data-rise className="display mt-4 text-[clamp(2.6rem,6.2vw,5.6rem)] leading-[0.95]">
          {c.title}<br /><span className="display-italic text-[#792B43]">{c.em}</span>
        </h3>
      </div>
      <div className={wide ? "md:self-end" : ""}>
        <p data-rise className={`max-w-md text-[1rem] leading-relaxed text-[#1d0f13]/72 ${wide ? "" : "mt-6"}`}>{c.body}</p>
        <a data-rise href="#builder" className="group/link mt-7 inline-flex items-center gap-3 text-[0.8rem] font-semibold tracking-[0.18em] text-[#792B43] uppercase">
          <span className="relative">
            Compose your own
            <span aria-hidden className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-500 group-hover/link:scale-x-100" />
          </span>
          <span aria-hidden className="transition-transform duration-500 group-hover/link:translate-x-1.5">→</span>
        </a>
      </div>
    </div>
  );

  return (
    <article data-spread={c.layout} aria-label={c.kicker} className={`relative py-16 md:py-28 ${wide ? "" : "grid grid-cols-[minmax(0,1fr)] md:grid-cols-12 md:gap-x-8"}`}>
      <span data-num aria-hidden className={`display-italic pointer-events-none absolute top-6 select-none text-[clamp(8rem,22vw,20rem)] leading-none opacity-[0.07] ${right ? "left-0" : "right-0"}`} style={{ color: c.tone }}>
        {c.issue}
      </span>
      {photo}
      {copy}
    </article>
  );
}
