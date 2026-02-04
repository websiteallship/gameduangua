# Core API Reference

## StateMachine

```typescript
type GameState = 'SETUP' | 'READY' | 'RACING' | 'FINISH' | 'REVIEW';

class GameStateMachine {
  // Get current state
  getState(): GameState;
  
  // Transition to new state
  transition(action: string): boolean;
  
  // Subscribe to state changes
  subscribe(fn: (state: GameState) => void): () => void;
  
  // Update logic (called in game loop)
  update(dt: number): void;
}
```

## RaceEngine

```typescript
class RaceEngine {
  // Initialize with participants
  init(participants: Participant[], config: GameConfig): void;
  
  // Start the race (random results, generate paths)
  start(): RaceResult;
  
  // Get position of horse at time t
  getPositionAt(horseId: string, t: number): number;
  
  // Get velocity of horse at time t
  getVelocityAt(horseId: string, t: number): number;
  
  // Check if race is complete
  isComplete(): boolean;
  
  // Get final results
  getResults(): RaceResult;
}
```

## AudioManager

```typescript
class AudioManager {
  // Load sound file
  loadSound(name: string, url: string): Promise<void>;
  
  // Play sound effect
  playSFX(name: string, options?: { volume?: number }): void;
  
  // Play background music
  playMusic(name: string, loop?: boolean): void;
  
  // Stop music
  stopMusic(): void;
  
  // Set volume (0-1)
  setVolume(type: 'music' | 'sfx', value: number): void;
  
  // Resume audio context (required after user interaction)
  resume(): Promise<void>;
}
```

## DataManager

```typescript
class DataManager {
  // Parse file to participants
  parseFile(file: File): Promise<ParseResult>;
  
  // Get all participants
  getParticipants(): Participant[];
  
  // Add participant
  add(participant: Participant): void;
  
  // Update participant
  update(id: string, data: Partial<Participant>): void;
  
  // Remove participant
  remove(id: string): void;
  
  // Toggle exclude
  toggleExclude(id: string): void;
  
  // Save to LocalStorage
  save(): void;
  
  // Load from LocalStorage
  load(): void;
}
```
