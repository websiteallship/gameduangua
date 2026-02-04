# Horse Race Lucky Draw - Game Logic Rules

## Pre-determined Result (QUAN TRỌNG)

### Nguyên tắc cốt lõi
- Kết quả được random 1 LẦN DUY NHẤT trước khi đua
- Animation chỉ là playback của kịch bản đã tính sẵn
- KHÔNG có random nào trong game loop

### Luồng xử lý

```
1. Fisher-Yates shuffle → Xác định thứ hạng
2. Gán finish time cho mỗi ngựa (top sát nhau, còn lại gap lớn)
3. Sinh bezier curve path cho mỗi ngựa
4. Playback animation (60fps)
```

### Thời gian về đích

| Vị trí | Gap với người trước |
|--------|---------------------|
| Top 1  | - |
| Top 2  | 0.2-0.5s (sát nút) |
| Top 3  | 0.3-0.8s (sát nút) |
| Top 4+ | 0.5-1.5s (rõ ràng) |

## Script Templates

Mỗi cuộc đua random 1 trong 5 kịch bản:

1. **The Comeback**: Ngựa thắng chạy sau 70%, vượt lên cuối
2. **The Scare**: Dẫn đầu → suýt mất → vượt lại
3. **The Duel**: 2 ngựa top đua song mã suốt cuộc
4. **The Pack**: 5-6 ngựa gần nhau đến 85%
5. **The Runaway**: Ngựa thắng dẫn từ đầu, cuộc chiến cho hạng 2-3

## Bezier Path Generation

```typescript
// Keyframes theo thời gian
t=0% → position = 0% (start)
t=100% → position = 100% (finish at finishTime)

// Giữa các keyframe: cubic bezier interpolation
// Thêm micro-noise (±1-2%) cho tự nhiên
```

## Fairness

- Fisher-Yates shuffle đảm bảo công bằng tuyệt đối
- Drama Engine CHỈ ảnh hưởng HIỂN THỊ, không ảnh hưởng KẾT QUẢ
- Có thể audit bằng cách log seed random
