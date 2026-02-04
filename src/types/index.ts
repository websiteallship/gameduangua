/**
 * Common type definitions
 */

// Point in 2D space
export interface Point {
    x: number;
    y: number;
}

// Rectangle bounds
export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

// Race result
export interface RaceResult {
    horseId: string;
    horseName: string;
    rank: number;
    finishTime: number;
}

// Race history entry
export interface RaceHistory {
    id: string;
    timestamp: Date;
    results: RaceResult[];
    duration: number;
}

// Player data from import
export interface PlayerData {
    id: string;
    name: string;
    department?: string;
    avatar?: string;
}
