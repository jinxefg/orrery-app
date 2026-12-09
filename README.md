# Orrery ✦

Your cosmic command center — a single daily home base for the moving parts of
life: **agenda · tasks · finances (light) · goals · notes & links**. Named for
the clockwork model of the heavens: a dashboard of orbiting things.

Local-first **PWA** — data lives on your device (IndexedDB), works offline, and
installs to phone + desktop. One build, every surface, $0 hosting on GitHub Pages.

## Status — M0 (shell + theme)

This is the **M0** scaffold: the full app shell, the "Ethereal" theme, the
starfield, and the local data layer. It ships populated with **clearly-flagged
sample data** so the design reads at a glance; tap **"clear it"** in the footer
to wipe the samples and start with a blank sky.

What's here:

- React + Vite PWA — installable, offline shell (service worker precache via `vite-plugin-pwa`).
- Ethereal theme tokens (`src/styles/tokens.css`) ported 1:1 from the signed-off mockup — nebula pink primary, moonlight periwinkle secondary, star-gold streaks, lilac orbits.
- Animated starfield + nebula glows (`src/components/Starfield.jsx`).
- IndexedDB store with the full schema for every module (`src/db/store.js`) — M1+ just read/write it.
- All six module cards rendered from the store: Agenda, Tasks, Finances (masked by default, eye toggle), short-term Goal constellation, Long-term orbit, Notes & links.

What's next (not in M0):

- **M1** — Agenda + Tasks real CRUD (the `+ Add` flow).
- **M2** — Goals + Finances editing; 1099 income log + manual tax set-aside.
- **M3** — Notes & links editing + polish (install prompt, empty states).
- **M4+** — integrations: ICS / Google Calendar, then optional Supabase sync.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # -> dist/
npm run preview    # preview the production build locally
```

> Note: `vite preview` can 404 the module script in some headless/CORS setups —
> that's a quirk of the preview dev-server only. On a plain static host
> (GitHub Pages) the build serves correctly. To test like production, serve
> `dist/` from any static file server under the `/orrery-app/` path.

## Deploy — GitHub Pages

The app is built with `base: '/orrery-app/'`, so it serves at
**https://jinxefg.github.io/orrery-app/**.

GitHub Pages doesn't run the Vite build itself, so deployment needs a build step.
A GitHub Actions workflow is included at `.github/workflows/deploy.yml` — once
Pages is enabled for this repo (**Settings → Pages → Build and deployment →
Source: GitHub Actions**), every push to `main` builds and publishes `dist/`.

If the workflow file isn't present (adding it needs a token with Workflows
permission), paste it from the PR description or add it via the GitHub UI.

## Theme source of truth

The palette and layout are a faithful port of the mockup Allysa signed off on
(2026-12-09). The canonical tokens live in `src/styles/tokens.css`; the concept
and palette rationale live in Astraea's tree at `projects/life-dashboard/`.
