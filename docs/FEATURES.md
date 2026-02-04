# Tổng hợp tính năng - Horse Race Lucky Draw

## 1. QUẢN LÝ DANH SÁCH

### Import dữ liệu (v0.6.0)
- ✅ Import file **CSV** (.csv)
- ✅ Import file **Excel** (.xlsx, .xls)
- ✅ Auto-detect cột tên (Full Name) & Avatar
- ✅ Preview trước khi import
- ✅ Cảnh báo trùng lặp

### Quản lý Người chơi (v0.6.0)
- ✅ Danh sách người chơi với Avatar
- ✅ Upload avatar thủ công (click vào ảnh)
- ✅ Xóa từng người / Xóa tất cả
- ✅ Export dữ liệu ra JSON
- ✅ Tự động lưu LocalStorage + JSON Fallback

---

## 2. CÀI ĐẶT PHIÊN ĐUA

### Tham số cấu hình
| Tham số | Phạm vi | Mặc định |
|---------|---------|----------|
| Số người thắng (Top N) | 1 → tổng người | 3 |
| Thời gian đua | 10s → 120s | 30s |
| Số lane hiển thị | 4 → 16 | 8 |
| Mức độ kịch tính | 0 → 100 | 70 |

### Chế độ loại trừ
- 🔘 **Manual Only**: Chỉ loại thủ công
- 🔘 **Auto Exclude Winners**: Người đã thắng tự động loại
- 🔘 **Smart Exclude**: Giải lớn → loại, giải nhỏ → giảm weight

### Chế độ kết thúc
- 🔘 **Timer Mode**: Đua trong X giây
- 🔘 **Finish Line Mode**: Ngựa thứ N về đích → dừng

---

## 3. ANIMATION ĐUA NGỰA

### Canvas 2D Rendering (60 FPS)
- ✅ Đường đua với texture cỏ
- ✅ Lane dividers (trắng mờ)
- ✅ Vạch xuất phát / về đích
- ✅ Background khán đài

### Sprite Animation (5 states)
| State | Frames | Trigger |
|-------|--------|---------|
| Idle | 3-4 | Đứng yên |
| Walk | 6-8 | Velocity < 30% |
| Run | 8-12 | Velocity 30-80% |
| Sprint | 8-12 | Velocity > 80% |
| Celebrate | 4-6 | Ngựa thắng |

- ✅ Frame rate tỷ lệ với velocity
- ✅ Avatar rider hiển thị trên ngựa

### Hiệu ứng đặc biệt
- ✅ **Bụi đất** (particles) sau vó ngựa
- ✅ **Speed lines** khi sprint
- ✅ **Camera shake** khi đoàn đua sát nhau
- ✅ **Flash trắng** khi về đích
- ✅ **Slow motion** sau finish

---

## 4. THUẬT TOÁN PRE-DETERMINED RESULT

### Nguyên lý
- ✅ Random kết quả 1 LẦN DUY NHẤT (Fisher-Yates shuffle)
- ✅ Sinh bezier path dựa trên kết quả
- ✅ Animation chỉ playback, KHÔNG random trong game loop
- ✅ Công bằng 100%, kịch tính 100%

### 4 Script Templates (v0.5.0)
| Template | Tỉ lệ | Mô tả |
|----------|-------|-------|
| **The Comeback** | 50% | Chạy sau 70%, vượt lên cuối |
| **The Scare** | 25% | Dẫn đầu → suýt mất → vượt lại |
| **The Duel** | 20% | 2 ngựa top đua song mã suốt cuộc |
| **The Pack** | 5% | 5-6 ngựa gần nhau đến 85% |

> **Note**: The Runaway đã disabled vì quá dễ đoán

### Thời gian về đích
- Top 1-3: gap **0.2-0.8s** (sát nút!)
- Top 4+: gap **0.5-1.5s** (rõ ràng)
- **DNF**: Ngựa không về đích dừng ở 60-90% track

---

## 5. LEADERBOARD TRACKER (v0.5.0)

### Bảng xếp hạng Real-time
- ✅ **Panel góc trên trái**: Cập nhật ranking liên tục
- ✅ **Top N Pinned**: Những người thắng hiển thị cố định với 🥇🥈🥉
- ✅ **Finish Time Display**: ✓ + thời gian cho TẤT CẢ người về đích
- ✅ **DNF Display**: Đỏ "DNF" cho người không kịp về đích
- ✅ **Scroll Support**: Mouse wheel scroll khi > 15 entries

