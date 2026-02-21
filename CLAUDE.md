# CLAUDE.md — Chromatic Beats

## Project Overview

Chromatic Beats is a zero-dependency, zero-build static music player. It runs by opening `index.html` directly in any modern browser. There is no package manager, bundler, transpiler, linter, or test framework — just three files and an audio asset directory.

## Repository Structure

```
chromatic-beats/
├── index.html          # All markup: canvas element, track grid, audio element
├── script.js           # Two systems: pixel animation background + audio player
├── styles.css          # Dark theme, canvas layering, grid layout, play button states
├── assets/
│   └── audio/          # MP3 files referenced by data-src attributes in index.html
│       ├── tootles.mp3
│       ├── blueboy.mp3
│       ├── funny_bone.mp3
│       └── Haus.mp3
└── README.md           # End-user instructions for adding tracks
```

## Architecture

### Layering model

The UI uses two z-index layers defined in CSS:

| Layer | Element | z-index |
|-------|---------|---------|
| Background | `#pixel-canvas` (fixed, full-viewport) | 0 |
| Foreground | `.container` (flexbox-centered) | 1 |

The canvas has `pointer-events: none` so it never intercepts clicks.

### script.js — two independent systems

**1. Pixel Animation (lines 1–291)**

Three classes drive the canvas background animation:

- `Comet` — Spawns from a random viewport edge, travels across the screen leaving a fading pixel trail. Resets (`alive = false`) when it exits a 50px margin. Up to 4 comets run concurrently (`maxComets = 4`).
- `Pixel` — A single decaying particle used by the explode phase. Positions update each frame; `life` decrements by `decay` until the pixel dies.
- `Cluster` — A group of 15–35 pixels that cycle through three lifecycle phases:
  - `gather`: pixels drift from spawn positions toward their `homeX/homeY` using spring physics (force += delta * 0.02, damping 0.9).
  - `dance`: pixels wobble around home using sinusoidal offsets.
  - `explode`: pixels scatter outward with velocity, fading via `life`/`decay` until all are gone, then the cluster is marked `dead` and removed.
  - Up to 8 clusters run concurrently (`maxClusters = 8`).

The `animatePixels()` function drives everything through `requestAnimationFrame`. It clears the canvas each frame, then updates/draws comets and clusters, removes dead entries, and probabilistically spawns replacements (comet: `p < 0.006`, cluster: `p < 0.012`).

Canvas size tracks the viewport via a `resize` event listener.

**2. Audio Player (lines 293–345)**

- A single hidden `<audio id="audio-player">` element is reused for all tracks.
- On page load, the column count is computed as `Math.ceil(Math.sqrt(numTracks))` and applied as the CSS custom property `--grid-cols` on `.track-grid`.
- Two module-level variables track state: `currentTrack` (the active `.track-card` element or `null`) and `isPlaying` (boolean).
- Each `.play-btn` click either toggles play/pause on the current track or switches to a new one by setting `audioPlayer.src` and calling `audioPlayer.play()`.
- The `playing` CSS class on the card drives icon toggling (`.icon-play` / `.icon-pause` display swap via CSS selectors in `styles.css`).
- An `ended` listener resets `currentTrack` and `isPlaying` when a track finishes.

### styles.css conventions

- Global reset on `*` (margin, padding, box-sizing).
- System font stack on `body`; black background, white foreground.
- Grid columns are fully dynamic via `--grid-cols` custom property — CSS never hard-codes a column count.
- Artwork tiles are `80×80px` squares using `background-size: cover`.
- Play button is a `40×40px` circle (`border-radius: 50%`), white with black icon, with hover darkening and a `scale(1.05)` transform.
- Icon visibility is toggled purely in CSS using `.track-card.playing` descendant selectors — no JS style manipulation.

### index.html conventions

- Each track is an `<article class="track-card" data-src="assets/audio/FILENAME.mp3">`.
- Artwork is a CSS gradient defined inline on the `.artwork` div's `style` attribute. Current tracks use combinations of `radial-gradient` and `conic-gradient` to create generative color patterns.
- The SVG play/pause icons are inlined directly in each button (no external icon library).
- `<audio id="audio-player">` lives at the bottom of `<body>`, outside the grid.
- `script.js` is loaded at the end of `<body>` (no `defer` needed since it runs after DOM is ready).

## Adding a Track

1. Place the MP3 in `assets/audio/`.
2. Add an `<article>` inside `.track-grid` in `index.html`:

```html
<article class="track-card" data-src="assets/audio/my-track.mp3">
    <div class="artwork" style="background:
        radial-gradient(circle at 30% 60%, #ff00cc 0%, transparent 30%),
        conic-gradient(from 45deg at 50% 50%, #ff0000, #00ff00, #0000ff, #ff0000);
    "></div>
    <button class="play-btn" aria-label="Play track">
        <svg class="icon-play" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5,3 19,12 5,21"/>
        </svg>
        <svg class="icon-pause" viewBox="0 0 24 24" fill="currentColor">
            <rect x="5" y="3" width="4" height="18"/>
            <rect x="15" y="3" width="4" height="18"/>
        </svg>
    </button>
</article>
```

3. The grid layout adjusts automatically — no JS or CSS changes needed.

Grid column count by track count:

| Tracks | Columns |
|--------|---------|
| 1–4    | 2       |
| 5–9    | 3       |
| 10–16  | 4       |
| 17–25  | 5       |

## Development Workflow

There is no build step. To develop:

1. Open `index.html` in a browser.
2. Edit files and reload the browser.

For live reloading, any static file server works (e.g., `python3 -m http.server` or VS Code Live Server), but it is not required.

## Key Conventions to Follow

- **No dependencies.** Do not introduce npm, bundlers, frameworks, or libraries. Keep the project zero-dependency.
- **No build step.** All files must be valid, runnable as-is by a browser without compilation.
- **Vanilla JS only.** Use browser-native APIs (Canvas 2D, HTMLAudioElement, DOM). No jQuery, React, etc.
- **Single audio element.** The player reuses one `<audio>` element by swapping `src`. Do not create multiple audio elements.
- **CSS-driven state.** Play/pause icon toggling is done by adding/removing the `playing` class on `.track-card` and CSS selectors. Do not manipulate icon visibility via JS `style` properties.
- **Inline artwork gradients.** Track artwork is defined as inline CSS gradients on the `.artwork` element, not image files. Use combinations of `radial-gradient` and `conic-gradient` for colorful, generative looks.
- **requestAnimationFrame loop.** The animation loop runs continuously via `requestAnimationFrame`. Do not use `setInterval` for animation.
- **Pixel art aesthetic.** Canvas drawing uses `fillRect` for axis-aligned square pixels (size 2 or 3). No anti-aliased shapes, curves, or images on the canvas.
- **Dark theme.** Background is `#000`, foreground text and pixels are `#fff`. Do not add color to canvas pixels (they remain white with alpha variation for depth).

## Browser APIs Used

- `HTMLCanvasElement` / `CanvasRenderingContext2D.fillRect()`
- `HTMLAudioElement` (`.src`, `.play()`, `.pause()`, `ended` event)
- `requestAnimationFrame()`
- `window.addEventListener('resize', ...)`
- `document.querySelectorAll()` / `dataset` / `classList`
- CSS Custom Properties (`setProperty`)
