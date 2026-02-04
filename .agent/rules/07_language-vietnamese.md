# Horse Race Lucky Draw - Ngôn ngữ & Localization

## Ngôn ngữ chính: TIẾNG VIỆT 100%

### UI Text
Tất cả text hiển thị cho người dùng PHẢI bằng tiếng Việt:

```typescript
// ✅ ĐÚNG
const LABELS = {
  startRace: 'Bắt đầu đua',
  winner: 'Người chiến thắng',
  importFile: 'Nhập danh sách',
  settings: 'Cài đặt',
  history: 'Lịch sử',
  topN: 'Số người thắng',
  duration: 'Thời gian đua',
  exclude: 'Loại trừ',
  back: 'Quay lại',
  confirm: 'Xác nhận',
  cancel: 'Hủy',
  export: 'Xuất file'
};

// ❌ SAI
const LABELS = {
  startRace: 'Start Race',
  winner: 'Winner'
};
```

### Buttons & Actions
| English | Tiếng Việt |
|---------|------------|
| Start | Bắt đầu |
| Stop | Dừng |
| Import | Nhập |
| Export | Xuất |
| Settings | Cài đặt |
| History | Lịch sử |
| Back | Quay lại |
| Next | Tiếp theo |
| Confirm | Xác nhận |
| Cancel | Hủy |
| Delete | Xóa |
| Edit | Sửa |
| Save | Lưu |

### Game States
| State | Hiển thị |
|-------|----------|
| SETUP | Nhập danh sách |
| READY | Chuẩn bị đua |
| RACING | Đang đua |
| FINISH | Kết quả |
| REVIEW | Lịch sử |

### Victory Messages
```typescript
const VICTORY_MESSAGES = {
  champion: 'VÔ ĐỊCH',
  firstPlace: 'Hạng nhất',
  secondPlace: 'Hạng nhì',
  thirdPlace: 'Hạng ba',
  congratulations: 'CHÚC MỪNG',
  photoFinish: 'Về đích sát nút!'
};
```

### Error & Warning Messages
```typescript
const MESSAGES = {
  fileRequired: 'Vui lòng chọn file CSV hoặc Excel',
  nameColumnNotFound: 'Không tìm thấy cột Tên trong file',
  duplicateName: 'Phát hiện tên trùng lặp',
  notEnoughParticipants: 'Cần ít nhất 2 người để bắt đầu đua',
  importSuccess: 'Đã nhập thành công {count} người',
  saveError: 'Lỗi khi lưu dữ liệu'
};
```

### Countdown
```typescript
const COUNTDOWN = ['3', '2', '1', 'XUẤT PHÁT!'];
```

---

## Code Comments

Code comments có thể viết bằng tiếng Anh hoặc tiếng Việt, miễn rõ ràng:

```typescript
// OK: English comments
// Calculate the bezier curve for horse path

// OK: Vietnamese comments  
// Tính đường cong bezier cho đường chạy ngựa
```

---

## Variable & Function Names

Sử dụng tiếng Anh cho code (biến, hàm, class):

```typescript
// ✅ ĐÚNG: English identifiers
function startRace() {}
const participantList = [];
class RaceEngine {}

// ❌ SAI: Vietnamese identifiers
function batDauDua() {}
const danhSachNguoiChoi = [];
```

---

## File Names

Sử dụng tiếng Anh, kebab-case:

```
✅ state-machine.ts
✅ race-engine.ts
✅ victory-screen.ts

❌ may-trang-thai.ts
❌ dong-co-dua.ts
```
