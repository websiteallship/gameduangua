/**
 * PathGenerator - Sinh đường chạy Bezier cho từng ngựa
 * 
 * Tạo ra các "kịch bản phim" khác nhau để cuộc đua kịch tính
 */

export type ScriptTemplate = 'comeback' | 'scare' | 'duel' | 'pack' | 'runaway';

export interface PathKeyframe {
    t: number;        // Normalized time (0-1)
    position: number; // Normalized position (0-1)
}

export interface RacePath {
    keyframes: PathKeyframe[];
    controlPoints: number[];
}

export class PathGenerator {

    /**
     * Generate path cho một ngựa dựa trên rank và template
     */
    generatePath(
        finishTime: number,
        duration: number,
        rank: number,
        template: ScriptTemplate
    ): RacePath {
        const normalizedFinish = finishTime / duration;

        // Get middle keyframes based on template and rank
        const rawKeyframes = this.getTemplateKeyframes(template, rank, normalizedFinish);

        // Scale all middle keyframe t values relative to normalizedFinish
        // This ensures horses use the full time allocated for their finish
        const scaledKeyframes = rawKeyframes.map(kf => ({
            t: kf.t * normalizedFinish,  // Scale time relative to finish
            position: kf.position
        }));

        // Build full keyframe list
        const keyframes: PathKeyframe[] = [
            { t: 0, position: 0 },  // Start
            ...scaledKeyframes,
            { t: normalizedFinish, position: 1 }  // Finish
        ];

        // Generate control points for smooth bezier interpolation
        const controlPoints = this.generateControlPoints(keyframes);

        return { keyframes, controlPoints };
    }

    /**
     * Get keyframes based on script template
     */
    private getTemplateKeyframes(
        template: ScriptTemplate,
        rank: number,
        finishT: number
    ): PathKeyframe[] {
        switch (template) {
            case 'comeback':
                return this.getComebackKeyframes(rank, finishT);
            case 'scare':
                return this.getScareKeyframes(rank, finishT);
            case 'duel':
                return this.getDuelKeyframes(rank, finishT);
            case 'pack':
                return this.getPackKeyframes(rank, finishT);
            case 'runaway':
                return this.getRunawayKeyframes(rank, finishT);
            default:
                return this.getDefaultKeyframes(rank, finishT);
        }
    }

    /**
     * The Comeback - Ngựa thắng chạy sau 70%, vượt lên cuối
     */
    private getComebackKeyframes(rank: number, finishT: number): PathKeyframe[] {
        if (rank === 1) {
            // Winner: chạy chậm đầu, burst cuối
            return [
                { t: 0.3, position: 0.15 },   // Đang ở giữa đoàn
                { t: 0.5, position: 0.35 },   // Vẫn còn sau
                { t: 0.7, position: 0.55 },   // Bắt đầu tăng tốc
                { t: 0.85, position: 0.85 },  // Vượt lên!
            ];
        } else if (rank <= 3) {
            // Top 3: dẫn đầu rồi bị vượt
            const lead = 0.8 - (rank - 1) * 0.1;
            return [
                { t: 0.3, position: 0.35 },
                { t: 0.5, position: 0.55 },
                { t: 0.7, position: lead },
                { t: 0.85, position: 0.82 },
            ];
        } else {
            // Others: pace bình thường
            return this.getDefaultKeyframes(rank, finishT);
        }
    }

    /**
     * The Scare - Ngựa thắng dẫn đầu, suýt mất, vượt lại
     */
    private getScareKeyframes(rank: number, finishT: number): PathKeyframe[] {
        if (rank === 1) {
            return [
                { t: 0.2, position: 0.25 },   // Dẫn đầu
                { t: 0.4, position: 0.45 },   // Vẫn dẫn
                { t: 0.6, position: 0.58 },   // Bị bám sát! (slow down)
                { t: 0.75, position: 0.72 },  // Gần như bị vượt
                { t: 0.88, position: 0.92 },  // Burst cuối!
            ];
        } else if (rank === 2) {
            // Runner-up: suýt thắng
            return [
                { t: 0.2, position: 0.22 },
                { t: 0.4, position: 0.43 },
                { t: 0.6, position: 0.60 },   // Vượt lên!
                { t: 0.75, position: 0.74 },  // Dẫn đầu
                { t: 0.88, position: 0.88 },  // Bị vượt lại :(
            ];
        } else {
            return this.getDefaultKeyframes(rank, finishT);
        }
    }

