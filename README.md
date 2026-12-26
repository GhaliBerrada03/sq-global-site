# SQ Global Équipement

Corporate portfolio website for SQ Global Équipement, a construction and equipment company based in Marrakech.

## Technology

- Next.js 15
- React 19
- App Router
- Tailwind CSS
- TypeScript / TSX
- `next-themes` for the system-aware, persistent light/dark theme
- French and English interface with a saved language preference

## Start locally

Requirements:

- Node.js 18.18 or newer
- npm

From a fresh clone:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available commands

```bash
npm run dev
npm run build
npm run start
```

- `npm run dev` starts the development server.
- `npm run build` creates a production build.
- `npm run start` serves the production build.

## Project structure

```text
app/
  components/       Reusable React interface components
  data/             Shared portfolio content and project data
  lib/              Small utilities shared across the app
  expertises/       Expertises page
  projets/          Projects portfolio page
  processus/        Project process page
  contact/          Contact page
  layout.tsx        Global page layout and metadata
  page.tsx          Homepage
  globals.css       Tailwind import and brand theme tokens
public/
  images/           Logos and portfolio photographs
  videos/           Website presentation video
```


## Redesign (December 2026)

Full visual redesign built around the logo in `public/images/logo-transparent.png`.
The palette was sampled from the logo pixels:

- Navy `#162743` — dominant color of "GLOBAL ÉQUIPEMENT", the rules and the tagline
  (deep shade `#0d1a2e` for dark bands)
- Burgundy `#651c24` — dominant color of the serif "SQ" monogram
  (deep `#4a1219`, soft `#d9a7ad` for text on navy)
- Warm stone neutrals — ivory `#f7f2e9`, sand `#ece2d2`, line `#d9cbb6`

Design idea: architectural editorial. Elegant serif display type (Georgia / Times
system stack, echoing the "SQ" monogram and the italic logo tagline) mixed with
strong uppercase sans labels (echoing "GLOBAL ÉQUIPEMENT"), italic burgundy accent
words, square corners, thin rules and numbered sections. Full-bleed photographic
hero with the logo tagline and a facts strip (5 expertises, 17 projects, 360°,
Marrakech), a burgundy trades marquee, alternating numbered expertise rows,
sharp project grid with the featured villa journey, a timeline process section,
and a navy-to-burgundy contact closing section. All content, routes, FR/EN copy,
filters, lightbox, carousel, video and theme/language toggles are preserved.

Run it the same way as before: `npm install`, then `npm run dev`
(or `npm run build` + `npm run start` for production).

### Motion + journey update

Scroll animations (no library): one-way IntersectionObserver reveals
(`data-reveal` variants in `app/globals.css`, driven by
`app/components/ScrollEffects.tsx`) — fade/rise for sections and cards with
stagger, clip-path image reveals, burgundy eyebrow/timeline rules drawing in,
subtle parallax on the hero photo and contact monogram, and count-up hero
stats (05 / 17 / 360°). Content is visible by default: the reveal hiding is
only enabled by an inline script when JS runs and `prefers-reduced-motion`
is off, and revealed elements never hide again.

Featured journey rebuilt: cinematic crossfade stage with slow Ken Burns,
ivory step panel with oversized serif numeral, and a clickable thumbnail
timeline rail of all 11 stages (numbered, labelled, progress fill, completed
checks, auto-scrolls on mobile). Autoplay/pause, hover pause, swipe,
prev/next, arrow keys, zoom lightbox and FR/EN copy are preserved.
