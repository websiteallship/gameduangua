# Kiến trúc hệ thống

## State Machine - 5 màn hình

```
SETUP ──> READY ──> RACING ──> FINISH ──> REVIEW
  ^         ^                     │          │
  │         └─────────────────────┘          │
  └──────────────────────────────────────────┘
```

| State | Mô tả | Actions |
|-------|-------|---------|
| SETUP | Import danh sách | Upload CSV/Excel, set avatar |
| READY | Chuẩn bị đua | Exclude người, config top N |
| RACING | Animation đua | Chỉ xem, không can thiệp |
| FINISH | Kết quả | Xem top, lưu history |
| REVIEW | Lịch sử | Duyệt các phiên đua |

## Module System

```
src/
├── core/           # State machine, race engine, path generator
├── managers/       # Data, avatar, audio, history
├── renderers/      # Canvas: track, horse, particles, victory
├── ui/             # Screen components
└── utils/          # Helpers, file parser
```

## Data Flow

```
[File CSV/Excel]
       │
       v
   FileParser ──> Array<Participant>
       │                  │
       v                  v
   AvatarManager    ParticipantPool
       │                  │
       └────────┬─────────┘
                v
         RaceEngine.init()
                │
                v
         RaceEngine.start()
                │
          ┌─────┴─────┐
          │ Game Loop │ (60fps)
          │           │
          │ 1. Path.getPositionAt(t)
          │ 2. Renderer.draw()
          │ 3. Audio.sync()
          └─────┬─────┘
                │
                v (ngựa về đích)
         RaceEngine.finish()
                │
                v
         HistoryManager.save()
```
