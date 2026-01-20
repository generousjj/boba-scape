/**
 * Bobaland: Chunyang Roll - Level Definitions
 * 
 * Each level contains:
 * - name: Display name for the level
 * - theme: Color/visual theme
 * - spawn: Player starting position {x, y}
 * - exit: Level exit position {x, y}
 * - platforms: Array of platform objects
 * - collectibles: Boba pearls to collect
 * - hazards: Dangerous elements
 * - decorations: Background details
 * - checkpoint: Optional checkpoint position
 * - timeGoal: Target time in seconds
 * - requiredBoba: Minimum boba to collect
 * 
 * Platform types:
 * - 'solid': Normal platform
 * - 'ice': Slippery surface (low friction)
 * - 'jelly': Bouncy surface (high restitution)
 * - 'moving': Moving platform with velocity
 * - 'cup': Cup-rim shaped platform
 * - 'straw': Long thin platform (bridge/rail)
 * 
 * Hazard types:
 * - 'teaspill': Low friction slick zone
 * - 'blender': Rotating blades that knock back
 * - 'suction': Pulls player toward it
 * - 'rollingPearl': Moving obstacle
 */

const LEVELS = [
    // =============================================
    // LEVEL 1: Tea Garden - Tutorial
    // =============================================
    {
        name: "Tea Garden",
        theme: "garden",
        width: 2000,
        height: 800,
        backgroundColor: "#1a2f1a",
        spawn: { x: 100, y: 500 },
        exit: { x: 1850, y: 200 },
        timeGoal: 30,
        requiredBoba: 5,

        platforms: [
            // Starting area
            { type: 'solid', x: 50, y: 600, width: 200, height: 40, color: '#5C3D2E' },
            { type: 'solid', x: 300, y: 550, width: 150, height: 40, color: '#5C3D2E' },
            { type: 'solid', x: 500, y: 500, width: 180, height: 40, color: '#5C3D2E' },

            // Mid section with cup platforms
            { type: 'cup', x: 720, y: 450, width: 120, height: 50 },
            { type: 'cup', x: 900, y: 400, width: 120, height: 50 },

            // Straw bridge
            { type: 'straw', x: 1050, y: 380, width: 200, height: 20, angle: -5 },

            // Upper platforms
            { type: 'solid', x: 1280, y: 350, width: 120, height: 40, color: '#5C3D2E' },
            { type: 'jelly', x: 1450, y: 320, width: 100, height: 30 },
            { type: 'solid', x: 1600, y: 280, width: 150, height: 40, color: '#5C3D2E' },

            // Exit platform
            { type: 'cup', x: 1780, y: 250, width: 140, height: 50 }
        ],

        collectibles: [
            { x: 350, y: 500 },
            { x: 560, y: 450 },
            { x: 780, y: 400 },
            { x: 960, y: 350 },
            { x: 1150, y: 330 },
            { x: 1340, y: 300 },
            { x: 1500, y: 270 },
            { x: 1680, y: 230 }
        ],

        hazards: [],

        decorations: [
            { type: 'tealeaf', x: 200, y: 550 },
            { type: 'tealeaf', x: 600, y: 450 },
            { type: 'steam', x: 780, y: 380 },
            { type: 'steam', x: 960, y: 330 }
        ]
    },

    // =============================================
    // LEVEL 2: Ice Cube Canyon
    // =============================================
    {
        name: "Ice Cube Canyon",
        theme: "ice",
        width: 2200,
        height: 900,
        backgroundColor: "#1a2535",
        spawn: { x: 100, y: 700 },
        exit: { x: 2050, y: 300 },
        timeGoal: 40,
        requiredBoba: 6,

        platforms: [
            // Starting solid ground
            { type: 'solid', x: 50, y: 750, width: 200, height: 40, color: '#5C3D2E' },

            // Ice cube platforms (moving)
            { type: 'ice', x: 300, y: 680, width: 100, height: 80 },
            { type: 'ice', x: 480, y: 620, width: 100, height: 80, moving: true, moveX: 80, speed: 0.8 },
            { type: 'ice', x: 680, y: 560, width: 100, height: 80 },

            // Mid section
            { type: 'solid', x: 850, y: 520, width: 150, height: 40, color: '#5C3D2E' },
            { type: 'straw', x: 1030, y: 480, width: 180, height: 20, angle: -8 },

            // More ice cubes
            { type: 'ice', x: 1250, y: 440, width: 100, height: 80, moving: true, moveY: 60, speed: 1.0 },
            { type: 'ice', x: 1420, y: 400, width: 100, height: 80 },

            // Upper section
            { type: 'solid', x: 1580, y: 380, width: 120, height: 40, color: '#5C3D2E' },
            { type: 'jelly', x: 1750, y: 350, width: 100, height: 30 },
            { type: 'solid', x: 1900, y: 320, width: 120, height: 40, color: '#5C3D2E' },

            // Exit
            { type: 'cup', x: 2000, y: 350, width: 120, height: 50 }
        ],

        collectibles: [
            { x: 350, y: 620 },
            { x: 530, y: 560 },
            { x: 730, y: 500 },
            { x: 920, y: 460 },
            { x: 1120, y: 420 },
            { x: 1300, y: 380 },
            { x: 1470, y: 340 },
            { x: 1640, y: 320 },
            { x: 1800, y: 290 },
            { x: 1960, y: 260 }
        ],

        hazards: [
            { type: 'teaspill', x: 820, y: 520, width: 180, height: 20, friction: 0.05 }
        ],

        checkpoint: { x: 900, y: 470 },

        decorations: [
            { type: 'icicle', x: 350, y: 560 },
            { type: 'icicle', x: 530, y: 500 },
            { type: 'snowflake', x: 800, y: 400 },
            { type: 'snowflake', x: 1400, y: 300 }
        ]
    },

    // =============================================
    // LEVEL 3: Blender Madness
    // =============================================
    {
        name: "Blender Madness",
        theme: "blender",
        width: 2400,
        height: 900,
        backgroundColor: "#2a1a2a",
        spawn: { x: 100, y: 700 },
        exit: { x: 2250, y: 250 },
        timeGoal: 45,
        requiredBoba: 7,

        platforms: [
            // Start
            { type: 'solid', x: 50, y: 750, width: 200, height: 40, color: '#5C3D2E' },
            { type: 'solid', x: 300, y: 700, width: 150, height: 40, color: '#5C3D2E' },

            // First blender section
            { type: 'solid', x: 500, y: 650, width: 200, height: 40, color: '#5C3D2E' },
            { type: 'solid', x: 800, y: 600, width: 150, height: 40, color: '#5C3D2E' },

            // Mid platforms
            { type: 'cup', x: 1000, y: 550, width: 120, height: 50 },
            { type: 'jelly', x: 1200, y: 500, width: 100, height: 30 },
            { type: 'solid', x: 1380, y: 460, width: 150, height: 40, color: '#5C3D2E' },

            // Second blender section
            { type: 'solid', x: 1580, y: 420, width: 200, height: 40, color: '#5C3D2E' },
            { type: 'straw', x: 1820, y: 380, width: 150, height: 20, angle: -10 },

            // Upper section
            { type: 'solid', x: 2000, y: 340, width: 120, height: 40, color: '#5C3D2E' },

            // Exit
            { type: 'cup', x: 2200, y: 300, width: 120, height: 50 }
        ],

        collectibles: [
            { x: 380, y: 640 },
            { x: 580, y: 590 },
            { x: 870, y: 540 },
            { x: 1060, y: 490 },
            { x: 1250, y: 440 },
            { x: 1450, y: 400 },
            { x: 1670, y: 360 },
            { x: 1890, y: 320 },
            { x: 2060, y: 280 },
            { x: 2260, y: 240 }
        ],

        hazards: [
            { type: 'blender', x: 600, y: 580, radius: 60, speed: 2.5 },
            { type: 'blender', x: 1680, y: 350, radius: 50, speed: 3.0 },
            { type: 'rollingPearl', x: 1100, y: 500, radius: 30, moveX: 150, speed: 1.2 }
        ],

        checkpoint: { x: 1050, y: 495 },

        decorations: [
            { type: 'bubble', x: 400, y: 600 },
            { type: 'bubble', x: 700, y: 550 },
            { type: 'splash', x: 600, y: 620 }
        ]
    },

    // =============================================
    // LEVEL 4: Suction Tunnel
    // =============================================
    {
        name: "Suction Tunnel",
        theme: "straw",
        width: 2600,
        height: 1000,
        backgroundColor: "#1a1a2a",
        spawn: { x: 100, y: 800 },
        exit: { x: 2450, y: 200 },
        timeGoal: 50,
        requiredBoba: 8,

        platforms: [
            // Starting area
            { type: 'solid', x: 50, y: 850, width: 200, height: 40, color: '#5C3D2E' },
            { type: 'solid', x: 300, y: 800, width: 150, height: 40, color: '#5C3D2E' },
            { type: 'straw', x: 500, y: 750, width: 200, height: 20, angle: -5 },

            // First suction zone
            { type: 'solid', x: 750, y: 700, width: 200, height: 40, color: '#5C3D2E' },
            { type: 'solid', x: 1050, y: 640, width: 150, height: 40, color: '#5C3D2E' },

            // Jelly bounce section
            { type: 'jelly', x: 1250, y: 600, width: 100, height: 30 },
            { type: 'jelly', x: 1420, y: 540, width: 100, height: 30 },
            { type: 'solid', x: 1580, y: 490, width: 150, height: 40, color: '#5C3D2E' },

            // Second suction zone
            { type: 'straw', x: 1780, y: 440, width: 180, height: 20, angle: -8 },
            { type: 'solid', x: 2000, y: 390, width: 150, height: 40, color: '#5C3D2E' },

            // Finale
            { type: 'ice', x: 2200, y: 320, width: 100, height: 80 },

            // Exit
            { type: 'cup', x: 2400, y: 250, width: 120, height: 50 }
        ],

        collectibles: [
            { x: 380, y: 740 },
            { x: 600, y: 690 },
            { x: 850, y: 640 },
            { x: 1120, y: 580 },
            { x: 1300, y: 540 },
            { x: 1480, y: 480 },
            { x: 1660, y: 430 },
            { x: 1870, y: 380 },
            { x: 2080, y: 330 },
            { x: 2260, y: 260 },
            { x: 2460, y: 190 }
        ],

        hazards: [
            { type: 'suction', x: 950, y: 600, radius: 80, strength: 150 },
            { type: 'suction', x: 1950, y: 340, radius: 70, strength: 120 },
            { type: 'teaspill', x: 1550, y: 490, width: 180, height: 20, friction: 0.03 }
        ],

        checkpoint: { x: 1620, y: 435 },

        decorations: [
            { type: 'straw_big', x: 950, y: 300 },
            { type: 'straw_big', x: 1950, y: 100 },
            { type: 'bubble', x: 900, y: 550 },
            { type: 'bubble', x: 1900, y: 300 }
        ]
    },

    // =============================================
    // LEVEL 5: Pearl Rush
    // =============================================
    {
        name: "Pearl Rush",
        theme: "pearl",
        width: 2800,
        height: 1000,
        backgroundColor: "#2a1a1a",
        spawn: { x: 100, y: 800 },
        exit: { x: 2650, y: 150 },
        timeGoal: 55,
        requiredBoba: 9,

        platforms: [
            // Starting platforms
            { type: 'solid', x: 50, y: 850, width: 200, height: 40, color: '#5C3D2E' },
            { type: 'solid', x: 300, y: 790, width: 150, height: 40, color: '#5C3D2E' },
            { type: 'cup', x: 500, y: 730, width: 120, height: 50 },

            // Descending section with rolling pearls
            { type: 'solid', x: 680, y: 680, width: 200, height: 40, color: '#5C3D2E' },
            { type: 'solid', x: 950, y: 620, width: 180, height: 40, color: '#5C3D2E' },

            // Ice section
            { type: 'ice', x: 1200, y: 560, width: 100, height: 80, moving: true, moveX: 100, speed: 0.9 },
            { type: 'ice', x: 1420, y: 500, width: 100, height: 80 },

            // Mid section
            { type: 'solid', x: 1600, y: 450, width: 150, height: 40, color: '#5C3D2E' },
            { type: 'jelly', x: 1800, y: 400, width: 100, height: 30 },
            { type: 'jelly', x: 1960, y: 340, width: 100, height: 30 },

            // Upper climb
            { type: 'straw', x: 2100, y: 290, width: 180, height: 20, angle: -12 },
            { type: 'solid', x: 2320, y: 230, width: 150, height: 40, color: '#5C3D2E' },

            // Exit
            { type: 'cup', x: 2600, y: 200, width: 120, height: 50 }
        ],

        collectibles: [
            { x: 380, y: 730 },
            { x: 560, y: 670 },
            { x: 780, y: 620 },
            { x: 1030, y: 560 },
            { x: 1260, y: 500 },
            { x: 1480, y: 440 },
            { x: 1680, y: 390 },
            { x: 1860, y: 340 },
            { x: 2020, y: 280 },
            { x: 2200, y: 230 },
            { x: 2400, y: 170 },
            { x: 2660, y: 140 }
        ],

        hazards: [
            { type: 'rollingPearl', x: 750, y: 630, radius: 35, moveX: 180, speed: 1.5 },
            { type: 'rollingPearl', x: 1000, y: 570, radius: 35, moveX: -160, speed: 1.3 },
            { type: 'blender', x: 1700, y: 380, radius: 55, speed: 2.8 },
            { type: 'suction', x: 2250, y: 200, radius: 60, strength: 100 }
        ],

        checkpoint: { x: 1650, y: 395 },

        decorations: [
            { type: 'pearl_deco', x: 200, y: 800 },
            { type: 'pearl_deco', x: 900, y: 570 },
            { type: 'pearl_deco', x: 1500, y: 400 }
        ]
    },

    // =============================================
    // LEVEL 6: Chunyang Summit (Final)
    // =============================================
    {
        name: "Chunyang Summit",
        theme: "summit",
        width: 3200,
        height: 1200,
        backgroundColor: "#0a1a2a",
        spawn: { x: 100, y: 1000 },
        exit: { x: 3050, y: 150 },
        timeGoal: 70,
        requiredBoba: 10,

        platforms: [
            // Grand starting area
            { type: 'solid', x: 50, y: 1050, width: 250, height: 40, color: '#5C3D2E' },
            { type: 'cup', x: 350, y: 990, width: 130, height: 50 },
            { type: 'solid', x: 530, y: 930, width: 180, height: 40, color: '#5C3D2E' },

            // First challenge - ice and tea spills
            { type: 'ice', x: 770, y: 870, width: 100, height: 80 },
            { type: 'solid', x: 950, y: 810, width: 200, height: 40, color: '#5C3D2E' },
            { type: 'straw', x: 1180, y: 750, width: 180, height: 20, angle: -8 },

            // Blender gauntlet
            { type: 'solid', x: 1400, y: 700, width: 150, height: 40, color: '#5C3D2E' },
            { type: 'jelly', x: 1600, y: 640, width: 100, height: 30 },
            { type: 'solid', x: 1760, y: 590, width: 150, height: 40, color: '#5C3D2E' },

            // Suction zone with moving platforms
            { type: 'ice', x: 1960, y: 530, width: 100, height: 80, moving: true, moveY: 80, speed: 1.1 },
            { type: 'solid', x: 2150, y: 470, width: 150, height: 40, color: '#5C3D2E' },

            // Rolling pearl section
            { type: 'solid', x: 2350, y: 410, width: 200, height: 40, color: '#5C3D2E' },
            { type: 'cup', x: 2600, y: 350, width: 130, height: 50 },

            // Final climb
            { type: 'jelly', x: 2780, y: 290, width: 100, height: 30 },
            { type: 'straw', x: 2900, y: 230, width: 150, height: 20, angle: -15 },

            // Grand exit
            { type: 'cup', x: 3000, y: 200, width: 150, height: 60 }
        ],

        collectibles: [
            { x: 200, y: 990 },
            { x: 420, y: 930 },
            { x: 620, y: 870 },
            { x: 830, y: 810 },
            { x: 1040, y: 750 },
            { x: 1280, y: 690 },
            { x: 1480, y: 640 },
            { x: 1680, y: 580 },
            { x: 1840, y: 530 },
            { x: 2020, y: 470 },
            { x: 2230, y: 410 },
            { x: 2450, y: 350 },
            { x: 2680, y: 290 },
            { x: 2860, y: 230 },
            { x: 3060, y: 140 }
        ],

        hazards: [
            { type: 'teaspill', x: 920, y: 810, width: 240, height: 20, friction: 0.02 },
            { type: 'blender', x: 1520, y: 620, radius: 55, speed: 3.0 },
            { type: 'blender', x: 1850, y: 520, radius: 50, speed: 2.5 },
            { type: 'suction', x: 2050, y: 420, radius: 90, strength: 140 },
            { type: 'rollingPearl', x: 2400, y: 360, radius: 40, moveX: 180, speed: 1.6 },
            { type: 'rollingPearl', x: 2500, y: 360, radius: 35, moveX: -150, speed: 1.4 }
        ],

        checkpoint: { x: 1820, y: 535 },

        decorations: [
            { type: 'banner', x: 200, y: 950, text: 'CHUNYANG' },
            { type: 'steam', x: 420, y: 920 },
            { type: 'steam', x: 2680, y: 280 },
            { type: 'confetti_deco', x: 3050, y: 100 }
        ]
    }
];

/**
 * Get level by index (0-based)
 */
function getLevel(index) {
    if (index >= 0 && index < LEVELS.length) {
        return LEVELS[index];
    }
    return null;
}

/**
 * Get total number of levels
 */
function getLevelCount() {
    return LEVELS.length;
}

/**
 * Calculate total possible boba across all levels
 */
function getTotalPossibleBoba() {
    return LEVELS.reduce((sum, level) => sum + level.collectibles.length, 0);
}

// Export for use in main game
if (typeof module !== 'undefined') {
    module.exports = { LEVELS, getLevel, getLevelCount, getTotalPossibleBoba };
}
