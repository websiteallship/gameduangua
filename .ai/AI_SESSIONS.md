# AI Development Sessions

Log các phiên làm việc với AI để dễ dàng tiếp tục công việc.

---

## Session #1 - 2026-02-04 22:30

### Mục tiêu
- Setup cấu trúc dự án
- Tạo documentation
- Tạo rules và skills

### Đã hoàn thành
- [x] Phân tích GAME_ANALYSIS.md và GAME_SUMMARY.md
- [x] Tạo 13 rules trong `.agent/rules/`
- [x] Cài đặt 39 skills (6 custom cho game)
- [x] Tạo docs/ folder với 10+ files
- [x] Viết FEATURES.md tổng hợp tính năng
- [x] Setup AI workflow files

### Files đã tạo
```
.agent/rules/
├── 01_coding-standards.md
├── 02_game-logic.md
├── ... (13 files)

.agent/skills/
├── 28_html5-canvas-game-engine/
├── 29_web-audio-game/
├── 30_particle-systems/
├── 31_state-machine-game/
├── 32_offline-deployment/
├── 33_csv-excel-parser/
├── 34-39 documentation skills

docs/
├── README.md
├── FEATURES.md
├── architecture/ (3 files)
├── user-guide/ (2 files)
├── api/ (2 files)
└── development/ (3 files)
```

### Notes
- User muốn UI 100% tiếng Việt
- User đã chỉnh sửa FEATURES.md (auto-detect cột: chỉ Full Name, Avatar)

---

## Session #2 - 2026-02-04 22:43

### Mục tiêu
- Setup Vite project
- Tạo canvas game structure

### Đã hoàn thành
- [x] Setup Vite + vanilla-ts template
- [x] Tạo `src/core/Game.ts` - Main game controller
- [x] Tạo `src/core/GameLoop.ts` - 60 FPS fixed timestep
- [x] Tạo `src/core/StateMachine.ts` - 5-state FSM
- [x] Tạo `src/rendering/Renderer.ts` - Canvas 2D skeleton
- [x] Tạo `src/entities/Horse.ts` - Horse entity
- [x] Tạo `src/config/`, `src/types/`, `src/styles/`
- [x] Fix TypeScript strict mode errors

### Files đã tạo
```
src/
├── main.ts
├── core/
│   ├── Game.ts
│   ├── GameLoop.ts
│   ├── StateMachine.ts
│   └── index.ts
├── rendering/
│   ├── Renderer.ts
│   └── index.ts
├── entities/
│   ├── Horse.ts
│   └── index.ts
├── config/
│   └── index.ts
├── types/
│   └── index.ts
└── styles/
    └── main.css
```

---

## Session #3 - 2026-02-04 23:15

### Mục tiêu
- Implement RaceEngine với Pre-determined Result
- Implement TrackRenderer và HorseRenderer
- Integrate tất cả components với Game.ts

### Đã hoàn thành
- [x] `src/engine/RaceEngine.ts` - Pre-determined result với Fisher-Yates shuffle
- [x] `src/engine/PathGenerator.ts` - 5 script templates (Comeback, Scare, Duel, Pack, Runaway)
- [x] `src/rendering/TrackRenderer.ts` - Grass stripes, lane dividers, checkered finish
- [x] `src/rendering/HorseRenderer.ts` - 8 colors, running animation, dust particles, name tags
- [x] Update `src/core/Game.ts` - Kết nối tất cả renderers với state-based rendering
- [x] Demo race với 8 người Việt Nam
- [x] Browser test thành công: SETUP → READY → RACING → FINISH → SETUP

### Files đã tạo/sửa
```
src/engine/
├── index.ts
├── RaceEngine.ts       [NEW]
└── PathGenerator.ts    [NEW]

src/rendering/
├── index.ts            [UPDATED]
├── TrackRenderer.ts    [NEW]
└── HorseRenderer.ts    [NEW]

src/core/
└── Game.ts             [UPDATED - major rewrite]
```

---

## Session #4 - 2026-02-05 00:00

### Mục tiêu
- Implement Dynamic Crowd Racing (50-100+ ngựa)
- Thêm Camera System theo dõi cuộc đua
- Thêm Color Tinting System cho ngựa
- Tích hợp real sprite assets

### Đã hoàn thành
- [x] `src/core/Camera.ts` - Camera viewport với smooth lerping, auto-follow
- [x] `src/config/index.ts` - Thêm track settings cho dynamic positioning
- [x] `src/rendering/TrackRenderer.ts` - `renderDynamic()` method, unified grass
- [x] `src/engine/RaceEngine.ts` - `calculateDynamicY()` cho dynamic Y
- [x] `src/rendering/HorseRenderer.ts` - Z-sorting, offscreen tint cache, larger sprites
- [x] `src/core/Game.ts` - Camera integration, 50 participants demo
- [x] Sprite assets: conngua-removebg-preview.png, Jockeys-removebg-preview.png
- [x] Color palette: Original brown, Black, Sea Blue, White

### Files đã tạo/sửa
```
src/core/
├── Camera.ts           [NEW]
└── Game.ts             [UPDATED - camera, dynamic mode]

src/config/
└── index.ts            [UPDATED - track settings]

src/engine/
└── RaceEngine.ts       [UPDATED - calculateDynamicY]

src/rendering/
├── TrackRenderer.ts    [UPDATED - renderDynamic]
└── HorseRenderer.ts    [UPDATED - tint system, Z-sort, larger sprites]

public/
├── conngua-removebg-preview.png     [NEW]
└── Jockeys-removebg-preview.png     [NEW]
```

