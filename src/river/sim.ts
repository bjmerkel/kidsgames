import { VIEW_H, VIEW_W } from "../game/constants";
import { RIVER_LEVELS, riverLevel } from "./levels";

export type RiverPhase = "playing" | "paused" | "clear" | "retry" | "done";

export type RiverInput = {
  dx: number;
  dy: number;
  dash: boolean;
  popX: number | null;
  popY: number | null;
  pause: boolean;
  confirm: boolean;
};

export type RiverReed = {
  id: number;
  x: number;
  y: number;
  r: number;
  snake: boolean;
  revealed: boolean;
  spent: boolean;
};

export type RiverRock = {
  x: number;
  y: number;
  r: number;
};

export type RiverFood = {
  id: number;
  x: number;
  y: number;
  eaten: boolean;
};

export type RiverHunter = {
  id: number;
  x: number;
  y: number;
  vx: number;
  r: number;
};

export type RiverBubble = {
  id: number;
  x: number;
  y: number;
  r: number;
};

export type RiverState = {
  phase: RiverPhase;
  levelIndex: number;
  elapsedMs: number;
  score: number;
  lives: number;
  invulnMs: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: number;
  hidden: boolean;
  dashMs: number;
  dashCoolMs: number;
  snakeMs: number;
  snakeId: number | null;
  reeds: RiverReed[];
  rocks: RiverRock[];
  food: RiverFood[];
  hunters: RiverHunter[];
  bubbles: RiverBubble[];
  foodEaten: number;
  bubblesPopped: number;
  nextBubbleMs: number;
  nextBubbleId: number;
  toast: string;
  toastMs: number;
};

export const HOUSE = { x: 240, y: 92, r: 38 };
export const FISH_R = 14;
const BANK_LEFT = 52;
const BANK_RIGHT = VIEW_W - 52;
const SWIM_SPEED = 168;
const DASH_SPEED = 520;
const DASH_MS = 280;
const DASH_COOL_MS = 860;
const STOP_SPEED = 28;
const FOOD_R = 16;
const LIVES = 3;
const INVULN_MS = 1400;
const FOOD_SCORE = 20;
const BUBBLE_SCORE = 10;
const HOME_SCORE = 100;

export function blankRiverInput(): RiverInput {
  return { dx: 0, dy: 0, dash: false, popX: null, popY: null, pause: false, confirm: false };
}

export function riverCamera(state: RiverState): number {
  const height = riverLevel(state.levelIndex).height;
  const ideal = state.y - 400;
  const maxCam = Math.max(height - VIEW_H, state.y - 420);
  return Math.max(0, Math.min(maxCam, ideal));
}

export function createRiver(levelIndex = 0, score = 0): RiverState {
  const index = Math.max(0, Math.min(RIVER_LEVELS.length - 1, levelIndex));
  const level = riverLevel(index);
  return {
    phase: "playing",
    levelIndex: index,
    elapsedMs: 0,
    score,
    lives: LIVES,
    invulnMs: 0,
    x: 240,
    y: level.height - 260,
    vx: 0,
    vy: 0,
    face: -Math.PI / 2,
    hidden: false,
    dashMs: 0,
    dashCoolMs: 0,
    snakeMs: 0,
    snakeId: null,
    reeds: level.reeds.map((reed, i) => ({
      id: i + 1,
      x: reed.x,
      y: reed.y,
      r: reed.r,
      snake: reed.snake,
      revealed: false,
      spent: false,
    })),
    rocks: level.rocks.map((rock) => ({ ...rock })),
    food: level.food.map((food, i) => ({ id: i + 1, x: food.x, y: food.y, eaten: false })),
    hunters: level.hunters.map((hunter, i) => ({
      id: i + 1,
      x: hunter.x,
      y: hunter.y,
      vx: hunter.vx * level.hunterScale,
      r: hunter.r,
    })),
    bubbles: [],
    foodEaten: 0,
    bubblesPopped: 0,
    nextBubbleMs: Math.min(900, level.bubbleEveryMs),
    nextBubbleId: 1,
    toast: level.blurb,
    toastMs: 2400,
  };
}

function overlaps(ax: number, ay: number, ar: number, bx: number, by: number, br: number): boolean {
  const dx = ax - bx;
  const dy = ay - by;
  const reach = ar + br;
  return dx * dx + dy * dy <= reach * reach;
}

