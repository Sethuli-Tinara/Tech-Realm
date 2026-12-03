# Tech Realm — React source

A React + Vite implementation of the Tech Realm landing page, with reusable JSX sections, React state for controls and demos, GSAP scroll transitions, and lazy-loaded Three.js artwork.

## Run locally

Install Node.js 22.12+ (Node 24 recommended), then run:

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. For a production build:

```sh
npm run build
npm run preview
```

`npm test` runs the interaction checks. `npm run format` formats the source.

## Project structure

- `src/App.jsx`: section composition and navigation.
- `src/components/`: hero, phone, house journey, team, partners, forms, theme switch and demos.
- `src/hooks/useExperienceMotion.js`: animation lifecycle and lazy scene loading, with unmount cleanup for React Strict Mode.
- `src/motion/scroll-story.js`: compact floating-panel-to-phone scroll sequence and pinned house construction.
- `src/motion/pathways.js`, `house.js`, `scene.js`: Three.js scenes.
- `src/data/content.js`: module labels and sample demo content.
- `public/assets/`: supplied brand and partner logos, plus static artwork fallback.
- `src/*.css`: responsive layout, light/dark themes and transitions.

## Animation tuning

The phone sequence uses about 560–900px of pinned scrolling on desktop and 420–680px on mobile, depending on viewport height. Its scrub value is 0.22 seconds. The phone is centered, scales to the available viewport, and faces forward before the handoff. The house stays pinned while building and holds the finished state before release. Reduced-motion users see static scenes. Native View Transitions animate theme and menu changes where supported; scroll reveals work independently.

## Preview limitations

Team photos are intentional placeholders. Forms prepare a draft to `inquiries@techrealm.lk` in the visitor's email app; they do not submit messages or register users on a server. Career guidance and logic examples are illustrative. No API keys or environment variables are required. Fonts are bundled locally; SF Pro is used through the system font stack where installed.

## Hosting yourself

No deployment was created. To deploy on Vercel, import this folder, select Vite, use `npm run build` and output directory `dist`. `vercel.json` is included. You can also upload `dist` to any static host. The Vite build must be served over HTTP, not opened as a file URL.