### Trạng thái kết thúc
- ✅ Race giữ nguyên RACING state sau khi hoàn tất
- ✅ Enter/ESC để xem overlay kết quả chi tiết
- ✅ Leaderboard tracker hiển thị kết quả cuối cùng

---

## 5. ÂM THANH

### Danh sách SFX
| File | Mô tả | Duration |
|------|-------|----------|
| countdown.mp3 | "3-2-1" đếm ngược | 3s |
| start_horn.mp3 | Còi xuất phát | 1s |
| hooves_loop.mp3 | Vó ngựa (loop, pitch theo speed) | 2s |
| crowd_ambient.mp3 | Khán giả nền (loop) | 10s |
| crowd_cheer.mp3 | Reo hò gần đích | 3s |
| finish_bell.mp3 | Chuông về đích | 1s |
| fanfare.mp3 | Nhạc chiến thắng | 5s |

### Đồng bộ âm thanh
- ✅ Pitch vó ngựa tăng theo velocity
- ✅ Crowd volume tăng khi gần đích (70%+)
- ✅ Tự động timeline theo kịch bản

---

## 6. MÀN HÌNH CHIẾN THẮNG

### Victory Timeline
```
0.0s  Flash trắng + slow-motion
1.0s  Zoom vào ngựa thắng
2.0s  Confetti rơi + fanfare
2.5s  Podium nổi lên
3.0s  Top 2, Top 3 xuất hiện
4.0s  Bảng xếp hạng đầy đủ
```

### Confetti System
- ✅ 200-500 particles
- ✅ Hình chữ nhật nhỏ, xoay random
- ✅ Màu: vàng, đỏ, xanh, bạc
- ✅ Physics: gravity + wind + rotation

### Podium
- ✅ Bục 3 vị trí (vàng-bạc-đồng)
- ✅ Avatar phóng to
- ✅ Spotlight effect

---

## 7. LỊCH SỬ & EXPORT

### Lưu trữ
- ✅ Tự động lưu mỗi phiên đua
- ✅ Lưu vào LocalStorage (~5-10MB)
- ✅ Session → nhiều Races

### Màn hình lịch sử
- ✅ Danh sách tất cả phiên đua
- ✅ Thống kê tổng người thắng
- ✅ Filter theo thời gian

### Export
- ✅ Xuất CSV kết quả toàn bộ session
- ✅ Chụp screenshot (html2canvas)

---

## 8. HIỂN THỊ & UI

### Target Display
- ✅ **Full HD 1920x1080** (projector/TV)
- ✅ Text size lớn, đọc xa được
- ✅ Contrast cao, nền tối

### Bảng màu
```
Track:      #2D5016 (xanh cỏ đậm)
Background: #1A1A2E (xanh đen tối)
Gold:       #E6B800 (huy chương)
Danger:     #C0392B (accent đỏ)
Text:       #FFFFFF (trắng)
```

### Responsive
- ✅ Fullscreen mode (F11)
- ✅ Presentation Mode (ẩn UI quản lý)

---

## 9. XỬ LÝ EDGE CASES

| Case | Xử lý |
|------|-------|
| < 2 người | Cảnh báo, disable nút đua |
| Top N > số người | Tự động giảm top |
| Tất cả bị exclude | Disable nút đua |
| File rỗng | Thông báo lỗi |
| Tên trùng | Thêm suffix (1), (2) |
| Ảnh quá lớn | Auto resize |
| LocalStorage đầy | Cảnh báo, option xóa |
| Photo Finish | Hiển thị "Photo Finish!" |

---

## 10. TRIỂN KHAI OFFLINE

### Build
```bash
npm run build → dist/ (2-5MB)
```

### start.bat
- ✅ PowerShell HTTP server (có sẵn Win 10/11)
- ✅ Auto-open browser localhost:8080
- ✅ Không cần cài thêm gì

### Portable
- ✅ Copy dist/ ra USB
- ✅ Nén .rar gửi mail
- ✅ Chạy offline 100%

---

## 11. NGÔN NGỮ

- ✅ UI: **100% Tiếng Việt**
- ✅ Buttons: Bắt đầu, Dừng, Nhập, Xuất...
- ✅ Messages: Vietnamese error/warning
- ✅ Victory: "VÔ ĐỊCH", "CHÚC MỪNG"
