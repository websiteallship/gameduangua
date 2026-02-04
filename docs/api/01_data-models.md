# Data Models

## Participant

```typescript
interface Participant {
  id: string;           // UUID
  name: string;         // Tên hiển thị
  group?: string;       // Phòng ban / nhóm
  email?: string;       // Email (optional)
  avatarUrl?: string;   // Base64 hoặc URL
  isExcluded: boolean;  // Loại khỏi phiên đua
  wins: number;         // Số lần thắng
  totalRaces: number;   // Số lần tham gia
}
```

## RaceResult

```typescript
interface RaceResult {
  id: string;           // UUID
  raceNumber: number;   // Phiên thứ mấy
  timestamp: number;    // Unix timestamp
  duration: number;     // Thời gian đua (seconds)
  topN: number;         // Số người thắng
  winners: Winner[];    // Danh sách người thắng
  participants: string[]; // IDs người tham gia
}

interface Winner {
  participantId: string;
  rank: number;         // 1, 2, 3, ...
  finishTime: number;   // Thời gian về đích (seconds)
}
```

## GameConfig

```typescript
interface GameConfig {
  topN: number;         // Default: 3
  duration: number;     // Default: 30 (seconds)
  lanes: number;        // Default: 8
  autoExcludeWinners: boolean; // Default: true
  soundEnabled: boolean;// Default: true
}
```

## LocalStorage Schema

| Key | Type | Description |
|-----|------|-------------|
| `hrd_session` | string | Session ID hiện tại |
| `hrd_participants` | Participant[] | Danh sách người |
| `hrd_races` | RaceResult[] | Lịch sử đua |
| `hrd_config` | GameConfig | Cài đặt |
| `hrd_avatar_{id}` | string | Avatar base64 |
