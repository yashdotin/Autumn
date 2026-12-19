"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { href: "#collections", label: "Collections" },
  { href: "#story", label: "Story" },
  { href: "#builder", label: "Bouquet" },
  { href: "#occasions", label: "Occasions" },
];

export default function Nav() {
  // Past the hero the page alternates dark and ivory sections, so the white
  // nav gains a soft ink glass backdrop to stay legible over both.
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 text-white transition-[background-color,backdrop-filter] duration-700 ${
        solid ? "bg-[#1d0f13]/90" : "bg-transparent"
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-5 md:px-10">
        <a href="#top" className="display text-2xl tracking-[0.3em]" aria-label="Bloom, back to top">
          BLOOM
        </a>
        <ul className="hidden gap-10 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="eyebrow opacity-80 transition-opacity hover:opacity-100">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
