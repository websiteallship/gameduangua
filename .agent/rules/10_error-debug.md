# Horse Race Lucky Draw - Error Handling & Debug

## Error Handling

### Try-Catch Required
```typescript
// File operations
try {
  const data = await parseFile(file);
} catch (error) {
  showError('Không thể đọc file. Vui lòng kiểm tra định dạng.');
  console.error('[FileParser]', error);
}

// LocalStorage
try {
  localStorage.setItem(key, JSON.stringify(data));
} catch (error) {
  showError('Không thể lưu dữ liệu. Bộ nhớ có thể đã đầy.');
}

// Audio
try {
  await audioContext.resume();
} catch (error) {
  console.warn('[Audio] Cannot resume:', error);
  // Continue without audio
}
```

### Graceful Degradation
| Component | Nếu lỗi | Fallback |
|-----------|---------|----------|
| Audio | Không phát được | Chạy không âm thanh |
| Avatar | Không load được | Initials avatar |
| Sprite | Không load được | Colored rectangle |
| LocalStorage | Đầy | Warn user, không lưu history |

### User-Friendly Messages
```typescript
// ❌ SAI: Technical error
showError('TypeError: Cannot read property of undefined');

// ✅ ĐÚNG: Vietnamese, actionable
showError('Có lỗi xảy ra. Vui lòng thử lại.');
```

---

## Debug Mode

### Enable/Disable
```typescript
const DEBUG = import.meta.env.DEV; // true in dev, false in prod

if (DEBUG) {
  console.log('[Race]', raceState);
}
```

### Debug Overlays
```typescript
if (DEBUG) {
  // Show FPS counter
  ctx.fillText(`FPS: ${fps}`, 10, 20);
  
  // Show horse positions
  horses.forEach(h => {
    ctx.fillText(`${h.name}: ${h.position.toFixed(2)}`, 10, 40 + h.lane * 20);
  });
  
  // Show particle count
  ctx.fillText(`Particles: ${particles.length}`, 10, 200);
}
```

### Debug Hotkeys (Dev only)
| Key | Action |
|-----|--------|
| `D` | Toggle debug overlay |
| `P` | Pause/resume game loop |
| `F` | Fast forward (2x speed) |
| `R` | Restart current race |
| `1-5` | Force specific template |

---

## Logging

### Log Levels
```typescript
const log = {
  debug: (msg: string, ...args: any[]) => DEBUG && console.log(`[DEBUG] ${msg}`, ...args),
  info: (msg: string, ...args: any[]) => console.info(`[INFO] ${msg}`, ...args),
  warn: (msg: string, ...args: any[]) => console.warn(`[WARN] ${msg}`, ...args),
  error: (msg: string, ...args: any[]) => console.error(`[ERROR] ${msg}`, ...args),
};
```

### What to Log
- ✅ State transitions
- ✅ Race results
- ✅ File import success/failure
- ✅ Critical errors
- ❌ Every frame update (spam)
- ❌ Mouse movements
