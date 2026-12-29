# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Giuseppe Bellamacina's personal portfolio: a single-page SvelteKit site told as one trip through space, statically prerendered and deployed to Vercel. The visual rules are in `DESIGN.md`: read it before changing how anything looks.

## Commands

Package manager is **Bun** (preferred; `.npmrc` has `engine-strict=true`).

```bash
bun install
bun run dev            # http://localhost:5173
bun run build
bun run preview
bun run check           # svelte-kit sync + svelte-check (type checking)
bun run check:watch
bun run format          # prettier --write .
bun run format:check
```

There is no test suite/runner in this project — `bun run check` (types) and `bun run format:check` are the main verification commands (plus `bun scripts/check-timeline.ts` after touching `experience/timeline.ts`, `bun scripts/check-flight.ts` after touching `mascot/physics.ts`, `bun scripts/check-words.ts` after touching `mascot/words.ts` and `bun scripts/check-chatter.ts` after touching `mascot/chatter.ts`, `bun scripts/check-journey.ts` after touching `space/journey.ts`, `bun scripts/check-carry.ts` after touching `mascot/carry.ts`), mirrored exactly in `.github/workflows/check.yml` (runs on PRs and pushes to `main`: `check`, `format:check`, `build`). Deploy is not done via GitHub Actions — Vercel deploys automatically on push to `main`.

### Asset scripts

```bash
bun scripts/optimize-assets.mjs                    # dry-run report (default)
bun scripts/optimize-assets.mjs --apply
bun scripts/optimize-assets.mjs --apply --icons
bun scripts/optimize-assets.mjs --apply --projects
bun scripts/optimize-assets.mjs --apply --profile
bun scripts/optimize-assets.mjs --apply --max-size 256
bun scripts/optimize-assets.mjs --apply --to-webp
bun scripts/optimize-assets.mjs --apply --to-webp --projects

bun scripts/gen-favicon.mjs           # regenerate static/favicon.ico from the SVG favicon
bun scripts/subset-fontawesome.mjs    # regenerate the self-hosted Font Awesome subset
```

**Always re-run `bun scripts/subset-fontawesome.mjs` after adding a new Font Awesome icon/class** — icons are self-hosted as a generated WOFF2 subset (`static/fonts/`, `static/fa-subset.css`) built with `fontkit`/`subset-font`/`harfbuzzjs`, not loaded from a CDN, so unsubsetted icons silently don't render.

## Architecture

### Single-page structure

The whole site is one route: `src/routes/+page.svelte` mounts the sky (`Sky`), the `Navbar`, every section (`Hero`, `About`, `Experience`, `Projects`, `Skills`, `Contact`) and what floats over them (`TerminalDock`, `TuriFx`, `Mascot`). `src/routes/+layout.ts` sets `prerender = true` — the whole app builds to static HTML (via `adapter-vercel`, `nodejs22.x` runtime only for what can't prerender, e.g. `sitemap.xml/+server.ts`).

Each section lives in `src/lib/components/<name>/` with its own `<Name>.svelte`, `<name>.css`, and colocated logic/data modules (e.g. `hero/typingEffect.ts`, `hero/heroData.ts`). Keep new component logic and data inside that component's folder rather than a shared/global location; put static content in a `*Data.ts` file next to the component.

### i18n

`src/lib/i18n/index.ts` is a hand-rolled i18n layer, not a library: a `lang` Svelte store (`'en' | 'it'`) and a derived `t` store over a single `translations` object with parallel `en`/`it` key blocks. The site is fully prerendered (no per-request SSR), so the static HTML always ships English; on the client, `lang`'s initial value is computed eagerly from `localStorage`/`navigator.language` (mirrors `seasonStore`'s `calendarSeason()`/`timeOfDayStore`'s `computeTimeOfDay()`) so hydration renders straight into the right language in one pass instead of flashing English and then flipping every string on the page once `onMount` fires. `initLang()` (called from `+layout.svelte`'s `onMount`) then subscribes to persist future changes to `localStorage` and keep `<html lang>` in sync. **Any new user-facing string needs a key added to both the `en` and `it` blocks** — there's no fallback/missing-key mechanism.

### Seasonal theme system

`src/lib/stores/seasonStore.ts` holds a `currentSeason` store (`'default' | 'snow' | 'summer' | 'newyear'`). The root layout applies it as a `season-*` class on `<body>` via `$effect`; `src/app.css` redefines the same CSS custom properties (`--primary-color`, `--neon-*`, `--bg-*`, etc.) per season class. The store re-reads the calendar every minute (`initSeason`), unless a theme was picked by hand; the dates live in `seasonStore.ts` and in the inline script of `app.html`, nowhere else. Real seasons are date-driven (Snow: Dec 1–30 & Jan 2–6; Summer: Jun–Aug; New Year: Dec 31–Jan 1); the terminal's `theme` command can also force a season temporarily by calling `setSeason`/`resetSeason` directly, bypassing the calendar logic.

### Terminal

