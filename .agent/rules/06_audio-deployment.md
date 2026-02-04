# Horse Race Lucky Draw - Audio & Deployment Rules

## Web Audio API

### Audio Manager Pattern
```typescript
class AudioManager {
  private ctx: AudioContext;
  private sounds: Map<string, AudioBuffer>;
  private musicGain: GainNode;
  private sfxGain: GainNode;
  
  // PHẢI gọi sau user interaction
  async resume() {
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }
}
```

### Sound Files Required
| File | Duration | Usage |
|------|----------|-------|
| countdown.mp3 | 3s | "3-2-1" đếm ngược |
| start_horn.mp3 | 1s | Còi xuất phát |
| hooves_loop.mp3 | 2s (loop) | Vó ngựa |
| crowd_ambient.mp3 | 10s (loop) | Khán giả nền |
| crowd_cheer.mp3 | 3s | Reo hò gần đích |
| finish_bell.mp3 | 1s | Chuông về đích |
| fanfare.mp3 | 5s | Nhạc chiến thắng |

### Audio Sync with Race
```typescript
// Pitch vó ngựa theo tốc độ
hoovesSource.playbackRate.value = 0.8 + (velocity * 0.4);

// Crowd volume tăng khi gần đích
if (progress > 0.7) {
  crowdVolume = 0.3 + (progress - 0.7) / 0.3 * 0.7;
}
```

---

## Offline Deployment

### Vite Config (BẮT BUỘC)
```typescript
// vite.config.ts
export default defineConfig({
  base: './',  // CRITICAL: relative paths
  build: {
    outDir: 'dist',
    assetsDir: 'assets'
  }
});
```

### Build Output
```
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── [other assets]
├── start.bat          # PowerShell HTTP server
└── sample.csv
```

### start.bat Requirements
- PowerShell HTTP server (có sẵn Win 10/11)
- Auto-open browser ở localhost:8080
- MIME types cho: .html, .js, .css, .png, .jpg, .mp3, .svg, .json, .csv

### Pre-Event Checklist
- [ ] npm run build thành công
- [ ] Test start.bat trên máy dev
- [ ] Copy dist/ ra USB
- [ ] Test trên máy khác
- [ ] Test projector connection
- [ ] Test audio output
- [ ] Tắt Windows notifications
- [ ] Chạy 2-3 phiên đua thử
