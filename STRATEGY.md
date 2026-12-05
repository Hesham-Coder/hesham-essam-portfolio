# STRATEGY.md — Portfolio system: "SIGNAL"

> Rebuilt 2026-12 as a Next.js + Tailwind + Framer Motion static site.
> Supersedes the Field Journal edition (preserved in git history: `14d1961`, `fbfc794`, `172d6e4`).

## 1. Positioning & branding direction

**One-line brand:** *The bilingual full-stack developer who ships production systems end-to-end.*

Derived from the CV, not invented:

- 4 production systems with live URLs (satt-eg.org, waleedarafat.org, caper-egypt.org, GitHub)
- Bilingual Arabic/English + RTL is a real, rare, verifiable differentiator — most candidates have one locale
- Full ownership evidence: sole developer on Cancer Center (165 commits) and CAPER (254 tests); leading contributor on CareLink (43/81)
- Security + testing discipline across every project (JWT, RLS, CSRF, Jest/Playwright/pytest)
- B.Sc. Information Systems + C1 English + Agile team experience

**Personality signals from CV:** evidence-first, documentation-minded, calm senior trajectory from intern → owning entire systems in 2 years.

**Positioning in the market:** mid-level full-stack with senior-shaped ownership habits; ideal for teams needing bilingual product work and for clients needing end-to-end delivery.

## 2. Visual identity — why this look

Design brief: premium, modern, minimal-but-powerful, futuristic, recruiter-legible, and **explicitly not generic** (no purple AI gradients, no glassmorphism, no fake 3D).

**Direction: "Control Room" — precision-instrument dark editorial.**

| Decision | Reasoning |
|---|---|
| Near-black cool canvas `#0A0A0C` (dark) / warm off-white `#FAFAF8` (light) | Dark reads "engineering tooling" (Linear, Vercel, Stripe docs) = senior-engineer signal; warm light mode keeps humanity and nods to the old paper journal. |
| Single accent: **ember orange `#FF5A1F`** | Deliberately not blue/purple (the AI-portfolio cliché). Warm signal on cold neutral is memorable; used surgically (indices, live dots, hovers, focus rings, key stats) so it stays a signal, not decoration. |
| **Geist + Geist Mono** (self-hosted via next/font) | Geist is the typographic voice of the modern Next.js ecosystem — engineered, tight, confident; Mono carries all metadata/labels/stats giving the "instrument panel" texture. Avoids Inter-generic. |
| **IBM Plex Sans Arabic** | Technical Arabic companion to Geist; keeps the bilingual promise honest in both scripts. |
| **Dual-script watermark** (signature) | The Arabic name هشام عصام sits ghosted behind the English hero (and the reverse on /ar). This is the memorable hook: it makes his rarest asset — genuine bilingualism — visible in the first screen, and no competitor can copy it truthfully. |
| Hairline structure: 1px borders, mono section indices (`01 / ABOUT`), grid rules | Structure communicates rigor. Density done with restraint = "someone who orders systems". |
| Motion: short (180–450ms), expo-out curves, staggered reveals, count-up stats, scroll-progress hairline | Precision, not float. Everything honors `prefers-reduced-motion`. |
| Dark/light toggle | Required by brief; class strategy + inline no-flash script; system-aware default. |

**Deliberately rejected** (per "do NOT make generic"): skill percentage bars (fake precision — replaced by evidence chips naming the project where each skill shipped), glassmorphism, gradient hero blobs, testimonial quotes we don't have, fake blog posts, inflated seniority claims.

## 3. Typography system

- Display: Geist 600/700, tracking `-0.03em` to `-0.045em`, fluid `clamp()` scale (hero up to ~7.5rem desktop)
- Body: Geist 400/500, 16–18px, measure ≤ 68ch
- Mono (Geist Mono): 11–13px, uppercase + `0.12em` tracking for labels/eyebrows; tabular numerals for stats
- Arabic: IBM Plex Sans Arabic 400/500/600/700; `dir="rtl"` layout mirror; no tracking on Arabic; Arabic line-height ≥ 1.75
- Hierarchy rule: every section = mono index + display title + ≤ 2-line lede.

