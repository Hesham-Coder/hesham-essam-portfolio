# EXPERIENCE.md — The Field Journal · Immersive Engineering Experience
### Shared implementation plan & design specification (schema v1)
Companion to `STRATEGY.md` (positioning) and git-history `DESIGN.md@14d1961`
(Field Journal identity). **This document is the contract.** When it conflicts
with older docs, this wins.

---

## 0. Base & non-negotiables

- **Base:** the Next.js 16.5 static-export rebuild (checkpoint `fdb27cf`).
  Typed bilingual content layer, 4 case dossiers, SEO machinery, GitHub stats,
  mailto composer are **reused, not rebuilt**.
- **Deploy:** GitHub Pages, `output: 'export'`, `trailingSlash`, basePath
  `/hesham-essam-portfolio` via `NEXT_PUBLIC_BASE_PATH`. No push without
  explicit authorization.
- **Facts:** CV-verified only. Permitted numerics: `43/81`, `165`, `11`,
  `254`, hero stats `2+ / 10+ / 5+ / C1` (verbatim). No invented metrics,
  quotes, awards, screenshots.
- **Em-dash rule:** titles/meta/comments only. Body prose uses ·, –, : ( ).
- **Accessibility:** WCAG 2.1 AA, keyboard, `prefers-reduced-motion`,
  no-JS readable content, semantic chapters.
- **Motion engines:** **GSAP + ScrollTrigger** (choreography) and
  **three.js** (3D). Framer Motion is **removed** once migration completes —
  one motion engine, one easing language.

## 1. The two worlds

| | **World A — Cinematic 3D** | **World B — Editorial paper** |
|---|---|---|
| Owns | Ch01 hero, full-bleed interludes, case-study diagrams | Ch02–Ch07 reading surfaces |
| Ground | `#0B1017` navy → `#12161D` graphite | `--paper #F2EFE6`, `--paper-deep #E9E4D6` |
| Ink | `#E8EAED` on dark | `--ink #16150F`, `--ink-soft #4A473D` |
| Accent | teal `#3DD6C4`, electric blue `#5AB0FF` (lights, signals) | `--red #B8431F` / `--red-deep #963416` (correction) |
| Rules | light-caught edges, fog `#0B1017` | `--rule #C9C4B4` hairlines |
| Transition | Hero canvas **fades to paper** at Ch01→Ch02 — deliberate, one-way per scroll direction | |

World A never hosts body text longer than 2 lines. World B never hosts the
canvas (except the small diagram viewport inside case dossiers).

## 2. Typography (ported from `DESIGN.md@14d1961`, self-hosted via next/font)

| Face | Use |
|---|---|
| **Fraunces** 400–900 + italic | Display: h1–h3, chapter folios, plates |
| **Archivo** 400–700 | Body, measure `68ch` |
| **IBM Plex Mono** 400/500 | Labels, folios, tags, metadata, CTAs (uppercase, 0.1–0.18em) |
| **IBM Plex Sans Arabic** 400/600/700 | Arabic body (per-glyph fallback for Latin) |
| **Amiri** 700 | Arabic display headings |

Scale: `--step-1…4` clamps (max 5.4rem), tracking floor −0.04em,
`text-wrap: balance`, functional text floor 11px. Easing:
`cubic-bezier(.16,1,.3,1)`, base duration 0.55s.

## 3. Signature moves (must ship)

1. **Dual-script ghosted watermark** behind hero headline (هشام عصام on EN,
   HESHAM ESSAM on AR) — kept from rebuild, restyled for World A.
2. **Bilingual margin notes** in the 15rem margin column (`.spread` grid),
   sliding 14px from the margin as they enter — Field Journal's signature.
3. **Chapter openers:** 1px ink rule + red folio (`Chapter 04 · Engineering
   Work`) + mono note right.
4. **Architectural signal system** (3D metaphor, §5): fragmented → coherent
   = Understanding → Analysis → Engineering → Delivery.
5. **Colophon inversion** at Ch07: full ink ground, channels as ruled rows,
   `#E8825C` accent (red never sits on ink).

## 4. Chapter architecture (brief §3, both locales)

| # | ID | Content source | World |
|---|---|---|---|
| 01 | `#identity` | hero (existing hero copy + stats + CTAs) | A |
| 02 | `#origin` | IS degree → IT help desk → troubleshooting → web dev (existing about/experience facts) | B |
| 03 | `#evolution` | skills-by-concern (evidence lines) + Geek-Creation/App-Soft timeline + workflow | B |
| 04 | `#work` | 4 case dossiers → `/case/[slug]` routes (CAPER + CareLink primary, SATT + Cancer Center secondary) | B (+ A diagrams) |
| 05 | `#mindset` | NEW copy, evidence-cited from the 4 dossiers (requirements → selection → structure → debugging → security → tradeoffs) | B |
| 06 | `#human` | NEW concise copy: bilingual native workflow, collaboration (PR review), continuous learning — **no manufactured traits** | B |
| 07 | `#next` | Hire Me, CV, LinkedIn, GitHub, email, Alexandria location — colophon | B→ink |

