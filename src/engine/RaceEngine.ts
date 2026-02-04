/**
 * RaceEngine - Core race logic with Pre-determined Result algorithm
 * 
 * Kết quả được random 1 LẦN DUY NHẤT trước khi đua.
 * Animation chỉ là playback, KHÔNG random gì thêm.
 */

import type { HorseData } from '../entities/Horse';
import { Horse as HorseEntity } from '../entities/Horse';
import { PathGenerator } from './PathGenerator';
import type { RacePath, ScriptTemplate } from './PathGenerator';
import { CONFIG } from '../config';

export interface RaceResult {
    horseId: string;
    horseName: string;
    rank: number;
    finishTime?: number; // undefined means DNF (Did Not Finish)
    lane: number;
}

export interface RaceConfig {
    duration: number;        // Race duration in ms
    topN: number;            // Number of winners to highlight
    dramaticLevel: number;   // 0-100, affects gap between finishers
}

export interface LeaderboardEntry {
    rank: number;
    horseId: string;
    name: string;
    progress: number;     // 0-1
    finished: boolean;
    finishTime?: number;  // Only set if finished
}

export class RaceEngine {
    private horses: HorseEntity[] = [];
    private results: RaceResult[] = [];
    private paths: Map<string, RacePath> = new Map();
    private pathGenerator: PathGenerator;

    private raceStartTime: number = 0;
    private isRacing: boolean = false;
    private isPaused: boolean = false;

    private config: RaceConfig = {
        duration: CONFIG.race.duration,
        topN: 3,
        dramaticLevel: 70,
    };

    constructor() {
        this.pathGenerator = new PathGenerator();
    }

    /**
     * Setup race với danh sách người chơi
     */
    setupRace(participants: HorseData[], config?: Partial<RaceConfig>): void {
        if (config) {
            this.config = { ...this.config, ...config };
        }

        // Validate
        if (participants.length < 2) {
            throw new Error('Cần ít nhất 2 người chơi để đua');
        }

        const totalHorses = participants.length;

        // Create horse entities with dynamic Y positions
        this.horses = participants.map((p, index) => {
            const horse = new HorseEntity(p.id, p.name, index, p.avatar);

            // Calculate dynamic Y position
            horse.y = this.calculateDynamicY(index, totalHorses);

            return horse;
        });

        // Step 1: Random kết quả bằng Fisher-Yates shuffle
        const shuffled = this.fisherYatesShuffle([...this.horses]);

        // Step 2: Assign finish times
        this.results = this.assignFinishTimes(shuffled);

        // Step 3: Generate paths for each horse
        this.generateAllPaths();

        console.log('🏇 Race setup complete!');
        console.log(`Participants: ${this.horses.length}`);
        console.log(`Duration: ${this.config.duration}ms`);
        console.log(`Mode: Dynamic positioning (no lanes)`);
    }

    /**
     * Calculate dynamic Y position for a horse based on its index
     * Distributes horses evenly across the available track height
     */
    private calculateDynamicY(index: number, totalHorses: number): number {
        const { paddingTop, availableHeight, minHorseSpacing } = CONFIG.track;

        // Calculate spacing between horses
        const spacing = Math.max(
            minHorseSpacing,
            availableHeight / totalHorses
        );

        // Center horses vertically if there's extra space
        const totalUsedHeight = totalHorses * spacing;
        const verticalOffset = Math.max(0, (availableHeight - totalUsedHeight) / 2);

        return paddingTop + verticalOffset + (index * spacing) + (spacing / 2);
    }

