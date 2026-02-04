# HORSE RACE LUCKY DRAW - TÓM TẮT PHƯƠNG ÁN TRIỂN KHAI

## PHƯƠNG ÁN CHỌN

**Vite + Vanilla TypeScript + HTML5 Canvas + Tailwind CSS**

| Tiêu chí | Đánh giá |
|-----------|----------|
| Cài đặt | `npm install` → `npm run dev` → xong |
| Giao diện | Tailwind CSS - UI hiện đại, không cần viết CSS thủ công |
| Animation đua | HTML5 Canvas - mượt 60fps, kiểm soát pixel-level |
| Hiệu ứng hồi hộp | Pre-determined Result + Scripted Animation |
| Deploy sự kiện | `npm run build` → copy thư mục `dist/` → mở `start.bat` |
| Offline | 100% - không cần internet khi chạy |

**Tại sao không chọn phương án khác:**

- Single HTML file: khó maintain, giới hạn thiết kế, không hot-reload khi dev
- React/Vue: over-engineering cho game dùng 1 lần, thêm layer abstraction không cần thiết
- Pure static (không build tool): không có module system, khó tổ chức code khi project phức tạp lên

---

## TECH STACK

```
Vite              → Build tool, dev server, hot reload
TypeScript        → Type safety, code dễ maintain
HTML5 Canvas 2D   → Render đường đua, ngựa, hiệu ứng
Tailwind CSS      → UI quản lý (danh sách, settings, history)
SheetJS (xlsx)    → Đọc file CSV / Excel (bundled, không cần mạng)
Web Audio API     → Âm thanh vó ngựa, fanfare
LocalStorage      → Lưu lịch sử, config
```

---

## KIẾN TRÚC

### State Machine - 5 màn hình

```
SETUP ──> READY ──> RACING ──> FINISH ──> REVIEW
  ^         ^                     │          │
  │         └─────────────────────┘          │
  └──────────────────────────────────────────┘
```

| Màn hình | Chức năng |
|----------|-----------|
| SETUP | Import CSV/Excel, quản lý danh sách, gán avatar |
| READY | Xem lane, loại trừ người, cài đặt top N + thời gian |
| RACING | Canvas animation đua ngựa |
| FINISH | Màn hình chiến thắng, podium, confetti |
| REVIEW | Lịch sử tất cả phiên đua, export CSV |

### Cấu trúc thư mục

```
gameduangua/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
│
├── src/
│   ├── main.ts                 # Entry point
│   ├── style.css               # Tailwind directives
│   │
│   ├── core/
│   │   ├── state-machine.ts    # Quản lý state game
│   │   ├── race-engine.ts      # Random kết quả + sinh kịch bản đua
│   │   ├── path-generator.ts   # Sinh đường chạy (bezier/keyframe) cho từng ngựa
│   │   ├── script-templates.ts # Các mẫu kịch bản kịch tính
│   │   └── config.ts           # Hằng số, tham số mặc định
│   │
│   ├── managers/
│   │   ├── data-manager.ts     # Import file, CRUD danh sách
│   │   ├── avatar-manager.ts   # Xử lý ảnh, fallback initials
│   │   ├── audio-manager.ts    # SFX + BGM
│   │   └── history-manager.ts  # LocalStorage CRUD
│   │
│   ├── renderers/
│   │   ├── track-renderer.ts   # Vẽ đường đua, lane, vạch đích
│   │   ├── horse-renderer.ts   # Vẽ + animate sprite ngựa
│   │   ├── particle-system.ts  # Bụi đất, confetti, sparkle
│   │   └── victory-renderer.ts # Podium, celebration
│   │
│   ├── ui/
│   │   ├── setup-screen.ts     # UI import + danh sách
│   │   ├── ready-screen.ts     # UI chuẩn bị đua
│   │   ├── racing-overlay.ts   # Timer, ranking live
│   │   ├── finish-screen.ts    # Kết quả
│   │   └── history-screen.ts   # Lịch sử
│   │
│   └── utils/
│       ├── file-parser.ts      # Parse CSV/Excel
│       └── helpers.ts          # UUID, format, clamp
│
├── public/
│   ├── sprites/                # Sprite sheets ngựa
│   ├── audio/                  # File âm thanh
│   └── bg/                     # Background textures
│
└── data/
    └── sample.csv              # File mẫu
```

---

## LOGIC ĐUA - PRE-DETERMINED RESULT

### Thay đổi cốt lõi so với phương án cũ

