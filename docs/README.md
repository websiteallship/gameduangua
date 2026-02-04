# HORSE RACE LUCKY DRAW

> Game đua ngựa quay số may mắn - Chạy 100% offline trên trình duyệt

## Quick Start

```bash
npm install
npm run dev
```

## Build & Deploy Offline

```bash
npm run build
# Copy thư mục dist/ ra USB
# Double-click start.bat
```

## Tính năng

- 🏇 Animation đua ngựa mượt 60fps
- 📊 Import danh sách từ CSV/Excel
- 🎨 Avatar tự động hoặc custom
- 🏆 Màn hình chiến thắng với confetti
- 💾 Lưu lịch sử tất cả phiên đua
- 📴 Chạy 100% offline

## Cấu hình

| Tham số | Mô tả | Mặc định |
|---------|-------|----------|
| Top N | Số người thắng | 3 |
| Duration | Thời gian đua | 30s |
| Lanes | Số làn đua | 8 |

## Tài liệu

- [Kiến trúc hệ thống](./docs/architecture/)
- [Hướng dẫn sử dụng](./docs/user-guide/)
- [API Reference](./docs/api/)
- [Development](./docs/development/)

## Tech Stack

- Vite + TypeScript
- HTML5 Canvas 2D
- Tailwind CSS
- SheetJS (xlsx)
- Web Audio API

## License

MIT
