export type MazePhase = "playing" | "paused" | "clear" | "done";

export type MazeInput = {
  dx: number;
  dy: number;
  pause: boolean;
  confirm: boolean;
};

export type MazeItem = {
  id: string;
  kind: "hay" | "cone" | "dark";
  color: string;
  x: number;
  y: number;
  taken: boolean;
};

export type MazeLevel = {
  name: string;
  blurb: string;
  rows: string[];
};

export type MazeState = {
  phase: MazePhase;
  levelIndex: number;
  score: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  items: MazeItem[];
  toast: string;
  toastMs: number;
  elapsedMs: number;
};

export const TILE = 32;
export const ORIGIN_X = 32;
export const ORIGIN_Y = 84;
export const PAUSE_BOX = { x: 364, y: 14, w: 100, h: 40 };

const CONE_COLORS = ["#e15b86", "#5fbf6a", "#f2c14e", "#3d8fd1"];
const SPEED = 150;
const RADIUS = 10;

export const MAZE_LEVELS: MazeLevel[] = [
  {
    name: "First Rows",
    blurb: "Collect hay and bright cones.",
    rows: [
      "#############",
      "#S..H....C..#",
      "#.###.#.###.#",
      "#...#.#...#.#",
      "###.#.###.#.#",
      "#...#.....#.#",
      "#.#####.###.#",
      "#.....#.....#",
      "#.###.#.###.#",
      "#.#...#...#H#",
      "#.#.#####.#.#",
      "#C..D.....#.#",
      "#.#######.#.#",
      "#...........#",
      "#############",
    ],
  },
  {
    name: "Hay Turn",
    blurb: "Two dark cones. Go around.",
    rows: [
      "#############",
      "#S.H#....C..#",
      "#.#.#.###.#.#",
      "#.#...#...#.#",
      "#.#####.#.#.#",
      "#.....#.#...#",
      "###.#.#.###.#",
      "#H..#.#.....#",
      "#.###.###.#.#",
      "#...#.....#H#",
      "###.#####.#.#",
      "#C..D...#.#.#",
      "#.#####.#.#.#",
      "#......D#..C#",
      "#############",
    ],
  },
  {
    name: "Cone Path",
    blurb: "Bright cones, then hay.",
    rows: [
      "#############",
      "#S.H..#..C..#",
      "#.###.#.##.##",
      "#...#.#.....#",
      "###.#.###.#.#",
      "#C..#.....#.#",
      "#.#####.#.#.#",
      "#.....#.#.#H#",
      "#.###.#.#.#.#",
      "#.#D..#...#.#",
      "#.#.#####.#.#",
      "#H..#..D..#C#",
      "###.#.###.#.#",
      "#...#..D....#",
      "#############",
    ],
  },
  {
    name: "Dark Corners",
    blurb: "Watch the dark cones.",
    rows: [
      "#############",
      "#S.H#C....#H#",
      "#.#.#.###.#.#",
      "#.#...#D..#.#",
      "#.###.#.#.#.#",
      "#.....#.#...#",
      "#.#####.###.#",
      "#H..#..D..#C#",
      "###.#.###.#.#",
      "#...#.#D..#.#",
      "#.###.#.#.#.#",
      "#C..#.#.#.#H#",
      "#.#.#.#.#.#.#",
      "#.#D..#...#C#",
      "#############",
    ],
  },
  {
    name: "Night Maze",
    blurb: "The last rows are tricky.",
    rows: [
      "#############",
      "#S.H....C..H#",
      "#.###.###.#.#",
      "#...#...#.#.#",
      "###.###.#.#.#",
      "#C....#.#...#",
      "#.###.#.###.#",
      "#.#D..#....H#",
      "#.#.#.###.#.#",
      "#...#...#.#.#",
      "###.###.#.#.#",
      "#H....#...#C#",
      "#.###.###.#.#",
      "#C.D..D.#D.D#",
      "#############",
    ],
  },
];

export function blankMazeInput(): MazeInput {
  return { dx: 0, dy: 0, pause: false, confirm: false };
}

export function mazeOpen(levelIndex: number, x: number, y: number, avoidDark = false): boolean {
  const rows = MAZE_LEVELS[levelIndex]?.rows;
  if (!rows || y < 0 || y >= rows.length || x < 0 || x >= rows[y].length) return false;
  const cell = rows[y][x];
  if (cell === "#") return false;
  if (avoidDark && cell === "D") return false;
  return true;
}