    /**
     * The Duel - 2 ngựa top đua song mã suốt cuộc
     */
    private getDuelKeyframes(rank: number, finishT: number): PathKeyframe[] {
        if (rank <= 2) {
            const offset = (rank - 1) * 0.02; // Slight difference only
            return [
                { t: 0.2, position: 0.22 - offset },
                { t: 0.4, position: 0.42 + offset },
                { t: 0.6, position: 0.62 - offset },
                { t: 0.8, position: 0.82 + offset },
            ];
        } else {
            return this.getDefaultKeyframes(rank, finishT);
        }
    }

    /**
     * The Pack - 5-6 ngựa gần nhau đến 85%
     */
    private getPackKeyframes(rank: number, finishT: number): PathKeyframe[] {
        if (rank <= 6) {
            const variance = (Math.random() - 0.5) * 0.08;
            return [
                { t: 0.3, position: 0.30 + variance },
                { t: 0.5, position: 0.50 + variance },
                { t: 0.7, position: 0.68 + variance },
                { t: 0.85, position: 0.82 + (rank - 1) * 0.02 },
            ];
        } else {
            return this.getDefaultKeyframes(rank, finishT);
        }
    }

    /**
     * The Runaway - Ngựa thắng dẫn từ đầu, cuộc chiến cho hạng 2-3
     */
    private getRunawayKeyframes(rank: number, finishT: number): PathKeyframe[] {
        if (rank === 1) {
            // Clear leader
            return [
                { t: 0.2, position: 0.28 },
                { t: 0.4, position: 0.50 },
                { t: 0.6, position: 0.70 },
                { t: 0.8, position: 0.88 },
            ];
        } else if (rank <= 3) {
            // Fight for 2nd/3rd
            const offset = (Math.random() - 0.5) * 0.05;
            return [
                { t: 0.2, position: 0.18 + offset },
                { t: 0.4, position: 0.38 + offset },
                { t: 0.6, position: 0.58 - offset },
                { t: 0.8, position: 0.75 + offset },
            ];
        } else {
            return this.getDefaultKeyframes(rank, finishT);
        }
    }

    /**
     * Default linear-ish keyframes
     */
    private getDefaultKeyframes(_rank: number, finishT: number): PathKeyframe[] {
        const variance = (Math.random() - 0.5) * 0.1;
        const pace = finishT; // Slower finish = slower pace

        return [
            { t: 0.25, position: 0.20 * pace + variance },
            { t: 0.50, position: 0.45 * pace + variance },
            { t: 0.75, position: 0.70 * pace + variance },
        ];
    }

    /**
     * Generate bezier control points for smooth interpolation
     */
    private generateControlPoints(keyframes: PathKeyframe[]): number[] {
        // Simple implementation: use keyframe positions as control points
        // Can be enhanced with Catmull-Rom or cubic bezier calculations
        return keyframes.map(kf => kf.position);
    }

    /**
     * Get position at normalized time using bezier interpolation
     */
    getPositionAtTime(path: RacePath, t: number): number {
        const { keyframes } = path;

        // Clamp t to [0, 1]
        t = Math.max(0, Math.min(1, t));

        // Find surrounding keyframes
        let prevKf = keyframes[0];
        let nextKf = keyframes[keyframes.length - 1];

        for (let i = 0; i < keyframes.length - 1; i++) {
            if (keyframes[i].t <= t && keyframes[i + 1].t >= t) {
                prevKf = keyframes[i];
                nextKf = keyframes[i + 1];
                break;
            }
        }

        // If past finish time, return 1
        if (t >= nextKf.t && nextKf.position === 1) {
            return 1;
        }

        // Linear interpolation between keyframes
        // Can be enhanced with cubic bezier for smoother motion
        const segmentT = (t - prevKf.t) / (nextKf.t - prevKf.t);
        const eased = this.easeInOutCubic(segmentT);

        return prevKf.position + (nextKf.position - prevKf.position) * eased;
    }

    /**
     * Cubic ease in-out for smooth acceleration/deceleration
     */
    private easeInOutCubic(t: number): number {
        return t < 0.5
            ? 4 * t * t * t
            : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    /**
     * Cubic bezier interpolation (for future enhancement)
     */
    cubicBezier(t: number, p0: number, p1: number, p2: number, p3: number): number {
        const u = 1 - t;
        return u * u * u * p0 +
            3 * u * u * t * p1 +
            3 * u * t * t * p2 +
            t * t * t * p3;
    }
}
