# Music Sample Website

A simple, static music player with a grid of square artwork tiles.

## Adding Your Own Tracks

### 1. Add Audio Files

Place your MP3 files in the `assets/audio/` directory:

```
assets/audio/
├── my-song.mp3
├── another-track.mp3
└── ...
```

### 2. Add Artwork Images

Place square images (recommended: 200x200px or larger) in the `assets/images/` directory:

```
assets/images/
├── my-song.jpg
├── another-track.jpg
└── ...
```

### 3. Add Track Cards to HTML

Open `index.html` and add a new `<article>` block inside the `.track-grid` div for each track:

```html
<article class="track-card" data-src="assets/audio/my-song.mp3">
    <div class="artwork" style="background-image: url('assets/images/my-song.jpg');"></div>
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

**Important:**
- Update `data-src` to point to your audio file
- Update the `background-image: url(...)` to point to your artwork image

### 4. Grid Layout

The grid automatically arranges into a square pattern based on the number of tracks:
- 1-4 tracks → 2×2 grid
- 5-9 tracks → 3×3 grid
- 10-16 tracks → 4×4 grid
- etc.

Simply add or remove track cards and the layout will adapt.

## Usage

Open `index.html` directly in your browser. No build tools or server required.

## Controls

- Click a play button to start playback
- Click again to pause
- Click a different track to switch
