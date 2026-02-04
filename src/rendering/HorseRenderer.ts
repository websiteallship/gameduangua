/**
 * HorseRenderer - Composite Sprite Rendering for Horses and Jockeys
 * 
 * Renders horses using layered sprites:
 * 1. Horse sprite (base layer)
 * 2. Jockey body sprite (middle layer)
 * 3. Player avatar in circular frame (top layer - replaces jockey head)
 */

import type { Horse } from '../entities/Horse';
import { CONFIG } from '../config';

export interface HorseColors {
    primary: string;
    secondary: string;
    accent: string;
}

export interface HorseAnimationState {
    frame: number;
    bobOffset: number;
}

interface SpriteAsset {
    image: HTMLImageElement;
    loaded: boolean;
}

// Dust particle for smoke/dust effect
interface DustParticle {
    x: number;
    y: number;
    vx: number;      // velocity X
    vy: number;      // velocity Y
    size: number;
    opacity: number;
    life: number;    // remaining life (0-1)
    maxLife: number;
}

export class HorseRenderer {
    private ctx: CanvasRenderingContext2D;

    // Sprite assets
    private horseSprite: SpriteAsset = { image: new Image(), loaded: false };
    private jockeySprite: SpriteAsset = { image: new Image(), loaded: false };
    private avatarCache: Map<string, HTMLImageElement> = new Map();

    // Animation state per horse
    private animationStates: Map<string, HorseAnimationState> = new Map();

    // Sprite dimensions (will be adjusted based on loaded images)
    private horseSpriteWidth: number = 120;
    private horseSpriteHeight: number = 80;
    private jockeySpriteWidth: number = 60;
    private jockeySpriteHeight: number = 70;
    private avatarRadius: number = 84; // Increased for larger avatar

    // ===== TINT SYSTEM =====
    // Color palette using CSS filters (original, black, sea blue, white)
    private readonly colorPalette: string[] = [
        'none',                              // Original brown
        'brightness(0.3) saturate(0)',       // Black (dark)
        'brightness(2) saturate(0.3)',       // White (bright)
        'hue-rotate(-30deg) saturate(1.8) brightness(1.1)',  // Bright red
    ];

    // Cache for tinted sprites (key: colorIndex, value: offscreen canvas)
    private tintedHorseCache: Map<number, HTMLCanvasElement> = new Map();
    private tintedJockeyCache: Map<number, HTMLCanvasElement> = new Map();
    private tintCacheReady: boolean = false;

    // ===== DUST PARTICLE SYSTEM =====
    private dustParticles: DustParticle[] = [];
    private lastSpawnTime: Map<string, number> = new Map();

    constructor(ctx: CanvasRenderingContext2D) {
        this.ctx = ctx;
        this.loadSprites();
    }

    /**
     * Load all sprite assets
     */
    private loadSprites(): void {
        // Load horse sprite
        this.horseSprite.image.onload = () => {
            this.horseSprite.loaded = true;
            // Adjust dimensions based on actual image size
            this.horseSpriteWidth = this.horseSprite.image.width;
            this.horseSpriteHeight = this.horseSprite.image.height;
            console.log('🐴 Horse sprite loaded:', this.horseSpriteWidth, 'x', this.horseSpriteHeight);
        };
        this.horseSprite.image.onerror = () => {
            console.error('Failed to load horse sprite');
        };
        this.horseSprite.image.src = '/conngua-removebg-preview.png';

        // Load jockey sprite
        this.jockeySprite.image.onload = () => {
            this.jockeySprite.loaded = true;
            this.jockeySpriteWidth = this.jockeySprite.image.width;
            this.jockeySpriteHeight = this.jockeySprite.image.height;
            console.log('🏇 Jockey sprite loaded:', this.jockeySpriteWidth, 'x', this.jockeySpriteHeight);
        };
        this.jockeySprite.image.onerror = () => {
            console.error('Failed to load jockey sprite');
        };
        this.jockeySprite.image.src = '/Jockeys-removebg-preview.png';
    }

