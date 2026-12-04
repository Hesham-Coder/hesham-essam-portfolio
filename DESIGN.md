# DESIGN.md — The Field Journal

Visual design system for hesham-essam-portfolio (schema version 1).
Product truth lives in [PRODUCT.md](PRODUCT.md); the direction contract lives in
`.impeccable/surfaces/index-html.md`.

## 1. Direction

**World:** Field Journal — an authored, edited engineering notebook, printed.
The portfolio behaves like a published artifact (masthead, folios, chapters,
plates, marginalia), not a website *about* a developer.
**Mode:** Experience — the work leads from the first viewport.
**Anti-patterns refused:** dark developer template, gradient/glass cards,
skill bars, tag-cloud heroes, fake terminals, floating cards.
**Signature move:** bilingual Arabic/English margin notes that typeset
themselves into the right column as the reader scrolls.

## 2. Color

| Token | Value | Role |
|---|---|---|
| `--paper` | `#F2EFE6` | Page ground (warm paper, daylight) |
| `--paper-deep` | `#E9E4D6` | Recessed surfaces (plates) |
| `--ink` | `#16150F` | Primary text; inverted ground (colophon) |
| `--ink-soft` | `#4A473D` | Secondary text, captions (≥4.5:1 on paper) |
| `--rule` | `#C9C4B4` | Hairlines, borders (never as text on paper) |
| `--red` | `#B8431F` | Correction accent: current state, folios, CTAs (4.7:1 on paper) |
| `--red-deep` | `#963416` | Red text on `--paper-deep` and button hover (≥5.9:1) |
| `#E8825C` | — | Accent text on ink ground (colophon only, ≥6.7:1) |

Rules: no gray-on-cream text ever; red never sits on ink (use `#E8825C`);
focus rings are 2px `--red` at 3px offset; `::selection` is red on paper.

## 3. Typography

| Face | Use | Notes |
|---|---|---|
| Fraunces (400–900, italic) | Display: h1–h3, plates, drop cap | Editorial serif; italic reserved for accent phrases and plates |
| Archivo (400–700) | Body copy | 65–75ch measure (`--measure: 68ch`) |
| IBM Plex Mono (400/500) | Labels, folios, tags, metadata, CTAs | Uppercase labels tracked 0.1–0.18em |
| IBM Plex Sans Arabic (400/600) | Marginalia (`[dir="rtl"]`) | The bilingual signature |

- All fonts self-hosted WOFF2, unicode-range subsets, `font-display: swap`,
  Fraunces + Archivo latin subsets preloaded.
- Scale: `--step-1 … --step-4` via clamp(); display caps at ~5.4rem;
  tracking floor −0.04em; headings `text-wrap: balance`.
- Functional text floor: **11px** (0.7rem) everywhere, no exceptions.

## 4. Layout

- Max width 1440px; gutter `clamp(1.25rem, 4vw, 3.5rem)`.
- Desktop ≥1024: `.spread` = main column + 15rem margin-note column.
- Fixed masthead 4.25rem; `main > section[id]` carries
  `scroll-margin-top: calc(header + 0.75rem)`.
- Breakpoints are compositional, not just stacked:
  - **≥1200** — chapter rail (right edge) + desktop nav
  - **1024–1199** — desktop nav, no rail
  - **900–1023** — masthead meta visible, hamburger nav
  - **<900** — margin notes inline after their anchor; ledger 2-up; sheet nav
  - **≤720 height** — opening compresses so the primary CTA stays above fold
- Grid backgrounds appear only on project plates (measurement surfaces).

## 5. Components

- **Masthead** — fixed, paper ground, 1px ink bottom rule; logo (Fraunces),
  issue meta (mono), chapter nav; hamburger <1024 opens the chapter sheet.
- **Chapter sheet** (mobile nav) — full-screen paper overlay, focus-trapped,
  Escape closes, focus returns to the button, body scroll locked,
  "You're here · NN Chapter" locator; current chapter in red.
- **Chapter openers** — 1px ink rule, red folio (`Chapter 04 · Selected Work`),
  mono note right.
- **Ledger** — the confirmed stats set as a ruled journal table (2/4 columns).
- **Plate** — typographic project stand-in: paper-deep, ink border, measurement
  grid, rotated "Live/Team build" stamp, domain line, stack tags. Replaces
  fake screenshots; no stock imagery anywhere.
- **Dossier** — case-study rows (Problem / Role / Architecture / Challenges /
  Solution / Outcome / Tech) as ruled key-value table.
- **Tags** — 1px rule border, 2px radius, mono 0.7rem, tracking ≤0.04em;
  `tag--key` red. Never pills, never percentages.
- **Colophon** (Ch07) — full ink inversion; channels as ruled rows with
  hover slide; double-rule closing line.
- **Buttons** — red filled / ink ghost, 1px ink border, 2px radius,
  hard `3px 4px 0` offset shadow on hover (paper shadow on ink ground).

## 6. Motion

- Intent: pages *settle* like paper, never bounce. Ease `cubic-bezier(.16,1,.3,1)`,
  0.55s reveals; margin notes +0.15s delay, slide 14px from the margin.
- System: IntersectionObserver adds `.in`; CSS transitions only — no GSAP
  (nothing here needed it).
- **Reduced motion:** every hiding rule is nested under
  `@media (prefers-reduced-motion: no-preference)`; JS adds `.in` immediately
  and skips the observer; `scroll-behavior: auto`; sheet transitions off.
  Verified by headless render with `--force-prefers-reduced-motion=reduce`.
- No-JS: `.js` class gates all hiding — content is fully readable without JS.
- Progress hairline (3px red, `scaleX`) + aria-valuenow mirror reading depth.

## 7. Accessibility (WCAG 2.1 AA, verified)

- Lighthouse over HTTP: **Accessibility 100 · Best Practices 100 · SEO 100**.
- `impeccable detect`: **0 quality findings** (contrast, text-size, tracking).
- Skip link first in tab order; `:focus-visible` rings red on paper / paper on ink.
- Keyboard: verified tab sequence (skip → logo → menu → content), sheet
  focus trap + Escape + focus return.
- Semantics: one h1, ordered h2/h3, `aria-current` on nav/rail/sheet,
  `role="img"` labels on plates, lang/dir on Arabic blocks, `aria-label` on icon buttons.

## 8. Content & SEO

- Canonical + OG + Twitter → `hesham-coder.github.io/hesham-essam-portfolio/`,
  OG image = `portrait.jpg`; JSON-LD `Person`; `robots.txt` + `sitemap.xml`.
- Facts only from the CV; three permitted numeric facts (43/81, 165, 11) plus
  user-confirmed hero stats; LinkedIn `hesham-essam-dev` everywhere;
  `resume.pdf` external (was inline base64 ×2); honest `mailto:` contact —
  no forms, no fake "message sent".
