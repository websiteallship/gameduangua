/**
 * TrackRenderer - Vẽ đường đua
 * 
 * Features:
 * - Nền đường đua với gradient cỏ
 * - Lane dividers (vạch ngăn lane)
 * - Vạch xuất phát / về đích
 * - Background khán đài (placeholder)
 */

import { CONFIG } from '../config';

export interface TrackColors {
    grass: string;
    grassDark: string;
    laneDivider: string;
    startLine: string;
    finishLine: string;
    background: string;
}

export const DEFAULT_TRACK_COLORS: TrackColors = {
    grass: '#2D5016',       // Xanh cỏ đậm
    grassDark: '#1E3A0E',   // Xanh cỏ tối hơn (pattern)
    laneDivider: 'rgba(255, 255, 255, 0.15)', // Trắng mờ
    startLine: '#FFFFFF',   // Trắng
    finishLine: '#E6B800',  // Vàng gold
    background: '#1A1A2E',  // Xanh đen tối
};

export class TrackRenderer {
    private ctx: CanvasRenderingContext2D;
    private width: number;
    private height: number;
    private colors: TrackColors;

    // Track dimensions
    private trackTop: number = 100;
    private trackHeight: number = 0;
    private laneHeight: number;
    private startX: number;
    private endX: number;

    constructor(
        ctx: CanvasRenderingContext2D,
        width: number,
        height: number,
        colors?: Partial<TrackColors>
    ) {
        this.ctx = ctx;
        this.width = width;
        this.height = height;
        this.colors = { ...DEFAULT_TRACK_COLORS, ...colors };

        // Get from config
        this.laneHeight = CONFIG.lanes.laneHeight;
        this.startX = CONFIG.lanes.startX;
        this.endX = CONFIG.lanes.endX;
    }

    /**
     * Render complete track with specified number of lanes (Legacy mode)
     */
    render(laneCount: number): void {
        this.trackHeight = laneCount * this.laneHeight;

        // 1. Draw background (stadium/sky)
        this.drawBackground();

        // 2. Draw track surface (grass)
        this.drawTrackSurface(laneCount);

        // 3. Draw lane dividers
        this.drawLaneDividers(laneCount);

        // 4. Draw start line
        this.drawStartLine();

        // 5. Draw finish line
        this.drawFinishLine();

        // 6. Draw lane numbers (optional)
        this.drawLaneNumbers(laneCount);
    }

    /**
     * Render track for dynamic crowd mode (no lanes, clean grass field)
     * Used when there are many horses (50-100+)
     */
    renderDynamic(): void {
        // Use full available height from config
        this.trackHeight = CONFIG.track.availableHeight;

        // 1. Draw background
        this.drawBackground();

        // 2. Draw unified grass surface (no stripes)
        this.drawUnifiedGrass();

        // 3. Draw start line
        this.drawStartLine();

        // 4. Draw finish line
        this.drawFinishLine();

        // NO lane dividers or numbers in dynamic mode
    }

    /**
     * Draw unified grass surface without lane stripes
     */
    private drawUnifiedGrass(): void {
        const ctx = this.ctx;
        const trackTop = CONFIG.track.paddingTop;
        const trackBottom = trackTop + CONFIG.track.availableHeight;

        // Solid grass base
        ctx.fillStyle = this.colors.grass;
        ctx.fillRect(
            this.startX - 20,
            trackTop,
            this.endX - this.startX + 40,
            CONFIG.track.availableHeight
        );

        // Subtle gradient for depth
        const depthGradient = ctx.createLinearGradient(0, trackTop, 0, trackBottom);
        depthGradient.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
        depthGradient.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
        depthGradient.addColorStop(1, 'rgba(0, 0, 0, 0.15)');

        ctx.fillStyle = depthGradient;
        ctx.fillRect(
            this.startX - 20,
            trackTop,
            this.endX - this.startX + 40,
            CONFIG.track.availableHeight
        );
    }

    /**
     * Draw stadium/sky background
     */
    private drawBackground(): void {
        const ctx = this.ctx;

        // Gradient sky background
        const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#0F0F23');    // Dark blue top
        gradient.addColorStop(0.3, '#1A1A2E');  // Mid dark
        gradient.addColorStop(1, '#16213E');    // Darker bottom

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.width, this.height);

