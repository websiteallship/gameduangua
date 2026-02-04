# TODO - Horse Race Lucky Draw

## Priority Levels
- 🔴 **P0**: Critical - Block everything
- 🟠 **P1**: High - Do this sprint
- 🟡 **P2**: Medium - Next sprint
- 🟢 **P3**: Nice to have

---

## 🔴 P0 - Critical

- [x] Setup Vite + TypeScript project ✅
- [x] Basic index.html + main.ts ✅

---

## 🟠 P1 - High Priority

### Core Engine
- [x] `state-machine.ts` - Game state FSM ✅
- [x] `race-engine.ts` - Pre-determined result algorithm ✅
- [x] `path-generator.ts` - Bezier curve generation ✅

### Data Management
- [x] `data-manager.ts` - Import CSV/Excel ✅
- [x] `file-parser.ts` - SheetJS integration ✅
- [x] `avatar-manager.ts` - Avatar detection & support ✅
- [x] Participant Manager Modal ✅
- [x] JSON Persistence & Export ✅

### Rendering
- [x] `track-renderer.ts` - Draw race track ✅
- [x] `horse-renderer.ts` - Draw horses ✅
- [x] Basic game loop ✅
- [x] Integrate với Game.ts ✅
- [x] Dynamic Crowd Racing (50+ ngựa) ✅
- [x] Camera System ✅
- [x] Color Tinting System ✅

### UI Components
- [x] Settings Panel (Top N, Duration) ✅
- [x] Race Tracker + Timer ✅
- [x] Leaderboard Tracker (real-time ranking) ✅
- [x] Import Modal + Drag & Drop ✅

---

## 🟡 P2 - Medium Priority

### Audio
- [ ] `audio-manager.ts` - Web Audio API
- [ ] Load và play SFX
- [ ] Đồng bộ audio với animation

### Effects
- [ ] `particle-system.ts` - Bụi đất, confetti
- [ ] Victory celebration
- [ ] Camera effects

### UI Screens
- [ ] Setup screen (full UI)
- [ ] Victory screen (podium)
- [ ] History screen

---

## 🟢 P3 - Nice to have

- [ ] Fullscreen mode
- [ ] Screenshot kết quả
- [ ] Export CSV
- [ ] Multiple themes
- [ ] More keyboard shortcuts

---

## Done ✅

- [x] Phân tích yêu cầu (GAME_ANALYSIS.md)
- [x] Tóm tắt giải pháp (GAME_SUMMARY.md)
- [x] Tạo documentation structure
- [x] Tạo coding rules
- [x] Setup skills
- [x] **Vite + TypeScript project** (vanilla-ts template)
- [x] **Core game structure** (Game, GameLoop, StateMachine)
- [x] **Canvas 2D renderer skeleton**
- [x] **Entities, Config, Types modules**
- [x] **RaceEngine** - Pre-determined result với Fisher-Yates shuffle
- [x] **PathGenerator** - 5 script templates (Comeback, Scare, Duel, Pack, Runaway)
- [x] **TrackRenderer** - Grass stripes, lane dividers, checkered finish
- [x] **HorseRenderer** - 8 colors, animation, dust, name tags, rank badges
- [x] **Game Integration** - State-based rendering, demo race 8 người
- [x] **Dynamic Crowd Racing** - 50-150 ngựa, dynamic Y positioning
- [x] **Camera System** - Auto-follow leader, smooth lerp
- [x] **Color Tinting** - 4 màu (brown, black, sea blue, white) với offscreen canvas
- [x] **Real Sprite Assets** - Horse + Jockey sprites
- [x] **Settings Panel** - Top N (1-50), Duration (10-120s)
- [x] **Race Tracker** - Progress bar + Countdown timer
- [x] **Leaderboard Tracker** - Real-time ranking, Top N pinned, DNF display
- [x] **DNF Logic** - Ngựa không kịp về đích dừng giữa đường
- [x] **Script Template Weights** - Ưu tiên Comeback (50%), tắt Runaway
- [x] **Data Import System** - CSV/Excel import, smart column detection
- [x] **Participant Manager** - Add, delete, edit avatar, save to LocalStorage
