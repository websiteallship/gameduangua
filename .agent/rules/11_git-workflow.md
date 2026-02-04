# Horse Race Lucky Draw - Git Workflow

## Branch Strategy

```
main
 └── develop
      ├── feature/import-excel
      ├── feature/victory-animation
      ├── fix/audio-sync
      └── release/v1.0.0
```

### Branch Naming
```
feature/{tên-feature}    # Tính năng mới
fix/{tên-bug}           # Sửa lỗi
hotfix/{tên-issue}      # Sửa gấp trên main
release/{version}       # Chuẩn bị release
```

## Commit Messages

### Format
```
<type>: <description>

[optional body]
```

### Types
| Type | Mô tả |
|------|-------|
| `feat` | Tính năng mới |
| `fix` | Sửa lỗi |
| `perf` | Cải thiện performance |
| `refactor` | Refactor code |
| `style` | Format, không thay đổi logic |
| `docs` | Documentation |
| `test` | Thêm test |
| `chore` | Build, config |

### Ví dụ
```
feat: thêm Fisher-Yates shuffle cho race engine
fix: sửa lỗi audio không phát trên iOS Safari
perf: tối ưu particle system với object pooling
docs: cập nhật README hướng dẫn deploy
```

## Pull Request

### Checklist trước PR
- [ ] Code chạy không lỗi
- [ ] Đã test manual
- [ ] Không có console.log thừa
- [ ] Format code (Prettier)
- [ ] Commit messages rõ ràng

### PR Title
```
[Feature] Thêm màn hình victory với confetti
[Fix] Sửa lỗi import file Excel tiếng Việt
```

## Tags & Releases

```
v1.0.0 - Release đầu tiên
v1.0.1 - Hotfix
v1.1.0 - Thêm features mới
```

## .gitignore

```
node_modules/
dist/
*.log
.DS_Store
*.local
.env
```
