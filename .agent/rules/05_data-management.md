# Horse Race Lucky Draw - Data Management Rules

## File Import

### Supported Formats
- CSV (.csv)
- Excel (.xlsx, .xls)

### Auto-detect Columns
```typescript
const NAME_PATTERNS = ['tên', 'name', 'họ tên', 'full name'];
const GROUP_PATTERNS = ['nhóm', 'group', 'phòng', 'phòng ban'];
const AVATAR_PATTERNS = ['avatar', 'ảnh', 'photo'];
const EMAIL_PATTERNS = ['email', 'mail'];
```

### Validation Rules
- BẮT BUỘC có cột Tên
- Bỏ qua rows trống
- Warn khi có duplicates
- Generate UUID cho mỗi participant

## Participant Data Structure

```typescript
interface Participant {
  id: string;           // UUID
  name: string;         // Bắt buộc
  group?: string;       // Phòng ban
  avatarUrl?: string;   // URL hoặc base64
  isExcluded: boolean;  // Loại khỏi phiên hiện tại
  wins: number;         // Số lần thắng
  totalRaces: number;   // Số lần tham gia
}
```

## Avatar Handling

### Sources (theo priority)
1. Drag & drop image → base64 → LocalStorage
2. Avatar URL trong file → fetch → base64
3. Auto-generate initials avatar

### Processing
- Resize: 128x128px
- Format: JPEG quality 0.7
- Crop: center, circle mask
- Storage key: `avatar_{participant_id}`

### Fallback
```typescript
function generateInitialsAvatar(name: string): string {
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('');
  // Canvas draw circle + text
  return canvas.toDataURL('image/jpeg', 0.7);
}
```

## LocalStorage Schema

```typescript
const STORAGE_KEYS = {
  session: 'hrd_session',
  participants: 'hrd_participants',
  avatars: 'hrd_avatars',
  races: 'hrd_races',
  config: 'hrd_config'
};
```

## Exclusion Rules

| Mode | Description |
|------|-------------|
| Manual Only | Chỉ loại thủ công |
| Auto Exclude Winners | Người đã thắng tự động loại |
| Smart Exclude | Thắng giải lớn → loại, giải nhỏ → giảm weight |
