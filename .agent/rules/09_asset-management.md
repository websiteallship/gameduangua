# Horse Race Lucky Draw - Asset Management

## Cấu trúc thư mục Assets

```
public/
├── sprites/
│   ├── horse-idle.png        # 5 frames, 128x128
│   ├── horse-walk.png        # 8 frames
│   ├── horse-run.png         # 12 frames
│   ├── horse-sprint.png      # 12 frames
│   └── horse-celebrate.png   # 6 frames
│
├── audio/
│   ├── countdown.mp3         # 3s
│   ├── start_horn.mp3        # 1s
│   ├── hooves_loop.mp3       # 2s (loop)
│   ├── crowd_ambient.mp3     # 10s (loop)
│   ├── crowd_cheer.mp3       # 3s
│   ├── finish_bell.mp3       # 1s
│   └── fanfare.mp3           # 5s
│
├── bg/
│   ├── track-texture.png     # Tileable grass
│   ├── crowd-bg.png          # Background khán đài
│   └── podium.png            # Bục trao giải
│
└── fonts/
    └── (embedded via Tailwind hoặc Google Fonts)
```

## Sprite Sheet Format

### Naming Convention
```
{subject}-{state}.png
horse-idle.png
horse-run.png
```

### Frame Data (JSON)
```json
{
  "horse-run": {
    "frameWidth": 128,
    "frameHeight": 128,
    "framesPerRow": 4,
    "totalFrames": 12,
    "fps": 24
  }
}
```

## Audio Specs

| File | Format | Bitrate | Max Size |
|------|--------|---------|----------|
| SFX | MP3 | 128kbps | 100KB |
| BGM loops | MP3 | 128kbps | 500KB |
| Tổng audio | - | - | 2MB |

## Asset Optimization

### Images
- Sprite sheets: PNG-8 nếu ít màu, PNG-24 nếu có gradient
- Backgrounds: JPEG 80% quality
- Max single file: 500KB

### Inline Critical Assets
```typescript
// Vite inline assets < 4KB
import horseIdle from './sprites/horse-idle.png?inline';
```

## Version Control
- **Commit assets riêng** với message rõ ràng
- Large files (>1MB): cân nhắc Git LFS
- KHÔNG commit unoptimized assets
