# Cấu trúc thư mục mã nguồn

```
src/
├── main.ts                 # Entry point
├── style.css               # Tailwind directives
│
├── core/
│   ├── state-machine.ts    # Quản lý state game (FSM)
│   ├── race-engine.ts      # Random kết quả + sinh kịch bản
│   ├── path-generator.ts   # Sinh bezier path cho từng ngựa
│   ├── script-templates.ts # 5 mẫu kịch bản kịch tính
│   └── config.ts           # Hằng số, tham số mặc định
│
├── managers/
│   ├── data-manager.ts     # Import file, CRUD danh sách
│   ├── avatar-manager.ts   # Xử lý ảnh, fallback initials
│   ├── audio-manager.ts    # SFX + BGM (Web Audio API)
│   └── history-manager.ts  # LocalStorage CRUD
│
├── renderers/
│   ├── track-renderer.ts   # Vẽ đường đua, lane, vạch đích
│   ├── horse-renderer.ts   # Vẽ + animate sprite ngựa
│   ├── particle-system.ts  # Bụi đất, confetti, sparkle
│   └── victory-renderer.ts # Podium, celebration
│
├── ui/
│   ├── setup-screen.ts     # UI import + danh sách
│   ├── ready-screen.ts     # UI chuẩn bị đua
│   ├── racing-overlay.ts   # Timer, ranking live
│   ├── finish-screen.ts    # Kết quả
│   └── history-screen.ts   # Lịch sử
│
└── utils/
    ├── file-parser.ts      # Parse CSV/Excel (SheetJS)
    └── helpers.ts          # UUID, format, clamp
```

## Public Assets

```
public/
├── sprites/                # Sprite sheets ngựa
│   ├── horse-idle.png
│   ├── horse-run.png
│   └── horse-celebrate.png
├── audio/                  # File âm thanh
│   ├── countdown.mp3
│   ├── hooves_loop.mp3
│   └── fanfare.mp3
└── bg/                     # Background textures
    ├── track-texture.png
    └── crowd-bg.png
```
