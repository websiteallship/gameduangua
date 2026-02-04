---
description: Workflow chuẩn khi implement feature mới hoặc thay đổi logic
---

# Feature Implementation Workflow

## Trước khi bắt đầu

// turbo
1. Đọc `.ai/PROJECT_CONTEXT.md` để nắm context dự án
2. Đọc `FEATURES.md` để hiểu tính năng hiện có
3. Đọc `TODO.md` để xem task list
4. Đọc rules liên quan trong `.agent/rules/`

## Implement

5. Phân tích yêu cầu và lên kế hoạch
6. Viết code theo rules đã định
7. Test chức năng

## Cập nhật Context (BẮT BUỘC)

// turbo
8. Cập nhật `CHANGELOG.md`:
   - Thêm vào section [Unreleased]
   - Format: `- feat/fix/refactor(module): Mô tả`

// turbo  
9. Cập nhật `AI_SESSIONS.md`:
   - Thêm vào session hiện tại
   - List files đã tạo/sửa

// turbo
10. Cập nhật `TODO.md`:
    - Đánh dấu [x] cho task hoàn thành
    - Thêm task mới nếu có

// turbo
11. Cập nhật `docs/FEATURES.md` nếu thêm tính năng mới

// turbo
12. Cập nhật `KNOWN_ISSUES.md` nếu phát hiện bug

## Báo cáo

13. Tóm tắt những gì đã làm cho user
14. Liệt kê files đã tạo/sửa
15. Nêu vấn đề cần tiếp tục (nếu có)
