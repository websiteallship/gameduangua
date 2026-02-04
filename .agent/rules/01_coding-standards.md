# Horse Race Lucky Draw - Coding Standards

## Tech Stack (BẮT BUỘC)

- **Build Tool**: Vite
- **Language**: TypeScript (strict mode)
- **Rendering**: HTML5 Canvas 2D
- **Styling**: Tailwind CSS
- **File Parsing**: SheetJS (xlsx)
- **Audio**: Web Audio API
- **Storage**: LocalStorage

## Cấu trúc thư mục

```
src/
├── core/           # State machine, race engine, path generator
├── managers/       # Data, avatar, audio, history managers
├── renderers/      # Canvas rendering: track, horse, particles, victory
├── ui/             # Screen components: setup, ready, racing, finish, review
└── utils/          # Helpers, file parser
```

## State Machine

Game có 5 states, PHẢI tuân thủ luồng:

```
SETUP → READY → RACING → FINISH → REVIEW
                  ↑         ↓
                  └─────────┘
```

## Coding Rules

### TypeScript
- Sử dụng `strict: true` trong tsconfig
- KHÔNG dùng `any`, dùng `unknown` nếu không biết type
- Interface cho tất cả data structures
- Enum cho game states

### Canvas Performance
- Sử dụng `requestAnimationFrame`, KHÔNG dùng `setInterval`
- Fixed timestep cho physics (60 FPS target)
- Object pooling cho particles
- Tách static/dynamic layers

### Pre-determined Result Algorithm
- Random kết quả TRƯỚC với Fisher-Yates shuffle
- Sinh bezier path SAU dựa trên kết quả
- Animation chỉ playback, KHÔNG random trong game loop

### Offline Deployment
- `base: './'` trong vite.config.ts
- Tất cả assets bundled hoặc inline base64
- Test với start.bat trước khi deploy