**Phương án cũ (Real-time Random):**
Random xảy ra mỗi frame → Drama Engine cố gắng cân bằng → kết quả phụ thuộc vào cả random lẫn physics → phức tạp, khó kiểm soát, có edge cases.

**Phương án mới (Pre-determined Result):**
Random kết quả TRƯỚC → sinh kịch bản animation SAU → phát lại animation → đơn giản, kiểm soát hoàn toàn, không edge cases.

### So sánh 2 phương án

```
CŨ: Real-time Random
┌──────────┐     ┌──────────────────────────────────┐     ┌────────┐
│  START   │────>│ Mỗi frame: random + physics +    │────>│ KẾT QUẢ│
│          │     │ rubber-band + drama + clamp + ... │     │ (???)  │
└──────────┘     └──────────────────────────────────┘     └────────┘
Vấn đề: kết quả không dự đoán được → khó tạo kịch tính có chủ đích
         rubber-banding có thể ảnh hưởng fairness
         cần xử lý tie-breaking, calibrate speed vs timer
         phức tạp ~300-500 dòng logic

─────────────────────────────────────────────────────────────────────

MỚI: Pre-determined Result
┌──────────┐     ┌──────────┐     ┌──────────────┐     ┌────────┐
│ RANDOM   │────>│ SINH     │────>│ PHÁT LẠI     │────>│ KẾT QUẢ│
│ KẾT QUẢ  │     │ KỊCH BẢN │     │ ANIMATION    │     │ (biết) │
│ (1 dòng) │     │ (curves) │     │ (mỗi frame)  │     │        │
└──────────┘     └──────────┘     └──────────────┘     └────────┘
Ưu điểm: kết quả công bằng tuyệt đối (chỉ 1 lần random)
          kiểm soát 100% độ kịch tính
          không có edge cases
          đơn giản hơn ~150-200 dòng logic
```

### Luồng xử lý chi tiết

```
Bước 1: RANDOM KẾT QUẢ
─────────────────────────
Input:  [A, B, C, D, E, F, G, H]  (8 người tham gia)
Config: topN = 3

Xử lý: Fisher-Yates shuffle toàn bộ mảng
Output: [D, A, F, | G, B, H, E, C]
         ─────────
         Top 3 (ngẫu nhiên tuyệt đối)

→ D = hạng 1, A = hạng 2, F = hạng 3
→ Phần còn lại: thứ tự random cho vị trí 4-8

Bước 2: GÁN THỜI GIAN VỀ ĐÍCH
─────────────────────────────────
Race duration = 30s

Hạng 1 (D): finishTime = 27.0s  (về đích ở 90% thời gian)
Hạng 2 (A): finishTime = 27.3s  (cách nhau 0.2-0.5s → sát nút!)
Hạng 3 (F): finishTime = 27.8s  (cách nhau 0.3-0.8s)
Hạng 4 (G): finishTime = 28.5s  (gap lớn hơn → rõ ràng thua)
Hạng 5 (B): finishTime = 29.0s
...
Hạng 8 (C): finishTime = 30.0s  (về cuối cùng khi hết giờ)

Quy tắc gap:
- Top 1-3: gap NHỎ (0.2-0.5s) → tạo cảm giác sát nút
- Top 4+:  gap LỚN hơn (0.5-1.5s) → rõ ràng phân biệt

Bước 3: SINH ĐƯỜNG CHẠY (PATH GENERATION)
──────────────────────────────────────────
Mỗi con ngựa nhận 1 "path" = chuỗi keyframes vị trí theo thời gian.
Path được sinh sao cho:
- Điểm cuối = vạch đích tại đúng finishTime
- Quá trình = đầy kịch tính

Chi tiết xem mục "Sinh đường chạy kịch tính" bên dưới.

Bước 4: PHÁT ANIMATION
───────────────────────
Game loop (60fps):
  t = thời gian hiện tại (0 → 30s)
  Với mỗi con ngựa:
    position = path.getPositionAt(t)    // đọc từ curve đã sinh sẵn
    velocity = path.getVelocityAt(t)    // đạo hàm → biết nhanh/chậm
    Renderer.drawHorse(position, velocity)

→ KHÔNG CÓ RANDOM nào trong bước này
→ Chỉ đọc dữ liệu đã tính sẵn → vẽ
```

### Sinh đường chạy kịch tính (Path Generation)

Đây là phần sáng tạo nhất của phương án mới. Biết trước ai thắng → có thể thiết kế "kịch bản phim" cho cuộc đua.

#### Hệ thống Script Templates

