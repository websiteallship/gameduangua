# Assets Checklist

Danh sách tất cả assets cần chuẩn bị trước khi implement.

---

## 🐎 Sprites (Priority: HIGH)

### Horse Sprite Sheets

| Asset | Format | Size | Frames | Status |
|-------|--------|------|--------|--------|
| `horse-idle.png` | PNG | 256×64 | 4 frames | ⬜ TODO |
| `horse-walk.png` | PNG | 512×64 | 8 frames | ⬜ TODO |
| `horse-run.png` | PNG | 768×64 | 12 frames | ⬜ TODO |
| `horse-sprint.png` | PNG | 768×64 | 12 frames | ⬜ TODO |
| `horse-celebrate.png` | PNG | 384×64 | 6 frames | ⬜ TODO |

**Specifications:**
- Frame size: 64×64 pixels
- Format: PNG with transparency
- Colors: Multiple variations (8 colors minimum)
- Style: Side view, facing right

### Rider/Jockey

| Asset | Format | Size | Status |
|-------|--------|------|--------|
| `jockey-colors.png` | PNG | 256×64 | ⬜ TODO |

**Note:** 8 color variations for different horses

---

## 🔊 Audio (Priority: HIGH)

### Sound Effects

| Asset | Format | Duration | Status |
|-------|--------|----------|--------|
| `countdown-beep.mp3` | MP3 | 0.5s | ⬜ TODO |
| `countdown-go.mp3` | MP3 | 1s | ⬜ TODO |
| `start-horn.mp3` | MP3 | 1s | ⬜ TODO |
| `hooves-loop.mp3` | MP3 | 2s (loop) | ⬜ TODO |
| `crowd-ambient.mp3` | MP3 | 10s (loop) | ⬜ TODO |
| `crowd-cheer.mp3` | MP3 | 3s | ⬜ TODO |
| `finish-bell.mp3` | MP3 | 1s | ⬜ TODO |
| `fanfare.mp3` | MP3 | 5s | ⬜ TODO |
| `confetti-pop.mp3` | MP3 | 1s | ⬜ TODO |

**Specifications:**
- Format: MP3, 128kbps
- Stereo or Mono
- Total estimated size: ~1MB

---

## 🖼️ Backgrounds (Priority: MEDIUM)

### Track Elements

| Asset | Format | Size | Status |
|-------|--------|------|--------|
| `track-grass.png` | PNG | 256×256 | ⬜ TODO |
| `track-dirt.png` | PNG | 256×256 | ⬜ TODO |
| `finish-line.png` | PNG | 64×256 | ⬜ TODO |
| `lane-divider.png` | PNG | 1920×2 | ⬜ TODO |

### Environment

| Asset | Format | Size | Status |
|-------|--------|------|--------|
| `grandstand.png` | PNG | 1920×200 | ⬜ TODO |
| `sky-gradient.png` | PNG | 1920×300 | ⬜ TODO |

---

## 🏆 UI Elements (Priority: MEDIUM)

### Icons

| Asset | Format | Size | Status |
|-------|--------|------|--------|
| `trophy-gold.svg` | SVG | 64×64 | ⬜ TODO |
| `trophy-silver.svg` | SVG | 64×64 | ⬜ TODO |
| `trophy-bronze.svg` | SVG | 64×64 | ⬜ TODO |
| `icon-settings.svg` | SVG | 24×24 | ⬜ TODO |
| `icon-upload.svg` | SVG | 24×24 | ⬜ TODO |
| `icon-edit.svg` | SVG | 24×24 | ⬜ TODO |
| `icon-check.svg` | SVG | 24×24 | ⬜ TODO |

### Decorations

| Asset | Format | Size | Status |
|-------|--------|------|--------|
| `confetti-particle.png` | PNG | 16×16 | ⬜ TODO |
| `sparkle.png` | PNG | 32×32 | ⬜ TODO |
| `dust-particle.png` | PNG | 8×8 | ⬜ TODO |

---

## 🔤 Fonts (Priority: LOW)

| Font | Weight | Status |
|------|--------|--------|
| Inter | 400, 500, 600, 700 | ⬜ TODO |

**Note:** Can use Google Fonts or bundle locally

---

## 📁 Folder Structure

```
public/
├── sprites/
│   ├── horse-idle.png
│   ├── horse-walk.png
│   ├── horse-run.png
│   ├── horse-sprint.png
│   ├── horse-celebrate.png
│   └── jockey-colors.png
├── audio/
│   ├── countdown-beep.mp3
│   ├── countdown-go.mp3
│   ├── start-horn.mp3
│   ├── hooves-loop.mp3
│   ├── crowd-ambient.mp3
│   ├── crowd-cheer.mp3
│   ├── finish-bell.mp3
│   ├── fanfare.mp3
│   └── confetti-pop.mp3
├── backgrounds/
│   ├── track-grass.png
│   ├── track-dirt.png
│   ├── finish-line.png
│   ├── lane-divider.png
│   ├── grandstand.png
│   └── sky-gradient.png
├── icons/
│   └── *.svg
├── particles/
│   ├── confetti-particle.png
│   ├── sparkle.png
│   └── dust-particle.png
└── fonts/
    └── Inter-*.woff2
```

---

## 📊 Size Budget

| Category | Estimated Size |
|----------|----------------|
| Sprites | ~200KB |
| Audio | ~1MB |
| Backgrounds | ~300KB |
| Icons | ~50KB |
| Fonts | ~100KB |
| **Total** | **~1.7MB** |

---

## 🔗 Asset Sources

### Free Options
- **Sprites**: OpenGameArt, Kenney.nl, itch.io
- **Audio**: Freesound.org, OpenGameArt
- **Icons**: Heroicons, Lucide, Phosphor

### AI Generation
- **Sprites**: Can use AI image generation
- **Audio**: Can use AI audio generation

### Custom Creation
- Use image editing tools (Photoshop, GIMP, Figma)
- Use audio editing tools (Audacity)