function clampFish(state: RiverState): void {
  const level = riverLevel(state.levelIndex);
  state.x = Math.max(BANK_LEFT, Math.min(BANK_RIGHT, state.x));
  state.y = Math.max(HOUSE.y - 10, Math.min(level.height - 36, state.y));
}

function pushOutOfRocks(state: RiverState): void {
  for (const rock of state.rocks) {
    const dx = state.x - rock.x;
    const dy = state.y - rock.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    const min = rock.r + FISH_R;
    if (dist < min) {
      const push = (min - dist) / dist;
      state.x += dx * push;
      state.y += dy * push;
    }
  }
  clampFish(state);
}

function reedAt(state: RiverState): RiverReed | null {
  return state.reeds.find((reed) => !reed.spent && overlaps(state.x, state.y, FISH_R * 0.4, reed.x, reed.y, reed.r)) ?? null;
}

function startPoint(state: RiverState): { x: number; y: number } {
  return { x: 240, y: riverLevel(state.levelIndex).height - 260 };
}

function hurt(state: RiverState, why: string): void {
  if (state.invulnMs > 0 || state.phase !== "playing") return;
  state.lives -= 1;
  state.toast = why;
  state.toastMs = 1400;
  state.snakeMs = 0;
  state.snakeId = null;
  state.dashMs = 0;
  state.hidden = false;
  if (state.lives <= 0) {
    state.phase = "retry";
    state.toast = "Try again.";
    state.toastMs = 0;
    return;
  }
  const start = startPoint(state);
  state.x = start.x;
  state.y = start.y;
  state.vx = 0;
  state.vy = 0;
  state.invulnMs = INVULN_MS;
}

function popBubble(state: RiverState, bubble: RiverBubble): void {
  state.bubbles = state.bubbles.filter((entry) => entry.id !== bubble.id);
  state.bubblesPopped += 1;
  state.score += BUBBLE_SCORE;
  state.toast = "Pop!";
  state.toastMs = 500;
}

function readyForHome(state: RiverState): boolean {
  const level = riverLevel(state.levelIndex);
  return state.foodEaten >= level.foodNeeded && state.bubblesPopped >= level.bubblesNeeded;
}

