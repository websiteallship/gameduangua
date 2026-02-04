# Horse Race Lucky Draw - Testing Rules

## Unit Testing

### Test Framework
- **Vitest** (tích hợp sẵn với Vite)
- Chạy: `npm run test`

### Phải test những gì

| Module | Test Cases |
|--------|------------|
| `Fisher-Yates shuffle` | Đảm bảo công bằng, không bias |
| `Path generator` | Output đúng format, end time chính xác |
| `File parser` | Parse CSV/Excel, detect columns |
| `State machine` | Transitions hợp lệ, reject invalid |
| `LocalStorage` | Save/load đúng schema |

### Test Pattern
```typescript
// Mỗi module có file test tương ứng
src/core/race-engine.ts
src/core/race-engine.test.ts

src/utils/file-parser.ts
src/utils/file-parser.test.ts
```

### Coverage Target
- Core logic: **>80%**
- Utils: **>90%**
- UI components: **>50%** (manual test chính)

---

## Manual Testing Checklist

### Trước mỗi release
- [ ] Import file CSV 50+ người
- [ ] Import file Excel có tiếng Việt
- [ ] Chạy 5 phiên đua liên tiếp
- [ ] Test với 4, 8, 12 lanes
- [ ] Verify âm thanh hoạt động
- [ ] Test fullscreen mode (F11)
- [ ] Test trên Chrome, Edge
- [ ] Test start.bat offline

### Performance Test
- [ ] 60 FPS suốt cuộc đua
- [ ] Không lag khi 500 particles
- [ ] Không memory leak sau 10 phiên