        // Stadium silhouette at top (optional decoration)
        this.drawStadiumSilhouette();
    }

    /**
     * Draw stadium silhouette decoration
     */
    private drawStadiumSilhouette(): void {
        const ctx = this.ctx;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';

        // Simple building shapes at top
        const buildings = [
            { x: 50, w: 80, h: 60 },
            { x: 150, w: 60, h: 45 },
            { x: 230, w: 100, h: 70 },
            { x: 1600, w: 120, h: 65 },
            { x: 1750, w: 80, h: 50 },
        ];

        buildings.forEach(b => {
            ctx.fillRect(b.x, this.trackTop - b.h - 20, b.w, b.h);
        });
    }

    /**
     * Draw grass track surface with stripe pattern
     */
    private drawTrackSurface(laneCount: number): void {
        const ctx = this.ctx;
        const trackBottom = this.trackTop + this.trackHeight;

        // Draw alternating grass stripes for visual effect
        for (let i = 0; i < laneCount; i++) {
            const y = this.trackTop + i * this.laneHeight;
            const isEven = i % 2 === 0;

            ctx.fillStyle = isEven ? this.colors.grass : this.colors.grassDark;
            ctx.fillRect(this.startX - 20, y, this.endX - this.startX + 40, this.laneHeight);
        }

        // Add subtle gradient overlay for depth
        const depthGradient = ctx.createLinearGradient(0, this.trackTop, 0, trackBottom);
        depthGradient.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
        depthGradient.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
        depthGradient.addColorStop(1, 'rgba(0, 0, 0, 0.1)');

        ctx.fillStyle = depthGradient;
        ctx.fillRect(this.startX - 20, this.trackTop, this.endX - this.startX + 40, this.trackHeight);
    }

    /**
     * Draw lane divider lines
     */
    private drawLaneDividers(laneCount: number): void {
        const ctx = this.ctx;
        ctx.strokeStyle = this.colors.laneDivider;
        ctx.lineWidth = 2;
        ctx.setLineDash([20, 10]); // Dashed line

        for (let i = 1; i < laneCount; i++) {
            const y = this.trackTop + i * this.laneHeight;

            ctx.beginPath();
            ctx.moveTo(this.startX, y);
            ctx.lineTo(this.endX, y);
            ctx.stroke();
        }

        ctx.setLineDash([]); // Reset dash
    }

    /**
     * Draw start line with checkered pattern
     */
    private drawStartLine(): void {
        const ctx = this.ctx;
        const lineWidth = 8;
        const lineX = this.startX;

        // White solid line
        ctx.strokeStyle = this.colors.startLine;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'butt';

        ctx.beginPath();
        ctx.moveTo(lineX, this.trackTop);
        ctx.lineTo(lineX, this.trackTop + this.trackHeight);
        ctx.stroke();

        // "START" text
        ctx.fillStyle = this.colors.startLine;
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('XUẤT PHÁT', lineX, this.trackTop - 10);
    }

    /**
     * Draw finish line with checkered pattern
     */
    private drawFinishLine(): void {
        const ctx = this.ctx;
        const lineX = this.endX;
        const squareSize = 12;

        // Draw checkered pattern
        const rows = Math.ceil(this.trackHeight / squareSize);
        const cols = 3; // 3 columns of squares

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const x = lineX - (cols * squareSize) + col * squareSize;
                const y = this.trackTop + row * squareSize;

                const isWhite = (row + col) % 2 === 0;
                ctx.fillStyle = isWhite ? '#FFFFFF' : '#000000';
                ctx.fillRect(x, y, squareSize, squareSize);
            }
        }

        // "FINISH" text with gold color
        ctx.fillStyle = this.colors.finishLine;
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('VỀ ĐÍCH', lineX, this.trackTop - 10);

        // Gold line accent
        ctx.strokeStyle = this.colors.finishLine;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(lineX + 5, this.trackTop);
        ctx.lineTo(lineX + 5, this.trackTop + this.trackHeight);
        ctx.stroke();
    }

    /**
     * Draw lane numbers on the left side
     */
    private drawLaneNumbers(laneCount: number): void {
        const ctx = this.ctx;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let i = 0; i < laneCount; i++) {
            const y = this.trackTop + i * this.laneHeight + this.laneHeight / 2;
            const x = this.startX - 40;

            // Lane number circle
            ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
            ctx.beginPath();
            ctx.arc(x, y, 15, 0, Math.PI * 2);
            ctx.fill();

            // Number text
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.fillText(`${i + 1}`, x, y);
        }
    }

    /**
     * Draw progress markers along the track
     */
    drawProgressMarkers(): void {
        const ctx = this.ctx;
        const trackLength = this.endX - this.startX;
        const markerCount = 4; // 25%, 50%, 75%, 100%

        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';

        for (let i = 1; i <= markerCount; i++) {
            const progress = i / markerCount;
            const x = this.startX + trackLength * progress;

            // Small marker line
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, this.trackTop);
            ctx.lineTo(x, this.trackTop + this.trackHeight);
            ctx.stroke();

            // Percentage text
            if (progress < 1) {
                ctx.fillText(`${Math.round(progress * 100)}%`, x, this.trackTop + this.trackHeight + 15);
            }
        }
    }

    /**
     * Calculate Y position for a given lane
     */
    getLaneY(laneIndex: number): number {
        return this.trackTop + laneIndex * this.laneHeight + this.laneHeight / 2;
    }

    /**
     * Get track bounds
     */
    getBounds(): { top: number; bottom: number; left: number; right: number } {
        return {
            top: this.trackTop,
            bottom: this.trackTop + this.trackHeight,
            left: this.startX,
            right: this.endX,
        };
    }

    /**
     * Update track top position (for responsive layout)
     */
    setTrackTop(top: number): void {
        this.trackTop = top;
    }

    /**
     * Get lane height
     */
    getLaneHeight(): number {
        return this.laneHeight;
    }
}
