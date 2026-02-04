# Horse Race Lucky Draw - Canvas Rendering Rules

## Performance Targets

- **60 FPS** liên tục suốt cuộc đua
- **Max 500 particles** cùng lúc
- **Không GC stutter** trong game loop

## Game Loop Pattern

```typescript
// ĐÚNG: Fixed timestep với interpolation
const FIXED_TIMESTEP = 1000 / 60;
let accumulator = 0;

function loop(currentTime) {
  accumulator += deltaTime;
  
  while (accumulator >= FIXED_TIMESTEP) {
    update(FIXED_TIMESTEP);
    accumulator -= FIXED_TIMESTEP;
  }
  
  const alpha = accumulator / FIXED_TIMESTEP;
  render(alpha);
  
  requestAnimationFrame(loop);
}

// SAI: setInterval hoặc setTimeout
```

## Canvas Optimization

### Layer Separation
- **Layer 1 (Static)**: Background, track texture, lane dividers
- **Layer 2 (Dynamic)**: Horses, particles, effects
- Pre-render static layer 1 lần

### Object Pooling
```typescript
// ĐÚNG
const particlePool: Particle[] = [];
function getParticle() {
  return particlePool.pop() || new Particle();
}
function releaseParticle(p: Particle) {
  particlePool.push(p);
}

// SAI
function emitParticle() {
  particles.push(new Particle()); // GC pressure
}
```

### Avoid in Game Loop
- `new` keyword
- Array spread `[...arr]`
- Object spread `{...obj}`
- String concatenation `+`
- console.log

## Sprite Animation

```typescript
// Animation speed tỷ lệ với velocity
const frameRate = baseFrameRate * (velocity / maxVelocity);

// States: IDLE → WALK → RUN → SPRINT → CELEBRATE
function getSpriteState(velocity: number): SpriteState {
  if (velocity < 0.3) return 'WALK';
  if (velocity < 0.8) return 'RUN';
  return 'SPRINT';
}
```

## Particle Systems

### Dust Trail
- Emit khi velocity > 0.5
- 5-10 particles mỗi frame
- Lifetime: 500ms
- Direction: ngược hướng di chuyển

### Confetti (Victory)
- 300 particles ban đầu
- Emit theo waves (0s, 0.5s, 1s)
- Gravity + wind
- Colors: gold, red, blue, silver
