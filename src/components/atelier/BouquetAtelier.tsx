"use client";

import { useCallback, useRef, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { collections, type Collection } from "@/data/collections";
import { gsap, useGSAP } from "@/lib/animations/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { FlowerDefs, FlowerHead, FlowerIcon } from "./flowers";
import { WRAPS, wrapById, type WrapId } from "./wraps";

/**
 * Chapter IV, the atelier. A hand-tied bouquet composed in one SVG: stems
 * gather at a binding point, heads settle on a dome, and paper and ribbon
 * are drawn around them. Everything is client-side state; GSAP only moves
 * what React has already decided should be there.
 */

const MAX_EACH = 5;
const MAX_TOTAL = 18;
const BIND = { x: 300, y: 600 };
const r3 = (n: number) => Math.round(n * 1000) / 1000;
const byId = Object.fromEntries(collections.map((c) => [c.id, c])) as Record<string, Collection>;

interface Item { key: number; id: string }
interface Pos { x: number; y: number; s: number; r: number; t: number; o: number }

/** dome placement: a sunflower-seed spiral squashed into an ellipse, centre highest */
function layout(items: Item[]) {
  const n = items.length;
  const out = new Map<number, Pos>();
  const shrink = n > 12 ? 0.86 : n > 7 ? 0.94 : 1;
  items.forEach((it, i) => {
    const rad = n === 1 ? 0 : Math.sqrt(i / (n - 1)) * Math.min(1, 0.45 + n * 0.06);
    const th = i * 2.39996 + 0.6;
    const x = 300 + rad * Math.cos(th) * 165;
    const y = 330 + rad * Math.sin(th) * 95 - (1 - rad) * 34;
    const tall = byId[it.id].petal === "lavender" || byId[it.id].petal === "tulip";
    out.set(it.key, {
      x: r3(x), y: r3(tall ? y + 18 : y),
      s: r3((1.28 + ((it.key * 37) % 17) / 100) * shrink),
      r: r3((x - 300) * 0.1 + (((it.key * 53) % 11) - 5)),
      t: 1, o: 1,
    });
  });
  return out;
}

function stemPath(p: Pos, key: number) {
  const dx = p.x - BIND.x, dy = p.y - BIND.y;
  const bx = BIND.x - dx * 0.2, by = BIND.y - dy * 0.2;
  const bend = ((key % 3) - 1) * 14;
  const cx = BIND.x + dx * 0.55 + bend, cy = BIND.y + dy * 0.55;
  return `M${r3(bx)} ${r3(by)} L${BIND.x} ${BIND.y} Q${r3(cx)} ${r3(cy)} ${r3(p.x)} ${r3(p.y)}`;
}

const LEAVES = [
  { d: "M300 600 C270 520 220 470 150 440 C200 500 240 540 300 600 Z", f: "#52634B" },
  { d: "M300 600 C330 520 380 470 452 444 C400 502 360 540 300 600 Z", f: "#5d7055" },
  { d: "M300 600 C250 560 190 540 118 540 C180 580 240 596 300 600 Z", f: "#46563f" },
  { d: "M300 600 C350 560 410 540 484 544 C420 582 360 596 300 600 Z", f: "#4c5d46" },
  { d: "M300 600 C292 500 300 410 330 330 C318 420 312 510 300 600 Z", f: "#617458" },
];

export default function BouquetAtelier() {
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [items, setItems] = useState<Item[]>([]);
  const [exiting, setExiting] = useState<Item[]>([]);
  const [wrap, setWrap] = useState<WrapId>("ivory");
  const [presenting, setPresenting] = useState(false);
  const nextKey = useRef(1);
  const pos = useRef(new Map<number, Pos>());
  const leaving = useRef(new Set<number>());
  const wrapTl = useRef<gsap.core.Timeline | null>(null);
  const presentHeading = useRef<HTMLHeadingElement>(null);

  const counts = Object.fromEntries(collections.map((c) => [c.id, items.filter((i) => i.id === c.id).length]));
  const total = items.length;
  const style = wrapById(wrap);

  const add = (id: string) => {
    if (counts[id] >= MAX_EACH || total >= MAX_TOTAL) return;
    setItems((cur) => [...cur, { key: nextKey.current++, id }]);
  };
  const remove = (id: string) => {
    const last = [...items].reverse().find((i) => i.id === id);
    if (!last) return;
    setItems((cur) => cur.filter((i) => i.key !== last.key));
    setExiting((cur) => [...cur, last]);
  };
  const reset = () => {
    setExiting((cur) => [...cur, ...items]);
    setItems([]);
    setPresenting(false);
  };

  /* ── stems & heads: enter on curves, recompose, leave ── */
  const apply = useCallback((key: number, p: Pos) => {
    const el = root.current?.querySelector<SVGGElement>(`[data-flower="${key}"]`);
    if (!el) return;
    (el.querySelector("[data-head]") as SVGGElement).setAttribute("transform", `translate(${r3(p.x)} ${r3(p.y)}) rotate(${r3(p.r)}) scale(${r3(Math.max(p.s, 0.001))})`);
    (el.querySelector("[data-stem]") as SVGPathElement).setAttribute("d", stemPath(p, key));
    el.setAttribute("opacity", String(r3(p.o)));
  }, []);

  useGSAP(
    () => {
      const targets = layout(items);
      let fresh = 0;
      for (const it of items) {
        const goal = targets.get(it.key)!;
        let p = pos.current.get(it.key);
        if (!p) {
          // new stem: arcs in from below one side of the table
          const side = it.key % 2 ? 1 : -1;
          const start = { x: 300 + side * 380, y: 820, s: 0.5, r: side * 50 };
          p = { ...start, t: 0, o: 0 };
          pos.current.set(it.key, p);
          const ctrl = { x: (start.x + goal.x) / 2 + side * 40, y: Math.min(start.y, goal.y) - 200 };
          const q = (a: number, b: number, c: number, t: number) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
          const node = p;
          const k = it.key;
          if (reduce) Object.assign(node, goal);
          else
            gsap.to(node, {
              t: 1, o: 1, duration: 1.15, delay: fresh++ * 0.09, ease: "power2.out",
              onUpdate: () => {
                const e = node.t;
                node.x = q(start.x, ctrl.x, goal.x, e);
                node.y = q(start.y, ctrl.y, goal.y, e);
                node.s = start.s + (goal.s - start.s) * e;
                node.r = start.r + (goal.r - start.r) * e;
                apply(k, node);
              },
            });
          apply(it.key, node);
        } else if (p.x !== goal.x || p.y !== goal.y || p.s !== goal.s) {
          gsap.killTweensOf(p);
          const node = p;
          const k = it.key;
          if (reduce) Object.assign(node, goal);
          else gsap.to(node, { x: goal.x, y: goal.y, s: goal.s, r: goal.r, o: 1, t: 1, duration: 0.9, ease: "power3.inOut", onUpdate: () => apply(k, node) });
          apply(it.key, node);
        }
      }
      for (const it of exiting) {
        if (leaving.current.has(it.key)) continue;
        leaving.current.add(it.key);
        const p = pos.current.get(it.key);
        const done = () => {
          leaving.current.delete(it.key);
          pos.current.delete(it.key);
          setExiting((cur) => cur.filter((x) => x.key !== it.key));
        };
        if (!p || reduce) { done(); continue; }
        gsap.killTweensOf(p);
        const k = it.key;
        gsap.to(p, { y: p.y - 30, s: 0.2, o: 0, r: p.r + (k % 2 ? 30 : -30), duration: 0.55, ease: "power2.in", onUpdate: () => apply(k, p), onComplete: done });
      }
    },
    { scope: root, dependencies: [items, exiting, reduce] },
  );

  /* ── wrapping: paper unfolds → layers settle → ribbon draws → bow forms → reveal ── */
  const hasBouquet = total > 0;
  useGSAP(
    () => {
      if (!hasBouquet) return;
      const q = gsap.utils.selector(root);
      wrapTl.current?.kill();
      const draw = Array.from(root.current!.querySelectorAll<SVGPathElement>("[data-draw]"));
      draw.forEach((p) => { const l = p.getTotalLength(); p.style.strokeDasharray = `${l}`; p.style.strokeDashoffset = reduce ? "0" : `${l}`; });
      const el = (sel: string) => Array.from(root.current!.querySelectorAll<SVGGElement>(sel));
      const paper = el("[data-paper]"), flapL = el("[data-flap='l']"), flapR = el("[data-flap='r']"), knot = el("[data-knot]"), cap = el("[data-wrap-caption]");
      // explicit pivots: GSAP's svgOrigin measures bboxes that are mid-tween here
      const st = { p: 1, l: 0, r: 0, k: 1 };
      const paint = () => {
        const sx = r3(0.5 + 0.5 * st.p), sy = r3(Math.max(0.05, st.p));
        paper.forEach((g) => { g.setAttribute("transform", `translate(300 650) scale(${sx} ${sy}) translate(-300 -650)`); g.style.opacity = String(r3(Math.min(1, st.p * 2))); });
        flapL.forEach((g) => { g.setAttribute("transform", `rotate(${r3(-48 * st.l)} 300 700)`); g.style.opacity = String(r3(1 - st.l)); });
        flapR.forEach((g) => { g.setAttribute("transform", `rotate(${r3(48 * st.r)} 300 700)`); g.style.opacity = String(r3(1 - st.r)); });
        knot.forEach((g) => g.setAttribute("transform", `translate(300 612) scale(${r3(Math.max(0.001, st.k))}) translate(-300 -612)`));
      };
      if (reduce) {
        paint();
        gsap.set(cap, { opacity: 1, y: 0 });
        return;
      }
      Object.assign(st, { p: 0, l: 1, r: 1, k: 0 });
      paint();
      wrapTl.current = gsap
        .timeline({ defaults: { ease: "power3.out" }, onUpdate: paint })
        .to(st, { p: 1, duration: 0.9 }, 0)
        .to(st, { l: 0, duration: 0.8 }, 0.35)
        .to(st, { r: 0, duration: 0.8 }, 0.47)
        .to(q("[data-draw='band']"), { strokeDashoffset: 0, duration: 0.45, ease: "power2.inOut" }, 1.0)
        .to(q("[data-draw='loop']"), { strokeDashoffset: 0, duration: 0.6, stagger: 0.12, ease: "power2.inOut" }, 1.3)
        .to(q("[data-draw='tail']"), { strokeDashoffset: 0, duration: 0.5, stagger: 0.08, ease: "power2.out" }, 1.55)
        .to(st, { k: 1, duration: 0.5, ease: "back.out(2.4)" }, 1.85)
        .fromTo(cap, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6 }, 2.0);
      return () => wrapTl.current?.kill();
    },
    { scope: root, dependencies: [wrap, hasBouquet, reduce] },
  );

  /* ── final presentation: the stage settles, the card rises ── */
  useGSAP(
    () => {
      if (!presenting) return;
      presentHeading.current?.focus({ preventScroll: true });
      if (reduce) return;
      const q = gsap.utils.selector(root);
      gsap.fromTo(q("[data-present] > *"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" });
      gsap.fromTo(q("[data-stage-svg]"), { scale: 0.96 }, { scale: 1, duration: 1.4, ease: "power3.out" });
    },
    { scope: root, dependencies: [presenting, reduce] },
  );

  const rendered = [...items.map((i) => ({ ...i, gone: false })), ...exiting.map((i) => ({ ...i, gone: true }))];
  const targets = layout(items);
  rendered.sort((a, b) => (targets.get(a.key)?.y ?? 999) - (targets.get(b.key)?.y ?? 999));
  const chosen = collections.filter((c) => counts[c.id] > 0);

  const btn = "grid size-10 place-items-center rounded-full border border-[#792B43]/25 text-[#792B43] transition-colors hover:border-[#792B43] hover:bg-[#792B43] hover:text-[#FFF8F1] disabled:pointer-events-none disabled:opacity-25";

  return (
    <section ref={root} id="builder" aria-labelledby="builder-title" className="relative overflow-hidden bg-[#FFF8F1] py-20 text-[#1d0f13] lg:py-28">
      <div className="mx-auto max-w-[1300px] px-[var(--gutter)]">
        <header className="max-w-2xl">
          <p className="eyebrow text-[#9C7E4A]">Chapter IV · The Atelier</p>
          <h2 id="builder-title" className="display mt-5 text-[clamp(2.8rem,7vw,6rem)] leading-[0.92] text-[#792B43]">
            Compose your <span className="display-italic">bouquet.</span>
          </h2>
          <p className="mt-5 max-w-md text-[0.98rem] leading-relaxed text-[#1d0f13]/70">Gather stems from the six collections, choose a paper and a ribbon, and we will tie it for you.</p>
        </header>

        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:mt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
          {/* stage */}
          <div className="min-w-0 lg:sticky lg:top-24">
            <div className="relative mx-auto w-full max-w-[min(100%,calc(68svh*600/760))]">
              <svg data-stage-svg viewBox="0 0 600 760" className="block h-auto w-full" role="img" aria-label={total ? `Bouquet of ${total} stem${total > 1 ? "s" : ""}, ${style.detail.toLowerCase()}` : "An empty table, ready for flowers"}>
                <FlowerDefs />
                {/* table line and a soft shadow where the bouquet rests */}
                <ellipse cx="300" cy="728" rx="170" ry="14" fill="#792B43" opacity="0.06" />
                <path d="M60 742 H540" stroke="#C5A46D" strokeOpacity="0.5" strokeWidth="1" />

                {!hasBouquet && (
                  <g fill="none" stroke="#C5A46D" strokeOpacity="0.55" strokeWidth="1.2">
                    <path d="M300 600 C280 520 230 460 170 430" strokeDasharray="3 7" />
                    <path d="M300 600 C320 520 370 460 430 430" strokeDasharray="3 7" />
                    <path d="M300 600 V330" strokeDasharray="3 7" />
                    <circle cx="300" cy="600" r="5" fill="#C5A46D" fillOpacity="0.4" />
                  </g>
                )}

                {hasBouquet && (
                  <g data-paper>
                    <path d="M300 650 L80 262 C100 214 150 196 196 214 C230 172 280 168 300 186 C320 168 370 172 404 214 C450 196 500 214 520 262 Z" fill={style.shade} />
                    <path d="M300 650 L112 270 C140 236 176 232 208 246 C240 206 280 204 300 220 C320 204 360 206 392 246 C424 232 460 236 488 270 Z" fill={style.paper} />
                    <path d="M300 650 L196 214 M300 650 L404 214 M300 650 L300 186" stroke={style.fold} strokeOpacity="0.45" strokeWidth="1" />
                  </g>
                )}

                {hasBouquet && (
                  <g>
                    {LEAVES.map((l, i) => <path key={i} d={l.d} fill={l.f} opacity="0.92" />)}
                  </g>
                )}

                {rendered.map((it) => (
                  <g key={it.key} data-flower={it.key} opacity="0">
                    <path data-stem fill="none" stroke="#4A5A43" strokeWidth="3.2" strokeLinecap="round" />
                    <g data-head><FlowerHead c={byId[it.id]} /></g>
                  </g>
                ))}

                {hasBouquet && (
                  <g>
                    <g data-flap="l">
                      <path d="M312 706 L100 410 C150 424 205 444 252 470 C282 520 306 566 336 612 Z" fill={style.paper} />
                      <path d="M312 706 L100 410 C130 470 180 540 236 590 Z" fill={style.shade} opacity="0.9" />
                      <path d="M308 704 L190 470" stroke={style.fold} strokeOpacity="0.5" strokeWidth="1" />
                    </g>
                    <g data-flap="r">
                      <path d="M288 706 L500 410 C450 424 395 444 348 470 C318 520 294 566 264 612 Z" fill={style.paper} />
                      <path d="M288 706 L500 410 C470 470 420 540 364 590 Z" fill={style.shade} opacity="0.9" />
                      <path d="M292 704 L410 470" stroke={style.fold} strokeOpacity="0.5" strokeWidth="1" />
                    </g>
                    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                      <path data-draw="band" d="M246 606 Q300 628 354 606" stroke={style.ribbon} strokeWidth="11" />
                      <path data-draw="loop" d="M300 612 C270 580 228 572 226 598 C224 624 266 626 300 612" stroke={style.ribbon} strokeWidth="8" />
                      <path data-draw="loop" d="M300 612 C330 580 372 572 374 598 C376 624 334 626 300 612" stroke={style.ribbon} strokeWidth="8" />
                      <path data-draw="tail" d="M300 614 C292 640 280 666 258 694" stroke={style.ribbon} strokeWidth="7" />
                      <path data-draw="tail" d="M300 614 C310 644 322 670 346 700" stroke={style.ribbon} strokeWidth="7" />
                    </g>
                    <g data-knot>
                      <ellipse cx="300" cy="612" rx="11" ry="9" fill={style.ribbon} stroke={style.ribbonShade} strokeWidth="1.5" />
                      <path d="M294 608 Q300 614 306 608" fill="none" stroke={style.ribbonShade} strokeWidth="1.2" />
                    </g>
                  </g>
                )}
              </svg>
              <p data-wrap-caption aria-live="polite" className="eyebrow mt-4 text-center text-[#792B43]/80">
                {total ? `${total} stem${total > 1 ? "s" : ""} · ${style.detail}` : "Choose a bloom to begin"}
              </p>
            </div>
          </div>

          {/* controls or presentation */}
          {!presenting ? (
            <div className="min-w-0">
              <ol className="space-y-12">
                <li>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 hairline-b pb-3 text-[#792B43]">
                    <h3 className="display text-[1.7rem] sm:text-3xl"><span className="eyebrow mr-3 align-middle text-[#9C7E4A]">I</span>Choose your blooms</h3>
                    <span className="eyebrow tabular-nums text-[#1d0f13]/60">{total} / {MAX_TOTAL}</span>
                  </div>
                  <ul>
                    {collections.map((c) => {
                      const n = counts[c.id];
                      return (
                        <li key={c.id} className="flex items-center gap-3 border-b border-[#792B43]/10 py-3 sm:gap-4">
                          <FlowerIcon c={c} size={46} />
                          <div className="min-w-0 flex-1">
                            <p className="display text-[1.3rem] leading-[1.05] sm:text-[1.45rem]">{c.name}</p>
                            <p className="mt-0.5 text-[0.78rem] leading-snug text-[#1d0f13]/55">{c.line}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2" role="group" aria-label={`${c.name} stems`}>
                            <button type="button" className={btn} onClick={() => remove(c.id)} disabled={n === 0} aria-label={`Remove one ${c.name} stem`}><Minus className="size-4" aria-hidden /></button>
                            <output aria-live="polite" aria-label={`${n} ${c.name}`} className="w-6 text-center tabular-nums">{n}</output>
                            <button type="button" className={btn} onClick={() => add(c.id)} disabled={n >= MAX_EACH || total >= MAX_TOTAL} aria-label={`Add a ${c.name} stem`}><Plus className="size-4" aria-hidden /></button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-3 flex justify-end">
                    <button type="button" onClick={reset} disabled={!total} className="eyebrow inline-flex items-center gap-2 py-2 text-[#792B43] transition-opacity hover:opacity-70 disabled:opacity-30">
                      <RotateCcw className="size-3.5" aria-hidden /> Clear the table
                    </button>
                  </div>
                </li>

                <li>
                  <div className="hairline-b pb-3 text-[#792B43]">
                    <h3 id="wrap-title" className="display text-3xl"><span className="eyebrow mr-3 align-middle text-[#9C7E4A]">II</span>Wrap it</h3>
                  </div>
                  <div role="radiogroup" aria-labelledby="wrap-title" className="mt-5 grid grid-cols-3 gap-3">
                    {WRAPS.map((w) => {
                      const on = w.id === wrap;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          aria-label={w.detail}
                          onClick={() => setWrap(w.id)}
                          className={`group flex flex-col items-center gap-3 rounded-[2px] py-3 transition-colors ${on ? "text-[#792B43]" : "text-[#1d0f13]/60 hover:text-[#792B43]"}`}
                        >
                          <span className={`relative grid size-16 place-items-center rounded-full transition-[box-shadow] ${on ? "shadow-[0_0_0_1px_#792B43,0_0_0_5px_#FFF8F1,0_0_0_6px_#C5A46D]" : "shadow-[0_0_0_1px_rgba(121,43,67,0.15)]"}`} style={{ background: w.paper }}>
                            <svg viewBox="0 0 40 40" className="size-9" aria-hidden>
                              <path d="M4 22 Q20 28 36 22" fill="none" stroke={w.ribbon} strokeWidth="3.5" strokeLinecap="round" />
                              <path d="M20 24 C14 16 8 16 8 21 C8 26 15 26 20 24 C25 16 32 16 32 21 C32 26 25 26 20 24" fill="none" stroke={w.ribbon} strokeWidth="2.2" />
                            </svg>
                          </span>
                          <span className="eyebrow">{w.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </li>

                <li>
                  <div className="hairline-b pb-3 text-[#792B43]">
                    <h3 className="display text-3xl"><span className="eyebrow mr-3 align-middle text-[#9C7E4A]">III</span>Present</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPresenting(true)}
                    disabled={!total}
                    className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#792B43] px-8 text-[0.8rem] font-medium uppercase tracking-[0.24em] text-[#FFF8F1] transition-colors hover:bg-[#5e2034] disabled:bg-[#792B43]/30"
                  >
                    Tie the bouquet
                  </button>
                  {!total && <p className="mt-3 text-sm text-[#1d0f13]/55">Add at least one stem first.</p>}
                </li>
              </ol>
            </div>
          ) : (
            <div data-present className="min-w-0 lg:pt-10">
              <p className="eyebrow text-[#9C7E4A]">Your bouquet</p>
              <h3 ref={presentHeading} tabIndex={-1} className="display mt-4 text-[clamp(3rem,7vw,5.6rem)] leading-[0.9] text-[#792B43] outline-none">
                Wrapped <span className="display-italic">with love.</span>
              </h3>
              <dl className="mt-8 border-t border-[#792B43]/15">
                {chosen.map((c) => (
                  <div key={c.id} className="flex items-center gap-4 border-b border-[#792B43]/10 py-3">
                    <FlowerIcon c={c} size={36} />
                    <dt className="display flex-1 text-[1.4rem]">{c.name}</dt>
                    <dd className="tabular-nums text-[#1d0f13]/70">× {counts[c.id]}</dd>
                  </div>
                ))}
                <div className="flex items-center gap-4 py-4">
                  <span className="size-9 rounded-full" style={{ background: style.paper, boxShadow: `inset 0 -6px 0 ${style.ribbon}` }} aria-hidden />
                  <dt className="eyebrow flex-1 text-[#1d0f13]/60">Wrapping</dt>
                  <dd className="display-italic text-[1.3rem]">{style.detail}</dd>
                </div>
              </dl>
              <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" onClick={() => setPresenting(false)} className="inline-flex min-h-12 items-center rounded-full border border-[#792B43]/40 px-7 text-[0.78rem] font-medium uppercase tracking-[0.22em] text-[#792B43] transition-colors hover:border-[#792B43]">
                  Keep composing
                </button>
                <button type="button" onClick={reset} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#792B43] px-7 text-[0.78rem] font-medium uppercase tracking-[0.22em] text-[#FFF8F1] transition-colors hover:bg-[#5e2034]">
                  <RotateCcw className="size-4" aria-hidden /> Begin again
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
