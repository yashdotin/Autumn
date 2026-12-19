"use client";

import { useRef } from "react";
import { collections } from "@/data/collections";
import { gsap, useGSAP } from "@/lib/animations/gsap";

const EXPLORE = [
  { href: "#top", label: "Home" },
  { href: "#collections", label: "Collections" },
  { href: "#story", label: "Our story" },
  { href: "#builder", label: "Bouquet atelier" },
  { href: "#occasions", label: "Occasions" },
  { href: "#language", label: "Language of flowers" },
  { href: "#finale", label: "Finale" },
];

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="group relative inline-flex items-center py-1 text-[0.95rem] text-[#FFF8F1]/70 transition-colors duration-500 hover:text-[#FFF8F1]">
      <span aria-hidden className="h-px w-0 bg-[#C5A46D] transition-all duration-500 group-hover:mr-2 group-hover:w-4" />
      {children}
    </a>
  );
}

/**
 * Footer. No social account or contact details are configured for this
 * showcase, so Instagram is shown as a plainly-labelled placeholder rather
 * than a link. Columns rise in once; the wordmark draws in with a slow fade.
 */
export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const year = 2026;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-ft]", {
          y: 40, opacity: 0, duration: 1.1, ease: "power3.out", stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
        });
        gsap.from("[data-ft-mark]", {
          yPercent: 40, opacity: 0, duration: 1.6, ease: "expo.out",
          scrollTrigger: { trigger: "[data-ft-mark]", start: "top 98%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="relative overflow-hidden bg-[#1d0f13] text-[#FFF8F1]">
      <div className="mx-auto max-w-[1300px] px-[var(--gutter)] pt-24 md:pt-32">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-14 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-10">
          <div data-ft className="min-w-0">
            <p className="display text-3xl tracking-[0.2em]">BLOOM</p>
            <p className="eyebrow mt-2 text-[#C5A46D]">The art of flowers.</p>
            <p className="display-italic mt-8 max-w-xs text-[1.9rem] leading-tight text-[#ECA8BA]">Good things grow with love.</p>
          </div>

          <nav data-ft aria-label="Footer: explore" className="min-w-0">
            <p className="eyebrow text-[#FFF8F1]/45">Explore</p>
            <ul className="mt-5 space-y-1.5">
              {EXPLORE.map((l) => <li key={l.href}><FooterLink href={l.href}>{l.label}</FooterLink></li>)}
            </ul>
          </nav>

          <nav data-ft aria-label="Footer: collections" className="min-w-0">
            <p className="eyebrow text-[#FFF8F1]/45">Collections</p>
            <ul className="mt-5 space-y-1.5">
              {collections.map((c) => <li key={c.id}><FooterLink href="#collections">{c.name}</FooterLink></li>)}
            </ul>
          </nav>

          <div data-ft className="min-w-0">
            <p className="eyebrow text-[#FFF8F1]/45">The studio</p>
            <ul className="mt-5 space-y-1.5">
              <li><FooterLink href="#story">About BLOOM</FooterLink></li>
              <li>
                <span className="inline-flex items-center py-1 text-[0.95rem] text-[#FFF8F1]/45">
                  Instagram <span className="rounded-full border border-[#FFF8F1]/20 px-2 py-0.5 text-[0.65rem] tracking-[0.14em] uppercase">Coming soon</span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div data-ft className="mt-20 flex flex-col gap-3 border-t border-[#FFF8F1]/12 py-8 text-[0.8rem] text-[#FFF8F1]/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} BLOOM — The Art of Flowers. A floral showcase.</p>
          <a href="#top" className="group inline-flex items-center gap-2 self-start transition-colors duration-500 hover:text-[#FFF8F1] sm:self-auto">
            Back to top <span aria-hidden className="transition-transform duration-500 group-hover:-translate-y-1">↑</span>
          </a>
        </div>
      </div>
      <p data-ft-mark aria-hidden className="display pointer-events-none -mb-[0.22em] select-none text-center text-[clamp(6rem,27vw,26rem)] leading-[0.8] tracking-[0.04em] text-[#FFF8F1]/[0.05]">
        BLOOM
      </p>
    </footer>
  );
}
