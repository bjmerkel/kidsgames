export type ReedSpot = {
  x: number;
  y: number;
  r: number;
  snake: boolean;
};

export type RockSpot = {
  x: number;
  y: number;
  r: number;
};

export type FoodSpot = {
  x: number;
  y: number;
};

export type HunterSpot = {
  x: number;
  y: number;
  vx: number;
  r: number;
};

export type RiverLevel = {
  name: string;
  blurb: string;
  height: number;
  reeds: ReedSpot[];
  rocks: RockSpot[];
  food: FoodSpot[];
  hunters: HunterSpot[];
  foodNeeded: number;
  bubblesNeeded: number;
  bubbleEveryMs: number;
  snakeMs: number;
  hunterScale: number;
};

export const RIVER_LEVELS: RiverLevel[] = [
  {
    name: "Quiet Bend",
    blurb: "Swim home. Hide. Stop to eat.",
    height: 1400,
    reeds: [
      { x: 118, y: 1120, r: 34, snake: false },
      { x: 358, y: 940, r: 34, snake: false },
      { x: 132, y: 740, r: 36, snake: false },
      { x: 348, y: 520, r: 34, snake: false },
    ],
    rocks: [],
    food: [
      { x: 240, y: 1060 },
      { x: 210, y: 860 },
      { x: 270, y: 560 },
    ],
    hunters: [
      { x: 160, y: 1020, vx: 54, r: 28 },
      { x: 320, y: 680, vx: -62, r: 30 },
    ],
    foodNeeded: 2,
    bubblesNeeded: 0,
    bubbleEveryMs: 2600,
    snakeMs: 1200,
    hunterScale: 1,
  },
  {
    name: "Reed Bank",
    blurb: "More big fish. Hide in the reeds.",
    height: 1500,
    reeds: [
      { x: 110, y: 1240, r: 34, snake: false },
      { x: 370, y: 1080, r: 34, snake: false },
      { x: 126, y: 860, r: 34, snake: false },
      { x: 354, y: 680, r: 36, snake: false },
      { x: 150, y: 460, r: 34, snake: false },
    ],
    rocks: [],
    food: [
      { x: 250, y: 1160 },
      { x: 200, y: 980 },
      { x: 290, y: 740 },
      { x: 230, y: 500 },
    ],
    hunters: [
      { x: 150, y: 1140, vx: 70, r: 30 },
      { x: 330, y: 900, vx: -76, r: 32 },
      { x: 180, y: 600, vx: 68, r: 30 },
    ],
    foodNeeded: 3,
    bubblesNeeded: 0,
    bubbleEveryMs: 2400,
    snakeMs: 1100,
    hunterScale: 1.1,
  },
  {
    name: "Rocky Current",
    blurb: "Swim around the rocks.",
    height: 1600,
    reeds: [
      { x: 112, y: 1320, r: 34, snake: false },
      { x: 366, y: 1100, r: 34, snake: false },
      { x: 120, y: 860, r: 34, snake: false },
      { x: 350, y: 620, r: 34, snake: false },
      { x: 140, y: 400, r: 34, snake: false },
    ],
    rocks: [
      { x: 240, y: 1200, r: 28 },
      { x: 170, y: 980, r: 26 },
      { x: 310, y: 980, r: 26 },
      { x: 240, y: 760, r: 30 },
      { x: 200, y: 520, r: 26 },
      { x: 300, y: 500, r: 24 },
    ],
    food: [
      { x: 250, y: 1260 },
      { x: 240, y: 1040 },
      { x: 250, y: 680 },
      { x: 240, y: 430 },
    ],
    hunters: [
      { x: 140, y: 1260, vx: 78, r: 30 },
      { x: 340, y: 900, vx: -84, r: 32 },
      { x: 160, y: 580, vx: 80, r: 30 },
    ],
    foodNeeded: 3,
    bubblesNeeded: 1,
    bubbleEveryMs: 2200,
    snakeMs: 1100,
    hunterScale: 1.15,
  },
  {
    name: "Snake Grass",
    blurb: "Some reeds are snakes. Away!",
    height: 1700,
    reeds: [
      { x: 118, y: 1420, r: 34, snake: false },
      { x: 360, y: 1240, r: 34, snake: true },
      { x: 128, y: 1040, r: 34, snake: false },
      { x: 348, y: 860, r: 34, snake: true },
      { x: 140, y: 640, r: 34, snake: false },
      { x: 340, y: 440, r: 34, snake: false },
    ],
    rocks: [
      { x: 240, y: 1320, r: 26 },
      { x: 200, y: 940, r: 26 },
      { x: 290, y: 720, r: 28 },
    ],
    food: [
      { x: 240, y: 1360 },
      { x: 250, y: 1140 },
      { x: 230, y: 780 },
      { x: 250, y: 500 },
    ],
    hunters: [
      { x: 150, y: 1360, vx: 82, r: 30 },
      { x: 330, y: 980, vx: -88, r: 32 },
      { x: 170, y: 560, vx: 86, r: 32 },
    ],
    foodNeeded: 3,
    bubblesNeeded: 2,
    bubbleEveryMs: 2000,
    snakeMs: 1000,
    hunterScale: 1.2,
  },
  {
    name: "Bubble Rise",
    blurb: "Pop the bubbles.",
    height: 1800,
    reeds: [
      { x: 112, y: 1520, r: 34, snake: false },
      { x: 368, y: 1340, r: 34, snake: true },
      { x: 124, y: 1140, r: 34, snake: false },
      { x: 352, y: 960, r: 34, snake: true },
      { x: 136, y: 740, r: 34, snake: false },
      { x: 344, y: 540, r: 34, snake: true },
      { x: 150, y: 360, r: 34, snake: false },
    ],
    rocks: [
      { x: 240, y: 1420, r: 26 },
      { x: 180, y: 1220, r: 26 },
      { x: 310, y: 1040, r: 28 },
      { x: 230, y: 820, r: 26 },
      { x: 280, y: 460, r: 24 },
    ],
    food: [
      { x: 250, y: 1460 },
      { x: 240, y: 1260 },
      { x: 250, y: 880 },
      { x: 230, y: 600 },
      { x: 250, y: 400 },
    ],
    hunters: [
      { x: 150, y: 1460, vx: 90, r: 32 },
      { x: 330, y: 1180, vx: -94, r: 32 },
      { x: 160, y: 800, vx: 92, r: 32 },
      { x: 320, y: 480, vx: -88, r: 30 },
    ],
    foodNeeded: 4,
    bubblesNeeded: 3,
    bubbleEveryMs: 1600,
    snakeMs: 900,
    hunterScale: 1.28,
  },
  {
    name: "Home Water",
    blurb: "Snakes, rocks, food, and bubbles.",
    height: 1900,
    reeds: [
      { x: 110, y: 1620, r: 34, snake: true },
      { x: 370, y: 1460, r: 34, snake: false },
      { x: 120, y: 1280, r: 34, snake: true },
      { x: 356, y: 1100, r: 34, snake: false },
      { x: 130, y: 900, r: 34, snake: true },
      { x: 348, y: 720, r: 34, snake: true },
      { x: 140, y: 520, r: 34, snake: false },
      { x: 340, y: 360, r: 34, snake: true },
    ],
    rocks: [
      { x: 240, y: 1540, r: 28 },
      { x: 180, y: 1360, r: 26 },
      { x: 310, y: 1200, r: 28 },
      { x: 220, y: 1000, r: 26 },
      { x: 300, y: 820, r: 26 },
      { x: 190, y: 620, r: 26 },
      { x: 290, y: 440, r: 24 },
    ],
    food: [
      { x: 250, y: 1560 },
      { x: 240, y: 1380 },
      { x: 250, y: 1040 },
      { x: 230, y: 780 },
      { x: 250, y: 560 },
      { x: 240, y: 400 },
    ],
    hunters: [
      { x: 150, y: 1580, vx: 98, r: 32 },
      { x: 330, y: 1320, vx: -102, r: 34 },
      { x: 160, y: 980, vx: 100, r: 32 },
      { x: 320, y: 680, vx: -96, r: 32 },
      { x: 180, y: 420, vx: 94, r: 30 },
    ],
    foodNeeded: 4,
    bubblesNeeded: 4,
    bubbleEveryMs: 1400,
    snakeMs: 820,
    hunterScale: 1.35,
  },
];

export function riverLevel(index: number): RiverLevel {
  return RIVER_LEVELS[Math.max(0, Math.min(RIVER_LEVELS.length - 1, index))];
}
