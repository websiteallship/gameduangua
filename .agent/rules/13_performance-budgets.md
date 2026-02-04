# Horse Race Lucky Draw - Performance Budgets

## Load Time Budgets

| Metric | Target | Max |
|--------|--------|-----|
| First Contentful Paint | < 1s | 2s |
| Time to Interactive | < 2s | 3s |
| Total Bundle Size | < 500KB | 1MB |

## Bundle Size Breakdown

| Component | Target | Max |
|-----------|--------|-----|
| JS (minified + gzip) | < 200KB | 300KB |
| CSS (minified + gzip) | < 30KB | 50KB |
| Sprites (total) | < 300KB | 500KB |
| Audio (total) | < 1.5MB | 2MB |
| **TOTAL** | < 2MB | 3MB |

## Runtime Performance

### Frame Rate
```
Target: 60 FPS stable
Minimum: 30 FPS (degraded mode)
Alert threshold: < 45 FPS for 5 seconds
```

### Memory
```
Initial: < 50MB
Peak (during race): < 150MB
After 10 races: < 200MB (no leak)
```

### Particle Limits
```
Dust particles: max 100 active
Confetti particles: max 500 active
Speed lines: max 50 active
```

## Monitoring (Dev Mode)

```typescript
// FPS counter
let frameCount = 0;
let lastFpsTime = performance.now();
let currentFps = 60;

function updateFps() {
  frameCount++;
  const now = performance.now();
  if (now - lastFpsTime >= 1000) {
    currentFps = frameCount;
    frameCount = 0;
    lastFpsTime = now;
    
    if (currentFps < 45) {
      console.warn(`[PERF] FPS dropped to ${currentFps}`);
    }
  }
}

// Memory monitoring
function checkMemory() {
  if (performance.memory) {
    const usedMB = performance.memory.usedJSHeapSize / 1024 / 1024;
    if (usedMB > 150) {
      console.warn(`[PERF] Memory usage: ${usedMB.toFixed(1)}MB`);
    }
  }
}
```

## Build Optimization

### Vite Config
```typescript
build: {
  minify: 'terser',
  terserOptions: {
    compress: {
      drop_console: true,
      drop_debugger: true
    }
  },
  rollupOptions: {
    output: {
      manualChunks: {
        vendor: ['xlsx']
      }
    }
  }
}
```

### Image Optimization
- Sprites: TinyPNG / ImageOptim
- Use WebP where supported
- Lazy load non-critical assets
