# Horse Race Lucky Draw - UI/UX Rules

## 5 Màn hình chính

| Screen | Mục đích | Key Elements |
|--------|----------|--------------|
| SETUP | Import danh sách | File picker, preview table, avatar manager |
| READY | Chuẩn bị đua | Lane preview, exclude buttons, config (topN, duration) |
| RACING | Animation | Canvas, timer, live ranking |
| FINISH | Kết quả | Podium, confetti, winner spotlight |
| REVIEW | Lịch sử | Race history table, export button |

## Design Specs

### Target Display
- **Primary**: 1920x1080 (Full HD projector/TV)
- **Font size**: Lớn, đọc được từ xa (min 24px cho text quan trọng)
- **Contrast**: Cao, nền tối

### Color Palette
```css
--track-primary: #2D5016   /* Xanh cỏ đậm */
--track-secondary: #4A7C2E /* Xanh cỏ nhạt */
--background: #1A1A2E      /* Xanh đen tối */
--accent-gold: #E6B800     /* Vàng gold */
--accent-danger: #C0392B   /* Đỏ */
--text-primary: #FFFFFF    /* Trắng */
--lane-divider: rgba(255,255,255,0.3)
```

### Victory Screen Timeline
```
0.0s → Flash trắng + slow-motion
1.0s → Zoom vào ngựa thắng
2.0s → Confetti + fanfare
2.5s → Podium nổi lên
3.0s → Top 2, 3 xuất hiện
4.0s → Bảng xếp hạng đầy đủ
```

## Tailwind Usage

- Sử dụng cho UI screens (SETUP, READY, REVIEW)
- KHÔNG dùng cho Canvas rendering
- Custom colors trong tailwind.config.js

## Responsive

- Primary: Desktop Full HD (1920x1080)
- Secondary: HD (1280x720)
- Touch support cho tablet nếu cần
