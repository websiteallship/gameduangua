# Horse Race Lucky Draw - Browser Compatibility

## Supported Browsers

### Primary (PHẢI hoạt động hoàn hảo)
| Browser | Version | Priority |
|---------|---------|----------|
| Chrome | 90+ | ⭐⭐⭐ |
| Edge | 90+ | ⭐⭐⭐ |

### Secondary (Nên hoạt động)
| Browser | Version | Priority |
|---------|---------|----------|
| Firefox | 88+ | ⭐⭐ |
| Safari | 14+ | ⭐⭐ |

### Not Supported
- IE 11 và trước
- Mobile browsers (không phải target)

## Feature Detection

```typescript
// Check required features
const REQUIRED_FEATURES = {
  canvas: !!document.createElement('canvas').getContext,
  localStorage: !!window.localStorage,
  fileReader: !!window.FileReader,
  audioContext: !!(window.AudioContext || (window as any).webkitAudioContext),
};

function checkBrowserSupport(): boolean {
  const missing = Object.entries(REQUIRED_FEATURES)
    .filter(([, supported]) => !supported)
    .map(([name]) => name);
  
  if (missing.length > 0) {
    showError(`Trình duyệt không hỗ trợ: ${missing.join(', ')}. Vui lòng dùng Chrome hoặc Edge.`);
    return false;
  }
  return true;
}
```

## Polyfills (nếu cần)

```typescript
// ResizeObserver (cho responsive canvas)
if (!window.ResizeObserver) {
  // Fallback to window resize event
}

// Crypto.randomUUID
if (!crypto.randomUUID) {
  crypto.randomUUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  };
}
```

## CSS Prefixes

```css
/* Tailwind tự xử lý, nhưng nếu custom CSS */
.animated {
  -webkit-animation: spin 1s linear infinite;
  animation: spin 1s linear infinite;
}
```

## Testing Matrix

| Feature | Chrome | Edge | Firefox | Safari |
|---------|--------|------|---------|--------|
| Canvas 2D | ✅ | ✅ | ✅ | ✅ |
| Web Audio | ✅ | ✅ | ✅ | ⚠️ (user gesture) |
| LocalStorage | ✅ | ✅ | ✅ | ⚠️ (private mode) |
| FileReader | ✅ | ✅ | ✅ | ✅ |
| ES2020 | ✅ | ✅ | ✅ | ✅ |
