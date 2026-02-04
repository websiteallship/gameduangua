# Thuật toán đua - Pre-determined Result

## Nguyên lý cốt lõi

Kết quả được random **1 LẦN DUY NHẤT** trước khi đua, animation chỉ là playback.

```
┌──────────┐     ┌──────────┐     ┌──────────────┐     ┌────────┐
│ RANDOM   │────>│ SINH     │────>│ PHÁT LẠI     │────>│ KẾT QUẢ│
│ KẾT QUẢ  │     │ KỊCH BẢN │     │ ANIMATION    │     │ (biết) │
└──────────┘     └──────────┘     └──────────────┘     └────────┘
```

## Bước 1: Random kết quả

```typescript
// Fisher-Yates shuffle - công bằng tuyệt đối
function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const rankings = shuffle(participants);
// rankings[0] = hạng 1, rankings[1] = hạng 2, ...
```

## Bước 2: Gán thời gian về đích

| Vị trí | Gap với người trước | Giải thích |
|--------|---------------------|------------|
| Hạng 1 | - | Về đích ở 90% duration |
| Hạng 2 | 0.2-0.5s | Sát nút! |
| Hạng 3 | 0.3-0.8s | Sát nút! |
| Hạng 4+ | 0.5-1.5s | Rõ ràng thua |

```typescript
function assignFinishTimes(rankings: Participant[], duration: number) {
  const baseTime = duration * 0.9; // 90% của thời gian
  let prevTime = baseTime;
  
  return rankings.map((p, rank) => {
    let gap = 0;
    if (rank === 0) gap = 0;
    else if (rank <= 2) gap = 0.2 + Math.random() * 0.3; // sát nút
    else gap = 0.5 + Math.random() * 1.0; // gap lớn
    
    const finishTime = prevTime + gap;
    prevTime = finishTime;
    
    return { ...p, finishTime, rank: rank + 1 };
  });
}
```

## Bước 3: Sinh đường chạy (Bezier Path)

```typescript
function generatePath(
  finishTime: number, 
  duration: number,
  template: ScriptTemplate
): BezierPath {
  // Keyframes
  const keyframes = [
    { t: 0, position: 0 },
    ...template.getMiddleKeyframes(),
    { t: finishTime / duration, position: 1 }
  ];
  
  // Chuyển thành bezier curve
  return createBezierPath(keyframes);
}
```

## 5 Script Templates

| Template | Mô tả |
|----------|-------|
| **Comeback** | Chạy sau 70%, vượt lên cuối |
| **Scare** | Dẫn đầu → suýt mất → vượt lại |
| **Duel** | 2 ngựa top đua song mã |
| **Pack** | 5-6 ngựa gần nhau đến 85% |
| **Runaway** | Dẫn từ đầu, cuộc chiến cho hạng 2-3 |
