# ADR-002: Sử dụng HTML5 Canvas 2D cho Rendering

## Status
✅ **Accepted** - 2026-02-04

## Context

Game cần render animation đua ngựa với:
- 60 FPS ổn định
- 8-16-32-64 ngựa cùng lúc
- Particle effects (bụi đất, confetti)
- Sprite animation

## Decision

**Chọn HTML5 Canvas 2D API** thay vì DOM manipulation hoặc WebGL.

## Consequences

### Pros ✅
- **Performance tốt**: 60 FPS với nhiều objects
- **Control pixel-level**: Vẽ chính xác những gì muốn
- **Sprite animation**: Native support cho drawImage
- **Particles**: Dễ implement với draw calls
- **Cross-browser**: Hỗ trợ tốt trên mọi browser hiện đại

### Cons ❌
- Không có accessibility (screen readers không đọc được)
- Text rendering kém hơn DOM
- Không có CSS styling
- Cần tự handle events (click detection)

## Alternatives Considered

| Option | Lý do loại bỏ |
|--------|---------------|
| DOM + CSS Animation | Performance kém với nhiều elements |
| WebGL | Overkill cho 2D game, learning curve cao |
| SVG Animation | Performance kém với nhiều animated elements |
| Game Engine (Phaser, PixiJS) | Thêm dependency lớn, game đơn giản không cần |

## Implementation Notes

```typescript
// Canvas setup
const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

// Handle Retina displays
const dpr = window.devicePixelRatio || 1;
canvas.width = 1920 * dpr;
canvas.height = 1080 * dpr;
ctx.scale(dpr, dpr);
```
