# SQ Global Équipement

Corporate website for SQ Global Équipement, a construction and equipment company
based in Marrakech. Front end only: no backend, no database.

## Technology

- Next.js 15 (App Router), React 19, TypeScript (strict)
- Tailwind CSS 4
- GSAP (ScrollTrigger) for motion, three.js for the 3D build story
- `next-themes` for the system-aware light/dark theme
- French and English, each at its own URL

## Start locally

Requirements: Node.js 18.18 or newer, npm.

```bash
npm install
npm run dev     # development server (slow by design: compiles pages on demand)
npm run build   # production build
npm run start   # serve the production build
```

Open [http://localhost:3000](http://localhost:3000).

To judge real speed, use the production build, not `npm run dev`. To run one next to
a dev server without both writing to `.next`:

```bash
NEXT_DIST_DIR=.next-prod npm run build
NEXT_DIST_DIR=.next-prod npx next start -p 3124
```

## Configuration

Set `NEXT_PUBLIC_SITE_URL` to the public domain (for example `https://www.example.ma`)
in production. It is used for canonical URLs, hreflang links, the sitemap and the
social sharing image. On Vercel the production domain is picked up automatically;
otherwise it falls back to `http://localhost:3000`.

## Project structure

```text
middleware.ts       Language routing: /… French (default), /en/… English
app/
  [lang]/           All pages, rendered per language (fr, en)
    layout.tsx      Root layout, business structured data, providers
    page.tsx        Home
    expertises/ projets/ processus/ contact/
  components/       Interface components
    build/          Procedural three.js villa used by BuildStory
  data/
    site.ts         Content: company, expertises, projects, villa stages (FR + EN)
    messages.ts     Interface text (FR + EN)
    reach.ts        Contact-flow text: navbar, hero, contact page, quick actions
  lib/              i18n, page metadata, site URL, contact links, formatting
  sitemap.ts        sitemap.xml with hreflang alternates
  robots.ts         robots.txt
  globals.css       Tailwind import, brand tokens, motion CSS
public/
  images/           Logo marks, project photos, og-cover.jpg (social sharing)
  videos/           Presentation video
```

## Content editing

- Projects, expertises and the featured villa stages live in `app/data/site.ts`;
  each entry holds its French and English text together. To add a project, add one
  entry (its `id` is the image name in `public/images/`, plus the image size).
- Interface wording lives in `app/data/messages.ts` and `app/data/reach.ts`.
- Contact links are built in `app/lib/contact.ts`; the WhatsApp/primary line is the
  first number in `COMPANY.phone`.

## Design

Palette sampled from the logo: navy `#162743` (deep `#0d1a2e`), burgundy `#651c24`
(deep `#4a1219`, soft `#d9a7ad`) and warm stone neutrals (ivory `#f7f2e9`, sand
`#ece2d2`, line `#d9cbb6`). Serif display type with uppercase sans labels, square
corners, thin rules and numbered sections. The navbar uses cleaned, transparent logo
marks (`logo-mark-light.png` / `logo-mark-dark.png`).

## How the main pieces work

- **Hero**: one promise, one reassurance and one main action ("Recevoir mon devis ·
  sans engagement"), plus three proof points. On the right, `HeroTimelapse.tsx` plays
  five real photos of the featured villa, from fresh slab to finished house, in about
  5 s, ending on the delivered villa with a replay button. Frames only show once
  loaded. The entrance is pure CSS (starts on first paint).
- **Build story** (`BuildStory.tsx` + `build/villaScene.ts`): a pinned section where a
  procedural three.js villa builds itself across the 11 construction stages as you
  scroll, next to the real photo of each stage. three.js is fetched and the scene built
  during browser idle time after load; shaders compile asynchronously.
- **Reaching out**: floating navbar with phone number and quote button; full-screen
  mobile menu with WhatsApp/call; `/contact` page with one-tap channels and a request
  form that only *composes* a message and hands it to WhatsApp or the visitor's mail
  app; a bottom action bar on phones and a floating WhatsApp button on desktop
  (`QuickActions.tsx`).
- **Motion**: `ScrollEffects.tsx` reveals `data-reveal` elements once; `MotionEffects.tsx`
  adds `data-tilt` pointer tilt and `data-depth` scroll entrances.
- **Speed**: the video loads only when scrolled near, three.js only after first load,
  no continuous animations or backdrop blurs, and page changes jump straight to the top
  (`data-scroll-behavior="smooth"` on `<html>`).
- Everything respects `prefers-reduced-motion`, and content is visible without
  JavaScript.
