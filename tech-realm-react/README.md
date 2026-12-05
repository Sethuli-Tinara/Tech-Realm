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

Team photos are intentional placeholders. The contact form prepares an email draft to `inquiries@techrealm.lk`. The waitlist submits directly to `/api/waitlist` and saves names, normalized email addresses, signup dates and launch-invitation consent in Neon PostgreSQL. Career guidance and logic examples are illustrative. Fonts are bundled locally.

## Waitlist database

Connect the Vercel project's Neon integration with the private `DATABASE_URL` environment variable. Keep the root directory set to `tech-realm-react`. Never put the connection string in a `VITE_` variable or commit it to Git.

The server creates `waitlist_signups` and `waitlist_rate_limits` on its first request, using idempotent schema initialization. An email address can appear only once; repeated submissions return the same success response and do not overwrite an existing subscriber's name or consent. The API validates names, email addresses and explicit consent, rejects cross-origin browser requests, includes a honeypot and limits each hashed network identifier to ten attempts per ten-minute window. Rate-limit rows older than one day are removed during subsequent signups. Errors never return private connection details.

Use Neon’s dashboard/table editor to view `waitlist_signups`. For launch invitations, select rows where `unsubscribed_at IS NULL AND launch_email_sent_at IS NULL`. Send through an email service that supports unsubscribe links, then record successful delivery in `launch_email_sent_at`. This change collects signups only; it does not send emails or create platform login accounts. Removal requests are handled through `inquiries@techrealm.lk`.

For local full-stack development, copy `.env.example` to `.env.local`, configure a development Neon branch, and run `vercel dev`. `npm run dev` and `npm run preview` serve the frontend only; they do not run Vercel API functions. `npm test` checks the UI and API validation without contacting production.

## Hosting yourself

To deploy on Vercel, import this folder, select Vite, use `npm run build` and output directory `dist`. `vercel.json` is included. The `api/` directory deploys the waitlist function alongside the frontend. A static-only host can serve `dist`, but cannot save waitlist registrations without a separately configured backend. Serve the build over HTTP, not as a file URL.
