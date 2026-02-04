---
description: Quy tắc đặt tên version và release management
category: Project Management
---

# Rule 16: Versioning & Release Management

## Semantic Versioning

Dự án sử dụng **Semantic Versioning 2.0.0** với format: `MAJOR.MINOR.PATCH-LABEL`

### Version Format

```
0.2.0-alpha
│ │ │ └─── Label (alpha, beta, rc, stable)
│ │ └───── PATCH: Bug fixes
│ └─────── MINOR: New features (backward compatible)
└───────── MAJOR: Breaking changes
```

### Version Labels

| Label | Ý nghĩa | Khi nào dùng |
|-------|---------|--------------|
| `alpha` | Phát triển ban đầu | Features chưa hoàn chỉnh, có thể thay đổi |
| `beta` | Gần hoàn thiện | Features đầy đủ, đang test |
| `rc` (Release Candidate) | Sẵn sàng release | Chỉ fix critical bugs |
| (không label) | Stable | Production ready |

### Quy tắc tăng version

#### Pre-1.0.0 (Development Phase)
- `0.1.0-alpha` → `0.2.0-alpha`: Thêm module/feature mới
- `0.2.0-alpha` → `0.2.1-alpha`: Bug fixes
- `0.5.0-alpha` → `0.5.0-beta`: Chuyển sang beta testing
- `0.9.0-beta` → `1.0.0-rc`: Release candidate
- `1.0.0-rc` → `1.0.0`: First stable release

#### Post-1.0.0 (Production Phase)
- `1.0.0` → `1.0.1`: Bug fixes only
- `1.0.0` → `1.1.0`: New features (backward compatible)
- `1.0.0` → `2.0.0`: Breaking changes

## Release Checklist

### Khi release version mới:

1. **Update version numbers**:
   - [ ] `package.json` - version field
   - [ ] `.ai/PROJECT_CONTEXT.md` - Version table
   - [ ] `CHANGELOG.md` - Move [Unreleased] to new version

2. **Update CHANGELOG.md**:
   - [ ] Tạo section mới với version và date
   - [ ] Di chuyển tất cả items từ [Unreleased]
   - [ ] Thêm Highlights section (nếu có)
   - [ ] Update Version History Summary table

3. **Verify**:
   - [ ] `npm run build` thành công
   - [ ] Không có TypeScript errors
   - [ ] Browser test passed

4. **Git**:
   - [ ] Commit: `release: v0.2.0-alpha`
   - [ ] Tag: `git tag v0.2.0-alpha`

## Version Milestones

### Roadmap

| Version | Target | Features |
|---------|--------|----------|
| 0.1.0-alpha | ✅ Done | Project setup, docs |
| 0.2.0-alpha | ✅ Done | Race Engine, Renderers |
| 0.3.0-alpha | Next | DataManager, CSV import |
| 0.4.0-alpha | - | Audio, SFX |
| 0.5.0-beta | - | UI polish, testing |
| 1.0.0 | - | Production ready |

## Examples

### Good version progression:
```
0.1.0-alpha  (Setup)
0.2.0-alpha  (Race Engine)
0.3.0-alpha  (Data Import)
0.3.1-alpha  (Fix CSV parser bug)
0.4.0-alpha  (Audio System)
0.5.0-beta   (Beta testing)
0.5.1-beta   (Fix audio bug)
1.0.0-rc     (Release candidate)
1.0.0        (Stable release)
```

### Bad version progression:
```
❌ 0.1.0-alpha → 1.0.0-alpha  (Skipped too many versions)
❌ 0.2.0-alpha → 0.1.5-alpha  (Went backwards)
❌ 0.3.0-beta → 0.3.0-alpha   (Downgraded label)
```

## Notes

- **NEVER** skip version numbers
- **NEVER** go backwards in version
- **NEVER** downgrade labels (alpha → beta → rc → stable)
- **ALWAYS** update all 3 files (package.json, PROJECT_CONTEXT.md, CHANGELOG.md)
- **ALWAYS** add git tag for releases
