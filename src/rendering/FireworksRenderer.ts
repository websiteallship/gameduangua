/**
 * FireworksRenderer - Particle-based fireworks effect for victory celebration
 * Creates colorful burst explosions at random positions
 */

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    alpha: number;
    size: number;
    life: number;
    maxLife: number;
}

interface Burst {
    x: number;
    y: number;
    particles: Particle[];
    startTime: number;
}

export class FireworksRenderer {
    private canvas: HTMLCanvasElement;
    private ctx!: CanvasRenderingContext2D;
    private bursts: Burst[] = [];
    private animationId: number | null = null;
    private isActive: boolean = false;
    private lastBurstTime: number = 0;

    // Firework colors - vibrant celebration palette
    private readonly COLORS = [
        '#FFD700', // Gold
        '#FF6B6B', // Red
        '#4ECDC4', // Teal
        '#A78BFA', // Purple
        '#FBBF24', // Yellow
        '#F472B6', // Pink
        '#60A5FA', // Blue
        '#34D399', // Green
    ];

    // Configuration
    private readonly PARTICLES_PER_BURST = 50;
    private readonly BURST_INTERVAL = 400; // ms between bursts
    private readonly PARTICLE_LIFE = 1500; // ms
    private readonly GRAVITY = 0.08;

    constructor() {
        this.canvas = document.getElementById('fireworks-canvas') as HTMLCanvasElement;
        if (!this.canvas) {
            console.warn('Fireworks canvas not found');
            return;
        }
        this.ctx = this.canvas.getContext('2d')!;
    }

    /**
     * Start the fireworks animation
     */
    start(): void {
        if (!this.canvas || this.isActive) return;

        this.isActive = true;
        this.bursts = [];
        this.lastBurstTime = 0;

        // Resize canvas to match container
        this.resizeCanvas();
        window.addEventListener('resize', this.handleResize);

        // Start animation loop
        this.animate(performance.now());
    }

    /**
     * Stop the fireworks animation
     */
    stop(): void {
        this.isActive = false;
        if (this.animationId !== null) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        window.removeEventListener('resize', this.handleResize);

        // Clear canvas
        if (this.ctx) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
        this.bursts = [];
    }

    private handleResize = (): void => {
        this.resizeCanvas();
    };

    private resizeCanvas(): void {
        if (!this.canvas) return;
        const container = this.canvas.parentElement;
        if (container) {
            this.canvas.width = container.clientWidth;
            this.canvas.height = container.clientHeight;
        }
    }

    /**
     * Main animation loop
     */
    private animate = (currentTime: number): void => {
        if (!this.isActive) return;

        // Clear canvas with slight fade effect
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Create new burst at random intervals
        if (currentTime - this.lastBurstTime > this.BURST_INTERVAL) {
            this.createBurst();
            this.lastBurstTime = currentTime;
        }

        // Update and draw all bursts
        this.bursts = this.bursts.filter(burst => {
            return this.updateBurst(burst, currentTime);
        });

        this.animationId = requestAnimationFrame(this.animate);
    };

    /**
     * Create a new firework burst at random position
     */
    private createBurst(): void {
        // Random position (upper half of screen)
        const x = Math.random() * this.canvas.width * 0.8 + this.canvas.width * 0.1;
        const y = Math.random() * this.canvas.height * 0.5 + this.canvas.height * 0.1;

        // Choose 2-3 colors for this burst
        const burstColors = this.shuffleArray([...this.COLORS]).slice(0, 3);

        const particles: Particle[] = [];
        for (let i = 0; i < this.PARTICLES_PER_BURST; i++) {
            // Radial velocity with some randomness
            const angle = (Math.PI * 2 * i) / this.PARTICLES_PER_BURST + Math.random() * 0.3;
            const speed = 2 + Math.random() * 4;

            particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: burstColors[Math.floor(Math.random() * burstColors.length)],
                alpha: 1,
                size: 2 + Math.random() * 3,
                life: this.PARTICLE_LIFE,
                maxLife: this.PARTICLE_LIFE,
            });
        }

        this.bursts.push({
            x,
            y,
            particles,
            startTime: performance.now(),
        });
    }

    /**
     * Update and draw a burst's particles
     * @returns true if burst still has active particles
     */
    private updateBurst(burst: Burst, _currentTime: number): boolean {
        let hasActiveParticles = false;

        burst.particles.forEach(p => {
            if (p.life <= 0) return;

            // Update physics
            p.x += p.vx;
            p.y += p.vy;
            p.vy += this.GRAVITY;
            p.vx *= 0.98; // Air resistance
            p.life -= 16; // ~60fps

            // Calculate alpha based on remaining life
            p.alpha = Math.max(0, p.life / p.maxLife);

            // Draw particle
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size * p.alpha, 0, Math.PI * 2);
            this.ctx.fillStyle = this.hexToRGBA(p.color, p.alpha);
            this.ctx.fill();

            // Draw glow
            const gradient = this.ctx.createRadialGradient(
                p.x, p.y, 0,
                p.x, p.y, p.size * 3
            );
            gradient.addColorStop(0, this.hexToRGBA(p.color, p.alpha * 0.5));
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
            this.ctx.fillStyle = gradient;
            this.ctx.fill();

            if (p.life > 0) hasActiveParticles = true;
        });

        return hasActiveParticles;
    }

    /**
     * Convert hex color to RGBA
     */
    private hexToRGBA(hex: string, alpha: number): string {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    /**
     * Fisher-Yates shuffle
     */
    private shuffleArray<T>(array: T[]): T[] {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
}
