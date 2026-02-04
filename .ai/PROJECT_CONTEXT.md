# Project Context - Horse Race Lucky Draw

> Game đua ngựa quay số may mắn - Chạy 100% offline trên trình duyệt
> Dùng tại sự kiện company, tiệc cuối năm để quay thưởng

## Trạng thái dự án

| Field | Value |
|-------|-------|
| Version | 0.6.0-alpha |
| Phase | Development |
| Last Updated | 2026-02-05 |

## Tech Stack

| Layer | Technology |
|-------|------------|
| Build Tool | Vite |
| Language | TypeScript (strict) |
| Rendering | HTML5 Canvas 2D |
| Styling | Tailwind CSS |
| File Parser | SheetJS (xlsx) |
| Audio | Web Audio API |
| Storage | LocalStorage |
| Deploy | Offline via USB |

## Conventions

### Naming
- **Variables/Functions**: camelCase (`raceDuration`, `getPosition`)
- **Classes/Interfaces**: PascalCase (`RaceEngine`, `Participant`)
- **Constants**: SCREAMING_SNAKE (`MAX_LANES`, `DEFAULT_TOP_N`)
- **Files**: kebab-case (`race-engine.ts`, `audio-manager.ts`)

### Language
- **UI Text**: 100% Tiếng Việt
- **Code/Comments**: English
- **File names**: English

### Git
- **Commit format**: `type: message` (feat, fix, perf, docs, refactor)
- **Branch**: `feature/xxx`, `fix/xxx`

## Current Focus

### Sprint hiện tại
- [x] Setup Vite + TypeScript project ✅
- [x] Implement state machine (GameStateMachine) ✅
- [x] Canvas 2D renderer skeleton ✅
- [x] Create race engine core (RaceEngine, PathGenerator) ✅
- [x] Track & Horse renderers ✅
- [x] Integrate renderers với Game.ts ✅
- [x] Dynamic Crowd Racing (50-100+ ngựa) ✅
- [x] Camera System (auto-follow leader) ✅
- [x] Color Tinting System (4 màu ngựa) ✅
- [x] Settings Panel (Top N, Duration) ✅
- [x] Leaderboard Tracker (real-time ranking) ✅
- [x] DataManager import CSV/Excel ✅
- [ ] Audio Manager + SFX

### Blocked/Pending
- Chưa có file audio SFX
- Cần test với file CSV/Excel thực tế (Đã có tính năng Import, chờ user test)

## Important Decisions

| # | Quyết định | Lý do | Ngày |
|---|------------|-------|------|
| 1 | Pre-determined Result | Công bằng 100%, kịch tính kiểm soát được | 2026-02-04 |
| 2 | Canvas thay DOM | Performance 60fps | 2026-02-04 |
| 3 | Offline via start.bat | Không cần cài Node.js tại sự kiện | 2026-02-04 |
| 4 | LocalStorage | Đơn giản, đủ cho ~200 người | 2026-02-04 |
| 5 | Offscreen Canvas Tinting | Performance tốt cho nhiều màu ngựa | 2026-02-05 |
| 6 | Dynamic Y Positioning | Hỗ trợ 50-150 ngựa không cần fixed lanes | 2026-02-05 |
| 7 | Manual Results Display | Không auto chuyển kết quả, dùng Enter/ESC | 2026-02-05 |
| 8 | JSON Fallback Data | Đảm bảo demo luôn có data kể cả khi clear cache | 2026-02-05 |

## Key Files

| File | Mô tả |
|------|-------|
| `docs/FEATURES.md` | Danh sách tính năng |
| `.agent/rules/` | Coding rules (13 files) |
| `.agent/skills/` | Custom skills (39 files) |
| `GAME_ANALYSIS.md` | Phân tích kỹ thuật chi tiết |
| `game_summary.md` | Tóm tắt giải pháp |
| `src/core/Game.ts` | Main game controller + Leaderboard Tracker + Data Manager |
| `src/core/DataImporter.ts` | CSV/Excel parsing logic |

## Links

- [Features](./docs/FEATURES.md)
- [Architecture](./docs/architecture/01_system-overview.md)
- [Development Setup](./docs/development/01_setup.md)
