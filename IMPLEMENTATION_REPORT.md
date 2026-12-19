# BLOOM — Implementation Report

## Phase 0 — Inspection
Empty directory scaffolded in place with Next.js 16.5.3 (App Router, Turbopack, Cache Components), React 19.3, Tailwind 4.3, TypeScript.

## Phase 1 — Foundation, assets, hero (commit b347e27)
- Dependencies: gsap, @gsap/react, lenis, lucide-react only.
- 40 Pexels photographs (Pexels License), 2000px WebP q80, 9.8 MB total → `public/assets/`, typed manifest `src/lib/assets/manifest.ts`, credits `public/assets/CREDITS.md` (unconfirmed photographers marked "see source", not guessed).
- Unsplash/Pexels search APIs refused unauthenticated access; IDs were found via web search and fetched from the public CDN.
- Design tokens in `globals.css`; Cormorant Garamond + Manrope via next/font.
- Lenis smooth scroll synced to GSAP ticker; disabled under prefers-reduced-motion.
- Vector `Petal` component (6 species, gradients, veins, translucent rim).
- Hero: six collections, arch-masked bouquet over oversized display type, live palette CSS vars, 3-layer drifting petals, prev/next buttons + arrow keys, aria-live description.
- Verified: `next build` passes; hero screenshotted in headless Chrome at 1440×900; hydration mismatch (float precision) found and fixed.

## Background removal assessment
Single stems are on white/light grounds and can sit on ivory via multiply blending/masks. Only the sunflower stem and the busy bouquet shots would need true cutouts; bouquets are presented in editorial arch masks instead. rembg not installed.

## Next
Petal-storm collection transitions (drag/swipe), intro bloom logo, scroll-scrubbed vector rose, story, horizontal gallery, bouquet builder, gift wrapping, remaining sections.

## Phase 2 — Cinematic interactions

- **Petal storm** replaces the fade (`src/components/hero/Hero.tsx`). The next collection's vector petals cross the screen in 3 depth layers: far (blurred, slow), mid, and near (above the content, with a drop shadow). Each petal has its own 3D tumble, path and delay. Petal counts are 14/12/8 on desktop and 8/6/4 below 768px. The collection swaps at 0.7s while the screen is covered.
- **Input:** buttons, arrow keys (only while the hero is in view and not in a form field), mouse drag and touch swipe through pointer events with `touch-action: pan-y`. The swipe threshold is 70px; shorter or cancelled drags spring back elastically.
- **No overlapping transitions:** a busy lock is held until the storm timeline finishes. Six rapid clicks produce exactly one transition.
- **Intro** (`src/components/intro/Intro.tsx`): a GSAP vector rose (`shared/VectorRose.tsx`) unfurls ring by ring, BLOOM rises letter by letter and a curtain lifts, about 3s in all. It can be skipped, plays once per session, scroll is locked while it runs, and it does not play under reduced motion. The rose is an illustration, not footage.
- **Mobile, verified with CDP device emulation (DPR 2, touch):** scrollWidth equals innerWidth at 375, 390 and 430, the arch is centred and no text is clipped.
- **Bug found and fixed:** on touch, the implicit pointer capture on the `<img>` fired a bubbled `lostpointercapture` that cancelled swipes. The handler now acts only on its own target.
- Tests: `tsc` clean; `next build` passes (static).
- Screenshots: `docs/screenshots/phase2/`.

## Phase 3 — Scroll storytelling