export function tickRiver(state: RiverState, input: RiverInput, dtMs: number): RiverState {
  const step = Math.max(0, Math.min(50, dtMs));
  const dt = step / 1000;
  const next = structuredClone(state);
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "paused" ? "playing" : "paused";
    return next;
  }
  if (next.phase !== "playing") return next;

  const level = riverLevel(next.levelIndex);
  next.elapsedMs += step;
  next.toastMs = Math.max(0, next.toastMs - step);
  next.invulnMs = Math.max(0, next.invulnMs - step);
  next.dashMs = Math.max(0, next.dashMs - step);
  next.dashCoolMs = Math.max(0, next.dashCoolMs - step);
  next.snakeMs = Math.max(0, next.snakeMs - step);

  const dx = Math.max(-1, Math.min(1, input.dx));
  const dy = Math.max(-1, Math.min(1, input.dy));
  if (dx || dy) next.face = Math.atan2(dy, dx);

  if (input.dash && next.dashCoolMs <= 0) {
    next.dashMs = DASH_MS;
    next.dashCoolMs = DASH_COOL_MS;
    const snake = next.snakeId != null ? next.reeds.find((reed) => reed.id === next.snakeId) : null;
    if (snake) {
      const awayX = next.x - snake.x;
      const awayY = next.y - snake.y;
      const dist = Math.hypot(awayX, awayY);
      const nx = dist > 1 ? awayX / dist : Math.cos(next.face);
      const ny = dist > 1 ? awayY / dist : Math.sin(next.face);
      next.x += nx * 52;
      next.y += ny * 52;
      next.face = Math.atan2(ny, nx);
      snake.spent = true;
      next.snakeMs = 0;
      next.snakeId = null;
      next.toast = "You swam away!";
      next.toastMs = 800;
    }
  }

  const speed = next.dashMs > 0 ? DASH_SPEED : SWIM_SPEED;
  const moving = Boolean(dx || dy) || next.dashMs > 0;
  if (next.dashMs > 0 && !dx && !dy) {
    next.vx = Math.cos(next.face) * speed;
    next.vy = Math.sin(next.face) * speed;
  } else {
    next.vx = dx * speed;
    next.vy = dy * speed;
  }
  next.x += next.vx * dt;
  next.y += next.vy * dt;
  clampFish(next);
  pushOutOfRocks(next);

  for (const hunter of next.hunters) {
    hunter.x += hunter.vx * dt;
    if (hunter.x < BANK_LEFT + hunter.r) {
      hunter.x = BANK_LEFT + hunter.r;
      hunter.vx = Math.abs(hunter.vx);
    }
    if (hunter.x > BANK_RIGHT - hunter.r) {
      hunter.x = BANK_RIGHT - hunter.r;
      hunter.vx = -Math.abs(hunter.vx);
    }
    hunter.y += Math.sin((next.elapsedMs + hunter.id * 380) / 520) * 16 * dt;
  }

  const reed = reedAt(next);
  next.hidden = Boolean(reed && !reed.snake);
  if (reed?.snake && !reed.revealed && next.snakeId == null) {
    reed.revealed = true;
    next.snakeId = reed.id;
    next.snakeMs = level.snakeMs;
    next.hidden = false;
    next.toast = "Snake! Press Away!";
    next.toastMs = 1400;
  }
  if (next.snakeMs <= 0 && next.snakeId != null) {
    const snake = next.reeds.find((entry) => entry.id === next.snakeId);
    if (snake && overlaps(next.x, next.y, FISH_R, snake.x, snake.y, snake.r + 8)) {
      hurt(next, "Try again.");
    } else {
      next.snakeId = null;
    }
  }

  const pace = Math.hypot(next.vx, next.vy);
  for (const food of next.food) {
    if (food.eaten) continue;
    if (!overlaps(next.x, next.y, FISH_R, food.x, food.y, FOOD_R)) continue;
    if (pace > STOP_SPEED || moving) {
      next.toast = "Stop to eat.";
      next.toastMs = 700;
      continue;
    }
    food.eaten = true;
    next.foodEaten += 1;
    next.score += FOOD_SCORE;
    next.toast = "Yum!";
    next.toastMs = 700;
  }

  if (input.popX != null && input.popY != null) {
    const hit = next.bubbles.find((bubble) => overlaps(input.popX!, input.popY!, 10, bubble.x, bubble.y, bubble.r + 8));
    if (hit) popBubble(next, hit);
  }
  for (const bubble of [...next.bubbles]) {
    if (overlaps(next.x, next.y, FISH_R, bubble.x, bubble.y, bubble.r)) popBubble(next, bubble);
  }

  next.nextBubbleMs -= step;
  if (next.nextBubbleMs <= 0) {
    next.bubbles.push({
      id: next.nextBubbleId,
      x: 90 + ((next.nextBubbleId * 73) % 300),
      y: Math.max(HOUSE.y + 80, next.y - 180 - (next.nextBubbleId % 3) * 40),
      r: 16,
    });
    next.nextBubbleId += 1;
    next.nextBubbleMs = level.bubbleEveryMs;
    if (next.toastMs <= 0 && level.bubblesNeeded > 0) {
      next.toast = "Pop the bubble!";
      next.toastMs = 900;
    }
  }
  for (const bubble of next.bubbles) bubble.y -= 28 * dt;
  next.bubbles = next.bubbles.filter((bubble) => bubble.y > 40);

  if (!next.hidden && next.dashMs <= 0 && next.invulnMs <= 0) {
    for (const hunter of next.hunters) {
      if (overlaps(next.x, next.y, FISH_R, hunter.x, hunter.y, hunter.r * 0.72)) {
        hurt(next, "Try again.");
        break;
      }
    }
  }

  if (overlaps(next.x, next.y, FISH_R, HOUSE.x, HOUSE.y, HOUSE.r)) {
    if (!readyForHome(next)) {
      if (next.foodEaten < level.foodNeeded) {
        next.toast = "Stop and eat the food first.";
        next.toastMs = 1100;
      } else {
        next.toast = "Pop the bubbles first.";
        next.toastMs = 1100;
      }
    } else {
      next.phase = "clear";
      next.score += HOME_SCORE;
      next.toast = "You finished the level!";
      next.toastMs = 0;
    }
  }

  return next;
}

export function advanceRiver(state: RiverState): RiverState {
  if (state.phase === "retry") return createRiver(state.levelIndex, state.score);
  if (state.phase === "clear" && state.levelIndex < RIVER_LEVELS.length - 1) {
    return createRiver(state.levelIndex + 1, state.score);
  }
  if (state.phase === "clear") {
    const next = structuredClone(state);
    next.phase = "done";
    next.toast = "You finished all 6 levels.";
    return next;
  }
  if (state.phase === "done") return createRiver(0);
  return structuredClone(state);
}