`src/lib/components/terminal/commands.ts` is a command registry: each command is a pure `CommandHandler` over a `CommandContext` (history/input operations are injected, not owned by the handler). A handler returns `HistoryEntry[]` for a synchronous result, or `'async'` when it drives output itself over time via `ctx.pushLine(s)`/`ctx.lockInput` (see `playRandomSong` for the pattern: lock input, push lines with delays, unlock, refocus). Command data (projects, songs, bio) lives in `terminalData.ts`.

The panel is `TerminalDock.svelte`; `dock.ts` holds whether it is on screen. By itself it opens beside the bio on windows ≥1100px; opening or closing it by hand (`askTerminal`/`closeDock`) wins until the next choice. Below 1100px it is full screen and only opens on request. `Mascot.svelte` reads the panel's box and glides Turi onto its top edge: never move the mascot with CSS, only through `baseAnchor()`; when that place changes he flies there (`planFlight` in `physics.ts`).

In the `snow` season, snow piles on the panel (`dockSnow`): the owner's `seasonal-decor` library, pinned to a commit and loaded only when it falls. Never on phones (it needs ≥1100px) nor with reduced motion. Turi and his words then keep off the panel and all that is above it (`baseAnchor`): in About he stands between the bio and the panel, at the title's height, in the room `about.css` leaves.

The place of his bubble is chosen by `findSpot` (`mascot/words.ts`, pure): the nearest one that covers neither the bots, nor the terminal, nor the texts listed in `TEXTS` (`Mascot.svelte`). **A new text he may stand next to goes in that list**; no per-section exceptions.

### The sky (`src/lib/components/space/`)

One fixed canvas (WebGPU through vgpu, or WebGL2) behind the whole page. `journey.ts` turns the scroll into "leaving section N, this far to the next"; `scene.ts` says where the camera is and what is around it, one place per section; `engine.ts` draws it (stars → gas → suns, planets and black hole → bloom → tone map).

- Colours come only from the theme (`--galaxy-c1..12`, `--bg-dark`), re-read when `<body>`'s class or style changes. A new place must use them too.
- The black hole is an object of the scene, seen from afar at the end of Skills. Its light paths are traced once into textures (`hole/`), then shaded each frame; it is built when the Projects section begins.
- With `bun run dev` a frame counter sits at the top right (`src/lib/fpsMeter.ts`); it is not in the production build.
- `engine.ts` draws at the screen's rate (120 fps and more). Where a fast screen cannot be kept up with, it first stops at 60 (`tooFast` in `math.ts`); it then lowers the quality by itself when frames take more than 26 ms (the resolution only past 40 ms: below a phone's real density the stars blur), stops with the tab hidden and stands still with `prefers-reduced-motion`.
- Many phones have no WebGPU: there `engine.ts` draws the same sky with WebGL2. `gl/gl.ts` answers the few vgpu calls it makes and `gl/shaders.ts` holds the shaders in GLSL: **a change in a `.wgsl` file goes there too**. The black hole is a picture (`static/assets/black-hole.webp`, light above and opacity below, one frame of `hole/`). If WebGPU fails later, `Sky.svelte` starts again with WebGL2, and only then leaves a still CSS sky.
- No other section draws its own background effect: the sky reacts instead (`sky-pulse` and `skills-category` window events).

### Timeline

`experience/timeline.ts` is pure: `SPANS` (one per entry of `experienceData.ts`, same order), a time scale that stretches until the cards fit, and the shape of the two trails. Adding an entry means adding its span, then running `bun scripts/check-timeline.ts`.

### Hero take-off

`src/lib/components/sectionSnap.ts`: at the top of the page the first scroll down becomes a 2.1 s flight to About. Scrolling up or Esc hands the page back; everywhere else scrolling is the browser's. Off with reduced motion, and where the hero is taller than the window (it would skip its end).

### Assets

- Skill icons → `static/assets/icons/`, project screenshots → `static/assets/projects/`, favicons → `static/favicons/`, self-hosted fonts + generated FA subset → `static/fonts/`.
- Adding a skill: add the icon asset, run `optimize-assets.mjs --apply --icons`, then update `skills/skillsData.ts`.
- Adding a project: add the screenshot, run `optimize-assets.mjs --apply --to-webp --projects`, then update `projects/projectsData.ts` (star counts come from one GitHub call that lists all of the owner's repositories, cached for an hour), give Turi a line about it in both languages (`projectLines` in `mascot/mascotData.ts`, checked by `bun scripts/check-words.ts`) and, if relevant, the terminal's project entries in `terminal/terminalData.ts`.

## Conventions

- Svelte 5 runes (`$state`, `$derived`, `$effect`, `$props`) in all components — no legacy `export let`/reactive-statement style.
- Tabs, Prettier (`prettier-plugin-svelte`), single quotes, no trailing commas, 100-char print width — enforced by `bun run format:check` in CI, not just convention.
- Component styles use native CSS nesting under the section's class; shared tokens live on `body` in `src/app.css`.
- Code comments in English even though UI copy is bilingual (en/it).
- Preserve accessibility (ARIA labels, keyboard nav, skip link), effect cleanup, and offscreen/hidden-tab pausing when touching any animation code.
