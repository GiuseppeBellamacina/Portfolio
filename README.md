# Giuseppe Bellamacina - Portfolio

The portfolio of an AI engineer, told as one trip through space: from the galaxy of the opening to the black hole at the end.

🌐 **Live Website**: [Portfolio](https://giuseppebellamacina.com)

## ✨ Features

### 🎨 Visual Effects

- **One sky for the whole page** - A single WebGPU scene (WebGL2 where there is no WebGPU) follows the scroll: the galaxy, one of its stars, a nebula, a planetary system, star clusters and a ray-traced black hole you actually fly to.
- **Everything follows the theme** - Seasons, night mode and terminal palettes recolour sky, black hole, interface and mascot together
- **Seasonal Effects System** - Automatic themed animations based on calendar periods:
  - 🎄 **Snow** (Dec 1-30 and Jan 2-6)
  - 🌟 **Summer** (Jun-Aug)
  - 🎆 **New Year** (Dec 31-Jan 1)
- **Terminal Theme Control** - The terminal's `theme` command lists the themes, seasonal ones and the classic purple, available all year round
- **Turi & Arancino, the voxel mascots** - Two three.js voxel bots that guide the visitor (see below)
- **Braided timeline** - Two trails on a real time scale, wound together in the years of study and work at once

### 🚀 Performance

- **Quality that adapts** - The sky draws at 60 fps where a faster screen cannot be kept up with, draws fewer stars when frames take too long, and starts lighter on phones
- **Pause When Offscreen** - Animations automatically pause when not visible
- **Optimized Rendering** - Canvas effects are capped at suitable frame rates

### 📱 Responsive Design

- **Mobile-First Approach** - Responsive across devices
- **Mascot Strip** - On phones Turi lives in a fixed strip under the navbar (its height is reserved through `--turi-strip`), so its lines never cover the page; the project panel, section snap and scroll offsets are adapted to it
- **Touch-Optimized** - Smooth interactions on mobile devices
- **Accessibility** - ARIA labels, keyboard navigation support, and semantic HTML

## 🛠️ Tech Stack

- **[Svelte 5](https://svelte.dev/)** - Reactive UI with the runes API
- **[SvelteKit](https://kit.svelte.dev/)** - Application framework
- **TypeScript** - Type-safe development
- **Bun** - JavaScript runtime and package manager
- **[Vite 7](https://vitejs.dev/)** - Build tool
- **Static prerendering (SSG)** - The portfolio is prerendered for deployment as static output
- **Self-hosted Font Awesome subset** - Only the used icons are included in generated WOFF2 assets
- **Vercel** - Hosting and deployment from pushes to `main`

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh/) installed on your system

### Installation

```bash
git clone https://github.com/GiuseppeBellamacina/Portfolio.git
cd Portfolio
bun install
```

### Development

```bash
bun run dev
# Open http://localhost:5173
```

### Build

```bash
bun run build
bun run preview
```

### Code Quality

```bash
bun run check
bun run check:watch
bun run format
bun run format:check
```

### Asset Scripts

```bash
# Dry-run report (default)
bun scripts/optimize-assets.mjs
bun scripts/optimize-assets.mjs --apply
bun scripts/optimize-assets.mjs --apply --icons
bun scripts/optimize-assets.mjs --apply --projects
bun scripts/optimize-assets.mjs --apply --profile
bun scripts/optimize-assets.mjs --apply --max-size 256
bun scripts/optimize-assets.mjs --apply --to-webp
bun scripts/optimize-assets.mjs --apply --to-webp --projects

# Generate static/favicon.ico from the SVG favicon
bun scripts/gen-favicon.mjs

# Generate the self-hosted Font Awesome subset
bun scripts/subset-fontawesome.mjs
```

Dopo aver aggiunto icone Font Awesome, ri-esegui `bun scripts/subset-fontawesome.mjs`.

## 📂 Project Structure

```text
├── .github/
│   ├── copilot-instructions.md
│   └── workflows/check.yml
├── src/
│   ├── app.css, app.d.ts, app.html
│   ├── lib/
│   │   ├── components/
│   │   │   ├── space/       # The sky: WebGPU/WebGL2 scene, scroll journey, black hole
│   │   │   ├── hero/        # Hero, typing effect
│   │   │   ├── about/       # About
│   │   │   ├── experience/  # Experience and its timeline
│   │   │   ├── skills/      # Skills wall
│   │   │   ├── projects/    # Projects and GitHub integration
│   │   │   ├── navbar/      # Navigation with the trip's route
│   │   │   ├── mascot/      # Turi and Arancino: voxel engine, models, lines, behaviour
│   │   │   ├── terminal/    # Interactive terminal, its panel and command data
│   │   │   ├── contact/
│   │   │   ├── seasonal/    # SnowEffect, SummerEffect, NewYearEffect
│   │   │   └── sectionSnap.ts   # The take-off from the hero
│   │   ├── stores/seasonStore.ts
│   │   └── performance.css, index.ts, cvDownload.ts
│   └── routes/
│       ├── +page.svelte, +layout.svelte, +layout.ts, +error.svelte
│       └── sitemap.xml/+server.ts
├── static/
│   ├── assets/icons/ and projects/
│   ├── favicons/
│   ├── fonts/ and fa-subset.css
│   └── robots.txt, site.webmanifest, sitemap.xml
├── scripts/
│   ├── check-timeline.ts
│   ├── optimize-assets.mjs
│   ├── gen-favicon.mjs
│   └── subset-fontawesome.mjs
└── svelte.config.js, vite.config.ts, tsconfig.json, vercel.json
```

## 🎯 Key Components

### Seasonal Effects

`SnowEffect`, `SummerEffect`, and `NewYearEffect` activate according to their calendar periods and can be controlled through `seasonStore.ts` and the terminal `theme` command. They manage their particles and animations with responsive density and cleanup.

### Navbar

Floats, then docks as you scroll. The line under the links is the route of the trip: one stop per section, filled as far as you have travelled.

### Hero

Name, role, typing line and profile photo at the heart of the galaxy. The first scroll takes off towards About.

### About

The bio, with the terminal beside it.

### Projects

A concave carousel of the highlights and a mosaic of everything, with GitHub star counts read in one call and keyboard-accessible details.

### Skills

A moving wall of technologies, filtered by category; the star clusters behind it answer to the filter.

### Experience

Study on the left, work on the right, on a real time scale. `timeline.ts` keeps the years on the trails and the cards apart; `bun scripts/check-timeline.ts` checks it.

### Terminal

A panel on the right that opens by itself beside the bio and from the `>_` key anywhere else, backed by a modular command registry, including navigation, project information, CV actions, the `theme` command and `mascot turi|arancino|off`. The first word is the command (green when it exists, red when it does not). On phones the body follows the visible height, so it stays usable with the keyboard up.

### Mascot (Turi and Arancino)

- **Faces** (`mascot/faces.ts`): 18 moods, each a handful of numbers (lids, brows, mouth, blush, tears...) blended into the next and drawn on a 36×28 LED matrix wrapped around the screen; the eyes follow the pointer, blink and glance around, the mouth moves with the words.
- **Engine** (`mascot/voxelEngine.ts`, `characters.ts`): instanced voxel meshes, a day and a night hat for each theme (New Year keeps the party hat until bedtime; hats keep their colour when the bot is angry), sparks, a rocket and a few extra models (the two helmets and the synth of the DJ scene).
- **Behaviour** (`Mascot.svelte`): docks next to each section and comments on it, on the project you open, on the experience cards and on the skills; can be carried and thrown (it screams, complains on impact, gets angry if you tap or shake it too much, and on desktop dodges the cursor (or runs from it for a few seconds) when tapped too often in a row); left alone it dozes, then sinks to the floor, puts on a nightcap and sleeps until tapped, thrown or shaken; moves aside when the terminal opens; rocket ride (or lift) when you go back to the top; swaps with the other bot with a little show.
- **Muting**: the × mutes it with a random gag (tape over the mouth or a crossed-out speaker).
- **Konami code** (↑↑↓↓←→←→BA): it powers off (it falls on its side, the propeller stops and it ignores the cursor until tapped), or a DJ scene with two helmeted bots and a voxel synth.
- **Lines** (`mascotData.ts`, Italian and English): events have shuffle-bag sets. What it says on a tap or in a quiet spell is chosen by `chatter.ts`: sources compete (its own lines, curiosities and pop culture, ideas, the current section, the season, the other bot); a line already said is strongly discouraged and recovers slowly, a small exhausted set sits out its turn, the source and the topic of the last lines count less, and a section's own lines gain weight the longer you stay in it. The memory lasts until the page is refreshed. It always opens with the same introduction as the guide.

## 🌟 Performance Optimizations

- RequestAnimationFrame loops for canvas animations
- Web Animations API for isolated seasonal animations
- Automatic cleanup and offscreen pausing
- CSS containment and GPU-friendly effects
- Debounced scroll handling
- One cached GitHub request for all star counts
- Responsive particle density
- The black hole's light paths are traced once, then only shaded; the mascot engine loads lazily and pauses offscreen
- Static prerendering (SSG) and a self-hosted Font Awesome subset

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 📧 Contact

Giuseppe Bellamacina

- GitHub: [@GiuseppeBellamacina](https://github.com/GiuseppeBellamacina)
- LinkedIn: [Giuseppe Bellamacina](https://www.linkedin.com/in/giuseppe-bellamacina/)

---

Made with ❤️ using Svelte 5 and modern web technologies