    /**
     * Fisher-Yates shuffle - Đảm bảo công bằng tuyệt đối
     */
    private fisherYatesShuffle<T>(array: T[]): T[] {
        const result = [...array];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    /**
     * Gán thời gian về đích dựa trên ranking
     * Top 1-3: gap nhỏ (sát nút, kịch tính)
     * Top 4+: gap lớn hơn (rõ ràng)
     */
    private assignFinishTimes(rankedHorses: HorseEntity[]): RaceResult[] {
        // Winner finishes at 85-90% of race duration
        // This leaves room for all TopN to finish before time runs out
        const topN = this.config.topN;
        const duration = this.config.duration;

        // Calculate base gap for Top 3 based on duration
        // 30s race = 2s gap, 60s race = 4s gap (scales linearly)
        const top3BaseGap = (duration / 1000) * (2 / 30); // 2s per 30s of duration

        // Estimate total time needed for all TopN finishers
        // Top 3: top3BaseGap each, Top 4-N: 1-3s each
        const estimatedTop3Time = 3 * top3BaseGap * 1000;
        const estimatedTop4ToNTime = Math.max(0, topN - 3) * 2000; // avg 2s each
        const totalTopNTime = estimatedTop3Time + estimatedTop4ToNTime;

        // Winner finishes at time that allows all TopN to finish by 95-98%
        const safeFinishPercent = Math.min(0.90, 0.95 - (totalTopNTime / duration));
        const baseFinishPercent = Math.max(0.75, safeFinishPercent);
        const baseTime = duration * baseFinishPercent;

        let prevTime = baseTime;

        return rankedHorses.map((horse, rankIndex) => {
            let gap = 0;

            if (rankIndex === 0) {
                gap = 0; // Winner
            } else if (rankIndex < 3) {
                // Top 2-3: Clear gaps based on duration (2s for 30s, 4s for 60s)
                const minGap = top3BaseGap * 1000 * 0.8;  // 80% of base gap
                const maxGap = top3BaseGap * 1000 * 1.2;  // 120% of base gap
                gap = minGap + Math.random() * (maxGap - minGap);
            } else if (rankIndex < topN) {
                // Top 4 to TopN: Random 1-3s gaps for clear identification
                const minGap = 1000;
                const maxGap = 3000;
                gap = minGap + Math.random() * (maxGap - minGap);
            } else {
                // Others: Smaller gaps (0.5-1s), they don't need clear separation
                const minGap = 500;
                const maxGap = 1000;
                gap = minGap + Math.random() * (maxGap - minGap);
            }

            const calculatedFinishTime = prevTime + gap;

            // Cap at race duration - horses exceeding this are DNF
            if (calculatedFinishTime > duration) {
                // This horse is DNF - set finishTime undefined (will not finish)
                horse.rank = rankIndex + 1;
                horse.finishTime = undefined;

                return {
                    horseId: horse.id,
                    horseName: horse.name,
                    rank: rankIndex + 1,
                    finishTime: undefined, // DNF
                    lane: horse.lane,
                };
            }

            prevTime = calculatedFinishTime;

            // Update horse entity
            horse.rank = rankIndex + 1;
            horse.finishTime = calculatedFinishTime;

            return {
                horseId: horse.id,
                horseName: horse.name,
                rank: rankIndex + 1,
                finishTime: calculatedFinishTime,
                lane: horse.lane,
            };
        });
    }

    /**
     * Generate Bezier paths for all horses
     */
    private generateAllPaths(): void {
        this.paths.clear();

        // Select script template based on race scenario
        const template = this.selectScriptTemplate();

        for (const result of this.results) {
            const horse = this.horses.find(h => h.id === result.horseId);
            if (!horse) continue;

            // For DNF horses, generate a path that only reaches 60-90% at race end
            const isDNF = result.finishTime === undefined;
            let finishTime: number;

            if (isDNF) {
                // DNF horses will stop partway - random between 60-90% of track
                const dnfProgress = 0.6 + Math.random() * 0.3; // 60-90%
                // Calculate a "virtual" finish time beyond duration to achieve partial progress
                finishTime = this.config.duration / dnfProgress;
            } else {
                finishTime = result.finishTime!; // Safe: isDNF is false means finishTime is defined
            }

            const path = this.pathGenerator.generatePath(
                finishTime,
                this.config.duration,
                result.rank,
                template
            );

            this.paths.set(result.horseId, path);
        }
    }

    /**
     * Select script template with weighted random for maximum drama
     * Favors comeback/scare/duel over predictable runaway
     */
    private selectScriptTemplate(): ScriptTemplate {
        const templates: { template: ScriptTemplate; weight: number }[] = [
            { template: 'comeback', weight: 50 },  // 50% - Most dramatic!
            { template: 'scare', weight: 25 },     // 25% - Very exciting
            { template: 'duel', weight: 20 },      // 20% - Close race
            { template: 'pack', weight: 5 },       // 5% - Group race
            { template: 'runaway', weight: 0 }     // 0% - Disabled
        ];

        const totalWeight = templates.reduce((sum, t) => sum + t.weight, 0);
        let random = Math.random() * totalWeight;

        for (const { template, weight } of templates) {
            random -= weight;
            if (random <= 0) {
                return template;
            }
        }

        return 'comeback'; // Fallback to most dramatic
    }

    /**
     * Start the race
     */
    start(): void {
        if (this.horses.length === 0) {
            throw new Error('Chưa setup race. Gọi setupRace() trước.');
        }

        this.raceStartTime = performance.now();
        this.isRacing = true;
        this.isPaused = false;

        // Reset all horses to start position
        this.horses.forEach(horse => {
            horse.progress = 0;
            horse.x = CONFIG.lanes.startX;
            horse.finished = false;
        });

        console.log('🏁 Race started!');
    }

    /**
     * Update race state - called every frame
     */
    update(currentTime: number): void {
        if (!this.isRacing || this.isPaused) return;

        const elapsed = currentTime - this.raceStartTime;
        const normalizedTime = elapsed / this.config.duration;

        // Update each horse position based on their path
        for (const horse of this.horses) {
            const path = this.paths.get(horse.id);
            if (!path) continue;

            // Get position from bezier path
            horse.progress = this.pathGenerator.getPositionAtTime(path, normalizedTime);

            // Calculate X position on track
            const trackLength = CONFIG.lanes.endX - CONFIG.lanes.startX;
            horse.x = CONFIG.lanes.startX + horse.progress * trackLength;

            // Check if finished - only if horse has a valid finishTime (not DNF)
            if (horse.progress >= 1 && !horse.finished && horse.finishTime !== undefined) {
                horse.finished = true;
                console.log(`🏆 ${horse.name} finished at rank ${horse.rank}!`);
            }
        }

        // Check if race is complete
        if (this.isRaceComplete()) {
            this.isRacing = false;
            console.log('🎉 Race complete!');
        }
    }

    /**
     * Check if race is complete (ALL horses have finished)
     */
    private isRaceComplete(): boolean {
        const finishedCount = this.horses.filter(h => h.finished).length;
        // Stop race when ALL horses have finished
        return finishedCount >= this.horses.length;
    }

    /**
     * Pause the race
     */
    pause(): void {
        this.isPaused = true;
    }

    /**
     * Resume the race
     */
    resume(): void {
        this.isPaused = false;
    }

    /**
     * Get current race progress (0-1)
     */
    getProgress(): number {
        if (!this.isRacing) return 0;
        const elapsed = performance.now() - this.raceStartTime;
        return Math.min(elapsed / this.config.duration, 1);
    }

    /**
     * Get real-time leaderboard sorted by:
     * 1. Finished horses (by finishTime)
     * 2. Racing horses (by progress descending)
     */
    getLeaderboard(): LeaderboardEntry[] {
        const finished = this.horses
            .filter(h => h.finished)
            .sort((a, b) => (a.finishTime || 0) - (b.finishTime || 0));

        const racing = this.horses
            .filter(h => !h.finished)
            .sort((a, b) => b.progress - a.progress);

        const allHorses = [...finished, ...racing];

        return allHorses.map((horse, index) => ({
            rank: index + 1,
            horseId: horse.id,
            name: horse.name,
            progress: horse.progress,
            finished: horse.finished,
            finishTime: horse.finished ? horse.finishTime : undefined,
        }));
    }

    // Getters
    getHorses(): HorseEntity[] {
        return this.horses;
    }

    getResults(): RaceResult[] {
        return this.results;
    }

    getTopN(n: number = this.config.topN): RaceResult[] {
        return this.results.slice(0, n);
    }

    isActive(): boolean {
        return this.isRacing;
    }

    getConfig(): RaceConfig {
        return { ...this.config };
    }

    getRaceStartTime(): number {
        return this.raceStartTime;
    }
}
