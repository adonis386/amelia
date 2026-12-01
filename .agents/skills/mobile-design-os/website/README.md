# Mobile Design OS Website

Desktop-first product website for introducing the Mobile Design OS skill suite and showing four application scenarios: commerce, diary, fitness tracking, and a personal workspace.

## Run locally

```bash
npm install
npm run dev
```

## Build for hosting

```bash
npm run build
```

The production output is written to `dist/`. The site is a static Vite build and can be hosted on any static hosting service.

## Case assets

Case images live in `public/cases/`. Their sources and generation notes are recorded in `public/cases/asset-manifest.md`.

## Release boundary

The website reflects the repository status as of August 7, 2026: an MIT-licensed public preview with 12 composable skills and 57 passing regression tests. Independent blind-run, physical-device, accessibility, and production-app evidence remain explicitly incomplete.