    /**
     * Pre-load an avatar image for a horse
     */
    loadAvatar(horseId: string, avatarUrl: string): void {
        if (this.avatarCache.has(horseId)) return;

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            this.avatarCache.set(horseId, img);
            console.log(`🖼️ Avatar loaded for horse ${horseId}`);
        };
        img.onerror = () => {
            console.warn(`Failed to load avatar for horse ${horseId}: ${avatarUrl}`);
        };
        img.src = avatarUrl;
    }

    /**
     * Build tint cache for all colors in palette
     * Should be called after sprites are loaded
     */
    private buildTintCache(): void {
        if (this.tintCacheReady) return;
        if (!this.horseSprite.loaded || !this.jockeySprite.loaded) return;

        console.log('🎨 Building tint cache...');

        this.colorPalette.forEach((filterString, index) => {
            // Create tinted horse sprite
            this.tintedHorseCache.set(index, this.createTintedSprite(
                this.horseSprite.image,
                this.horseSpriteWidth,
                this.horseSpriteHeight,
                filterString
            ));

            // Create tinted jockey sprite
            this.tintedJockeyCache.set(index, this.createTintedSprite(
                this.jockeySprite.image,
                this.jockeySpriteWidth,
                this.jockeySpriteHeight,
                filterString
            ));
        });

        this.tintCacheReady = true;
        console.log(`🎨 Tint cache built: ${this.colorPalette.length} colors`);
    }

    /**
     * Create a tinted version of a sprite on an offscreen canvas
     */
    private createTintedSprite(
        sourceImage: HTMLImageElement,
        width: number,
        height: number,
        filterString: string
    ): HTMLCanvasElement {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d')!;

        // Apply CSS filter and draw
        ctx.filter = filterString;
        ctx.drawImage(sourceImage, 0, 0, width, height);
        ctx.filter = 'none';

        return canvas;
    }

    /**
     * Get tinted sprite for a horse based on its index
     */
    private getTintedHorseSprite(horseIndex: number): HTMLCanvasElement | HTMLImageElement {
        // Build cache on first use
        if (!this.tintCacheReady) {
            this.buildTintCache();
        }

        const colorIndex = horseIndex % this.colorPalette.length;
        return this.tintedHorseCache.get(colorIndex) || this.horseSprite.image;
    }

    /**
     * Get tinted jockey sprite for a horse based on its index
     */
    private getTintedJockeySprite(horseIndex: number): HTMLCanvasElement | HTMLImageElement {
        if (!this.tintCacheReady) {
            this.buildTintCache();
        }

        const colorIndex = horseIndex % this.colorPalette.length;
        return this.tintedJockeyCache.get(colorIndex) || this.jockeySprite.image;
    }

    /**
     * Render a single horse with jockey and avatar
     */
    render(horse: Horse, laneY: number, raceProgress: number): void {
        const ctx = this.ctx;

        // Get or create animation state
        if (!this.animationStates.has(horse.id)) {
            this.animationStates.set(horse.id, { frame: 0, bobOffset: 0 });
        }
        const animState = this.animationStates.get(horse.id)!;

        // Calculate bob animation (simulates running motion)
        animState.bobOffset = Math.sin(raceProgress * Math.PI * 20) * 4;

        // Base position
        const baseX = horse.x;
        const baseY = laneY + animState.bobOffset;

        // Scale factor - increased for larger horses
        const targetHeight = CONFIG.lanes.laneHeight * 1.8; // 120px (was 64px)
        const horseScale = targetHeight / this.horseSpriteHeight;
        const scaledHorseWidth = this.horseSpriteWidth * horseScale;
        const scaledHorseHeight = this.horseSpriteHeight * horseScale;

        // Draw horse sprite (center-anchored) - USE TINTED SPRITE
        const horseDrawX = baseX - scaledHorseWidth / 2;
        const horseDrawY = baseY - scaledHorseHeight / 2;

        if (this.horseSprite.loaded) {
            // Get tinted sprite based on horse's lane/index
            const tintedHorse = this.getTintedHorseSprite(horse.lane);
            ctx.drawImage(
                tintedHorse,
                horseDrawX,
                horseDrawY,
                scaledHorseWidth,
                scaledHorseHeight
            );
        } else {
            // Fallback: draw placeholder rectangle
            this.drawFallbackHorse(baseX, baseY, scaledHorseWidth, scaledHorseHeight);
        }

        // Calculate jockey position (on the horse's back)
        const jockeyScale = horseScale * 0.7;
        const scaledJockeyWidth = this.jockeySpriteWidth * jockeyScale;
        const scaledJockeyHeight = this.jockeySpriteHeight * jockeyScale;

        // Position jockey on horse's back (centered on saddle area - middle of horse)
        const jockeyX = horseDrawX + (scaledHorseWidth * 0.50) - scaledJockeyWidth / 2;
        const jockeyY = horseDrawY - scaledJockeyHeight * 0.15;

        // Draw jockey sprite - USE TINTED SPRITE
        if (this.jockeySprite.loaded) {
            const tintedJockey = this.getTintedJockeySprite(horse.lane);
            ctx.drawImage(
                tintedJockey,
                jockeyX,
                jockeyY,
                scaledJockeyWidth,
                scaledJockeyHeight
            );
        }

        // Draw player avatar (circular frame replacing jockey head)
        this.drawPlayerAvatar(horse, jockeyX, jockeyY, scaledJockeyWidth, scaledJockeyHeight, jockeyScale);

        // Draw player number badge on horse's rear
        this.drawPlayerNumber(horse, horseDrawX, horseDrawY, scaledHorseWidth, scaledHorseHeight, horseScale);

        // Draw horse name below
        this.drawHorseName(horse, baseX, baseY + scaledHorseHeight / 2 + 12);

        // Spawn dust particles when horse is running
        if (raceProgress > 0 && !horse.finished) {
            this.spawnDustParticles(horseDrawX, horseDrawY, scaledHorseWidth, scaledHorseHeight, horse.id);
        }
    }

    /**
     * Draw player avatar in circular frame at jockey's head position
     */
    private drawPlayerAvatar(
        horse: Horse,
        jockeyX: number,
        jockeyY: number,
        jockeyWidth: number,
        _jockeyHeight: number,
        scale: number
    ): void {
        const ctx = this.ctx;
        const avatar = horse.avatar ? this.avatarCache.get(horse.id) : null;

        // Calculate head position (centered on jockey's head area)
        const avatarRadius = this.avatarRadius * scale;
        const avatarCenterX = jockeyX + jockeyWidth * 0.60; // Moved backward
        const avatarCenterY = jockeyY + avatarRadius * 1.5;

        ctx.save();

        // Draw circular border (frame)
        ctx.beginPath();
        ctx.arc(avatarCenterX, avatarCenterY, avatarRadius + 2, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#4a90d9';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Clip to circle for avatar
        ctx.beginPath();
        ctx.arc(avatarCenterX, avatarCenterY, avatarRadius, 0, Math.PI * 2);
        ctx.clip();

        if (avatar && avatar.complete) {
            // Draw actual avatar image
            const size = avatarRadius * 2;
            ctx.drawImage(
                avatar,
                avatarCenterX - avatarRadius,
                avatarCenterY - avatarRadius,
                size,
                size
            );
        } else {
            // Fallback: draw colored circle with initial
            const hue = this.stringToHue(horse.id);
            ctx.fillStyle = `hsl(${hue}, 60%, 50%)`;
            ctx.fill();

            // Draw initial letter
            ctx.fillStyle = '#ffffff';
            ctx.font = `bold ${Math.round(avatarRadius)}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
                horse.name.charAt(0).toUpperCase(),
                avatarCenterX,
                avatarCenterY
            );
        }

        ctx.restore();
    }

    /**
     * Draw player number badge next to avatar
     */
    private drawPlayerNumber(
        horse: Horse,
        horseDrawX: number,
        horseDrawY: number,
        horseWidth: number,
        horseHeight: number,
        scale: number
    ): void {
        const ctx = this.ctx;

        // Calculate badge position on horse's rear (back area)
        // Position at approximately 25% from the left edge of the horse (moved right)
        const badgeCenterX = horseDrawX + horseWidth * 0.30;
        const badgeCenterY = horseDrawY + horseHeight * 0.5; // Vertically centered on horse

        // Badge properties
        const badgeRadius = 28 * scale; // Increased size for better visibility

        // Player number (lane is 0-indexed, so add 1 for display)
        const playerNumber = horse.lane + 1;

        ctx.save();

        // Draw circular background
        ctx.beginPath();
        ctx.arc(badgeCenterX, badgeCenterY, badgeRadius + 2, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#4a90d9';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Draw player number
        ctx.fillStyle = '#000000';
        ctx.font = `bold ${Math.round(badgeRadius * 1.2)}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(playerNumber.toString(), badgeCenterX, badgeCenterY);

        ctx.restore();
    }

    /**
     * Draw fallback horse shape when sprite not loaded
     */
    private drawFallbackHorse(x: number, y: number, width: number, height: number): void {
        const ctx = this.ctx;

        ctx.save();
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();

        // Simple horse body shape
        const bodyWidth = width * 0.7;
        const bodyHeight = height * 0.5;
        ctx.ellipse(x, y, bodyWidth / 2, bodyHeight / 2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Head
        ctx.fillStyle = '#6B3410';
        ctx.beginPath();
        ctx.ellipse(x + bodyWidth * 0.4, y - bodyHeight * 0.3, bodyWidth * 0.2, bodyHeight * 0.25, -0.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    /**
     * Draw horse name label with multi-line support
     */
    private drawHorseName(horse: Horse, x: number, y: number): void {
        const ctx = this.ctx;

        ctx.save();
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';

        // Split long names into multiple lines (max 18 chars per line)
        const maxCharsPerLine = 18;
        const lines: string[] = [];
        const words = horse.name.split(' ');
        let currentLine = '';

        for (const word of words) {
            const testLine = currentLine ? `${currentLine} ${word}` : word;
            if (testLine.length <= maxCharsPerLine) {
                currentLine = testLine;
            } else {
                if (currentLine) lines.push(currentLine);
                currentLine = word;
            }
        }
        if (currentLine) lines.push(currentLine);

        // Limit to 2 lines max
        if (lines.length > 2) {
            lines.length = 2;
            lines[1] = lines[1].substring(0, maxCharsPerLine - 1) + '…';
        }

        // Calculate background size
        const lineHeight = 14;
        const padding = 4;
        let maxWidth = 0;
        for (const line of lines) {
            const width = ctx.measureText(line).width;
            if (width > maxWidth) maxWidth = width;
        }
        const bgHeight = lines.length * lineHeight + padding;

        // Draw background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(
            x - maxWidth / 2 - padding,
            y - 2,
            maxWidth + padding * 2,
            bgHeight
        );

        // Draw text lines
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < lines.length; i++) {
            ctx.fillText(lines[i], x, y + i * lineHeight);
        }

        ctx.restore();
    }

    /**
     * Render all horses in the race (Legacy mode with lanes)
     */
    renderAll(horses: Horse[], getLaneY: (lane: number) => number, raceProgress: number): void {
        // Pre-load avatars for any horses that have them
        horses.forEach(horse => {
            if (horse.avatar && !this.avatarCache.has(horse.id)) {
                this.loadAvatar(horse.id, horse.avatar);
            }
        });

        // Render each horse
        horses.forEach(horse => {
            const laneY = getLaneY(horse.lane);
            this.render(horse, laneY, raceProgress);
        });
    }

    /**
     * Render all horses in dynamic crowd mode (no lanes, Z-sorted)
     * Uses painter's algorithm: draw far objects first, near objects last
     */
    renderAllDynamic(horses: Horse[], raceProgress: number): void {
        // Pre-load avatars
        horses.forEach(horse => {
            if (horse.avatar && !this.avatarCache.has(horse.id)) {
                this.loadAvatar(horse.id, horse.avatar);
            }
        });

        // Z-sort: Objects with lower Y (upper screen) drawn first
        // Objects with higher Y (lower screen) drawn last (appear in front)
        const sortedHorses = [...horses].sort((a, b) => a.y - b.y);

        // Render in sorted order
        sortedHorses.forEach(horse => {
            this.render(horse, horse.y, raceProgress);
        });
    }

    /**
     * Draw celebration effects for winners
     */
    drawCelebration(horse: Horse, laneY: number): void {
        const ctx = this.ctx;
        const x = horse.x;
        const y = laneY;
        const rank = horse.rank;

        ctx.save();

        // Position badge prominently above horse
        const badgeY = y - 80;

        if (rank <= 3) {
            // Top 3: Large medal emojis with glow effect
            const medals = ['🥇', '🥈', '🥉'];
            const medal = medals[rank - 1];

            // Golden glow background for top 3
            const glowSize = 70;
            const gradient = ctx.createRadialGradient(x, badgeY, 0, x, badgeY, glowSize / 2);
            gradient.addColorStop(0, 'rgba(255, 215, 0, 0.6)');
            gradient.addColorStop(0.5, 'rgba(255, 215, 0, 0.3)');
            gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, badgeY, glowSize / 2, 0, Math.PI * 2);
            ctx.fill();

            // Large medal emoji
            ctx.font = 'bold 60px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            // Shadow for depth
            ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetX = 3;
            ctx.shadowOffsetY = 3;

            ctx.fillText(medal, x, badgeY);
        } else {
            // Rank 4+: Numbered badge with white circle background
            const badgeSize = 50;

            // White circle background
            ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
            ctx.strokeStyle = '#333333';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(x, badgeY, badgeSize / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Rank number
            ctx.font = 'bold 32px Arial';
            ctx.fillStyle = '#333333';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`#${rank}`, x, badgeY);
        }

        // Sparkle effect (smaller, subtle)
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        const time = Date.now() / 100;
        for (let i = 0; i < 5; i++) {
            const angle = (time + i * 72) * Math.PI / 180;
            const radius = 40 + Math.sin(time / 5 + i) * 10;
            const sparkleX = x + Math.cos(angle) * radius;
            const sparkleY = badgeY + Math.sin(angle) * radius * 0.5;

            ctx.font = '16px Arial';
            ctx.fillText('✨', sparkleX, sparkleY);
        }

        ctx.restore();
    }

    /**
     * Helper: Convert string to HSL hue value (for consistent colors)
     */
    private stringToHue(str: string): number {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        return Math.abs(hash) % 360;
    }

    /**
     * Check if all sprites are loaded
     */
    isReady(): boolean {
        return this.horseSprite.loaded && this.jockeySprite.loaded;
    }

    /**
     * Reset animation states (for new race)
     */
    reset(): void {
        this.animationStates.clear();
        this.dustParticles = [];
        this.lastSpawnTime.clear();
    }

    // ===== DUST PARTICLE SYSTEM METHODS =====

    /**
     * Spawn dust particles behind a horse (subtle effect)
     */
    spawnDustParticles(horseX: number, horseY: number, horseWidth: number, horseHeight: number, horseId: string): void {
        const now = performance.now();
        const lastSpawn = this.lastSpawnTime.get(horseId) || 0;

        // Spawn particles every 100ms (less frequent for subtle effect)
        if (now - lastSpawn < 100) return;
        this.lastSpawnTime.set(horseId, now);

        // Spawn position: behind the horse's rear hooves
        const spawnX = horseX + horseWidth * 0.1;
        const spawnY = horseY + horseHeight * 0.7;

        // Spawn only 1-2 small particles
        const particleCount = 1 + Math.floor(Math.random() * 2);

        for (let i = 0; i < particleCount; i++) {
            const particle: DustParticle = {
                x: spawnX + (Math.random() - 0.5) * 10,
                y: spawnY + (Math.random() - 0.5) * 5,
                vx: -0.3 - Math.random() * 0.5,   // Slow drift left
                vy: -0.2 - Math.random() * 0.3,   // Slight rise
                size: 3 + Math.random() * 3,       // Small: 3-6px
                opacity: 0.15 + Math.random() * 0.1, // Very subtle: 0.15-0.25
                life: 1,
                maxLife: 0.3 + Math.random() * 0.2   // Short life: 0.3-0.5s
            };
            this.dustParticles.push(particle);
        }
    }

    /**
     * Update all dust particles (called every frame)
     */
    updateDustParticles(deltaTime: number): void {
        const dt = deltaTime / 1000; // Convert to seconds

        for (let i = this.dustParticles.length - 1; i >= 0; i--) {
            const p = this.dustParticles[i];

            // Update position
            p.x += p.vx;
            p.y += p.vy;

            // Slow down gently
            p.vx *= 0.95;
            p.vy *= 0.95;

            // Grow very slightly
            p.size += 0.1;

            // Fade out smoothly
            p.life -= dt / p.maxLife;
            p.opacity = Math.max(0, p.life * 0.2);

            // Remove dead particles
            if (p.life <= 0) {
                this.dustParticles.splice(i, 1);
            }
        }
    }

    /**
     * Render all dust particles
     */
    renderDustParticles(): void {
        const ctx = this.ctx;

        ctx.save();

        for (const p of this.dustParticles) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(180, 160, 140, ${p.opacity})`;
            ctx.fill();
        }

        ctx.restore();
    }
}