Mỗi cuộc đua random chọn 1 trong nhiều mẫu kịch bản:

**Template 1: "Lật kèo cuối cùng" (The Comeback)**
```
Ngựa thắng chạy ở vị trí 4-5 suốt 70% đường đua
→ Bất ngờ tăng tốc mạnh ở 80%
→ Vượt tất cả ở 95%
→ Về nhất sát nút

Cảm xúc: "Trời ơi nó lên rồi! VÔ ĐỊCH!"
```

**Template 2: "Dẫn đầu rồi suýt mất" (The Scare)**
```
Ngựa thắng dẫn đầu từ 20% → 70%
→ Bất ngờ chậm lại, bị 2-3 ngựa đuổi kịp ở 80%
→ Lấy lại phong độ, vượt lên sát vạch đích

Cảm xúc: "Chết rồi sắp bị vượt! ... Phù may quá!"
```

**Template 3: "Cuộc chiến song mã" (The Duel)**
```
2 ngựa (hạng 1 và hạng 2) dẫn đầu sát nhau suốt cuộc đua
→ Liên tục vượt qua nhau (3-5 lần đổi vị trí)
→ Chỉ phân thắng bại ở 1-2 giây cuối cùng

Cảm xúc: "Ai thắng? Ai thắng?! AAAAA!"
```

**Template 4: "Tất cả sát nhau" (The Pack)**
```
5-6 ngựa chạy gần như ngang nhau đến 85%
→ Bung tốc lực cuối cùng
→ Mỗi ngựa tăng/giảm tốc khác nhau
→ Kết quả phân tán trong 1-2 giây cuối

Cảm xúc: "Không biết ai thắng cho đến giây cuối!"
```

**Template 5: "Ngựa ông bà chạy rồi" (The Runaway)**
```
Ngựa thắng dẫn đầu áp đảo từ đầu đến cuối
→ Cuộc chiến thực sự là cho vị trí 2-3
→ 3-4 ngựa tranh nhau hạng 2 rất sát nút

Cảm xúc: "Nhất thì biết rồi, nhưng ai nhì đây?!"
```

#### Cách sinh curve (Bezier Path)

```
Mỗi ngựa có 1 đường cong position(t) từ 0% → 100%:

Input:
  - finishTime: thời điểm về đích
  - template: kịch bản được chọn
  - role: vai trò trong kịch bản (leader/chaser/comeback/filler)

Sinh keyframes:
  t=0%    → position = 0%      (vạch xuất phát)
  t=10%   → position = 8-12%   (+ random noise)
  t=20%   → position = phụ thuộc template & role
  t=30%   → ...
  ...
  t=100%  → position = final   (theo finishTime đã tính)

Giữa các keyframes: nội suy bằng cubic bezier
→ Chuyển động mượt, tự nhiên, không giật

Thêm micro-noise:
  Trên đường curve chính, thêm nhiễu nhỏ (±1-2%)
  → Ngựa không chạy đều như robot
  → Có lúc hơi nhanh, hơi chậm tự nhiên
```

#### Tại sao phương án này tốt hơn?

| Tiêu chí | Real-time Random (cũ) | Pre-determined (mới) |
|-----------|----------------------|---------------------|
| **Công bằng** | 95% - rubber-banding có thể gây bias nhẹ | 100% - Fisher-Yates shuffle hoàn hảo |
| **Kịch tính** | Phụ thuộc may rủi của random | 100% kiểm soát - luôn kịch tính |
| **Độ phức tạp code** | Cao (physics + random + rubber-band + calibrate) | Thấp (shuffle + bezier curves) |
| **Edge cases** | Nhiều (tie, overshoot, timer mismatch) | Không có |
| **Thời gian kết thúc** | Không chính xác, cần calibrate | Chính xác tuyệt đối |
| **Debug / tune** | Khó - random mỗi lần khác nhau | Dễ - có thể replay cùng kịch bản |
| **Thêm kịch bản mới** | Không thể | Thêm 1 template mới = done |

---

## XỬ LÝ DỮ LIỆU

### Import file

```
CSV/Excel → SheetJS parse → Auto-detect cột tên → Preview → Confirm
```

- Cột bắt buộc: **Tên** (auto-detect: "Tên", "Name", "Họ tên", "Full Name")
- Cột tùy chọn: Avatar, Nhóm/Phòng ban, Email
- Nếu không detect được → hiện UI chọn cột thủ công

### Avatar

