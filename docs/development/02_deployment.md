# Triển khai Offline (USB)

## Build production

```bash
npm run build
```

## Output

```
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── sprites, audio, etc.
├── start.bat          # Auto-generated
└── sample.csv
```

## start.bat

File này tự động:
1. Khởi động PowerShell HTTP server
2. Mở browser ở localhost:8080
3. Full screen mode

## Triển khai

1. Copy thư mục `dist/` ra USB
2. Cắm USB vào máy sự kiện
3. Double-click `start.bat`
4. Nhấn F11 để fullscreen

## Pre-Event Checklist

- [ ] Build thành công
- [ ] Test start.bat trên máy khác
- [ ] Test projector connection
- [ ] Test audio speakers
- [ ] Tắt Windows notifications
- [ ] Chạy 2-3 phiên thử
- [ ] Chuẩn bị file danh sách

## Troubleshooting

| Vấn đề | Giải pháp |
|--------|-----------|
| Màn hình trắng | Kiểm tra base: './' trong vite.config |
| Audio không phát | Click vào trang trước |
| File không import | Copy file vào cùng thư mục |
