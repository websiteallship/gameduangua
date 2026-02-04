# PHÂN TÍCH CHUYÊN SÂU: GAME ĐUA NGỰA - LUCKY DRAW

> Phiên bản: 1.0
> Mục đích: Thay thế trò chơi quay số truyền thống bằng trải nghiệm đua ngựa trực quan
> Môi trường: Chạy 100% local trên trình duyệt web
> Ngữ cảnh sử dụng: Sự kiện, tiệc công ty, team building - dùng 1 lần hoặc nhiều phiên trong 1 buổi

---

## MỤC LỤC

1. [Tổng quan giải pháp kỹ thuật](#1-tổng-quan-giải-pháp-kỹ-thuật)
2. [Kiến trúc kỹ thuật](#2-kiến-trúc-kỹ-thuật)
3. [Phân tích logic trò chơi](#3-phân-tích-logic-trò-chơi)
4. [Thiết kế UI/UX](#4-thiết-kế-uiux)
5. [Quy trình xử lý dữ liệu & Avatar](#5-quy-trình-xử-lý-dữ-liệu--avatar)
6. [Hệ thống quản lý phiên đua](#6-hệ-thống-quản-lý-phiên-đua)
7. [Hệ thống Animation & Hiệu ứng](#7-hệ-thống-animation--hiệu-ứng)
8. [Lưu trữ & Lịch sử](#8-lưu-trữ--lịch-sử)
9. [Xử lý Edge Cases & Rủi ro](#9-xử-lý-edge-cases--rủi-ro)
10. [Cấu trúc thư mục dự án](#10-cấu-trúc-thư-mục-dự-án)

---

## 1. TỔNG QUAN GIẢI PHÁP KỸ THUẬT

### 1.1. Tại sao chạy local thuần (Static Site)?

| Tiêu chí | Giải pháp Local (Static) | Giải pháp có Backend |
|-----------|-------------------------|----------------------|
| Triển khai | Mở file HTML hoặc `npx serve` | Cần cài đặt server |
| Phụ thuộc | Không (zero dependency khả thi) | Node.js, DB, etc. |
| Tốc độ setup | < 1 phút | 10-30 phút |
| Offline | Hoạt động hoàn toàn offline | Phụ thuộc |
| Phù hợp "dùng 1 lần" | Tối ưu | Over-engineering |

**Kết luận:** Static site với vanilla JS (hoặc 1 bundled file) là giải pháp phù hợp nhất. Toàn bộ logic chạy trên trình duyệt. Không cần server, không cần cài đặt, không cần internet.

### 1.2. Cách khởi chạy đề xuất

- **Cách 1 (Đơn giản nhất):** Double-click file `index.html` - mở trực tiếp trên trình duyệt. Hạn chế: một số trình duyệt block FileReader API trên protocol `file://`.
- **Cách 2 (Khuyến nghị):** Dùng bất kỳ local server đơn giản nào. Ví dụ: `npx serve` hoặc VS Code Live Server extension. Đảm bảo mọi API hoạt động.
- **Cách 3 (Portable):** Đóng gói thành 1 file `.html` duy nhất (inline CSS + JS + assets base64). Copy USB, gửi email, mở ở đâu cũng chạy.

### 1.3. Stack công nghệ khuyến nghị

| Thành phần | Công nghệ | Lý do |
|------------|-----------|-------|
| Rendering đua ngựa | **HTML5 Canvas 2D** | Hiệu suất cao, kiểm soát pixel-level animation, vẽ được sprite ngựa, đường đua, hiệu ứng bụi |
| UI quản lý | **HTML/CSS thuần** (hoặc Tailwind CDN) | Đơn giản, không build step |
| Logic game | **Vanilla JavaScript (ES6+)** | Không phụ thuộc framework |
| Đọc Excel | **SheetJS (xlsx.js)** - load từ CDN hoặc bundle | Thư viện duy nhất cần thiết, hỗ trợ CSV + Excel |
| Lưu trữ | **LocalStorage + SessionStorage** | Có sẵn trên mọi trình duyệt |
| Animation UI | **CSS Animations + Canvas** | Kết hợp cho các phần khác nhau |
| Âm thanh | **Web Audio API + file .mp3 nhúng** | Tiếng vó ngựa, tiếng reo hò |

---

## 2. KIẾN TRÚC KỸ THUẬT

### 2.1. Kiến trúc tổng thể - Mô hình State Machine

Game vận hành theo mô hình **Finite State Machine (FSM)** với các trạng thái rõ ràng:

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   SETUP     │────>│   READY      │────>│   RACING    │
│  (Nhập DS)  │     │ (Chờ start)  │     │ (Đang đua)  │
└─────────────┘     └──────────────┘     └─────────────┘
                          ^                      │
                          │                      v
                    ┌──────────────┐     ┌─────────────┐
                    │   REVIEW     │<────│   FINISH    │
                    │ (Xem lịch sử)│     │ (Kết quả)   │
                    └──────────────┘     └─────────────┘
```

**Các trạng thái chi tiết:**

| State | Mô tả | Hành động người dùng | Chuyển tiếp |
|-------|--------|----------------------|-------------|
| `SETUP` | Import file, quản lý DS, cài đặt | Upload CSV/Excel, chỉnh avatar, set top N, set thời gian | -> `READY` |
| `READY` | Xem đường đua, các ngựa xếp hàng | Loại trừ người chơi, bắt đầu đua | -> `RACING` |
| `RACING` | Animation đua đang chạy | Không can thiệp (chỉ xem) | -> `FINISH` |
| `FINISH` | Hiển thị kết quả, màn hình chiến thắng | Xem top, lưu kết quả | -> `READY` hoặc `REVIEW` |
| `REVIEW` | Xem lịch sử các phiên đua | Duyệt lịch sử | -> `READY` |

### 2.2. Module hóa hệ thống

```
Game System
├── DataManager          # Import/Export dữ liệu, quản lý danh sách
│   ├── FileParser       # Đọc CSV, Excel
│   ├── AvatarManager    # Xử lý ảnh avatar
│   └── ParticipantPool  # CRUD người tham gia
│
├── RaceEngine           # Core logic đua
│   ├── RandomEngine     # Thuật toán random công bằng
│   ├── PhysicsModel     # Mô phỏng tốc độ/gia tốc
│   ├── RaceTimer        # Đồng hồ đếm ngược
│   └── RankCalculator   # Tính thứ hạng real-time
│
├── Renderer             # Hiển thị
│   ├── TrackRenderer    # Vẽ đường đua
│   ├── HorseRenderer    # Vẽ/animate ngựa
│   ├── UIRenderer       # Giao diện quản lý
│   └── EffectRenderer   # Hiệu ứng (bụi, confetti, flash)
│
├── AudioManager         # Âm thanh
│   ├── SFX              # Hiệu ứng âm thanh
│   └── BGM              # Nhạc nền
│
├── HistoryManager       # Lưu trữ lịch sử
│   ├── RaceRecorder     # Ghi lại phiên đua
│   └── StorageAdapter   # LocalStorage adapter
│
└── ConfigManager        # Cài đặt
    ├── RaceConfig       # Thời gian, số top, số lane
    └── DisplayConfig    # Theme, ngôn ngữ
```

### 2.3. Luồng dữ liệu chính (Data Flow)

```
[File CSV/Excel]
       │
       v
  FileParser ──parse──> Array<Participant>
       │                       │
       v                       v
  AvatarManager          ParticipantPool
  (resize, crop,         (lưu trữ, CRUD,
   fallback)              đánh dấu exclude)
       │                       │
       └───────────┬───────────┘
                   v
            RaceEngine.init(participants[])
                   │
                   v
            RaceEngine.start()
                   │
            ┌──────┴──────┐
            │  Game Loop   │  (requestAnimationFrame)
            │  60fps tick  │
            │              │
            │  Mỗi tick:   │
            │  1. RandomEngine.roll()      -> delta tốc độ
            │  2. PhysicsModel.update()    -> vị trí mới
            │  3. RankCalculator.rank()    -> thứ hạng
            │  4. Renderer.draw()          -> vẽ lên Canvas
            │  5. AudioManager.sync()      -> đồng bộ âm thanh
            └──────┬──────┘
                   │
                   v (khi ngựa đầu tiên chạm đích)
            RaceEngine.finish()
                   │
                   v
            HistoryManager.save(raceResult)
                   │
                   v
            VictoryScreen.show(topN)
```

---

## 3. PHÂN TÍCH LOGIC TRÒ CHƠI

### 3.1. Thuật toán đua - "Controlled Randomness"

Đây là phần CORE quan trọng nhất. Mục tiêu: **kết quả hoàn toàn ngẫu nhiên** nhưng **quá trình đua phải hấp dẫn, kịch tính**.

#### 3.1.1. Mô hình vật lý đơn giản hóa

Mỗi con ngựa có các thuộc tính runtime:

```
Horse {
  position: number      // Vị trí hiện tại (0 -> TRACK_LENGTH)
  velocity: number      // Vận tốc hiện tại
  acceleration: number  // Gia tốc hiện tại (thay đổi liên tục)
  stamina: number       // Thể lực (giảm dần, ảnh hưởng max speed)
  state: enum           // IDLE | RUNNING | SPRINTING | TIRED | FINISHED
}
```

#### 3.1.2. Công thức cập nhật mỗi frame

```
Mỗi tick (1/60 giây):

1. Tính gia tốc ngẫu nhiên:
   noise = random_gaussian(0, NOISE_FACTOR)

2. Áp dụng "drama factor" (tạo kịch tính):
   - Nếu ngựa đang dẫn đầu quá xa → giảm nhẹ gia tốc (kéo lại)
   - Nếu ngựa đang bét → thi thoảng cho "burst" tốc độ
   - Khi gần đích (80-100%) → tăng variance (ai cũng có thể thắng)

3. Cập nhật vận tốc:
   velocity += acceleration * deltaTime
   velocity = clamp(velocity, MIN_SPEED, MAX_SPEED * stamina_factor)

4. Cập nhật vị trí:
   position += velocity * deltaTime

5. Cập nhật thể lực:
   stamina -= DECAY_RATE * velocity  (chạy nhanh = mệt nhanh)
```

#### 3.1.3. Hệ thống "Drama Engine" - Tạo kịch tính

Đây là điểm khác biệt lớn nhất so với random đơn giản. Drama Engine đảm bảo cuộc đua LUÔN hấp dẫn:

**Giai đoạn đua (chia theo % tiến trình):**

| Giai đoạn | % Tiến trình | Đặc điểm | Cách xử lý |
|-----------|-------------|-----------|-------------|
| Xuất phát | 0-10% | Hỗn loạn ban đầu | Variance cao, ngựa giật cục, chen nhau |
| Đoạn đầu | 10-40% | Dàn hàng, tìm vị trí | Variance trung bình, bắt đầu phân tách |
| Giữa đường | 40-70% | Ganh đua chính | Áp dụng rubber-banding nhẹ, có ngựa vượt lên/tụt lại |
| Nước rút | 70-90% | Tăng tốc | Giảm rubber-banding, ai mạnh thì vượt |
| Photo finish | 90-100% | Cao trào | Variance cao nhất, cho phép "lật kèo" cuối cùng |

**Rubber-banding Algorithm (Cân bằng động):**

```
Khái niệm: Ngựa dẫn đầu quá xa bị kéo chậm lại,
ngựa bét quá xa được đẩy nhanh lên.

rubber_band_force = (average_position - horse.position) * RUBBER_FACTOR

Trong đó:
- RUBBER_FACTOR giảm dần theo tiến trình cuộc đua
- Giai đoạn đầu: RUBBER_FACTOR = 0.3 (kéo mạnh, giữ đoàn đua gần nhau)
- Giai đoạn cuối: RUBBER_FACTOR = 0.05 (gần như không kéo, để random quyết định)
```

**Đảm bảo công bằng - Giải thích quan trọng:**

- Drama Engine CHỈ ảnh hưởng đến QUÁ TRÌNH đua, KHÔNG quyết định NGƯỜI THẮNG
- Kết quả cuối cùng vẫn 100% do random quyết định
- Rubber-banding chỉ giữ đoàn đua "gần nhau" để tạo cảm giác cạnh tranh
- Ở 10% cuối cùng, rubber-banding gần như biến mất → kết quả thuần random
- Có thể tắt hoàn toàn Drama Engine trong config nếu cần pure random

#### 3.1.4. Thuật toán chọn Top N

```
Khi cuộc đua kết thúc (hoặc hết thời gian):

1. Sắp xếp tất cả ngựa theo position (giảm dần)
2. Lấy top N ngựa đầu tiên
3. Đánh thứ hạng: 1st, 2nd, 3rd, ...
4. Trường hợp hòa (position chênh lệch < EPSILON):
   - Hiển thị "Photo Finish!"
   - Random chọn người thắng giữa những người hòa
   - Hoặc: cho cả 2 vào top (nếu config cho phép)
```

#### 3.1.5. Điều kiện kết thúc cuộc đua

Có 2 chế độ kết thúc, cài đặt được:

| Chế độ | Mô tả | Khi nào dùng |
|--------|--------|--------------|
| **Timer Mode** | Đua trong X giây, hết giờ → xếp hạng theo vị trí | Khi muốn kiểm soát thời gian sự kiện |
| **Finish Line Mode** | Ngựa thứ N về đích → dừng đua | Khi muốn trải nghiệm tự nhiên hơn |

**Trong Timer Mode:** Cần calibrate tốc độ sao cho ngựa dẫn đầu về đích đúng khoảng thời gian được set. Công thức:

```
base_speed = TRACK_LENGTH / (race_duration * TARGET_COMPLETION_RATIO)

Trong đó TARGET_COMPLETION_RATIO ≈ 0.85-0.95
(ngựa nhanh nhất sẽ về đích ở khoảng 85-95% thời gian đua)
```

### 3.2. Xử lý số lượng người chơi lớn

Khi số người chơi > số lane hiển thị (ví dụ 100 người nhưng chỉ hiển thị được 8-12 lane):

**Giải pháp: Hệ thống vòng đua (Heats)**

```
Ví dụ: 50 người, 8 lane, chọn top 5

Vòng 1 (Heats):
  - Heat 1: 8 người → Top 2 vào chung kết
  - Heat 2: 8 người → Top 2 vào chung kết
  - Heat 3: 8 người → Top 2 vào chung kết
  - ...
  - Heat 7: 2 người → Top 2 vào chung kết (nếu đủ)

Vòng chung kết:
  - ~14 người → chia 2 nhóm hoặc đua 1 lần (tùy config max lane)
  - Chọn top 5 cuối cùng

Hoặc: Đua 1 lần tất cả, nhưng chỉ render 8 lane "camera focus"
(ngựa ngoài camera vẫn chạy logic, chỉ không hiển thị)
```

---

## 4. THIẾT KẾ UI/UX

### 4.1. Màn hình & Luồng điều hướng

```
┌──────────────────────────────────────────────────────┐
│                    MAIN MENU                          │
│                                                       │
│   ┌─────────┐  ┌─────────┐  ┌─────────┐             │
│   │  PHIÊN  │  │   CÀI   │  │  LỊCH   │             │
│   │  ĐUA    │  │   ĐẶT   │  │   SỬ    │             │
│   │  MỚI    │  │         │  │         │             │
│   └────┬────┘  └────┬────┘  └────┬────┘             │
│        │            │            │                    │
└────────┼────────────┼────────────┼────────────────────┘
         v            v            v
   ┌───────────┐ ┌──────────┐ ┌──────────┐
   │ QUẢN LÝ   │ │ SETTINGS │ │ HISTORY  │
   │ DANH SÁCH │ │          │ │ VIEWER   │
   └─────┬─────┘ └──────────┘ └──────────┘
         v
   ┌───────────┐
   │ RACE PREP │ (Xem lane, loại trừ, confirm)
   └─────┬─────┘
         v
   ┌───────────┐
   │  RACING   │ (Animation chính)
   └─────┬─────┘
         v
   ┌───────────┐
   │  VICTORY  │ (Kết quả + celebration)
   └─────┬─────┘
         │
         ├──> Đua tiếp (quay lại RACE PREP)
         └──> Về menu
```

### 4.2. Chi tiết từng màn hình

#### 4.2.1. Màn hình QUẢN LÝ DANH SÁCH

```
┌─────────────────────────────────────────────────────────────┐
│  ĐUA NGỰA LUCKY DRAW                          [Cài đặt ⚙] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─── Import ──────────────────────────────────────┐       │
│  │  [📁 Chọn file CSV/Excel]    [📋 Nhập tay]      │       │
│  │                                                  │       │
│  │  Hỗ trợ: .csv, .xlsx, .xls                     │       │
│  │  Cột bắt buộc: Tên                             │       │
│  │  Cột tùy chọn: Avatar (URL/file path), Nhóm    │       │
│  └──────────────────────────────────────────────────┘       │
│                                                             │
│  Danh sách: 45 người                    [Tìm kiếm 🔍]     │
│  ┌──────────────────────────────────────────────────┐       │
│  │ ☑ │ 🟢 │ [Avatar] │ Nguyễn Văn A  │ Phòng IT   │ [✏️❌]│
│  │ ☑ │ 🟢 │ [Avatar] │ Trần Thị B    │ Phòng HR   │ [✏️❌]│
│  │ ☐ │ 🔴 │ [Avatar] │ Lê Văn C      │ Phòng MKT  │ [✏️❌]│
│  │   (☐ = đã loại trừ khỏi phiên này)              │       │
│  │ ...                                              │       │
│  └──────────────────────────────────────────────────┘       │
│                                                             │
│  Đang tham gia: 43/45     Top: [5 ▼]    Thời gian: [30s ▼]│
│                                                             │
│                    [ 🏇 BẮT ĐẦU ĐUA ]                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Tính năng quan trọng:**
- Checkbox để include/exclude nhanh từng người
- Nút "Select All" / "Deselect All"
- Filter theo nhóm/phòng ban
- Edit inline: đổi tên, đổi avatar
- Kéo thả avatar trực tiếp vào ô
- Nếu người đã thắng ở phiên trước → highlight hoặc auto-exclude (tùy config)

#### 4.2.2. Màn hình ĐUA (RACING) - Layout chính

```
┌─────────────────────────────────────────────────────────────────┐
│  Phiên #3        ⏱ 00:18 / 00:30        Top 5       [Đường đua]│
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  START                                              FINISH 🏁   │
│  ─────────────────────────────────────────────────────────────   │
│  │[Ava]🐎 Nguyễn Văn A ─────────────────── ▶           │  #1   │
│  ─────────────────────────────────────────────────────────────   │
│  │[Ava]🐎 Trần Thị B ──────────────── ▶                │  #3   │
│  ─────────────────────────────────────────────────────────────   │
│  │[Ava]🐎 Phạm Văn D ────────────────────── ▶          │  #2   │
│  ─────────────────────────────────────────────────────────────   │
│  │[Ava]🐎 Hoàng E ──────────── ▶                       │  #5   │
│  ─────────────────────────────────────────────────────────────   │
│  │[Ava]🐎 Ngô F ───────────────── ▶                    │  #4   │
│  ─────────────────────────────────────────────────────────────   │
│                                                                  │
│  ┌──────────────────── Bảng xếp hạng Live ────────────────┐     │
│  │  🥇 Nguyễn Văn A    87%                                │     │
│  │  🥈 Phạm Văn D      84%                                │     │
│  │  🥉 Trần Thị B      79%                                │     │
│  │  4. Ngô F            73%                                │     │
│  │  5. Hoàng E          68%                                │     │
│  └─────────────────────────────────────────────────────────┘     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Ghi chú thiết kế:**
- Camera có thể theo dõi nhóm đầu (pan theo ngựa dẫn đầu)
- Hoặc zoom out thấy toàn bộ đường đua
- Bảng xếp hạng live cập nhật real-time
- Thanh tiến trình (%) cho mỗi ngựa
- Khi ngựa về đích → flash animation + number thứ hạng

#### 4.2.3. Màn hình CHIẾN THẮNG (VICTORY)

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                  │
│                    🎆  🎆  🎆  🎆  🎆                           │
│                                                                  │
│                  ╔═══════════════════╗                           │
│                  ║   CHÚC MỪNG TOP   ║                           │
│                  ╚═══════════════════╝                           │
│                                                                  │
│            ┌───────┐                                             │
│            │       │                                             │
│            │ Ava 1 │    🥇 NGUYỄN VĂN A                        │
│            │       │    Về đích: 28.3s                           │
│            └───────┘                                             │
│                                                                  │
│       ┌──────┐           ┌──────┐                                │
│       │Ava 2 │           │Ava 3 │                                │
│       │      │ 🥈        │      │ 🥉                            │
│       └──────┘           └──────┘                                │
│     Trần Thị B         Phạm Văn D                               │
│                                                                  │
│     4. Hoàng E          5. Ngô F                                 │
│                                                                  │
│     ┌─────────────┐  ┌──────────────┐  ┌───────────────┐        │
│     │ 🏇 Đua tiếp │  │ 📋 Xem chi tiết│ │ 🏠 Về menu   │        │
│     └─────────────┘  └──────────────┘  └───────────────┘        │
│                                                                  │
│                    🎆  🎆  🎆  🎆  🎆                           │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Hiệu ứng Victory:**
- Confetti rơi (particle system CSS hoặc Canvas)
- Podium animation (bục trao giải nổi lên từ dưới)
- Ánh sáng spotlight chiếu vào người thắng
- Âm thanh fanfare
- Avatar người thắng phóng to + hiệu ứng vàng/lấp lánh
- Có thể chụp screenshot kết quả (html2canvas)

### 4.3. Responsive & Hiển thị sự kiện

**Mục tiêu chính:** Game này sẽ chiếu lên màn hình lớn tại sự kiện (projector/TV).

- Thiết kế cho viewport **1920x1080** (Full HD) là chính
- Text size lớn, dễ đọc từ xa
- Màu sắc tương phản cao
- Có chế độ "Presentation Mode" ẩn hết UI quản lý, chỉ hiển thị đua + kết quả
- Hỗ trợ fullscreen (F11 hoặc nút fullscreen)

### 4.4. Bảng màu & Theme gợi ý

```
Đường đua:     #2D5016 (xanh cỏ đậm) → #4A7C2E (xanh cỏ nhạt)
Nền:           #1A1A2E (xanh đen tối - sang trọng)
Accent chính:  #E6B800 (vàng gold - huy chương)
Accent phụ:    #C0392B (đỏ - phấn khích)
Text:          #FFFFFF (trắng) trên nền tối
Lane divider:  #FFFFFF30 (trắng mờ)
```

---

## 5. QUY TRÌNH XỬ LÝ DỮ LIỆU & AVATAR

### 5.1. Import dữ liệu - Quy trình chi tiết

```
Người dùng chọn file
        │
        v
┌─ Xác định định dạng ─┐
│                       │
│  .csv ?  → Parse CSV  │
│  .xlsx ? → Parse XLSX │
│  .xls ?  → Parse XLS  │
│  Khác ?  → Báo lỗi   │
│                       │
└───────┬───────────────┘
        v
┌─ Đọc Header Row ─────────────────────────┐
│                                            │
│  Tìm kiếm các cột theo pattern:           │
│  - Tên/Name/Họ tên/Full Name → name       │
│  - Avatar/Ảnh/Photo/Image   → avatar      │
│  - Nhóm/Group/Phòng/Dept   → group        │
│  - Email                     → email       │
│  - ID/Mã                    → id           │
│                                            │
│  Nếu không tìm thấy cột "Tên":            │
│  → Hiển thị UI chọn cột thủ công          │
│                                            │
└───────┬────────────────────────────────────┘
        v
┌─ Validate & Transform ───────────────────┐
│                                           │
│  Cho mỗi row:                             │
│  1. Trim whitespace tên                   │
│  2. Bỏ row trống                          │
│  3. Deduplicate (cùng tên → cảnh báo)     │
│  4. Generate ID nếu chưa có               │
│  5. Xử lý avatar (xem mục 5.2)           │
│                                           │
└───────┬───────────────────────────────────┘
        v
┌─ Preview & Confirm ──────────────────────┐
│                                           │
│  Hiển thị bảng preview:                   │
│  "Tìm thấy 45 người. Xác nhận import?"   │
│  [Danh sách preview có thể scroll]        │
│  [Nút: Import / Hủy / Quay lại chọn cột] │
│                                           │
└───────────────────────────────────────────┘
```

### 5.2. Xử lý Avatar - Chi tiết kỹ thuật

**Nguồn avatar có thể:**

| Nguồn | Xử lý | Ưu tiên |
|--------|--------|---------|
| File ảnh kéo thả vào UI | FileReader → base64 → lưu | Cao nhất |
| Cột avatar trong file = URL | Fetch ảnh → base64 → lưu | Cao |
| Cột avatar trong file = đường dẫn local | Không khả thi trên web (security) → bỏ qua | Thấp |
| Không có avatar | Dùng avatar mặc định | Fallback |

**Hệ thống Avatar mặc định:**

Khi người chơi không có avatar, hệ thống tự sinh avatar:

```
Phương án 1 - Initials Avatar (khuyến nghị):
  - Lấy chữ cái đầu của họ + tên
  - Vẽ lên canvas hình tròn với màu nền random (từ palette đẹp)
  - Ví dụ: "Nguyễn Văn A" → vòng tròn xanh dương với chữ "NA"

Phương án 2 - Numbered Jockey:
  - Mỗi người được gán 1 bộ đồ jockey (kỵ sĩ) với màu sắc khác nhau
  - Số áo = thứ tự trong danh sách

Phương án 3 - Random Animal Icons:
  - Bộ icon động vật đa dạng, gán random
```

**Xử lý kỹ thuật ảnh avatar:**

```
Input Image (bất kỳ kích thước)
        │
        v
┌─ Resize ──────────────────────┐
│  Target: 128x128 px           │
│  Giữ tỷ lệ, crop center      │
│  Dùng OffscreenCanvas         │
└───────┬───────────────────────┘
        v
┌─ Crop hình tròn ─────────────┐
│  clip-path: circle(50%)       │
│  hoặc canvas arc masking      │
└───────┬───────────────────────┘
        v
┌─ Convert & Store ─────────────┐
│  Chuyển sang base64 JPEG      │
│  Quality: 0.7 (giảm dung lượng)│
│  Lưu vào LocalStorage         │
│  Key: "avatar_{participant_id}"│
└───────────────────────────────┘
```

**Giới hạn LocalStorage:**

- LocalStorage ~5-10MB tùy trình duyệt
- 1 avatar 128x128 JPEG quality 0.7 ≈ 5-15KB
- 200 avatars ≈ 1-3MB → an toàn
- Nếu > 500 người: cân nhắc dùng IndexedDB thay thế

### 5.3. Nhập liệu thủ công (Manual Input)

Ngoài import file, cần hỗ trợ nhập tay nhanh:

```
Chế độ nhập nhanh:
┌────────────────────────────────┐
│ Nhập danh sách (mỗi dòng 1 tên): │
│ ┌──────────────────────────┐   │
│ │ Nguyễn Văn A             │   │
│ │ Trần Thị B               │   │
│ │ Lê Văn C                 │   │
│ │ ...                      │   │
│ └──────────────────────────┘   │
│ [Thêm vào danh sách]          │
└────────────────────────────────┘
```

---

## 6. HỆ THỐNG QUẢN LÝ PHIÊN ĐUA

### 6.1. Khái niệm Session & Race

```
Session (Phiên sự kiện)
├── Tạo khi mở game lần đầu
├── Chứa toàn bộ danh sách người chơi
├── Có nhiều Race (cuộc đua)
│
├── Race #1
│   ├── Participants: [A, B, C, D, E, F, G, H]  (8 người)
│   ├── Excluded: [I, J]  (2 người bị loại)
│   ├── Config: { topN: 3, duration: 30s }
│   ├── Result: { 1st: C, 2nd: A, 3rd: F }
│   └── Timestamp: 2024-01-15T19:30:00
│
├── Race #2
│   ├── Participants: [A, B, D, E, G, H, I, J]  (8 người, C & F đã thắng → auto exclude)
│   ├── Config: { topN: 2, duration: 30s }
│   ├── Result: { 1st: J, 2nd: D }
│   └── Timestamp: 2024-01-15T19:35:00
│
└── Race #3 ...
```

### 6.2. Quy tắc loại trừ (Exclusion Rules)

Cài đặt được 3 chế độ:

| Chế độ | Mô tả | Use case |
|--------|--------|----------|
| **Manual Only** | Chỉ loại trừ thủ công | Linh hoạt, người MC tự quyết |
| **Auto Exclude Winners** | Người đã thắng tự động bị loại ở phiên sau | Đảm bảo mỗi người chỉ thắng 1 lần |
| **Smart Exclude** | Đã thắng giải lớn → loại. Giải nhỏ → giảm trọng số | Cân bằng giữa công bằng và thú vị |

### 6.3. Luồng vận hành 1 phiên đua

```
1. MC/Người điều khiển mở game
2. Import danh sách (nếu chưa có) hoặc dùng DS đã có
3. Cài đặt: Top N = ?, Thời gian = ?
4. Review danh sách, loại trừ nếu cần
5. Nhấn "Bắt đầu đua"
6. Đếm ngược 3-2-1
7. Animation đua chạy
8. Kết thúc → Hiển thị kết quả
9. Lưu lịch sử tự động
10. Quay lại bước 3 hoặc 4 cho phiên tiếp theo
```

---

## 7. HỆ THỐNG ANIMATION & HIỆU ỨNG

### 7.1. Sprite Animation cho ngựa

**Khuyến nghị dùng Sprite Sheet:**

```
Mỗi con ngựa có 1 sprite sheet chứa các frame animation:

States:
├── Idle (3-4 frames): Đứng yên, đuôi phe phẩy
├── Walk (6-8 frames): Đi chậm (tốc độ thấp)
├── Run (8-12 frames): Chạy bình thường
├── Sprint (8-12 frames): Chạy nước rút (nhanh hơn Run)
└── Celebrate (4-6 frames): Ăn mừng (cho ngựa thắng)

Chuyển animation state theo velocity:
- velocity < 30%: Walk
- velocity 30-80%: Run
- velocity > 80%: Sprint

Frame rate animation tỷ lệ thuận với velocity:
- Ngựa chạy nhanh → animation nhanh hơn (chân quay nhanh)
- Ngựa chạy chậm → animation chậm (chân bước chậm)
```

**Phương án thay thế nếu không có sprite:**

```
CSS Animation đơn giản:
- Icon ngựa (emoji 🏇 hoặc SVG)
- Bounce animation (nhún lên xuống) theo tốc độ
- Scale nhẹ khi tăng tốc
- Đơn giản hơn nhưng vẫn hiệu quả
```

### 7.2. Hiệu ứng đường đua

| Hiệu ứng | Kỹ thuật | Mô tả |
|-----------|----------|-------|
| Bụi đất | Canvas particles | Hạt bụi bay ra sau vó ngựa, nhiều hơn khi nhanh |
| Cỏ bay | CSS animation | Cỏ rung khi ngựa chạy qua |
| Vệt speed line | Canvas lines | Đường kẻ ngang mờ dần khi ngựa nhanh |
| Camera shake | CSS transform | Rung nhẹ khi nhiều ngựa chạy cùng lúc |
| Đường đua texture | Canvas pattern | Texture cỏ/đất lặp lại |
| Vạch đích | Canvas/CSS | Cờ sọc đen trắng kinh điển |
| Khán đài | Background layer | Layer phía sau có khán giả (tĩnh hoặc animate) |

### 7.3. Hiệu ứng âm thanh

```
Danh sách SFX cần thiết:

🔊 race_countdown.mp3      - "3... 2... 1..." hoặc tiếng chuông
🔊 race_start_horn.mp3     - Tiếng còi/horn xuất phát
🔊 hooves_running.mp3      - Tiếng vó ngựa (loop, pitch thay đổi theo speed)
🔊 crowd_ambient.mp3       - Tiếng khán giả ồn ào (loop background)
🔊 crowd_cheer.mp3         - Tiếng reo hò khi gần đích
🔊 finish_bell.mp3         - Tiếng chuông khi về đích
🔊 victory_fanfare.mp3     - Nhạc chiến thắng
🔊 confetti_pop.mp3        - Tiếng pháo giấy

Tổng dung lượng ước tính: 500KB - 2MB (nén MP3)
Có thể nhúng base64 vào JS để chạy offline
```

### 7.4. Hiệu ứng chiến thắng (Victory Celebration)

```
Timeline hiệu ứng chiến thắng:

0.0s  - Ngựa đầu tiên chạm đích
0.0s  - Flash trắng toàn màn hình (100ms)
0.1s  - Slow motion cho các ngựa còn lại (0.3x speed)
0.5s  - Tất cả dừng lại
1.0s  - Zoom camera vào ngựa thắng
1.5s  - Hiển thị tên + avatar phóng to
2.0s  - Confetti bắt đầu rơi
2.0s  - Nhạc fanfare bắt đầu
2.5s  - Podium (bục) nổi lên từ dưới
3.0s  - Top 2, Top 3 xuất hiện trên podium
4.0s  - Hiển thị đầy đủ bảng xếp hạng
5.0s+ - Confetti tiếp tục, chờ user action

Particle System cho Confetti:
- 200-500 particles
- Hình: hình chữ nhật nhỏ, xoay random
- Màu: vàng, đỏ, xanh, bạc
- Physics: gravity + wind + rotation
- Fade out sau 5-8 giây
```

---

## 8. LƯU TRỮ & LỊCH SỬ

### 8.1. Cấu trúc dữ liệu lưu trữ

```
LocalStorage Keys:

"hrd_session"         → Session metadata
"hrd_participants"    → Danh sách đầy đủ người tham gia
"hrd_avatars"         → Avatar data (base64)
"hrd_races"           → Mảng kết quả các phiên đua
"hrd_config"          → Cài đặt người dùng
```

**Schema chi tiết:**

```
Session {
  id: string (UUID)
  name: string ("Tiệc cuối năm 2024")
  createdAt: timestamp
  totalRaces: number
}

Participant {
  id: string (UUID)
  name: string
  group: string | null
  avatarKey: string | null    // reference to avatar in storage
  isExcluded: boolean
  wins: number                // số lần thắng trong session
  totalRaces: number          // số lần tham gia
}

RaceResult {
  id: string (UUID)
  raceNumber: number
  timestamp: timestamp
  config: {
    topN: number
    duration: number          // seconds
    mode: "timer" | "finish_line"
    dramaLevel: number        // 0-100
  }
  participants: string[]       // IDs người tham gia phiên này
  rankings: [
    { participantId: string, position: number, finishTime: number }
  ]
  topWinners: string[]        // IDs top N
}

Config {
  defaultTopN: number
  defaultDuration: number
  exclusionMode: "manual" | "auto" | "smart"
  soundEnabled: boolean
  maxLanes: number
  theme: string
}
```

### 8.2. Màn hình lịch sử

```
┌─────────────────────────────────────────────────┐
│  LỊCH SỬ CÁC PHIÊN ĐUA                        │
├─────────────────────────────────────────────────┤
│                                                  │
│  Phiên #1 - 19:30  │  8 người  │  Top 3         │
│  🥇 Nguyễn Văn A                                │
│  🥈 Trần Thị B                                  │
│  🥉 Lê Văn C                                    │
│  ─────────────────────────────────────           │
│  Phiên #2 - 19:35  │  6 người  │  Top 2         │
│  🥇 Phạm Thị D                                  │
│  🥈 Hoàng E                                     │
│  ─────────────────────────────────────           │
│  Phiên #3 - 19:42  │  10 người │  Top 1         │
│  🥇 Ngô Văn F                                   │
│                                                  │
│  ─────────────────────────────────────           │
│  TỔNG KẾT:                                      │
│  Tổng người thắng giải: 8                       │
│  Tổng phiên đua: 3                              │
│  ─────────────────────────────────────           │
│  [📋 Export kết quả CSV]  [🖼 Chụp màn hình]    │
│                                                  │
└─────────────────────────────────────────────────┘
```

### 8.3. Export kết quả

Hỗ trợ xuất kết quả toàn bộ session:

```
Export CSV format:
Phiên,Thứ hạng,Tên,Nhóm,Thời gian về đích
1,1,Nguyễn Văn A,IT,24.3s
1,2,Trần Thị B,HR,25.1s
1,3,Lê Văn C,MKT,26.8s
2,1,Phạm Thị D,IT,22.7s
...
```

---

## 9. XỬ LÝ EDGE CASES & RỦI RO

### 9.1. Edge Cases quan trọng

| Case | Tình huống | Xử lý |
|------|-----------|--------|
| **Quá ít người** | Chỉ có 1-2 người trong danh sách | Cảnh báo "Cần ít nhất 2 người". Nếu 2 người → vẫn cho đua. |
| **Top N > số người** | Set top 5 nhưng chỉ có 3 người | Tự động giảm top = số người. Cảnh báo user. |
| **Tất cả bị exclude** | User exclude hết mọi người | Disable nút "Bắt đầu". Hiển thị "Không còn ai để đua". |
| **File rỗng** | Upload CSV không có dữ liệu | Thông báo lỗi rõ ràng. |
| **Tên trùng** | 2 người cùng tên "Nguyễn Văn A" | Thêm suffix tự động: "Nguyễn Văn A (1)", "Nguyễn Văn A (2)". Cảnh báo user. |
| **Ảnh quá lớn** | Upload ảnh 10MB | Resize + compress xuống 128x128 tự động. |
| **LocalStorage đầy** | Quá nhiều avatar/lịch sử | Cảnh báo + option xóa dữ liệu cũ. |
| **Tab bị đóng giữa cuộc đua** | User lỡ đóng tab | Race state KHÔNG được lưu giữa chừng (cố ý). Mỗi cuộc đua phải hoàn thành 1 lượt. |
| **Trình duyệt cũ** | IE, Safari cũ | Kiểm tra feature support khi load. Hiển thị cảnh báo nếu không tương thích. |
| **Nhiều người cùng về đích** | 2+ ngựa chạm đích cùng lúc (< 0.01s chênh lệch) | Hiển thị "Photo Finish!" + random quyết định hoặc cho đồng hạng |

### 9.2. Rủi ro kỹ thuật & Giải pháp

| Rủi ro | Mức độ | Giải pháp |
|--------|--------|-----------|
| Performance drop khi nhiều ngựa (>20) | Trung bình | Giới hạn hiển thị 12-16 lane. Ngựa ngoài camera chạy logic-only. |
| Canvas blurry trên màn hình Retina | Thấp | Set canvas size = display size × devicePixelRatio |
| FileReader không hoạt động trên file:// | Cao | Hướng dẫn dùng local server. Auto-detect và hiển thị hướng dẫn. |
| SheetJS library không load (offline) | Trung bình | Bundle vào file JS chính. Hoặc fallback chỉ hỗ trợ CSV (tự parse). |
| Âm thanh không tự phát (Autoplay policy) | Cao | Yêu cầu user click "Bật âm thanh" trước khi đua. Nút bắt đầu = user gesture → unlock audio. |
| Memory leak khi đua nhiều phiên | Thấp | Cleanup Canvas, clear interval/timeout giữa các phiên. |

### 9.3. Trình duyệt khuyến nghị

| Trình duyệt | Hỗ trợ | Ghi chú |
|-------------|---------|---------|
| Chrome 90+ | Tối ưu | Khuyến nghị chính |
| Firefox 90+ | Tốt | Hoạt động đầy đủ |
| Edge 90+ | Tốt | Chromium-based |
| Safari 15+ | Khá | Cần test kỹ audio policy |
| Mobile browsers | Hạn chế | Không tối ưu cho màn hình nhỏ, nhưng vẫn chạy được |

---

## 10. CẤU TRÚC THƯ MỤC DỰ ÁN

### 10.1. Cấu trúc đề xuất

```
gameduangua/
│
├── index.html              # Entry point duy nhất
│
├── css/
│   ├── main.css            # Style chính
│   ├── race.css            # Style đường đua
│   ├── victory.css         # Style màn hình chiến thắng
│   └── animations.css      # Keyframes & transitions
│
├── js/
│   ├── app.js              # Entry point JS, state machine
│   ├── data-manager.js     # Import/export, CRUD danh sách
│   ├── race-engine.js      # Core logic đua (random, physics, drama)
│   ├── renderer.js         # Canvas rendering
│   ├── horse-sprite.js     # Sprite animation handler
│   ├── particle-system.js  # Hiệu ứng hạt (bụi, confetti)
│   ├── audio-manager.js    # Quản lý âm thanh
│   ├── history-manager.js  # Lưu/đọc lịch sử
│   ├── ui-controller.js    # DOM manipulation, event handlers
│   └── utils.js            # Helpers, UUID, random utils
│
├── assets/
│   ├── sprites/            # Sprite sheets ngựa
│   │   ├── horse-run.png
│   │   └── horse-celebrate.png
│   ├── audio/              # File âm thanh
│   │   ├── countdown.mp3
│   │   ├── hooves.mp3
│   │   ├── crowd.mp3
│   │   ├── fanfare.mp3
│   │   └── finish.mp3
│   ├── bg/                 # Background images
│   │   ├── track-grass.png
│   │   └── grandstand.png
│   └── icons/              # UI icons
│       ├── trophy.svg
│       └── horse-icon.svg
│
├── lib/                    # Thư viện bên thứ 3
│   └── xlsx.mini.min.js    # SheetJS (đọc Excel) - bundled
│
├── data/                   # File mẫu
│   └── sample.csv          # File CSV mẫu để test
│
└── GAME_ANALYSIS.md        # File này
```

### 10.2. Phương án "Single File" (Tối giản)

Nếu muốn gói gọn nhất có thể:

```
gameduangua/
├── index.html              # TẤT CẢ trong 1 file
│                           # (inline CSS, JS, base64 assets)
└── GAME_ANALYSIS.md
```

Ưu điểm: Copy 1 file, mở ở đâu cũng chạy.
Nhược điểm: File lớn (2-5MB), khó maintain.
Khuyến nghị: Develop với cấu trúc đầy đủ → build thành 1 file khi deploy.

---

## PHỤ LỤC

### A. Tham số cấu hình người dùng có thể điều chỉnh

| Tham số | Giá trị mặc định | Phạm vi | Mô tả |
|---------|-------------------|---------|--------|
| `topN` | 3 | 1 - (tổng người) | Số người thắng giải |
| `raceDuration` | 30 | 10 - 120 (giây) | Thời gian đua |
| `maxLanes` | 8 | 4 - 16 | Số lane hiển thị tối đa |
| `dramaLevel` | 70 | 0 - 100 | Mức độ kịch tính (0 = pure random) |
| `exclusionMode` | "manual" | manual/auto/smart | Chế độ loại trừ |
| `soundEnabled` | true | true/false | Bật/tắt âm thanh |
| `raceMode` | "timer" | timer/finish_line | Chế độ kết thúc |
| `showLiveRanking` | true | true/false | Hiện bảng xếp hạng live |
| `countdownTime` | 3 | 3/5 (giây) | Thời gian đếm ngược |

### B. Checklist trước khi sử dụng tại sự kiện

```
☐ Test trên máy tính sẽ dùng tại sự kiện
☐ Kiểm tra kết nối projector/TV (resolution, tỷ lệ)
☐ Test Fullscreen mode
☐ Chuẩn bị file danh sách CSV/Excel
☐ Chuẩn bị avatar (nếu có)
☐ Test import file thành công
☐ Test chạy 1-2 phiên đua thử
☐ Kiểm tra âm thanh output
☐ Backup file game vào USB dự phòng
☐ Clear lịch sử cũ nếu cần
☐ Đặt browser ở chế độ fullscreen (F11)
☐ Tắt notification trên máy tính
```

### C. Glossary

| Thuật ngữ | Giải thích |
|-----------|-----------|
| Heat | Vòng loại khi có quá nhiều người, chia thành nhiều nhóm đua |
| Lane | Làn đua, mỗi ngựa chạy trên 1 lane riêng |
| Rubber-banding | Kỹ thuật cân bằng tốc độ, kéo khoảng cách các ngựa lại gần nhau |
| Drama Engine | Hệ thống tạo kịch tính, không ảnh hưởng kết quả cuối cùng |
| Photo Finish | Tình huống 2+ ngựa về đích gần như cùng lúc |
| Sprite Sheet | Ảnh chứa nhiều frame animation, dùng để vẽ hoạt hình |
| FSM | Finite State Machine - mô hình quản lý trạng thái game |
| Session | Phiên sự kiện (1 buổi tiệc = 1 session, có nhiều race) |
| Race | 1 cuộc đua cụ thể trong session |

---

> **Ghi chú cuối:** Tài liệu này là bản phân tích thiết kế. Mọi thông số (con số, tỷ lệ, timing)
> là giá trị khuyến nghị và sẽ được tinh chỉnh trong quá trình phát triển thực tế.
> Ưu tiên hàng đầu: **đơn giản, ổn định, vui vẻ** - phù hợp với bối cảnh sử dụng 1 lần tại sự kiện.
