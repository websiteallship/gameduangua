---
description: Workflow chuẩn khi fix bug hoặc sửa lỗi logic
---

# Bug Fix Workflow

## Trước khi bắt đầu

// turbo
1. Đọc `.ai/PROJECT_CONTEXT.md` để nắm context
2. Đọc `.ai/KNOWN_ISSUES.md` xem bug đã được report chưa
3. Đọc code liên quan

## Debug & Fix

4. Xác định nguyên nhân gốc (root cause)
5. Viết code fix
6. Test kỹ lưỡng

## Cập nhật Context (BẮT BUỘC)

// turbo
7. Cập nhật `CHANGELOG.md`:
   ```markdown
   ### Fixed
   - fix(module): Mô tả bug đã fix
   ```

// turbo
8. Cập nhật `AI_SESSIONS.md`:
   - Ghi nhận bug đã fix
   - List files đã sửa

// turbo
9. Cập nhật `KNOWN_ISSUES.md`:
   - Chuyển issue sang Resolved
   - Ghi resolution và date

// turbo
10. Cập nhật `TODO.md` nếu có task liên quan

## Báo cáo

11. Giải thích nguyên nhân bug
12. Mô tả cách fix
13. Nêu files đã sửa
