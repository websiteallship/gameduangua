/**
 * Renderer - Main rendering controller
 * Handles all Canvas 2D drawing operations
 */

import type { GameState } from '../core/StateMachine';

export class Renderer {
    private ctx: CanvasRenderingContext2D;
    private width: number;
    private height: number;

    constructor(ctx: CanvasRenderingContext2D, width: number, height: number) {
        this.ctx = ctx;
        this.width = width;
        this.height = height;
    }

    clear(): void {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }

    render(state: GameState, alpha: number): void {
        // Draw background
        this.drawBackground();

        // Render based on current state
        switch (state) {
            case 'SETUP':
                this.renderSetupScreen();
                break;
            case 'READY':
                this.renderReadyScreen();
                break;
            case 'RACING':
                this.renderRacingScreen(alpha);
                break;
            case 'FINISH':
                this.renderFinishScreen();
                break;
            case 'REVIEW':
                this.renderReviewScreen();
                break;
            default:
                this.renderIdleScreen();
        }
    }

    private drawBackground(): void {
        // Gradient background
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#1a1a2e');
        gradient.addColorStop(1, '#16213e');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    private renderIdleScreen(): void {
        this.drawCenteredText('🐴 Horse Race Lucky Draw', 60, '#ffffff');
        this.drawCenteredText('Initializing...', 30, '#888888', 80);
    }

    private renderSetupScreen(): void {
        this.drawCenteredText('📋 SETUP', 48, '#4ade80');
        this.drawCenteredText('Import danh sách người chơi', 24, '#888888', 60);
    }

    private renderReadyScreen(): void {
        this.drawCenteredText('🏁 READY', 48, '#60a5fa');
        this.drawCenteredText('Các tay đua đã sẵn sàng!', 24, '#888888', 60);
    }

    private renderRacingScreen(_alpha: number): void {
        this.drawCenteredText('🏇 RACING', 48, '#f472b6');
        this.drawCenteredText('Đang đua...', 20, '#888888', 60);

        // TODO: Render race track, horses, particles
    }

    private renderFinishScreen(): void {
        this.drawCenteredText('🏆 FINISH', 48, '#fbbf24');
        this.drawCenteredText('Chúc mừng người chiến thắng!', 24, '#888888', 60);
    }

    private renderReviewScreen(): void {
        this.drawCenteredText('📜 REVIEW', 48, '#a78bfa');
        this.drawCenteredText('Lịch sử các cuộc đua', 24, '#888888', 60);
    }

    // Helper methods
    private drawCenteredText(
        text: string,
        fontSize: number,
        color: string,
        yOffset: number = 0
    ): void {
        this.ctx.save();
        this.ctx.fillStyle = color;
        this.ctx.font = `bold ${fontSize}px system-ui, -apple-system, sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(text, this.width / 2, this.height / 2 + yOffset);
        this.ctx.restore();
    }
}
