# ADR-003: Offline Deployment via start.bat

## Status
✅ **Accepted** - 2026-02-04

## Context

Game sẽ chạy tại sự kiện (tiệc cuối năm, company event) với điều kiện:
- Máy sự kiện KHÔNG có mạng internet
- Máy sự kiện KHÔNG cài Node.js
- Cần đơn giản: copy → chạy

## Decision

**Chọn phương án Portable Local Server:**
1. Build production với Vite (base: './')
2. Tạo `start.bat` sử dụng PowerShell HttpListener
3. Copy thư mục `dist/` ra USB
4. Double-click `start.bat` để chạy

## Consequences

### Pros ✅
- **Zero installation**: Không cần cài thêm gì
- **Portable**: Copy đi đâu cũng chạy
- **Windows compatible**: PowerShell có sẵn Win 10/11
- **Full features**: ES Modules, fetch() hoạt động
- **Simple**: 1 file .bat, 1 thư mục dist/

### Cons ❌
- Chỉ chạy trên Windows
- Cần mở terminal (dù auto)
- Port 8080 có thể bị conflict

## Alternatives Considered

| Option | Lý do loại bỏ |
|--------|---------------|
| Mở index.html trực tiếp | ES Modules bị block trên file:// |
| Electron | Package lớn (~150MB), overkill |
| Cài Node.js + serve | Cần cài đặt trước |
| Python http.server | Python có thể không có sẵn |

## Implementation

```bat
@echo off
cd /d "%~dp0"
powershell -Command "Start-Process 'http://localhost:8080'; ..."
```

## Checklist trước sự kiện
- [ ] Test start.bat trên máy khác
- [ ] Kiểm tra port 8080 không bị dùng
- [ ] Backup dist/ ra USB dự phòng
