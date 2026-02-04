---
name: context-update
description: Quy tắc cập nhật context files khi có thay đổi logic hoặc tính năng mới
---

# Context Update Rule

## Khi nào áp dụng

Rule này BẮT BUỘC áp dụng khi:
- Thêm tính năng mới
- Thay đổi logic nghiệp vụ
- Fix bug quan trọng
- Refactor code
- Thay đổi architecture

## Files cần cập nhật

### Bắt buộc cập nhật

| File | Cập nhật gì |
|------|------------|
| `.ai/PROJECT_CONTEXT.md` | Current Focus, Important Decisions (nếu có) |
| `CHANGELOG.md` | Thêm vào [Unreleased] section |
| `AI_SESSIONS.md` | Thêm vào session hiện tại |
| `TODO.md` | Đánh dấu done hoặc thêm task mới |

### Tùy chọn cập nhật

| File | Khi nào |
|------|---------|
| `KNOWN_ISSUES.md` | Phát hiện bug mới hoặc resolve bug |
| `docs/FEATURES.md` | Thêm/sửa tính năng |
| `docs/architecture/*` | Thay đổi architecture |
| `docs/api/*` | Thay đổi API/interfaces |

## Format cập nhật

### CHANGELOG.md
```markdown
## [Unreleased]
### Added
- feat(module): Mô tả tính năng mới

### Changed
- refactor(module): Mô tả thay đổi

### Fixed
- fix(module): Mô tả bug đã fix
```

### AI_SESSIONS.md
```markdown
### Đã hoàn thành
- [x] Task đã làm

### Files đã tạo/sửa
- path/to/file.ts
```

### TODO.md
```markdown
- [x] Task hoàn thành
- [ ] Task mới thêm
```

## Workflow

```
1. Nhận yêu cầu từ user
2. Đọc .ai/PROJECT_CONTEXT.md để nắm context
3. Thực hiện thay đổi code
4. Cập nhật CHANGELOG.md
5. Cập nhật AI_SESSIONS.md  
6. Cập nhật TODO.md
7. Cập nhật các docs liên quan
8. Báo cáo cho user
```

## Ví dụ

**User yêu cầu**: "Thêm chức năng export PDF"

**AI thực hiện**:
1. Code export-pdf.ts
2. Cập nhật CHANGELOG.md:
   ```
   ### Added
   - feat(export): Thêm chức năng export PDF kết quả
   ```
3. Cập nhật AI_SESSIONS.md:
   ```
   - [x] Thêm export PDF
   - Files: src/utils/export-pdf.ts
   ```
4. Cập nhật TODO.md:
   ```
   - [x] Export PDF
   ```
5. Cập nhật FEATURES.md:
   ```
   - ✅ Export PDF kết quả
   ```