**Features**
- **Rose bloom (`bloom/RoseBloom.tsx`):** the vector rose is redesigned as a 24-petal golden-angle rose with cupped, layered petals, sepals and a spiral heart. The bloom is pinned and scrubbed by ScrollTrigger, so it reverses naturally when scrolling back. The words "Beautiful things take time to bloom." are synced to the bloom, with Bud / Unfurling / Full bloom stage labels and a caption disclosing that the rose is vector artwork animated with GSAP.
- **Six-scene story (`story/Story.tsx`):** Dawn, Dew, Selection, Studio, Ribbons, Gift. Each scene is revealed with its own clip-path mask (slit, iris, wipe, arch, frame, wipe), with slow parallax and zoom, a scene index and a progress bar. Each scene holds before the next reveal.
- **Collection gallery (`gallery/Gallery.tsx`):** "Six flowers. Infinite feelings." Each of the six compositions has its own palette, floating vector petals, a satin ribbon that draws in, an "0N / 06" number, oversized type and a poetic description.
  - Desktop (1024px and up): a pinned horizontal gallery driven by vertical scroll, with containerAnimation parallax.
  - Mobile and reduced motion: a native horizontal swipe scroller with snap and prev/next buttons. Vertical scrolling is never trapped.
- **Visual fixes:** more depth and curvature on the rose petals, and higher contrast on the peony petals.

**Tests**
- Scrolling forward, backward and fast (jumpy sequences): the gallery settles to the same transform as a direct scroll, and returns to 0 when scrolling back.
- Resizing mid-session: 1440 → 1024 recalculates the track; 1440 → 390 unpins the gallery and switches it to the swipe scroller.
- Reduced motion: no pins; the story and gallery stack as static content.
- Horizontal overflow is 0 at 1440, 1024, 430, 390 and 375. No console errors.
- `tsc` and `next build` pass.

**Remaining issues**
- Dev-only Next notices about images with `loading="eager"` as LCP.
- The mobile story is pinned (scrubbed); on very slow devices the mask scrubbing may feel heavy. Phase 4 should profile this on a real phone.

### Phase 3 — Final QA (before Phase 4)
- **Mobile gallery:** added a persistent prev/next bar ("Previous/Next gallery panel") with an aria-live "0N / 06" counter. The track is now `overflow-y-hidden`, so a vertical swipe inside the gallery scrolls the page (verified: dy 525px). The decorative ribbon sits behind the text on mobile (opacity 50%, z-1). Tested at 430, 390 and 375.
- **RoseBloom:** stage labels now track scrub progress through `data-on`. Bud is correct at 0%, Full bloom at 100%, and the bloom resets when scrolling back. Fast-scroll checks pass.
- **Story performance:** with CDP CPU throttling at 4×, median frame time is about 17 ms. At 390 with DPR-2 emulation, median is 33 ms, p95 33 ms, and there were 4 long frames over a 4.8k px scroll. Under throttling, one frame mid-transition was black.
- **Images:** the first hero image uses `preload` (the Next 16 replacement for `priority`); the rest lazy-load. No broken images at any width.
- Screenshots: `docs/screenshots/phase3-qa/`.

## Phase 4 — Bouquet atelier & gift wrapping

**Features (`#builder`, "Chapter IV · The Atelier")**
- **Builder:** all six collections are available. You can add (+) or remove (−) stems, with up to 5 of each kind and 18 in total, and "Clear the table" resets everything. A live "n / 18" count shows the total.
  - Flowers are vector heads (`atelier/flowers.tsx`), built from the same petal shapes as the rest of the site. The stem photos have no alpha channel, so they cannot be layered.
  - New stems fly in on curved quadratic-bezier GSAP paths, staggered 0.09 s apart. Existing stems ease to their new places on a Vogel-spiral dome. Removed stems shrink and fade out.
  - Heads are layered by depth, and each stem is drawn back to a shared binding point.
- **Gift wrapping (`atelier/wraps.ts`):** three wraps: ivory paper with gold ribbon, blush paper with burgundy ribbon, and botanical green paper with cream ribbon.
  - Each change replays the same sequence: the back paper unfolds, the left flap folds over, then the right flap, the ribbon band draws in (stroke-dash), the loops and tails draw, the knot pops into a bow, and finally the caption appears.
  - Built with SVG and a single GSAP timeline that sets explicit transform attributes. `svgOrigin` was dropped because it was unreliable on newly mounted groups.
