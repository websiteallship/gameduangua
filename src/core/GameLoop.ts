/**
 * GameLoop - Fixed timestep game loop with interpolation
 * 60 FPS target with smooth rendering
 */

export class GameLoop {
    private lastTime = 0;
    private accumulator = 0;
    private isRunning = false;
    private animationFrameId: number | null = null;
    private updateFn: (dt: number) => void;
    private renderFn: (alpha: number) => void;

    // Fixed timestep for consistent physics/logic
    private readonly FIXED_TIMESTEP = 1000 / 60; // 60 updates per second
    private readonly MAX_FRAME_TIME = 250; // Prevent spiral of death

    constructor(
        updateFn: (dt: number) => void,
        renderFn: (alpha: number) => void
    ) {
        this.updateFn = updateFn;
        this.renderFn = renderFn;
    }

    start(): void {
        if (this.isRunning) return;

        this.isRunning = true;
        this.lastTime = performance.now();
        this.animationFrameId = requestAnimationFrame((t) => this.loop(t));

        console.log('🎮 Game loop started');
    }

    stop(): void {
        this.isRunning = false;
        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }

        console.log('⏹️ Game loop stopped');
    }

    private loop(currentTime: number): void {
        if (!this.isRunning) return;

        // Calculate delta time
        let deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        // Prevent large jumps (tab was inactive)
        if (deltaTime > this.MAX_FRAME_TIME) {
            deltaTime = this.MAX_FRAME_TIME;
        }

        this.accumulator += deltaTime;

        // Fixed timestep updates
        while (this.accumulator >= this.FIXED_TIMESTEP) {
            this.updateFn(this.FIXED_TIMESTEP);
            this.accumulator -= this.FIXED_TIMESTEP;
        }

        // Interpolation factor for smooth rendering
        const alpha = this.accumulator / this.FIXED_TIMESTEP;
        this.renderFn(alpha);

        // Schedule next frame
        this.animationFrameId = requestAnimationFrame((t) => this.loop(t));
    }

    isActive(): boolean {
        return this.isRunning;
    }
}
