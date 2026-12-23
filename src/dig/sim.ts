export type DigPhase = "playing" | "paused" | "clear" | "done";

export type DigInput = {
  tapX: number | null;
  tapY: number | null;
  pause: boolean;
  confirm: boolean;
};

export type DigTile = {
  id: string;
  x: number;
  y: number;
  kind: "dirt" | "friend" | "rock";
  open: boolean;
};

export type DigLevel = {
  name: string;
  blurb: string;
  cols: number;
  rows: number;
  friends: number;
  rocks: number;
};

export type DigState = {
  phase: DigPhase;
  levelIndex: number;
  score: number;
  tiles: DigTile[];
  toast: string;
  toastMs: number;
};

export const DIG_LEVELS: DigLevel[] = [
  { name: "Soft Dirt", blurb: "Tap the dirt and find your friend.", cols: 3, rows: 3, friends: 1, rocks: 0 },
  { name: "Two Bones", blurb: "Two friends are hiding.", cols: 3, rows: 4, friends: 2, rocks: 1 },
  { name: "Rocky Patch", blurb: "Rocks say Bump. Keep digging.", cols: 4, rows: 4, friends: 3, rocks: 3 },
  { name: "Deep Yard", blurb: "Four friends. More rocks.", cols: 4, rows: 5, friends: 4, rocks: 4 },
  { name: "Big Dig", blurb: "Five friends. The biggest dig.", cols: 5, rows: 5, friends: 5, rocks: 5 },
];

const TILE = 72;

function layout(level: DigLevel): DigTile[] {
  const tiles: DigTile[] = [];
  const width = level.cols * TILE;
  const height = level.rows * TILE;
  const left = (480 - width) / 2 + TILE / 2;
  const top = 150 + (360 - height) / 2 + TILE / 2;
  for (let row = 0; row < level.rows; row += 1) {
    for (let col = 0; col < level.cols; col += 1) {
      tiles.push({
        id: `t${row}-${col}`,
        x: left + col * TILE,
        y: top + row * TILE,
        kind: "dirt",
        open: false,
      });
    }
  }
  const spots = tiles.map((_, index) => index);
  for (let i = spots.length - 1; i > 0; i -= 1) {
    const j = (i * 7 + level.friends * 3 + level.rocks) % (i + 1);
    const swap = spots[i];
    spots[i] = spots[j];
    spots[j] = swap;
  }
  for (let i = 0; i < level.friends; i += 1) tiles[spots[i]].kind = "friend";
  for (let i = 0; i < level.rocks; i += 1) tiles[spots[level.friends + i]].kind = "rock";
  return tiles;
}

export function blankDigInput(): DigInput {
  return { tapX: null, tapY: null, pause: false, confirm: false };
}

export function createDig(levelIndex = 0, score = 0): DigState {
  const index = DIG_LEVELS[levelIndex] ? levelIndex : 0;
  const level = DIG_LEVELS[index];
  return {
    phase: "playing",
    levelIndex: index,
    score,
    tiles: layout(level),
    toast: level.blurb,
    toastMs: 2200,
  };
}

export function tileAt(x: number, y: number, tiles: DigTile[]): DigTile | null {
  return tiles.find((tile) => Math.abs(tile.x - x) <= 32 && Math.abs(tile.y - y) <= 32) ?? null;
}

export function tickDig(state: DigState, input: DigInput, dtMs: number): DigState {
  const dt = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: DigState = { ...state, tiles: state.tiles.map((tile) => ({ ...tile })) };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.toastMs = Math.max(0, next.toastMs - dt * 1000);

  if (input.tapX != null && input.tapY != null) {
    const tile = tileAt(input.tapX, input.tapY, next.tiles);
    if (tile && !tile.open) {
      if (tile.kind === "rock") {
        next.toast = "Bump!";
        next.toastMs = 700;
      } else {
        tile.open = true;
        if (tile.kind === "friend") {
          next.score += 20;
          next.toast = "Found!";
          next.toastMs = 700;
        } else {
          next.toast = "Just dirt.";
          next.toastMs = 400;
        }
      }
    }
  }

  if (next.tiles.filter((tile) => tile.kind === "friend").every((tile) => tile.open)) {
    next.phase = "clear";
    next.toast = "Everyone is found!";
    next.toastMs = 2400;
  }
  return next;
}

export function advanceDig(state: DigState): DigState {
  if (state.phase === "done") return createDig();
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= DIG_LEVELS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 5 digs.", toastMs: 4000 };
  }
  return createDig(state.levelIndex + 1, state.score);
}
