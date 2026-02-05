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
     * Top 1-3: gap ~2s mỗi người
     * Top 4-5: gap 1-3s mỗi người
     * Top 6+ (trong TopN): gap phù hợp với thời gian còn lại
     * Ngoài TopN: DNF (không về đích)
     */
    private assignFinishTimes(rankedHorses: HorseEntity[]): RaceResult[] {
        const topN = this.config.topN;
        const duration = this.config.duration;

        // === PHẦN 1: Tính thời gian cho TopN ===
        // Winner finishes at 70% of race duration to leave room for all TopN
        const winnerFinishPercent = 0.70;
        const winnerTime = duration * winnerFinishPercent;

        // Time remaining for TopN finishers (from winner to 95% of duration)
        const maxFinishTime = duration * 0.95;

        // Calculate gaps for each position
        const finishTimes: (number | undefined)[] = [];
        let currentTime = winnerTime;

        for (let i = 0; i < rankedHorses.length; i++) {
            if (i === 0) {
                // Winner
                finishTimes.push(currentTime);
            } else if (i < 3) {
                // Top 2-3: gap ~2s (1.5s - 2.5s)
                const gap = 1500 + Math.random() * 1000;
                currentTime += gap;
                finishTimes.push(currentTime);
            } else if (i < 5 && i < topN) {
                // Top 4-5: gap 1-3s
                const gap = 1000 + Math.random() * 2000;
                currentTime += gap;
                finishTimes.push(currentTime);
            } else if (i < topN) {
                // Top 6+ trong TopN: chia đều thời gian còn lại
                const remaining = topN - i;
                const timeLeft = maxFinishTime - currentTime;
                const avgGap = timeLeft / (remaining + 1);
                const gap = avgGap * (0.8 + Math.random() * 0.4); // 80-120% of avg
                currentTime += Math.max(500, gap); // min 0.5s gap
                finishTimes.push(Math.min(currentTime, maxFinishTime));
            } else {
                // Ngoài TopN: random 50% chance DNF
                const isDNF = Math.random() < 0.5;
                if (isDNF) {
                    finishTimes.push(undefined);
                } else {
                    // Về đích sau TopN với gap nhỏ (0.5-1.5s)
                    const gap = 500 + Math.random() * 1000;
                    currentTime += gap;
                    // Đảm bảo không vượt quá duration
                    if (currentTime < duration) {
                        finishTimes.push(currentTime);
                    } else {
                        finishTimes.push(undefined); // DNF nếu quá thời gian
                    }
                }
            }
        }

        // === PHẦN 2: Đảm bảo TopN không vượt quá duration ===
        // Scale lại nếu cần để tất cả TopN về đích
        const lastTopNTime = finishTimes[topN - 1];
        if (lastTopNTime && lastTopNTime > maxFinishTime) {
            const scaleFactor = (maxFinishTime - winnerTime) / (lastTopNTime - winnerTime);
            for (let i = 1; i < topN; i++) {
                const time = finishTimes[i];
                if (time !== undefined) {
                    finishTimes[i] = winnerTime + (time - winnerTime) * scaleFactor;
                }
            }
        }

        // === PHẦN 3: Tạo RaceResult ===
        return rankedHorses.map((horse, rankIndex) => {
            const finishTime = finishTimes[rankIndex];

            horse.rank = rankIndex + 1;
            horse.finishTime = finishTime;

            return {
                horseId: horse.id,
                horseName: horse.name,
                rank: rankIndex + 1,
                finishTime: finishTime, // undefined = DNF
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

            // Check if finished - based on ACTUAL progress crossing finish line
            if (horse.progress >= 1 && !horse.finished) {
                horse.finished = true;
                // Record actual finish time if not already set
                if (horse.finishTime === undefined) {
                    horse.finishTime = elapsed;
                }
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
