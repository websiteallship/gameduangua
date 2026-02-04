# 🐴 Horse Race Lucky Draw

> Game đua ngựa quay số may mắn - Chạy 100% offline trên trình duyệt

## 📋 Mục lục

- [Yêu cầu hệ thống](#-yêu-cầu-hệ-thống)
- [Cài đặt nhanh](#-cài-đặt-nhanh)
- [Cài đặt Skills cho AI](#-cài-đặt-skills-cho-ai)
- [Chạy Development](#-chạy-development)
- [Build Production](#-build-production)
- [Cấu trúc dự án](#-cấu-trúc-dự-án)

---

## 💻 Yêu cầu hệ thống

| Yêu cầu | Phiên bản |
|---------|-----------|
| Node.js | >= 18.x |
| npm | >= 9.x |
| Git | >= 2.x |
| Python | >= 3.8 (cho script cài skills) |

---

## 🚀 Cài đặt nhanh

### 1. Clone repository

```bash
git clone <repo-url>
cd gameduangua
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Chạy development server

```bash
npm run dev
```

Mở trình duyệt: http://localhost:5173

---

## 🧠 Cài đặt Skills cho AI

Dự án sử dụng bộ skills từ [antigravity-awesome-skills](https://github.com/sickn33/antigravity-awesome-skills).

### Cách 1: Dùng script tự động (Khuyến nghị)

```bash
# Windows
python scripts/install_skills.py

# Linux/Mac
python3 scripts/install_skills.py
```

Script sẽ tự động:
- Clone repo skills nếu chưa có
- Copy các skills cần thiết vào `.agent/skills/`
- Đặt tên với prefix số thứ tự

### Cách 2: Cài thủ công

```bash
# 1. Clone repo skills
git clone https://github.com/sickn33/antigravity-awesome-skills.git temp_skills

# 2. Copy skills cần thiết
# Copy từ temp_skills/skills/<skill-name> vào .agent/skills/<số>_<skill-name>

# 3. Xóa thư mục tạm
rm -rf temp_skills
```

### Danh sách skills cần thiết

| # | Skill | Lý do |
|---|-------|-------|
| 01 | 2d-games | Game development principles |
| 02 | canvas-design | Canvas rendering |
| 03 | typescript-expert | TypeScript patterns |
| 04 | javascript-mastery | JS fundamentals |
| 05 | tailwind-patterns | CSS styling |
| 06 | algorithmic-art | Visual effects |
| 07 | architecture | System design |
| 08 | ui-ux-pro-max | UI/UX design |
| 09 | web-performance-optimization | Performance |
| 10 | systematic-debugging | Debug methodology |

---

## 🛠 Chạy Development

```bash
# Start dev server với hot reload
npm run dev

# Type checking
npm run type-check

# Linting
npm run lint
```

---

## 📦 Build Production

```bash
# Build cho production
npm run build

# Preview build
npm run preview
```

Output sẽ ở thư mục `dist/`.

### Deploy Offline (USB)

1. Chạy `npm run build`
2. Copy thư mục `dist/` ra USB
3. Mở `start.bat` trên máy sự kiện

---

## 📁 Cấu trúc dự án

```
gameduangua/
├── .agent/                 # AI Configuration
│   ├── rules/              # Coding rules (15 files)
│   ├── skills/             # AI skills (39+ skills)
│   └── workflows/          # Workflows (4 files)
│
├── docs/                   # Documentation
│   ├── adr/                # Architecture Decision Records
│   ├── architecture/       # System architecture
│   ├── design/             # Wireframes, specs, assets
│   ├── api/                # API reference
│   ├── development/        # Dev guides
│   └── user-guide/         # User documentation
│
├── src/                    # Source code
│   ├── core/               # Game core (GameLoop, StateMachine, DataImporter)
│   ├── entities/           # Game entities (Horse)
│   ├── rendering/          # Canvas renderers
│   └── styles/             # CSS styles
│
├── public/                 # Static assets
│   ├── data/
│   │   └── participants.json   # 👈 Danh sách người chơi
│   └── avatars/                # 👈 Thư mục chứa ảnh avatar
│
├── .ai/                    # AI Context Files
│   ├── PROJECT_CONTEXT.md  # Project context for AI
│   ├── AI_SESSIONS.md      # AI work sessions log
│   └── KNOWN_ISSUES.md     # Known bugs
```

---

## 📥 Import Người Chơi (v0.6.0+)

### Cách 1: Sửa file JSON trực tiếp

Chỉnh sửa `public/data/participants.json`:

```json
[
  {
    "id": "p_1",
    "name": "Nguyễn Văn A",
    "avatar": "/avatars/nguyen_van_a.jpg"
  },
  {
    "id": "p_2",
    "name": "Trần Thị B"
  }
]
```

### Cách 2: Import từ CSV/Excel

1. Chuẩn bị file Excel với cột **Name** (bắt buộc) và **Avatar** (tùy chọn - tên file ảnh)
2. Copy ảnh avatar vào `public/avatars/`
3. Vào **Settings ⚙️** → **Import CSV/Excel**
4. Kéo thả file hoặc chọn file
5. Xác nhận cột tên → **Xác nhận Import**

### Quản lý người chơi

Vào **Settings ⚙️** → **Quản lý**:

| Nút | Chức năng |
|-----|-----------|
| 🔄 Reload JSON | Xóa cache và load lại từ `participants.json` |
| 📤 Export | Tải xuống danh sách hiện tại dưới dạng JSON |
| 🗑️ Xóa hết | Xóa tất cả người chơi |

### Thêm avatar mới

Sau khi thêm/xóa ảnh avatar trong `public/avatars/`, **chạy script để cập nhật danh sách**:

```bash
cd public/avatars
python generate_avatars.py
```

Script sẽ tự động tạo lại file `avatars.json` từ các file ảnh trong thư mục.

---

## 📖 Tài liệu

| Tài liệu | Mô tả |
|----------|-------|
| [.ai/PROJECT_CONTEXT.md](./.ai/PROJECT_CONTEXT.md) | Context tổng quan |
| [docs/FEATURES.md](./docs/FEATURES.md) | Danh sách tính năng |
| [docs/architecture/](./docs/architecture/) | Kiến trúc hệ thống |
| [docs/design/wireframes.md](./docs/design/wireframes.md) | Wireframes UI |

---

## 🤖 Làm việc với AI

Dự án được thiết kế để AI có thể hiểu và phát triển hiệu quả:

1. **Đọc context trước**: AI sẽ đọc `.ai/PROJECT_CONTEXT.md` trước khi code
2. **Follow rules**: 15 rules trong `.agent/rules/`
3. **Use workflows**: `/feature-implementation`, `/bug-fix`, `/project-review`
4. **Update docs**: Tự động cập nhật CHANGELOG, AI_SESSIONS sau mỗi task

---

## 📝 License

MIT
