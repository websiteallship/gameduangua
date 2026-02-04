# ADR-005: Sử dụng Finite State Machine cho Game Flow

## Status
✅ **Accepted** - 2026-02-04

## Context

Game có nhiều trạng thái và transition phức tạp:
- Import data → Chuẩn bị → Đua → Kết quả → Lịch sử
- Cần đảm bảo không có invalid state
- UI cần sync với game state

## Decision

**Chọn Finite State Machine (FSM) pattern** để quản lý game states.

## States

```
┌─────────────────────────────────────────────────────┐
│                                                      │
│  SETUP ──► READY ──► RACING ──► FINISH ──► REVIEW  │
│    ▲         ▲                     │          │     │
│    │         └─────────────────────┘          │     │
│    └──────────────────────────────────────────┘     │
│                                                      │
└─────────────────────────────────────────────────────┘
```

| State | Description | Allowed Actions |
|-------|-------------|-----------------|
| SETUP | Import data, manage list | import, edit, delete |
| READY | Configure race, exclude | start, back |
| RACING | Animation running | (none) |
| FINISH | Show results | continue, review, reset |
| REVIEW | View history | back |

## Consequences

### Pros ✅
- **Predictable**: Biết chính xác trạng thái hiện tại
- **No invalid states**: Transition được kiểm soát
- **Easy debugging**: Log state changes
- **UI sync**: Subscribe to state changes
- **Testable**: Test từng state riêng

### Cons ❌
- Boilerplate code cho FSM
- Cần design states trước
- Complex transitions cần logic riêng

## Implementation

```typescript
type GameState = 'SETUP' | 'READY' | 'RACING' | 'FINISH' | 'REVIEW';

const transitions: Record<GameState, GameState[]> = {
  SETUP: ['READY'],
  READY: ['SETUP', 'RACING'],
  RACING: ['FINISH'],
  FINISH: ['READY', 'REVIEW', 'SETUP'],
  REVIEW: ['SETUP', 'READY']
};

class GameStateMachine {
  private state: GameState = 'SETUP';
  private subscribers: ((state: GameState) => void)[] = [];

  canTransition(to: GameState): boolean {
    return transitions[this.state].includes(to);
  }

  transition(to: GameState): boolean {
    if (!this.canTransition(to)) return false;
    this.state = to;
    this.notify();
    return true;
  }
}
```
