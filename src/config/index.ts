/**
 * Game configuration constants
 */

export const CONFIG = {
    // Canvas settings
    canvas: {
        width: 1920,
        height: 1080,
        fps: 60,
    },

    // Race settings
    race: {
        duration: 15000, // 15 seconds default
        minDuration: 10000,
        maxDuration: 20000,
        trackLength: 1600, // pixels
    },

    // Track settings (Dynamic positioning - no fixed lanes)
    track: {
        maxHorses: 150,        // Theoretical max
        paddingTop: 80,        // Space above track
        paddingBottom: 50,     // Space below track
        availableHeight: 850,  // Usable vertical space
        minHorseSpacing: 5,    // Min pixels between horses
        startX: 150,           // Moved right to reveal start line
        endX: 1820,
        worldWidth: 2000,      // Total world width for camera
    },

    // Legacy lanes config (for backward compatibility)
    lanes: {
        maxHorses: 150,
        laneHeight: 80,        // Used for sprite scaling reference
        startX: 150,           // Moved right to reveal start line
        endX: 1820,
    },

    // Animation settings
    animation: {
        spriteFrameRate: 12,
        particlePoolSize: 100,
    },

    // Audio settings
    audio: {
        masterVolume: 0.8,
        sfxVolume: 1.0,
        bgmVolume: 0.6,
    },
} as const;

export type Config = typeof CONFIG;