function center(col: number, row: number): { x: number; y: number } {
  return { x: ORIGIN_X + col * TILE + TILE / 2, y: ORIGIN_Y + row * TILE + TILE / 2 };
}

function itemsFor(levelIndex: number): MazeItem[] {
  const rows = MAZE_LEVELS[levelIndex].rows;
  const items: MazeItem[] = [];
  let cone = 0;
  rows.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      if (cell !== "H" && cell !== "C" && cell !== "D") return;
      const at = center(x, y);
      const kind = cell === "H" ? "hay" : cell === "C" ? "cone" : "dark";
      items.push({
        id: `${kind}-${x}-${y}`,
        kind,
        color: kind === "cone" ? CONE_COLORS[cone++ % CONE_COLORS.length] : kind === "dark" ? "#3a2a24" : "#e0b15a",
        x: at.x,
        y: at.y,
        taken: false,
      });
    });
  });
  return items;
}

function startOf(levelIndex: number): { x: number; y: number } {
  const rows = MAZE_LEVELS[levelIndex].rows;
  for (let y = 0; y < rows.length; y += 1) {
    const x = rows[y].indexOf("S");
    if (x >= 0) return center(x, y);
  }
  return center(1, 1);
}

export function createMaze(levelIndex = 0, score = 0): MazeState {
  const index = MAZE_LEVELS[levelIndex] ? levelIndex : 0;
  const start = startOf(index);
  return {
    phase: "playing",
    levelIndex: index,
    score,
    x: start.x,
    y: start.y,
    startX: start.x,
    startY: start.y,
    items: itemsFor(index),
    toast: MAZE_LEVELS[index].blurb,
    toastMs: 1800,
    elapsedMs: 0,
  };
}

function blocked(levelIndex: number, x: number, y: number): boolean {
  for (const [ox, oy] of [[-RADIUS, -RADIUS], [RADIUS, -RADIUS], [-RADIUS, RADIUS], [RADIUS, RADIUS]]) {
    const col = Math.floor((x + ox - ORIGIN_X) / TILE);
    const row = Math.floor((y + oy - ORIGIN_Y) / TILE);
    if (!mazeOpen(levelIndex, col, row)) return true;
  }
  return false;
}

export function tickMaze(state: MazeState, input: MazeInput, dtMs: number): MazeState {
  const step = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: MazeState = { ...state, items: state.items.map((item) => ({ ...item })) };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.elapsedMs += step * 1000;
  next.toastMs = Math.max(0, next.toastMs - step * 1000);

  const dx = input.dx === 0 ? 0 : input.dx > 0 ? 1 : -1;
  const dy = dx !== 0 ? 0 : input.dy === 0 ? 0 : input.dy > 0 ? 1 : -1;
  const tryX = next.x + dx * SPEED * step;
  if (!blocked(next.levelIndex, tryX, next.y)) next.x = tryX;
  const tryY = next.y + dy * SPEED * step;
  if (!blocked(next.levelIndex, next.x, tryY)) next.y = tryY;

  for (const item of next.items) {
    if (item.taken) continue;
    const dist = Math.hypot(next.x - item.x, next.y - item.y);
    if (dist > 16) continue;
    if (item.kind === "dark") {
      next.x = next.startX;
      next.y = next.startY;
      next.toast = "Watch out!";
      next.toastMs = 1200;
      break;
    }
    item.taken = true;
    next.score += item.kind === "hay" ? 10 : 20;
    next.toast = item.kind === "hay" ? "Hay!" : "Yum!";
    next.toastMs = 700;
  }

  if (next.items.every((item) => item.kind === "dark" || item.taken)) {
    next.phase = "clear";
    next.toast = "You found every treat!";
    next.toastMs = 2400;
  }
  return next;
}

export function advanceMaze(state: MazeState): MazeState {
  if (state.phase === "done") return createMaze();
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= MAZE_LEVELS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 5 mazes.", toastMs: 4000 };
  }
  return createMaze(state.levelIndex + 1, state.score);
}

export function pauseAt(x: number, y: number): boolean {
  return x >= PAUSE_BOX.x && x < PAUSE_BOX.x + PAUSE_BOX.w && y >= PAUSE_BOX.y && y < PAUSE_BOX.y + PAUSE_BOX.h;
}
