/**
 * Camera - Dynamic viewport system for race viewing
 * 
 * Features:
 * - Follows the leading horse
 * - Configurable zoom level
 * - Smooth camera movement with lerping
 * - Bounds clamping to prevent showing outside world
 */

export class Camera {
    x: number = 0;
    y: number = 0;
    scale: number = 1.0; // No camera zoom (sprites are scaled directly)

    // Viewport dimensions (screen size)
    private viewportWidth: number;
    private viewportHeight: number;

    // World dimensions
    private worldWidth: number;

    // Lerp factor for smooth movement (0-1, lower = smoother)
    private lerpFactor: number = 0.08;

    // Offset to show area ahead of leader
    private leadOffset: number = 200;

    constructor(
        viewportWidth: number,
        viewportHeight: number,
        worldWidth: number,
        _worldHeight: number = 1080 // Reserved for future vertical scrolling
    ) {
        this.viewportWidth = viewportWidth;
        this.viewportHeight = viewportHeight;
        this.worldWidth = worldWidth;
    }

    /**
     * Update camera position to follow the leader
     */
    update(leaderX: number, _deltaTime?: number): void {
        // Calculate target X to center the leader with lead offset
        const scaledViewportWidth = this.viewportWidth / this.scale;
        const targetX = leaderX - scaledViewportWidth / 2 + this.leadOffset;

        // Clamp to world bounds
        const maxX = Math.max(0, this.worldWidth - scaledViewportWidth);
        const clampedTargetX = Math.max(0, Math.min(targetX, maxX));

        // Smooth lerp to target
        this.x += (clampedTargetX - this.x) * this.lerpFactor;

        // Y stays at 0 for horizontal-only racing
        this.y = 0;
    }

    /**
     * Apply camera transform to canvas context
     * Call this before drawing world objects
     */
    apply(ctx: CanvasRenderingContext2D): void {
        ctx.save();
        ctx.scale(this.scale, this.scale);
        ctx.translate(-this.x, -this.y);
    }

    /**
     * Reset camera transform
     * Call this after drawing world objects, before drawing UI
     */
    reset(ctx: CanvasRenderingContext2D): void {
        ctx.restore();
    }

    /**
     * Convert screen coordinates to world coordinates
     */
    screenToWorld(screenX: number, screenY: number): { x: number; y: number } {
        return {
            x: screenX / this.scale + this.x,
            y: screenY / this.scale + this.y,
        };
    }

    /**
     * Check if a world position is visible in the viewport
     */
    isVisible(worldX: number, worldY: number, margin: number = 100): boolean {
        const scaledWidth = this.viewportWidth / this.scale;
        const scaledHeight = this.viewportHeight / this.scale;

        return (
            worldX >= this.x - margin &&
            worldX <= this.x + scaledWidth + margin &&
            worldY >= this.y - margin &&
            worldY <= this.y + scaledHeight + margin
        );
    }

    /**
     * Set zoom level (1.0 = 100%, 2.0 = 200% zoom)
     */
    setScale(scale: number): void {
        this.scale = Math.max(0.5, Math.min(scale, 3.0));
    }

    /**
     * Get current scale
     */
    getScale(): number {
        return this.scale;
    }

    /**
     * Reset camera to starting position
     */
    reset_position(): void {
        this.x = 0;
        this.y = 0;
    }
}
