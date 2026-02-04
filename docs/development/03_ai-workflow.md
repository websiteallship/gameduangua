# Files cho AI-Assisted Development

## 1. Context Files (Ngữ cảnh dự án)

### `.ai/PROJECT_CONTEXT.md`
```markdown
# Project Context

## Mục tiêu dự án
[Mô tả ngắn gọn mục tiêu]

## Tech Stack
- Framework: ...
- Language: ...
- Database: ...

## Conventions
- Naming: camelCase cho biến, PascalCase cho class
- Folder structure: [link to structure doc]
- Coding style: [link to style guide]

## Current Sprint/Focus
- [ ] Feature đang làm
- [ ] Bug cần fix

## Important Decisions
| Quyết định | Lý do | Ngày |
|------------|-------|------|
| Dùng Canvas thay DOM | Performance | 2026-02-01 |
```

---

## 2. Version Files (Phiên bản)

### `CHANGELOG.md`
```markdown
# Changelog

## [Unreleased]
### Added
- Tính năng mới đang làm

## [1.0.0] - 2026-02-04
### Added
- Initial release
- Import CSV/Excel
- Race animation

### Fixed
- Lỗi audio trên Safari
```

### `VERSION` hoặc trong `package.json`
```json
{
  "version": "1.0.0"
}
```

---

## 3. History Files (Lịch sử làm việc)

### `.ai/AI_SESSIONS.md`
```markdown
# AI Development Sessions

## Session 2026-02-04
### Mục tiêu
- Tạo docs structure
- Thêm rules cho dự án

### Đã hoàn thành
- [x] Tạo 13 rule files trong .agent/rules/
- [x] Tạo docs/ với 4 folders
- [x] Viết FEATURES.md

### Files đã tạo/sửa
- .agent/rules/01-13
- docs/architecture/*
- docs/FEATURES.md

### Vấn đề cần tiếp tục
- [ ] Implement race-engine.ts
- [ ] Tạo sprite sheets

---

## Session 2026-02-03
...
```

---

## 4. Log Files (Nhật ký)

### `DEVELOPMENT_LOG.md`
```markdown
# Development Log

## 2026-02-04 22:30
**Task**: Tạo docs structure
**AI**: Created 10 documentation files
**Notes**: Cần review lại API docs

## 2026-02-04 21:00
**Task**: Setup rules
**AI**: Created 13 rules
**Notes**: Đã thêm language-vietnamese rule
```

---

## 5. Decision Files (Quyết định kỹ thuật)

### `ADR/` folder (Architecture Decision Records)
```
docs/adr/
├── 001-use-canvas-for-rendering.md
├── 002-pre-determined-race-result.md
└── 003-offline-first-deployment.md
```

### Template ADR
```markdown
# ADR-001: Dùng Canvas cho rendering

## Status
Accepted

## Context
Cần render animation đua ngựa mượt 60fps

## Decision
Dùng HTML5 Canvas 2D thay vì DOM manipulation

## Consequences
+ Performance tốt hơn
+ Control pixel-level
- Không có accessibility
- Khó debug hơn
```

---

## 6. Prompt/Template Files

### `.agent/prompts/` (nếu dùng custom prompts)
```
.agent/prompts/
├── code-review.md
├── feature-implementation.md
└── bug-fix.md
```

---

## 7. Summary: Cấu trúc đề xuất

```
gameduangua/
├── .agent/
│   ├── rules/           # Coding rules
│   ├── skills/          # Custom skills  
│   ├── prompts/         # AI prompts (optional)
│   └── workflows/       # Workflows
│
├── docs/
│   ├── adr/             # Architecture decisions
│   ├── architecture/
│   ├── api/
│   └── ...
│
├── .ai/
│   ├── PROJECT_CONTEXT.md   # 🔥 Context cho AI
│   ├── AI_SESSIONS.md       # 🔥 Session logs
│   └── KNOWN_ISSUES.md      # Bugs đã biết
├── CHANGELOG.md         # 🔥 Version history
├── TODO.md              # Tasks còn lại
```

---

## Tips

1. **Cập nhật sau mỗi session** - Ghi lại những gì đã làm
2. **Link files với nhau** - Dễ navigate
3. **Giữ ngắn gọn** - AI đọc nhanh hơn
4. **Version control** - Commit thường xuyên
