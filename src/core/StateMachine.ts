/**
 * GameStateMachine - Finite State Machine for game states
 * Manages 5 main screens: SETUP, READY, RACING, FINISH, REVIEW
 */

export type GameState = 'IDLE' | 'SETUP' | 'READY' | 'RACING' | 'FINISH' | 'REVIEW';

export interface StateConfig {
    onEnter?: () => void;
    onExit?: () => void;
    onUpdate?: (dt: number) => void;
    transitions: Partial<Record<string, GameState>>;
}

export class GameStateMachine {
    private currentState: GameState;
    private states: Map<GameState, StateConfig> = new Map();
    private listeners: ((state: GameState) => void)[] = [];

    constructor(initialState: GameState) {
        this.currentState = initialState;
    }

    registerState(name: GameState, config: StateConfig): void {
        this.states.set(name, config);
    }

    transition(action: string): boolean {
        const current = this.states.get(this.currentState);
        if (!current) {
            console.warn(`State not found: ${this.currentState}`);
            return false;
        }

        const nextState = current.transitions[action];
        if (!nextState) {
            console.warn(`Invalid transition: ${this.currentState} --[${action}]--> ???`);
            return false;
        }

        const next = this.states.get(nextState);
        if (!next) {
            console.warn(`Next state not found: ${nextState}`);
            return false;
        }

        // Execute lifecycle hooks
        current.onExit?.();
        const prevState = this.currentState;
        this.currentState = nextState;
        next.onEnter?.();

        console.log(`Transition: ${prevState} --[${action}]--> ${nextState}`);

        // Notify listeners
        this.listeners.forEach(fn => fn(nextState));
        return true;
    }

    update(dt: number): void {
        const current = this.states.get(this.currentState);
        current?.onUpdate?.(dt);
    }

    getState(): GameState {
        return this.currentState;
    }

    subscribe(fn: (state: GameState) => void): () => void {
        this.listeners.push(fn);
        // Return unsubscribe function
        return () => {
            const idx = this.listeners.indexOf(fn);
            if (idx >= 0) {
                this.listeners.splice(idx, 1);
            }
        };
    }

    // Check if a transition is valid from current state
    canTransition(action: string): boolean {
        const current = this.states.get(this.currentState);
        return current?.transitions[action] !== undefined;
    }
}