| Có ảnh | Không có ảnh |
|--------|-------------|
| Upload/kéo thả → resize 128x128 → JPEG 70% → base64 → LocalStorage | Auto-gen: vòng tròn màu + chữ cái đầu họ tên |

### Nhiều người (>16 lane)

Tự động chia **Heats** (vòng loại):
- Mỗi heat: tối đa `maxLanes` người
- Top N mỗi heat → vào chung kết
- Hoặc: đua tất cả nhưng chỉ render camera focus vào nhóm dẫn đầu

---

## HIỆU ỨNG & ÂM THANH

### Animation Canvas

| Hiệu ứng | Mục đích |
|-----------|----------|
| Sprite ngựa 5 states (Idle/Walk/Run/Sprint/Celebrate) | Chuyển động sống động |
| Frame rate sprite tỷ lệ với velocity | Ngựa nhanh → chân quay nhanh |
| Particle bụi đất phía sau vó ngựa | Tăng cảm giác tốc độ |
| Speed lines khi sprint | Nhấn mạnh tăng tốc |
| Camera shake nhẹ khi đoàn đua sát nhau | Tạo cảm giác ganh đua |
| Flash trắng + slow-motion khi về đích | Khoảnh khắc cao trào |

### Đồng bộ âm thanh theo kịch bản

Vì biết trước kịch bản → âm thanh được lập trình chính xác:

```
t = 0s        → countdown "3... 2... 1..." + horn
t = 0-70%     → hooves_loop (pitch tăng dần) + crowd_ambient
t = 70%       → crowd volume tăng (đoàn đua sắp phân thắng bại)
t = 90%       → crowd_cheer (reo hò cao trào)
t = finish    → finish_bell + crowd_explode
t = finish+2s → fanfare + confetti_pop
```

### Celebration khi kết thúc

```
0.0s  Flash trắng + slow-motion
1.0s  Zoom vào ngựa thắng
2.0s  Confetti rơi (300 particles) + fanfare
2.5s  Podium nổi lên
3.0s  Top 2, Top 3 xuất hiện
4.0s  Bảng xếp hạng đầy đủ
```

### Âm thanh (tổng ~1MB)

```
countdown.mp3       3-2-1 đếm ngược
start_horn.mp3      Còi xuất phát
hooves_loop.mp3     Vó ngựa (loop, pitch theo speed)
crowd_ambient.mp3   Khán giả (loop nền)
crowd_cheer.mp3     Reo hò khi gần đích
finish_bell.mp3     Chuông về đích
fanfare.mp3         Nhạc chiến thắng
```

---

## CÀI ĐẶT NGƯỜI DÙNG

| Tham số | Mặc định | Phạm vi |
|---------|----------|---------|
| Số người thắng (Top N) | 3 | 1 → tổng người |
| Thời gian đua | 30s | 10s → 120s |
| Số lane hiển thị | 8 | 4 → 16 |
| Loại trừ tự động người đã thắng | Bật | Bật / Tắt |
| Âm thanh | Bật | Bật / Tắt |

---

## LƯU TRỮ

- **LocalStorage** lưu: danh sách người chơi, avatar (base64), lịch sử phiên đua, cài đặt
- Giới hạn ~5-10MB → đủ cho ~200 người + avatar + lịch sử
- Export kết quả ra CSV bất kỳ lúc nào
- Clear data khi bắt đầu sự kiện mới

---

## TRIỂN KHAI OFFLINE QUA USB

### Vấn đề cần giải quyết

Máy tại sự kiện **KHÔNG có mạng, KHÔNG có Node.js, KHÔNG cài gì thêm**.
Cắm USB → mở thư mục → chạy.

### Giải pháp: Build ra thư mục dist/ + đóng .rar

```
MÁY DEV (có mạng)                    USB / .RAR              MÁY SỰ KIỆN
┌──────────────────┐            ┌────────────────┐     ┌─────────────────────┐
│ npm install      │            │ dist/          │     │ Giải nén .rar       │
│ npm run dev      │  npm run   │ ├─ index.html  │     │ Double-click        │
│ (code & test)    │──build──>  │ ├─ assets/     │────>│   start.bat         │
│                  │            │ ├─ start.bat   │     │ → Tự mở Chrome      │
│                  │            │ └─ sample.csv  │     │   localhost:8080     │
└──────────────────┘            └────────────────┘     └─────────────────────┘
```

### Cấu hình Vite đảm bảo portable

```
vite.config.ts:

1. base: './'                    → TẤT CẢ đường dẫn dùng relative path
2. build.outDir: 'dist'          → output vào thư mục dist/
3. build.assetsDir: 'assets'     → gom JS/CSS/ảnh vào assets/
```

