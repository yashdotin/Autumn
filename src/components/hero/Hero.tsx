"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { collections, petalColors } from "@/data/collections";
import { Petal } from "@/components/shared/Petal";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/animations/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Deterministic pseudo-random so server and client render identical petals. */
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return Math.round((x - Math.floor(x)) * 1000) / 1000;
}

const PETALS = Array.from({ length: 14 }, (_, i) => ({
  left: rand(i + 1) * 100,
  top: rand(i + 31) * 100,
  size: 22 + rand(i + 61) * 46,
  rot: rand(i + 91) * 360,
  layer: i % 3, // 0 far, 1 mid, 2 near
}));

interface StormPetal { id: number; layer: 0 | 1 | 2; top: number; size: number; rot: number; delay: number }
interface Storm { id: number; dir: 1 | -1; next: number; petals: StormPetal[] }

const DRAG_THRESHOLD = 70;

function makeStorm(id: number, dir: 1 | -1, next: number): Storm {
  const mobile = window.innerWidth < 768;
  const counts = mobile ? [8, 6, 4] : [14, 12, 8];
  const petals: StormPetal[] = [];
  counts.forEach((n, layer) => {
    for (let i = 0; i < n; i++) {
      petals.push({
        id: petals.length,
        layer: layer as 0 | 1 | 2,
        top: -10 + Math.random() * 110,
        size: [18, 34, 64][layer] + Math.random() * [16, 26, 52][layer],
        rot: Math.random() * 360,
        delay: Math.random() * 0.55,
      });
    }
  });
  return { id, dir, next, petals };
}

