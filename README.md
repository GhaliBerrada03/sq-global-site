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