**Tại sao relative path (`./`) là đủ:**
- Vite mặc định dùng absolute path (`/assets/index.js`)
  → Lỗi khi mở từ USB vì không có root `/`
- Đổi thành `./` → `./assets/index.js`
  → Hoạt động ở bất kỳ thư mục nào, bất kỳ ổ đĩa nào
- Copy sang máy khác, đổi tên thư mục, chuyển ổ đĩa → vẫn chạy

### Cấu trúc thư mục build output

```
dist/                               # Thư mục này copy ra USB / nén .rar
├── index.html                      # Entry point (~5KB)
├── assets/
│   ├── index-[hash].js             # Toàn bộ JS bundled (~200-400KB)
│   ├── index-[hash].css            # Toàn bộ CSS compiled (~30-50KB)
│   ├── horse-sprite-[hash].png     # Sprite sheets
│   ├── countdown-[hash].mp3        # Âm thanh
│   ├── hooves-[hash].mp3
│   ├── fanfare-[hash].mp3
│   └── ...                         # Các assets khác
├── start.bat                       # Launcher Windows (PowerShell HTTP server)
└── sample.csv                      # File mẫu
```

**Tổng dung lượng ước tính: 2-5MB** (tùy lượng sprite + audio)

### File start.bat (Launcher)

Dùng PowerShell (có sẵn trên mọi máy Windows 10/11) để tạo HTTP server tạm:

```bat
@echo off
title Horse Race Lucky Draw
echo ============================================
echo   GAME DUA NGUA - LUCKY DRAW
echo ============================================
echo.
echo Dang khoi dong...
echo Trinh duyet se tu dong mo.
echo Dong cua so nay khi ket thuc su dung.
echo.

cd /d "%~dp0"

powershell -ExecutionPolicy Bypass -Command ^
  "Start-Process 'http://localhost:8080';" ^
  "$http = [System.Net.HttpListener]::new();" ^
  "$http.Prefixes.Add('http://localhost:8080/');" ^
  "$http.Start();" ^
  "Write-Host 'Server started at http://localhost:8080';" ^
  "Write-Host 'Press Ctrl+C to stop.';" ^
  "while ($http.IsListening) {" ^
  "  $ctx = $http.GetContext();" ^
  "  $path = $ctx.Request.Url.LocalPath;" ^
  "  if ($path -eq '/') { $path = '/index.html' };" ^
  "  $file = Join-Path $PWD $path.Replace('/','\');" ^
  "  if (Test-Path $file) {" ^
  "    $ext = [IO.Path]::GetExtension($file);" ^
  "    $mime = @{'.html'='text/html';'.js'='application/javascript';'.css'='text/css';'.png'='image/png';'.jpg'='image/jpeg';'.mp3'='audio/mpeg';'.svg'='image/svg+xml';'.json'='application/json';'.csv'='text/csv'};" ^
  "    $ctx.Response.ContentType = if($mime[$ext]){$mime[$ext]}else{'application/octet-stream'};" ^
  "    $bytes = [IO.File]::ReadAllBytes($file);" ^
  "    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)" ^
  "  } else { $ctx.Response.StatusCode = 404 };" ^
  "  $ctx.Response.Close()" ^
  "}"
```

**Tại sao dùng `start.bat` thay vì mở `index.html` trực tiếp:**

| | Mở index.html trực tiếp | Dùng start.bat |
|--|-------------------------|----------------|
| Protocol | `file://` | `http://localhost` |
| ES Modules | Lỗi trên Chrome | Hoạt động |
| fetch() | Bị block | Hoạt động |
| Audio autoplay | Có thể bị block | Ít bị block hơn |
| LocalStorage | Hoạt động | Hoạt động |
| Cần cài đặt | Không | Không (PowerShell có sẵn Win 10/11) |

### Checklist trước sự kiện

```
☐ Build thành công trên máy dev (npm run build)
☐ Test double-click start.bat trên máy dev
☐ Nén thư mục dist/ thành .rar
☐ Copy .rar ra USB
☐ Giải nén trên 1 máy khác, test start.bat
☐ Chuẩn bị file danh sách CSV/Excel
☐ Test import file thành công
☐ Test kết nối projector/TV (resolution, fullscreen F11)
☐ Test âm thanh output (loa/speaker)
☐ Chạy 1-2 phiên đua thử hoàn chỉnh
☐ Tắt notification trên máy sự kiện
```
