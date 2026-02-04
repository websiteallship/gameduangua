---
description: Workflow chuẩn khi release version mới
---

# Release Version Workflow

Chạy workflow này khi sẵn sàng release version mới.

## Bước 1: Xác định version number

// turbo
1. Xem version hiện tại trong `package.json`
2. Quyết định version mới dựa trên:
   - **PATCH** (+0.0.1): Chỉ bug fixes
   - **MINOR** (+0.1.0): Thêm features mới
   - **MAJOR** (+1.0.0): Breaking changes
3. Chọn label phù hợp: `alpha`, `beta`, `rc`, hoặc stable (không label)

## Bước 2: Update version numbers

// turbo
4. Update `package.json`:
   ```json
   "version": "0.3.0"
   ```

// turbo
5. Update `.ai/PROJECT_CONTEXT.md`:
   ```markdown
   | Version | 0.3.0-alpha |
   | Phase   | Development |
   ```

## Bước 3: Update CHANGELOG.md

// turbo
6. Di chuyển tất cả items từ `[Unreleased]` sang version mới:
   ```markdown
   ## [Unreleased]
   
   ### Added
   - Chưa có
   
   ---
   
   ## [0.3.0-alpha] - 2026-02-05
   
   ### Added
   - Feature X
   - Feature Y
   
   ### Highlights
   - 🎯 Key achievement
   ```

// turbo
7. Update Version History Summary table ở cuối file

## Bước 4: Verify build

// turbo
8. Chạy `npm run build` để verify không có lỗi

// turbo
9. Test trong browser nếu cần

## Bước 5: Git commit & tag

// turbo
10. Commit changes:
    ```bash
    git add .
    git commit -m "release: v0.3.0-alpha"
    ```

// turbo
11. Tạo git tag:
    ```bash
    git tag v0.3.0-alpha
    git push origin main --tags
    ```

## Checklist tổng hợp

- [ ] Version number hợp lý (theo semantic versioning)
- [ ] `package.json` updated
- [ ] `.ai/PROJECT_CONTEXT.md` updated
- [ ] `CHANGELOG.md` updated (version + history table)
- [ ] Build thành công
- [ ] Git commit + tag created

## Notes

- Nếu đang trong alpha/beta, có thể release nhiều lần trong ngày
- Nếu stable release, cần test kỹ hơn
- Luôn update cả 3 files cùng lúc để tránh inconsistency