- **Presentation:** "Tie the bouquet" opens "Wrapped with love.", which lists each flower with its quantity and the chosen wrap. Focus moves to the heading. "Keep composing" returns to the builder; "Begin again" resets.
- **Accessibility:** the steps are an ordered list. Steppers are grouped with labelled buttons and live counts, and the wraps are a radiogroup. The stage SVG has a live aria-label describing the bouquet, and the caption is aria-live.
- **Reduced motion:** stems appear in place, and the wrap paints its final state immediately.
- **Files:** `src/components/atelier/{BouquetAtelier.tsx,flowers.tsx,wraps.ts}` and `src/app/page.tsx`. `Petal.tsx` now exports `SHAPES`, and `Hero.tsx` was changed from `priority` to `preload`.

**Tests** (CDP harness; flow: add 8 → remove 1 → switch all wraps → present → keyboard → restart)
- At 1440, 1024, 430, 390 and 375, plus reduced motion at 390: counts are correct, presentation focus lands on the heading, restart returns 0 stems, and pressing Enter on "+" adds a stem. No horizontal overflow, no broken images, and the console is clean.
- **Fixed during QA:** at 375–430 the grid column was wider than the viewport. Grid items default to `min-width: auto`, and the section's `overflow-hidden` hid the result. Fixed with `minmax(0,1fr)` and `min-w-0`; flower names now wrap.
- `tsc`, eslint and `next build` pass. The Phase 3 regression scenarios (gallery, bloom, story) also pass.
- Screenshots: `docs/screenshots/phase4/{width}[-rm]-{0-empty,1-composed,2-blush,3-botanical,4-ivory-midwrap,5-presented,6-focus}.png`.

**Limitations**
- The flower heads are stylised vectors, not photographs.
- The bouquet is not saved; it resets on reload. This is by design, as there is no backend.
- Story timing is measured in emulation only; it still needs checking on a real phone.

## Phase 5: Editorial campaigns, language of flowers, petal waterfall, finale and footer

**New components**
- `editorial/Campaigns.tsx` (`#occasions`): six magazine-style spreads (Birthdays, Weddings, Romance, Celebrations, Thank You, Just Because). Each image frame opens with a clip-path reveal on scroll.
- `editorial/Emotions.tsx` (`#language`): six cards for Love, Romance, Happiness, Calm, Elegance and Affection, with a gentle CSS drift.
- `transitions/PetalWaterfall.tsx`: a 300vh section with a CSS-sticky stage instead of a third ScrollTrigger pin.
  - Vector petals sit in three depth layers. Scroll is scrubbed with a wrap modifier, so petals keep falling for the whole scene.
  - The text "Let life bloom." reveals as you scroll.
  - Mobile gets fewer petals. Reduced motion shows a static composition.
- `finale/Finale.tsx` (`#finale`): the six collections as a fanned arch, which becomes a two-column grid on mobile, with the line "Let Your Feelings Bloom."
- `footer/Footer.tsx`:
  - Brand lockup, the line "Good things grow with love." and an entrance animation.
  - Links to each section and collection, plus About.
  - Instagram is a clearly marked placeholder with no URL. There is no invented contact information.

**Changes to earlier phases**
- `Nav.tsx` is now a client component. After 60% of the first screen it gets a glass background (`#1d0f13` at 75% opacity, with blur), because the white nav was unreadable over the ivory sections.

**QA**
- `tsc`, `eslint` and `next build` all pass.
- Tested at 1440, 1024, 430, 390 and 375, plus reduced motion at 1440 and 390:
  - No horizontal overflow and no broken images.
  - No dead links, and the footer links scroll to their sections.
  - The console is clean apart from the LCP hints noted below.
- Phase 1–4 regression scenarios (atelier, gallery, rose bloom, story) pass at 390 and 1440.
- Screenshots are in `docs/screenshots/phase5/`.

**Known issues**
- Next shows Largest Contentful Paint hints (it suggests `loading="eager"`) for the Phase 3 story images and one gallery image. These are not errors and were already present before Phase 5.
- Collection links in the footer and finale go to `#collections`; there are no per-collection pages.
