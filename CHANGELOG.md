# Changelog

Tất cả thay đổi quan trọng của dự án sẽ được ghi lại ở đây.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)

## [Unreleased]

### Added
- Chưa có

### Changed
- Chưa có

### Fixed
- Chưa có

---

## [0.9.0-alpha] - 2026-02-05

### Added
- **Race History System**:
  - 📊 **History Tracking**: Tự động lưu kết quả mỗi phiên đua (session)
  - 📥 **Export CSV**: Xuất kết quả ra file EXCEL (hỗ trợ tiếng Việt UTF-8)
  - 📤 **Export JSON**: Sao lưu toàn bộ lịch sử ra JSON
  - 🗑️ **Clear History**: Xóa nhanh toàn bộ lịch sử
  - 🔢 **Session Stats**: Hiển thị số cuộc đua trong phiên hiện tại

- **Advanced Participant Management**:
  - ➖/➕ **Exclude/Include**: Loại người chơi khỏi phiên đua mà KHÔNG cần xóa
  - 🚫 **Visual State**: Người bị loại hiển thị mờ + gạch ngang
  - 📉 **Active Count**: Hiển thị số người tham gia thực tế (Active/Total)

- **UX Improvements**:
  - 🏁 **New Race Start Modal**: Thay thế overlay "SẴN SÀNG" cũ bằng modal HTML hiện đại
  - 👥 **Participants Preview**: Xem nhanh danh sách người đua + Avatar ngay trước khi xuất phát
  - ⚡ **Direct Action**: Nút "Bắt đầu đua" trong quản lý mở ngay modal xuất phát

### Fixed
- 🐛 **CSV Encoding**: Sửa lỗi font tiếng Việt khi mở file CSV bằng Excel (thêm BOM header)
- 🐛 **Duplicate Modal**: Xóa code render overlay cũ gây chồng chéo

### Highlights
- 📊 **Full History**: Lưu lại mọi khoảnh khắc chiến thắng
- 🎯 **Flexible Roster**: Dễ dàng chọn ai đua/ai nghỉ mà không cần xóa đi xóa lại
- 🌏 **Vietnamese Friendly**: Export Excel chuẩn font tiếng Việt 100%

---

## [0.6.0-alpha] - 2026-02-05

