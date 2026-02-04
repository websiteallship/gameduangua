# Hướng dẫn phát triển

## Cài đặt môi trường

```bash
# Clone project
git clone <repo-url>
cd gameduangua

# Install dependencies
npm install

# Start dev server
npm run dev
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (http://localhost:5173) |
| `npm run build` | Build production |
| `npm run preview` | Preview production build |
| `npm run test` | Run unit tests |
| `npm run lint` | Lint code |

## Project Structure

```
gameduangua/
├── .agent/              # Agent config, rules, skills
│   ├── rules/           # Coding rules
│   └── skills/          # Custom skills
├── docs/                # Documentation
├── public/              # Static assets
├── src/                 # Source code
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## Coding Standards

- TypeScript strict mode
- Tailwind CSS for UI
- Canvas 2D for game rendering
- 60 FPS target
- Object pooling for particles
- Vietnamese UI, English code

## Git Workflow

```bash
# Feature branch
git checkout -b feature/victory-animation

# Commit format
feat: thêm confetti effect
fix: sửa lỗi audio trên Safari
perf: tối ưu particle system

# Push and PR
git push origin feature/victory-animation
```

## Debug Mode

```typescript
// Enable in dev
const DEBUG = import.meta.env.DEV;

// Debug hotkeys (dev only)
// D - Toggle debug overlay
// P - Pause game loop
// F - Fast forward 2x
```
