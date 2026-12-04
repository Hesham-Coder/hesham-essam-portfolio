---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface brief — hesham-essam-portfolio (single-page portfolio)

## Scope and visitor mode
Single-page personal developer portfolio, mode **Experience** (the work leads from the first viewport). Seven-chapter scroll narrative: #intro, #origin, #mindset, #work, #craft, #beyond, #next. Audience: recruiters + clients + developers (user-confirmed, equal weight). Success action: contact initiated (email or LinkedIn).

## Audience, job, action, proof, constraints
- Job: judge Hesham Essam's engineering credibility in ~2 minutes, then reach out.
- Proof: three verified case studies (SATT, Comprehensive Cancer Center, CareLink), two verified roles, B.Sc. Information Systems, verified skill inventory.
- Constraints: zero-build static HTML/CSS/JS on GitHub Pages; GSAP via CDN allowed; no contact form backend (honest mailto/links only); `resume.pdf` external file; WCAG 2.1 AA; `prefers-reduced-motion`; no fabricated claims; hero stats kept verbatim per user; LinkedIn = hesham-essam-dev everywhere.

## Direction contract

### THESIS
The portfolio is a printed engineering journal — an authored, edited artifact — not a website ABOUT a developer. It refuses the category-default dark developer template (glow cards, gradient hero, tag clouds): credibility comes from editorial typography, folio structure, and marginalia, with the bilingual Arabic/English margin as the one move no template can produce.

### OWN-WORLD
Field Journal: warm paper ground `#F2EFE6`, ink `#16150F`, oxidized correction-red accent `#B8431F`, rule-gray `#C9C4B4`, secondary ink `#4A473D`. Display face Fraunces (variable, opsz/WONK), body Archivo, captions/labels IBM Plex Mono (all SIL OFL); Arabic marginalia in IBM Plex Sans Arabic. Components: hairline rules instead of cards, contents-index rows instead of grids, footnote-style margin notes, stamped/ruled section openers. Light scene (paper under daylight) — chosen from the use scene, not category.

### STORY
Visitor understands: who Hesham is (Ch01), where he started (Ch02), how he thinks (Ch03), what he has shipped — the proof, led by three case studies (Ch04), what he works with (Ch05), who he is beyond the code (Ch06), and how to reach him (Ch07). Believes he is an authored, precise engineer. Acts: email or LinkedIn.

### FIRST VIEWPORT
Full-bleed paper spread: masthead rule with `HESHAM ESSAM — FIELD NOTES` and issue meta (Alexandria, Egypt · Vol. 2026) in mono; headline "Turning Complex Problems Into Thoughtful Digital Solutions." set large in Fraunces across the measure; short personal statement beneath; primary action "Explore My Work" (red, ruled box) + secondary "Let's Connect" (underline link); folio `01 / INTRODUCTION` bottom-left; Arabic marginalia fragment in the right margin. Distinctive visual element: a ruled engineering-grid margin column with the bilingual annotation — no photo-first hero.

### FORM
seed: none (pinned) — pinned by the user-approved brief: Concept A "The Field Journal" (editorial print world) with the master brief's Chapter 01 opening screen ("Turning Complex Problems Into Thoughtful Digital Solutions.", name, positioning, statement, Explore My Work + Let's Connect CTAs, engineering/problem-solving visual element).

### FINISH
unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

## Memorable moment
The bilingual margin: as the reader scrolls, Arabic annotations and footnotes typeset themselves into the right margin beside their English anchors — the page reads like a real edited manuscript written by someone who works across two languages.

## Unresolved decisions
- Project screenshots: no real screenshots exist in the repo; use authored editorial plate treatments (typographic project plates) rather than fake UI mockups, or capture live sites at build time if reachable.
- Whether to self-host fonts (better CWV) vs Google Fonts CDN — decide at build; self-host preferred.
