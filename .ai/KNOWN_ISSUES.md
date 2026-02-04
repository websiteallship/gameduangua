# Known Issues

Danh sách các vấn đề đã biết và workarounds.

---

## Open Issues

### 🔴 Critical
_Chưa có_

### 🟠 High
_Chưa có_

### 🟡 Medium

| ID | Issue | Workaround | Status |
|----|-------|------------|--------|
| - | - | - | - |

### 🟢 Low
_Chưa có_

---

## Resolved Issues

| ID | Issue | Resolution | Date |
|----|-------|------------|------|
| - | - | - | - |

---

## Browser Compatibility Notes

| Browser | Status | Notes |
|---------|--------|-------|
| Chrome 90+ | ✅ Tested | Target chính |
| Edge 90+ | ✅ Expected | Chromium-based |
| Firefox 90+ | ⚠️ Untested | Cần test audio |
| Safari 15+ | ⚠️ Untested | Cần test audio policy |
| IE | ❌ Not supported | - |

---

## Performance Notes

| Scenario | Expected | Notes |
|----------|----------|-------|
| 8 horses | 60 FPS | Normal |
| 16 horses | 60 FPS | Max recommended (legacy lane mode) |
| 50 horses | 60 FPS | Dynamic crowd mode ✅ |
| 100+ horses | ~55-60 FPS | May drop slightly |
| Particles | 200 max | Object pooling |

---

## Template

```markdown
### Issue ID: XXX
**Severity**: 🔴/🟠/🟡/🟢
**Status**: Open / In Progress / Resolved
**Found**: YYYY-MM-DD
**Resolved**: YYYY-MM-DD

**Description**:
[Mô tả vấn đề]

**Steps to Reproduce**:
1. 
2. 

**Expected Behavior**:
[Kết quả mong đợi]

**Actual Behavior**:
[Kết quả thực tế]

**Workaround**:
[Cách tạm thời giải quyết]

**Resolution**:
[Cách fix chính thức]
```
