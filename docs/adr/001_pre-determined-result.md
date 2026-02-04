# ADR-001: Sử dụng Pre-determined Result Algorithm

## Status
✅ **Accepted** - 2026-02-04

## Context

Game cần random kết quả đua ngựa một cách công bằng và tạo được kịch tính cho người xem.

**Vấn đề với Real-time Random:**
- Random trong game loop → kết quả không kiểm soát được
- Có thể có cuộc đua nhàm chán (1 ngựa dẫn xa từ đầu)
- Rubber-banding để tạo kịch tính → có thể ảnh hưởng fairness
- Khó debug, mỗi lần chạy khác nhau

## Decision

**Chọn Pre-determined Result Algorithm:**
1. Random kết quả 1 LẦN DUY NHẤT trước khi đua (Fisher-Yates shuffle)
2. Sinh bezier path dựa trên kết quả đã biết
3. Animation chỉ đọc và vẽ, KHÔNG random gì thêm

## Consequences

### Pros ✅
- **Công bằng 100%**: Fisher-Yates shuffle đảm bảo equal probability
- **Kịch tính 100%**: Biết trước ai thắng → thiết kế "kịch bản phim"
- **Dễ debug**: Có thể replay cùng kịch bản
- **Thời gian chính xác**: Ngựa về đích đúng lúc mong muốn
- **Có thể mở rộng**: Thêm script template mới dễ dàng

### Cons ❌
- Animation không "tự nhiên" như physics simulation
- Cần effort thiết kế các script templates
- Người xem có thể nhận ra pattern nếu xem nhiều

## Alternatives Considered

| Option | Lý do loại bỏ |
|--------|---------------|
| Real-time physics | Khó kiểm soát kịch tính, edge cases nhiều |
| Pure random velocity | Có thể nhàm chán, không đảm bảo kịch tính |
| Hybrid (random + rubber-band) | Phức tạp, có thể ảnh hưởng fairness |
