---
name: docs-first
description: Bắt buộc đọc docs trước khi phát triển tính năng mới
---

# Docs-First Rule

## Nguyên tắc

**BẮT BUỘC** đọc các file docs liên quan TRƯỚC KHI viết bất kỳ code nào cho tính năng mới.

## Files phải đọc

### Luôn đọc (Every feature)

| File | Lý do |
|------|-------|
| `.ai/PROJECT_CONTEXT.md` | Nắm context, conventions, focus hiện tại |
| `docs/FEATURES.md` | Hiểu tính năng đã có |
| `TODO.md` | Xem task liên quan |

### Đọc theo tính năng

| Khi làm về... | Đọc thêm... |
|---------------|-------------|
| Game logic | `docs/architecture/00_game-analysis.md`, `docs/adr/001_*` |
| Rendering | `docs/adr/002_canvas-2d-rendering.md`, `docs/design/*` |
| State management | `docs/adr/005_finite-state-machine.md` |
| Data/Storage | `docs/adr/004_localstorage-persistence.md`, `docs/api/01_data-models.md` |
| UI | `docs/design/wireframes.md`, `docs/design/specifications.md` |
| Deployment | `docs/adr/003_offline-deployment.md`, `docs/development/02_deployment.md` |
| Assets | `docs/design/assets-checklist.md` |

## Workflow

```
1. Nhận yêu cầu tính năng mới
2. Đọc .ai/PROJECT_CONTEXT.md
3. Đọc docs/FEATURES.md
4. Xác định docs liên quan → đọc
5. Đọc ADR liên quan (nếu có)
6. Bắt đầu implement
7. Cập nhật docs sau khi hoàn thành
```

## Ví dụ

### User: "Thêm chức năng export PDF"

**AI phải đọc:**
```
1. .ai/PROJECT_CONTEXT.md          ← Context chung
2. docs/FEATURES.md            ← Xem export đã có gì
3. docs/api/01_data-models.md  ← Data structure cần export
4. docs/user-guide/02_screens.md ← UI hiện tại
```

**Sau đó mới code.**

### User: "Thêm hiệu ứng confetti mới"

**AI phải đọc:**
```
1. .ai/PROJECT_CONTEXT.md
2. docs/FEATURES.md
3. docs/adr/002_canvas-2d-rendering.md  ← Rendering approach
4. docs/design/specifications.md         ← Animation timing
5. docs/design/assets-checklist.md       ← Particle assets
```

## Lý do

1. **Consistency**: Code mới phải phù hợp với architecture đã quyết định
2. **No duplicate**: Không implement lại thứ đã có
3. **Right approach**: Sử dụng đúng patterns đã chọn
4. **Less bugs**: Hiểu rõ context trước khi code

## Violation

Nếu AI code mà KHÔNG đọc docs trước:
- Code có thể conflict với architecture
- Có thể duplicate functionality
- Có thể dùng sai patterns
- User sẽ phải refactor lại

## Enforcement

Rule này được enforce qua:
1. Workflow `/feature-implementation` đã bao gồm bước đọc docs
2. AI phải mention đã đọc docs nào trong response
3. User có thể hỏi "Bạn đã đọc file nào?" để verify
