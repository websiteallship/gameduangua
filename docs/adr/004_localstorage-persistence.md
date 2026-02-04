# ADR-004: Sử dụng LocalStorage cho Data Persistence

## Status
✅ **Accepted** - 2026-02-04

## Context

Game cần lưu trữ:
- Danh sách người chơi (~50-200 người)
- Avatar images (base64)
- Lịch sử đua
- Cài đặt

## Decision

**Chọn LocalStorage** thay vì IndexedDB hoặc file system.

## Consequences

### Pros ✅
- **Simple API**: getItem, setItem
- **Synchronous**: Không cần async/await
- **Offline**: Hoạt động 100% offline
- **Đủ dung lượng**: 5-10MB cho ~200 người + avatar

### Cons ❌
- Giới hạn ~5-10MB
- Chỉ lưu strings (cần JSON.stringify)
- Không có query/index
- Xóa browser data = mất dữ liệu

## Capacity Estimation

| Data | Size | Count | Total |
|------|------|-------|-------|
| Participant | ~200 bytes | 200 | 40KB |
| Avatar (128x128 JPEG) | ~10KB | 200 | 2MB |
| Race Result | ~500 bytes | 20 | 10KB |
| Config | ~200 bytes | 1 | 0.2KB |
| **Total** | | | **~2.1MB** |

✅ Well under 5MB limit

## Alternatives Considered

| Option | Lý do loại bỏ |
|--------|---------------|
| IndexedDB | Overkill, async API phức tạp |
| File System API | Browser support hạn chế |
| SQLite (WASM) | Thêm dependency lớn |
| Server + Database | Cần internet, phức tạp |

## Schema

```typescript
// Keys in LocalStorage
const KEYS = {
  SESSION: 'hrd_session',
  PARTICIPANTS: 'hrd_participants',
  RACES: 'hrd_races',
  CONFIG: 'hrd_config',
  AVATAR_PREFIX: 'hrd_avatar_'
};
```

## Migration Plan

Nếu tương lai cần nhiều data hơn:
1. Migrate sang IndexedDB
2. Giữ API layer giống nhau
3. Backward compatible với LocalStorage data
