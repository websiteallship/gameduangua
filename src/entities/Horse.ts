/**
 * Horse entity - Represents a racing horse
 */

export interface HorseData {
    id: string;
    name: string;
    avatar?: string;
    lane: number;
}

export class Horse {
    public id: string;
    public name: string;
    public lane: number;
    public avatar?: string;

    public x: number = 0;
    public y: number = 0;
    public velocity: number = 0;
    public progress: number = 0; // 0 to 1
    public finished: boolean = false;
    public finishTime?: number; // undefined means DNF
    public rank: number = 0;

    constructor(id: string, name: string, lane: number, avatar?: string) {
        this.id = id;
        this.name = name;
        this.lane = lane;
        this.avatar = avatar;
    }

    static fromData(data: HorseData): Horse {
        return new Horse(data.id, data.name, data.lane, data.avatar);
    }

    update(_dt: number): void {
        // Movement will be controlled by RaceEngine
        // This is just for animation state updates
    }

    reset(): void {
        this.x = 0;
        this.y = 0;
        this.velocity = 0;
        this.progress = 0;
        this.finished = false;
        this.finishTime = undefined;
        this.rank = 0;
    }
}