---

## Session #5 - 2026-02-05 02:00

### Mục tiêu
- Implement Settings Panel (Top N, Duration)
- Implement Race Tracker & Timer
- Improve Race Logic (Finish time, gaps, templates)
- Visual Polish (Rank badges, Results overlay)

### Đã hoàn thành
- [x] **Settings Panel**: Modal cấu hình Top N (1-50) & Duration (10-120s)
- [x] **Race Tracker**: Progress bar với leader tracking
- [x] **Countdown Timer**: Đồng hồ đếm ngược (MM:SS) vị trí trung tâm
- [x] **Race Logic**: 
  - Fix finish time (90-95% duration)
  - Dynamic gaps (dựa trên duration)
  - Weighted templates (ưu tiên Drama)
- [x] **Visuals**:
  - Real-time Rank Badges (Huy chương to, Glow)
  - Detailed Results Overlay (Time stats)

### Files đã tạo/sửa
- `src/core/Game.ts`
- `src/engine/RaceEngine.ts`
- `src/engine/PathGenerator.ts`
- `src/rendering/HorseRenderer.ts`
- `index.html`
- `src/styles/main.css`

---

## Session #6 - 2026-02-05 02:30

### Mục tiêu
- Implement Leaderboard Tracker (real-time ranking)
- Fix race completion logic
- DNF display for unfinished horses

### Đã hoàn thành
- [x] **Leaderboard Tracker** (`drawLeaderboardTracker()` in Game.ts):
  - Real-time ranking panel góc trên trái
  - Top N winners pinned với 🥇🥈🥉 + finish time
  - Finish times for ALL finishers (not just Top N)
  - DNF display khi hết giờ (đỏ)
  - Mouse wheel scroll cho > 15 entries
- [x] **Race Completion Logic**:
  - Removed auto transition to FINISH state
  - Enter/ESC to manually show results overlay
- [x] **DNF Logic Fix**:
  - DNF horses stop at 60-90% progress
  - `finishTime` capped at race duration
  - `Horse.finishTime` made optional for DNF
- [x] **Script Template Weights**:
  - Comeback: 50% (was 35%)
  - Scare: 25% (was 30%)
  - Pack: 5% (was 10%)
  - Runaway: 0% (disabled)

### Files đã tạo/sửa
```
src/core/
└── Game.ts             [UPDATED - leaderboard tracker, scroll, hotkeys]

src/engine/
└── RaceEngine.ts       [UPDATED - DNF logic, getLeaderboard, template weights]

src/entities/
└── Horse.ts            [UPDATED - optional finishTime]
```

---

## Session #7 - 2026-02-05 03:30

### Mục tiêu
- Implement Data Import (CSV/Excel)
- Implement Participant Management
- Integrate real data into races

### Đã hoàn thành
- [x] **Data Import System** (`src/core/DataImporter.ts`):
  - Parse CSV/Excel using `xlsx` library
  - Smart column detection (Name, Avatar)
  - Preview & Duplicate detection
- [x] **Participant Manager UI** (`index.html`):
  - Import Modal with Drag & Drop
  - Participant List with Avatar upload
  - CRUD operations (Delete, Clear All)
- [x] **Integration**:
  - Start Race with imported participants
  - Persistence via LocalStorage
  - Fallback to `participants.json`

### Files đã tạo/sửa
```
src/core/
├── DataImporter.ts     [NEW]
└── Game.ts             [UPDATED - integration]

public/data/
└── participants.json   [NEW]

root/
└── index.html          [UPDATED - modals]
```

### Notes
- Đã thêm dependency `xlsx`
- Dữ liệu avatar hỗ trợ cả file path `/avatars/xxx.jpg`
- Đã test import file Excel thành công

---

## Session #8 - 2026-02-05 12:05

### Mục tiêu
Implement Race History, Participant Exclusion, and UX Improvements (v0.9.0)

### Đã hoàn thành
- [x] **Race History System** (`src/core/RaceHistoryStorage.ts`)
  - Tự động lưu kết quả phiên đua vào LocalStorage
  - Export CSV (Excel UTF-8 BOM) và JSON
  - Clear history & Session stats
- [x] **Advanced Participant Management**
  - Exclude/Include toggle (không cần xóa người chơi)
  - Visual state cho người bị loại (mờ + gạch ngang)
  - Hiển thị Active/Total count
- [x] **New Race Start Modal**
  - Modal HTML hiện đại thay thế canvas overlay cũ
  - Nút xem trước danh sách người đua + Avatar
  - Direct Action: "Bắt đầu đua" từ quản lý mở thẳng modal start

### Files đã tạo/sửa
```
src/core/
├── RaceHistoryStorage.ts   [NEW]
└── Game.ts                 [UPDATED - integrated history]

src/styles/
└── main.css                [UPDATED - modals, history styles]

root/
├── index.html              [UPDATED - markup]
├── package.json            [UPDATED - v0.9.0]
└── CHANGELOG.md            [UPDATED]
```

### Notes
- Đã bump version lên **0.9.0-alpha**
- Đã fix lỗi font CSV bằng cách thêm BOM header
- Build production thành công