export default function Hero() {
  const [index, setIndex] = useState(0);
  const [storm, setStorm] = useState<Storm | null>(null);
  const busy = useRef(false);
  const lastDir = useRef<1 | -1>(1);
  const stormId = useRef(0);
  const drag = useRef<{ x: number; y: number; id: number; active: boolean } | null>(null);
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const c = collections[index];
  const sc = storm ? collections[storm.next] : null;

  // Push the live palette into CSS variables used across the page.
  useEffect(() => {
    const s = document.documentElement.style;
    s.setProperty("--c-deep", c.palette.deep);
    s.setProperty("--c-main", c.palette.main);
    s.setProperty("--c-light", c.palette.light);
  }, [c]);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (busy.current) return;
      const next = (index + dir + collections.length) % collections.length;
      lastDir.current = dir;
      if (reduced || !root.current) return setIndex(next);
      busy.current = true;
      setStorm(makeStorm(++stormId.current, dir, next));
    },
    [index, reduced],
  );

  // The petal storm: three depth layers sweep across in the travel direction.
  // The collection swaps at the midpoint, while the screen is covered.
  useGSAP(
    () => {
      if (!storm || !root.current) return;
      const w = root.current.offsetWidth;
      const d = storm.dir;
      const tl = gsap.timeline({
        onComplete: () => {
          busy.current = false;
          setStorm(null);
        },
      });
      tl.to("[data-hero-swap]", { autoAlpha: 0, x: -d * 80, duration: 0.5, ease: "power2.in", stagger: 0.03 }, 0.1);
      tl.call(() => setIndex(storm.next), [], 0.7);
      gsap.utils.toArray<HTMLElement>("[data-storm]").forEach((el) => {
        const layer = Number(el.dataset.layer);
        const delay = Number(el.dataset.delay);
        const dur = [2.0, 1.6, 1.25][layer];
        const span = w * 1.4 + 200;
        tl.fromTo(
          el,
          { x: d * (w * 0.7 + 120), y: 0, rotation: Number(el.dataset.rot), rotationX: 0, rotationY: 0, autoAlpha: 1 },
          {
            x: d * (w * 0.7 + 120) - d * span,
            y: (Math.random() - 0.3) * [80, 160, 260][layer],
            rotation: `+=${d * (180 + Math.random() * 360)}`,
            rotationX: Math.random() * 360,
            rotationY: Math.random() * 240,
            duration: dur,
            ease: "sine.inOut",
          },
          delay,
        );
      });
    },
    { scope: root, dependencies: [storm] },
  );

  // Bring the new collection in after each index change.
  useGSAP(
    () => {
      if (reduced) return;
      gsap.fromTo(
        "[data-hero-swap]",
        { autoAlpha: 0, x: lastDir.current * 80 },
        { autoAlpha: 1, x: 0, duration: 0.9, ease: "power3.out", stagger: 0.06 },
      );
    },
    { scope: root, dependencies: [index, reduced] },
  );

  // Ambient petal drift, three depth layers.
  useGSAP(
    () => {
      if (reduced) return;
      const loops = gsap.utils.toArray<HTMLElement>("[data-petal]").map((el) => {
        const layer = Number(el.dataset.layer);
        return gsap.to(el, {
          y: `+=${40 + layer * 30}`, x: `+=${(rand(layer + el.offsetLeft) - 0.5) * 60}`,
          rotation: `+=${60 + layer * 40}`, duration: 7 - layer * 1.5,
          ease: "sine.inOut", yoyo: true, repeat: -1,
        });
      });
      // Stop the endless loops while the hero is off screen, so they cost nothing during scroll.
      ScrollTrigger.create({
        trigger: root.current, start: "top bottom", end: "bottom top",
        onToggle: (s) => loops.forEach((t) => (s.isActive ? t.resume() : t.pause())),
      });
    },
    { scope: root, dependencies: [reduced, index] },
  );

  // Keyboard: only when the hero is in view, so arrows still work elsewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName))) return;
      const r = root.current?.getBoundingClientRect();
      if (!r || r.bottom < window.innerHeight * 0.3 || r.top > window.innerHeight * 0.7) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  // Pointer drag / touch swipe. Vertical movement is left to the page scroll
  // (touch-action: pan-y); short or cancelled drags spring back.
  const swapEls = () => root.current?.querySelectorAll<HTMLElement>("[data-hero-drag]") ?? [];
  const springBack = () => gsap.to(swapEls(), { x: 0, duration: 0.6, ease: "elastic.out(1, 0.6)" });
  const onPointerDown = (e: React.PointerEvent) => {
    if (busy.current || e.button !== 0 || (e.target as HTMLElement).closest("button, a")) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, active: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    if (!g.active) {
      if (Math.abs(dx) < 8) return;
      if (Math.abs(e.clientY - g.y) > Math.abs(dx)) { drag.current = null; return; }
      g.active = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (!reduced) gsap.set(swapEls(), { x: dx * 0.35 });
  };
  const endDrag = (e: React.PointerEvent, cancelled: boolean) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    drag.current = null;
    const dx = e.clientX - g.x;
    if (!g.active) return;
    if (!cancelled && Math.abs(dx) > DRAG_THRESHOLD && !busy.current) go(dx < 0 ? 1 : -1);
    else springBack();
  };

  const petals = useMemo(
    () =>
      PETALS.map((p, i) => (
        <div
          key={i}
          data-petal
          data-layer={p.layer}
          aria-hidden
          className="pointer-events-none absolute"
          style={{
            left: `${p.left}%`, top: `${p.top}%`, rotate: `${p.rot}deg`,
            opacity: 0.45 + p.layer * 0.2, filter: p.layer === 0 ? "blur(2px)" : undefined,
            zIndex: p.layer === 2 ? 30 : 5,
          }}
        >
          <Petal kind={c.petal} {...petalColors(c)} size={p.size * (0.7 + p.layer * 0.3)} />
        </div>
      )),
    [c],
  );

  return (
    <section
      id="top"
      ref={root}
      aria-roledescription="carousel"
      aria-label="Floral collections"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endDrag(e, false)}
      onPointerCancel={(e) => endDrag(e, true)}
      onLostPointerCapture={(e) => { if (e.target === e.currentTarget) endDrag(e, true); }}
      className="grain relative flex min-h-svh cursor-grab touch-pan-y select-none flex-col overflow-hidden transition-colors duration-1000 active:cursor-grabbing"
      style={{ background: `radial-gradient(120% 90% at 50% 40%, ${c.palette.light} 0%, ${c.palette.main} 55%, ${c.palette.deep} 100%)` }}
    >
      {petals}

      {storm && sc && (
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ perspective: 900 }}>
          {storm.petals.map((p) => (
            <div
              key={`${storm.id}-${p.id}`}
              data-storm
              data-layer={p.layer}
              data-delay={p.delay}
              data-rot={p.rot}
              className="absolute left-1/2 will-change-transform"
              style={{
                top: `${p.top}%`,
                zIndex: p.layer === 2 ? 40 : p.layer === 1 ? 25 : 6,
                filter: p.layer === 0 ? "blur(2.5px)" : p.layer === 2 ? "drop-shadow(0 12px 18px rgba(0,0,0,0.25))" : undefined,
                opacity: p.layer === 0 ? 0.7 : 1,
                visibility: "hidden",
              }}
            >
              <Petal kind={sc.petal} {...petalColors(sc, p.layer === 0 ? 0 : 1)} size={p.size} />
            </div>
          ))}
        </div>
      )}

      {/* Oversized name behind the bouquet */}
      <h1
        data-hero-swap
        data-hero-drag
        className="display pointer-events-none absolute inset-x-0 top-[18%] z-10 select-none text-center leading-[0.8] text-white/85"
        style={{ fontSize: "clamp(3.5rem, 14vw, 15rem)" }}
      >
        {c.name}
      </h1>

      <div data-hero-swap data-hero-drag className="relative z-20 mx-auto mt-[22svh] aspect-[4/5] w-[min(72vw,440px,44svh)] overflow-hidden rounded-t-[999px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)]">
        <Image
          key={c.id}
          draggable={false}
          src={c.bouquet}
          alt={c.bouquetAlt}
          fill
          preload={index === 0}
          quality={85}
          sizes="(max-width: 768px) 72vw, 440px"
          className="object-cover"
        />
      </div>

      <div className="relative z-30 mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-6 mt-auto pb-8 pt-6 text-white md:flex-row md:items-end md:justify-between md:px-10">
        <div data-hero-swap className="max-w-sm" aria-live="polite">
          <p className="eyebrow mb-3 opacity-80">
            {c.number} / {String(collections.length).padStart(2, "0")}
          </p>
          <p className="display-italic mb-2 text-3xl">{c.line}</p>
          <p className="text-sm leading-relaxed opacity-85">{c.description}</p>
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={() => go(-1)} aria-label="Previous collection"
            className="grid size-14 place-items-center rounded-full border border-white/50 backdrop-blur-sm transition hover:bg-white hover:text-[var(--c-deep)]">
            <ArrowLeft size={20} />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next collection"
            className="grid size-14 place-items-center rounded-full border border-white/50 backdrop-blur-sm transition hover:bg-white hover:text-[var(--c-deep)]">
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