**Nav:** fixed masthead (paper, 1px ink rule) + chapter rail ≥1200px +
focus-trapped mobile sheet. **Persistent Hire Me** in masthead at all
breakpoints. **Dark-mode toggle removed** — paper is the world; the ink
inversion at Ch07 is the dark beat (decided in P2, recorded in report).

**Recruiter path (30s):** masthead Hire Me + CV → Ch01 stats → Ch04 cards
→ Ch07 contact. Technical reviewer path: Ch04 dossiers (architecture,
challenges, testing, GitHub links). Explorer path: full scroll narrative.

## 5. Signature 3D spec (World A)

- **Concept:** architectural signal system — layered graphite slabs, columns
  and beam lattice; teal edge-light; signal pulses traveling wire paths;
  states progress fragmented → assembled as the user scrolls Ch01.
- **Stack:** vanilla `three` in a single client component (`Hero3D`), loaded
  via `next/dynamic` `ssr:false` **after** hero text is painted. No R3F
  (one scene does not justify the runtime), no Blender (procedural geometry:
  `InstancedMesh`, `EdgesGeometry`, `LineSegments` — zero asset weight).
- **Camera:** choreographed dolly on load (2.4s expo), then pointer parallax
  (±1.5° yaw/pitch, lerped 0.06), then scroll-scrubbed pull-back into the
  paper transition.
- **Lighting:** 1 key directional (cool white), 2 rim (teal / electric blue),
  ambient 0.18, `FogExp2(#0B1017, 0.055)`. Emissive signal pulses via
  `MeshBasicMaterial` + additive line trails. No postprocessing.
- **Fallback ladder:** no WebGL → CSS radial-gradient + animated hairline
  grid (class `.hero-fallback`); `prefers-reduced-motion` → static composed
  frame, no pointer/scroll camera; low tier → DPR 1, half instance count.
- **Budget:** ≤100k tris, ≤30 draw calls, DPR ≤1.75 (≤1.25 mobile), rAF
  paused when offscreen (`IntersectionObserver`) and on `visibilitychange`.

## 6. Motion system (GSAP + ScrollTrigger)

- Reveals: `expo.out`, 0.55s, `y:14→0`, stagger 0.06 — settle, never bounce.
- Chapter openers: rule `scaleX 0→1` (0.7s), folio fade+slide, once.
- Margin notes: +0.15s delay, `x: ±14px` from margin side.
- Progress hairline: 3px red `scaleX` bound to scroll (kept from rebuild).
- Hero: pin ≤100vh, scrub camera + canvas→paper fade at exit.
- **Reduced motion:** `gsap.matchMedia` — all scrubs/pins skipped, content
  at final state; CSS `no-preference` gate for pure-CSS transitions.
- No-JS: hiding gated behind `.js` class; content readable without JS.

## 7. Performance budget (enforced, measured in P8)

| Metric | Budget |
|---|---|
| Initial JS (React+Next+app, before 3D/motion) | ≤ 90 KB gz |
| `three` + `gsap` | lazy, loaded post-LCP via `dynamic()` |
| LCP (mid-tier mobile, 4G) | ≤ 2.5 s |
| CLS | < 0.1 (next/font swap, reserved canvas box) |
| Canvas | DPR caps above, ≤100k tris, ≤30 draws, offscreen pause |
| Mobile tier | half instances, no pointer parallax (gyroscope-free), simplified lights |

## 8. i18n & SEO (carried forward unchanged)

Two root layouts (`(en)` / `ar`), full page load between locales, hreflang
both ways + x-default, canonical via `metadataBase`, JSON-LD Person, OG/Twitter
(portrait), `sitemap.ts`/`robots.ts` (`force-static`), basePath-aware
`withBase()` **only on raw `<a>/<img>`** — `next/link` applies basePath itself
(lesson: double-prefix bug already fixed at `fdb27cf`).

## 9. File architecture (ownership boundaries)

```
src/app/globals.css          World A+B tokens, type scale, chapters layer
src/app/(en)|ar/layout.tsx   fonts, metadata, JSON-LD (dark-mode code removed)
src/components/chapters/*    Ch01–Ch07 section components (per-locale via c)
src/components/three/Hero3D  the only three.js file
src/components/motion/*      GSAP helpers (Reveal, Stagger, chapter opener)
src/content/{types,en,ar}    extended: mindset + human + chapters meta
scripts/postbuild-fix.mjs    flatten Next Windows segment-prefetch files
```

**Agent rules:** one work package per file group; no two agents edit the
same file; integrator (main) owns `globals.css`, layouts, HomePage assembly.

## 10. QA gates (P8, must pass before P9)

`next build` · `eslint` · TypeScript · serve `out/` under basePath ·
1440/768/390 screenshots EN+AR · light+dark?→ paper only · keyboard tab order ·
reduced-motion (devtools emulation) · no-JS (JS disabled) · WebGL-blocked
fallback · Lighthouse (target ≥95/100/100 a11y/bp/seo) · `impeccable detect`
0 findings · regression: case routes, mailto, CV, locale switch, GitHub stats.
