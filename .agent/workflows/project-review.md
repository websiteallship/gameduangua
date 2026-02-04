---
description: Workflow rà soát toàn diện dự án: đã làm gì, đang ở đâu, bước tiếp theo và lý do
---

# Project Review Workflow

## 1. Thu thập dữ liệu (Data Collection)

// turbo
1. Đọc `.ai/PROJECT_CONTEXT.md` để xác định trạng thái High-Level và các quyết định kỹ thuật đã chốt.
2. Đọc `CHANGELOG.md` để liệt kê các thay đổi và phiên bản gần nhất.
3. Đọc `TODO.md` để đối chiếu backlog, tiến độ thực tế và các task P0/P1 còn lại.
4. Đọc `.ai/AI_SESSIONS.md` để hiểu ngữ cảnh làm việc gần nhất và flow công việc cũ.
5. Kiểm tra sơ bộ cấu trúc source code `src/` (nếu có) để verify implementation thực tế so với docs.

## 2. Tổng hợp & Phân tích (Analysis)

6. **Đã làm được gì (Accomplished)**:
    - Tổng hợp các mục docs, design, rules đã tạo.
    - Tổng hợp các module code, config, setup môi trường đã xong.
    - So sánh với roadmap trong `docs/architecture/00_game-summary.md`.

7. **Đang ở đâu (Current Status)**:
    - Xác định chính xác Phase hiện tại (Planning / Setup / Core Engine / Features / Polish).
    - Xác định module hoặc tính năng đang được code dở dang (nếu có).

8. **Cần làm gì tiếp theo (Next Steps)**:
    - Lọc ra 3-5 task quan trọng nhất cần làm ngay.
    - Ưu tiên các task chặn (blockers) hoặc task nền tảng (core).

9. **Tại sao (Justification)**:
    - Giải thích logic đằng sau việc chọn các task tiếp theo (VD: cần A để làm B, cần fix bug này để test, v.v.).

## 3. Báo cáo (Reporting)

10. Tạo báo cáo review gửi User theo cấu trúc:

```markdown
## 📊 Project Review Report

### 1. 🏁 Trạng thái hiện tại
- **Phase**: [Tên Phase]
- **Focus**: [Mục tiêu trọng tâm hiện tại]

### 2. ✅ Đã hoàn thành (Accomplished)
- [List các đầu việc lớn đã xong]
- [Kết quả cụ thể đạt được]

### 3. 🚧 Đang thực hiện (In Progress)
- [Task đang làm dở]
- [Vấn đề đang gặp phải nếu có]

### 4. 📅 Bước tiếp theo (Next Steps)
| Task | Mức độ | Lý do (Why) |
|------|--------|-------------|
| [Tên Task] | [P0/P1] | [Giải thích tại sao làm cái này trước] |

### 5. 💡 Đề xuất & Lưu ý
- [Các đề xuất điều chỉnh plan nếu cần]
```