### Added
- **Data Import System** (Session #7):
  - 📥 **Import CSV/Excel**: Hỗ trợ file `.csv`, `.xlsx`, `.xls` via SheetJS
  - 🧠 **Smart Detection**: Tự động nhận diện cột Tên và Avatar theo keywords
  - 🖼️ **Avatar Support**: Hỗ trợ đường dẫn file ảnh trong cột Avatar
  - 📋 **Preview & Validate**: Xem trước dữ liệu, phát hiện trùng lặp trước khi import
  
- **Participant Manager**:
  - 👥 **Manager Modal**: Xem danh sách, tìm kiếm, xóa người chơi
  - 💾 **Persistence**: Tự động lưu người chơi vào LocalStorage
  - 🔄 **JSON Fallback**: Tự động load từ `public/data/participants.json` nếu LocalStorage trống
  - 📤 **Export JSON**: Xuất danh sách hiện tại ra file JSON

- **UI Updates**:
  - 🆕 **Import Modal**: Drag & drop zone, column selector
  - ⚙️ **Settings Integration**: Thêm section Import/Manage trong Settings panel
  - 🖼️ **Avatar Upload**: Click vào avatar placeholder để cập nhật ảnh thủ công

### Highlights
- 🚀 **Full Data Workflow**: Import từ Excel → Quản lý danh sách → Đua
- 📂 **Drag & Drop**: Kéo thả file Excel cực nhanh
- 🤖 **Smart Columns**: Không cần sửa header file Excel, tự động detect
- 💾 **Data Safety**: Dữ liệu được lưu an toàn, không mất khi reload

---

## [0.5.0-alpha] - 2026-02-05

### Added
- **Leaderboard Tracker** (Session #6):
  - 📊 **Real-time Ranking Panel**: Bảng xếp hạng góc trên trái với cập nhật real-time
  - 🥇🥈🥉 **Pinned Top N Winners**: Top N winners hiển thị cố định với huy chương + thời gian
  - ✓ **Finish Times for All**: Tất cả người về đích đều hiển thị ✓ + thời gian
  - 🔴 **DNF Display**: Ngựa không về đích trong thời gian hiển thị "DNF" đỏ + dừng giữa đường
  - 🖱️ **Mouse Wheel Scroll**: Scroll bảng xếp hạng khi > 15 entries

### Changed
- **Race Completion Logic**:
  - Race giữ nguyên RACING state sau khi kết thúc (không auto chuyển kết quả)
  - Nhấn **Enter** hoặc **ESC** để xem overlay kết quả
- **Script Template Weights** (tăng drama):
  - Comeback: 35% → **50%**
  - Scare: 30% → **25%**
  - Pack: 10% → **5%**
  - Runaway: 5% → **0%** (disabled)
- **DNF Logic Fix**:
  - Ngựa DNF thực sự dừng ở 60-90% đường đua (không chạy đến đích rồi bị đánh DNF)
  - `finishTime` cap tại race duration - vượt quá là DNF

### Fixed
- Bug Top N không hiển thị thời gian về đích
- Bug tất cả ngựa về đích nhưng vẫn có DNF (illogical)
- Bug progress 100% nhưng hiển thị DNF

### Highlights
- 📊 **Broadcast-style Leaderboard**: Giống TV broadcast đua thật!
- 🔴 **True DNF**: Ngựa không kịp về đích sẽ dừng giữa đường
- ⌨️ **Manual Results**: Nhấn Enter/ESC để xem kết quả chi tiết
- 🎭 **75% Drama**: Comeback + Scare chiếm đa số kịch bản

---

## [0.4.0-alpha] - 2026-02-05

### Added
- **Settings System** (Session #5):
  - ⚙️ **Settings Panel**: Modal cấu hình số lượng người thắng (Top N) và thời gian đua (Duration)
  - 💾 **Real-time Config**: Apply settings ngay cho race tiếp theo
- **Race Tracker UI**:
  - 🏇 **Progress Bar**: Thanh theo dõi tiến độ dựa trên người dẫn đầu
  - ⏱️ **Countdown Timer**: Đồng hồ đếm ngược (MM:SS) vị trí trung tâm
  - 🔴 **Indicator**: Red dot tracking leader position
- **Enhanced Visuals**:
  - 🏅 **Real-time Rank Badges**: Huy chương (🥇🥈🥉) và số thứ hạng (#4+) hiện ngay khi cán đích
  - 🏆 **Detailed Results Overlay**: Danh sách người thắng kèm thời gian hoàn thành (VD: 27.45s)
  - ✨ **Golden Glow**: Hiệu ứng sáng vàng cho Top 3

### Changed
- **Race Logic Overhaul**:
  - **90-95% Utilization**: Ngựa thắng luôn về đích ở 90-95% thời gian đua (fix lỗi về quá sớm)
  - **Dynamic Gaps**: Khoảng cách giữa các Top N được tính toán dựa trên duration (2s cho 30s race)
  - **Weighted Templates**: Tăng tỉ lệ kịch tính (Comeback 35%, Duel 20%) vs ít bất ngờ (Runaway 5%)
- **PathGenerator**: Scaled keyframes theo finish time để đảm bảo pace hợp lý

### Highlights
- ⚙️ **Full Control**: Tùy chỉnh Top N (1-50) & Duration (10-120s)
- ⏱️ **Perfect Timing**: Cuộc đua kịch tính đến giây cuối cùng
- 🥇 **Instant Feedback**: Huy chương hiển thị ngay khi cán đích
- 📊 **Detailed Stats**: Xem chính xác time thành tích của từng người

---

## [0.3.0-alpha] - 2026-02-05

### Added
- **Dynamic Crowd Racing System** (Session #4):
  - `src/core/Camera.ts` - Camera viewport với smooth lerping, auto-follow leader
  - `src/config/index.ts` - Thêm track settings (paddingTop, availableHeight, worldWidth)
  - `src/rendering/TrackRenderer.ts` - `renderDynamic()` method - unified grass, no lane dividers
  - `src/engine/RaceEngine.ts` - `calculateDynamicY()` - dynamic Y positioning cho 50-150 ngựa
  - `src/rendering/HorseRenderer.ts` - `renderAllDynamic()` với Z-sorting (painter's algorithm)
  
- **Offscreen Canvas Color Tinting System**:
  - `HorseRenderer.colorPalette` - 4 màu (brown, black, sea blue, white)
  - `buildTintCache()` - Pre-render tinted sprites lên offscreen canvas
  - `createTintedSprite()` - CSS filter-based tinting (hue-rotate, brightness, saturate)
  - `getTintedHorseSprite()` / `getTintedJockeySprite()` - Cached sprite retrieval

- **Real Sprite Assets**:
  - `public/conngua-removebg-preview.png` - Horse sprite
  - `public/Jockeys-removebg-preview.png` - Jockey sprite
  - Composite rider pattern (horse + jockey + circular avatar)

### Changed
- `src/core/Game.ts` - Tích hợp Camera system, dynamic mode flag, 50 participants demo
- `src/rendering/HorseRenderer.ts` - Tăng kích thước ngựa (1.8x), avatar lớn hơn (84px), Z-sorted rendering
- Start position dịch sang phải (150px) để lộ start line

### Highlights
- 🏇 **50+ Horses Racing**: Hỗ trợ crowd racing với dynamic positioning
- 📷 **Camera Follow**: Camera theo dõi đoàn ngựa dẫn đầu
- 🎨 **4 Horse Colors**: Brown, Black, Sea Blue, White (offscreen tint)
- 🔝 **Z-Sorting**: Ngựa phía dưới màn hình hiện ra trước (depth effect)

---

## [0.2.0-alpha] - 2026-02-04

### Added
- **Race Engine** (Session #3):
  - `src/engine/RaceEngine.ts` - Pre-determined result algorithm với Fisher-Yates shuffle
  - `src/engine/PathGenerator.ts` - Bezier curve path với 5 script templates (Comeback, Scare, Duel, Pack, Runaway)
  - `src/rendering/TrackRenderer.ts` - Grass stripes, lane dividers, checkered finish line
  - `src/rendering/HorseRenderer.ts` - 8 color variants, running animation, dust particles, name tags, rank badges
- **Game Integration**: Kết nối RaceEngine + Renderers với Game.ts, state-based rendering, demo race 8 người
- **Vite + TypeScript Setup**: Project scaffold với vanilla-ts template
- **Core Game Structure**:
  - `src/core/Game.ts` - Main game controller
  - `src/core/GameLoop.ts` - 60 FPS fixed timestep loop
  - `src/core/StateMachine.ts` - 5-state FSM (SETUP/READY/RACING/FINISH/REVIEW)
  - `src/rendering/Renderer.ts` - Canvas 2D renderer skeleton
  - `src/entities/Horse.ts` - Horse entity class
  - `src/config/index.ts` - Game configuration constants
  - `src/types/index.ts` - Shared type definitions
  - `src/styles/main.css` - Design tokens & base styles

### Changed
- `src/core/Game.ts` - Thêm TrackRenderer, HorseRenderer, RaceEngine, keyboard controls (SPACE/ESC)

### Fixed
- TypeScript strict mode errors (implicit any, unused parameters)

### Highlights
- 🎮 **Playable Demo**: Game đã chạy được với 8 ngựa đua
- 🏁 **5 Script Templates**: Comeback, Scare, Duel, Pack, Runaway
- 🎨 **Visual Polish**: Grass track, checkered finish, 8 horse colors
- ⌨️ **Controls**: SPACE to start, ESC to return

---

## [0.1.0-alpha] - 2026-02-04

### Added
- **Project Setup**: Tạo cấu trúc dự án ban đầu
- **Documentation**: 
  - `docs/` folder với 4 nhóm tài liệu
  - `FEATURES.md` - Tổng hợp 50+ tính năng
  - Architecture, User Guide, API Reference, Development docs
- **Rules**: 13 coding rules trong `.agent/rules/`
- **Skills**: 39 skills (27 có sẵn + 6 custom game + 6 documentation)
- **AI Workflow**: Context, changelog, session logs

### Technical Decisions
- Chọn Pre-determined Result algorithm
- Chọn Canvas 2D cho rendering
- Chọn Offline deployment via start.bat

---

## Version History Summary

| Version | Date | Highlights |
|---------|------|------------|
| 0.9.0-alpha | 2026-02-05 | History Export (CSV/JSON), Participant Exclude, New Start Modal |
| 0.6.0-alpha | 2026-02-05 | Import CSV/Excel, Participant Manager, Avatars |
| 0.5.0-alpha | 2026-02-05 | Leaderboard Tracker, DNF Logic, Manual Results |
| 0.4.0-alpha | 2026-02-05 | Settings Panel, Race Tracker, Logic Improvements |
| 0.3.0-alpha | 2026-02-05 | Crowd Racing (50+), Camera Follow, Color Tinting |
| 0.2.0-alpha | 2026-02-04 | Race Engine, Renderers, Playable demo |
| 0.1.0-alpha | 2026-02-04 | Project setup, docs, rules |