## 4. Layout structure & UX strategy

Page = one scroll narrative (home) + 4 case-study detail routes per locale.

**Section order = the recruiter scan path (mirrors the CV an ATS parses):**

1. **Hero (5-second test)** — name, role, one-sentence value prop, availability dot, 4 proof stats, dual CTAs (View work / Download CV). A recruiter must understand the offer in one screen.
2. **Live systems strip** — 4 real production domains as social proof above the fold+ (truthful "logo wall" without fake logos).
3. **About** — fit check: who, how he works, education, languages.
4. **Skills** — grouped capability matrix, every group carries *evidence chips* (project where it shipped).
5. **Experience** — reverse-chron: Geek-Creation → App-Soft → Education (ATS order).
6. **Projects** — 4 detailed case cards → detail pages (Context → Challenge → Decisions → Stack → Result). The core evidence layer.
7. **Certifications** — Coursera / Nile University / W3Schools.
8. **Services** — what a client can buy (bilingual builds, full-stack delivery, frontend systems, perf/a11y).
9. **GitHub** — real public stats fetched at build time (no fabricated numbers; section degrades gracefully).
10. **Testimonials** — honest designed placeholder: "references on request" (no invented quotes).
11. **Writing** — honest placeholder (no invented posts).
12. **Contact** — mailto-composer form + direct channels + resume download (conversion point).
13. **Footer** — nav, socials, theme/lang switches, colophon.

**Why this order:** identity → proof → fit → capability → history → deep evidence → signals → offer → live data → social-proof placeholders → conversion. Recruiters scan 1–6 in 30 seconds; clients read 6–8; everyone can convert at 12.

## 5. Hiring psychology triggers

- **Proof before claims** — live URLs and commit counts precede adjectives.
- **Specificity = credibility** — "seven-entity Prisma schema" beats "experienced in databases".
- **Scarcity signal** — availability dot + bilingual offer is the wedge.
- **Low-friction CTAs** — CV download visible in hero and navbar; contact form composes a real email.
- **Honesty as trust** — placeholders are visibly honest; nothing invented; ATS-visible real text (no text-in-images).

## 6. Technical architecture

- **Next.js 16 App Router, static export** (`output: 'export'`, `trailingSlash`) → still deploys on GitHub Pages (workflow included). `cacheComponents`/`partialPrefetching` disabled (unsupported with export per Next 16 docs).
- **i18n without middleware** (unsupported in export): `/` = EN, `/ar/` = AR, shared typed content layer `src/content/{en,ar}.ts`, `hreflang` alternates both ways, `lang`/`dir` set per route.
- **Tailwind CSS 4** (`@theme` tokens in globals.css), **Framer Motion** for choreography, CSS transitions for micro-states.
- **SEO:** metadata API, canonical, hreflang, JSON-LD (`Person`, `WebSite`), `sitemap.ts`, `robots.ts`, OG image via `opengraph-image.tsx`.
- **Performance:** next/font self-hosting (no external font requests), no client fetches except optional GitHub widget (build-time fetch), unoptimized-but-already-small images, route-level code splitting, `prefers-reduced-motion` everywhere.
- **Accessibility:** WCAG 2.1 AA target — landmarks, skip link, visible ember focus rings, labelled form, 4.5:1 contrast checks, keyboard-complete nav, reduced-motion.
- **Contact:** client-side mailto composer (zero backend, zero fake success states). Endpoint swap documented in README.

## 7. ATS / HR optimization

- Content mirrors resume sections and keywords (skills lists verbatim from CV where natural)
- All copy is real selectable HTML text; JSON-LD exposes the same facts
- `resume.pdf` linked with clear label; downloadable from hero, navbar, contact
- Clean heading hierarchy (one h1 per page), descriptive titles/meta per route
