import { VIEW_W } from "../game/constants";

export type BreakerPhase = "playing" | "paused" | "clear" | "done";

export type BreakerInput = {
  dx: number;
  aimX: number | null;
  launch: boolean;
  pause: boolean;
  confirm: boolean;
};

export type BreakerBrick = {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  color: string;
  unicorn: boolean;
};

export type BreakerLevel = {
  name: string;
  blurb: string;
  cols: number;
  rows: number;
  speed: number;
  unicorn: boolean;
};

export type BreakerState = {
  phase: BreakerPhase;
  levelIndex: number;
  score: number;
  paddleX: number;
  ballX: number;
  ballY: number;
  vx: number;
  vy: number;
  stuck: boolean;
  bricks: BreakerBrick[];
  toast: string;
  toastMs: number;
  elapsedMs: number;
};

export const BREAKER_LEVELS: BreakerLevel[] = [
  { name: "Meadow", blurb: "Bounce the rainbow.", cols: 5, rows: 3, speed: 240, unicorn: false },
  { name: "Clouds", blurb: "Some bricks need two hits.", cols: 6, rows: 4, speed: 270, unicorn: true },
  { name: "Sunset", blurb: "The rainbow moves faster.", cols: 6, rows: 5, speed: 300, unicorn: true },
  { name: "Starlight", blurb: "More unicorn bricks.", cols: 7, rows: 5, speed: 330, unicorn: true },
  { name: "Rainbow Gate", blurb: "The last sky is full.", cols: 7, rows: 6, speed: 360, unicorn: true },
];

export const PADDLE_Y = 628;
export const PADDLE_W = 108;
export const PADDLE_H = 26;
export const BALL_R = 9;
export const PAUSE_BOX = { x: 364, y: 14, w: 100, h: 40 };

const RAINBOW = ["#e15b86", "#f08a3a", "#f2c14e", "#5fbf6a", "#3d8fd1", "#7b6ad6"];
const PADDLE_SPEED = 460;
const TOP = 68;

export function blankBreakerInput(): BreakerInput {
  return { dx: 0, aimX: null, launch: false, pause: false, confirm: false };
}

function bricksFor(level: BreakerLevel): BreakerBrick[] {
  const gap = 6;
  const margin = 16;
  const w = (VIEW_W - margin * 2 - gap * (level.cols - 1)) / level.cols;
  const h = 22;
  const bricks: BreakerBrick[] = [];
  for (let row = 0; row < level.rows; row += 1) {
    for (let col = 0; col < level.cols; col += 1) {
      const unicorn = level.unicorn && (row + col) % 3 === 0;
      bricks.push({
        x: margin + col * (w + gap),
        y: 96 + row * (h + gap),
        w,
        h,
        hp: unicorn ? 2 : 1,
        color: RAINBOW[(row + col) % RAINBOW.length],
        unicorn,
      });
    }
  }
  return bricks;
}

function parkBall(state: BreakerState): void {
  state.ballX = state.paddleX;
  state.ballY = PADDLE_Y - BALL_R - 2;
  state.vx = 0;
  state.vy = 0;
  state.stuck = true;
}

export function createBreaker(levelIndex = 0, score = 0): BreakerState {
  const index = BREAKER_LEVELS[levelIndex] ? levelIndex : 0;
  const level = BREAKER_LEVELS[index];
  const state: BreakerState = {
    phase: "playing",
    levelIndex: index,
    score,
    paddleX: VIEW_W / 2,
    ballX: VIEW_W / 2,
    ballY: PADDLE_Y - BALL_R - 2,
    vx: 0,
    vy: 0,
    stuck: true,
    bricks: bricksFor(level),
    toast: level.blurb,
    toastMs: 1800,
    elapsedMs: 0,
  };
  return state;
}

function clampPaddle(x: number): number {
  const half = PADDLE_W / 2;
  return Math.max(half + 8, Math.min(VIEW_W - half - 8, x));
}

function hitBrick(state: BreakerState, brick: BreakerBrick): boolean {
  if (brick.hp <= 0) return false;
  const nearestX = Math.max(brick.x, Math.min(state.ballX, brick.x + brick.w));
  const nearestY = Math.max(brick.y, Math.min(state.ballY, brick.y + brick.h));
  const dx = state.ballX - nearestX;
  const dy = state.ballY - nearestY;
  if (dx * dx + dy * dy > BALL_R * BALL_R) return false;
  brick.hp -= 1;
  if (brick.hp <= 0) state.score += brick.unicorn ? 20 : 10;
  const overlapX = BALL_R - Math.abs(dx);
  const overlapY = BALL_R - Math.abs(dy);
  if (overlapX < overlapY) {
    state.vx = dx < 0 ? -Math.abs(state.vx) : Math.abs(state.vx);
    state.ballX += dx < 0 ? -2 : 2;
  } else {
    state.vy = dy < 0 ? -Math.abs(state.vy) : Math.abs(state.vy);
    state.ballY += dy < 0 ? -2 : 2;
  }
  return true;
}

export function tickBreaker(state: BreakerState, input: BreakerInput, dtMs: number): BreakerState {
  const step = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: BreakerState = { ...state, bricks: state.bricks.map((brick) => ({ ...brick })) };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.elapsedMs += step * 1000;
  next.toastMs = Math.max(0, next.toastMs - step * 1000);
  if (next.bricks.every((brick) => brick.hp <= 0)) {
    next.phase = "clear";
    next.stuck = true;
    next.toast = "You broke every brick!";
    next.toastMs = 2400;
    return next;
  }
  const level = BREAKER_LEVELS[next.levelIndex];
  if (input.aimX != null) next.paddleX = clampPaddle(input.aimX);
  else next.paddleX = clampPaddle(next.paddleX + input.dx * PADDLE_SPEED * step);

  if (next.stuck) {
    parkBall(next);
    if (input.launch) {
      next.stuck = false;
      next.vy = -level.speed;
      next.vx = level.speed * 0.28;
    }
    return next;
  }

  next.ballX += next.vx * step;
  next.ballY += next.vy * step;
  if (next.ballX < BALL_R + 6) {
    next.ballX = BALL_R + 6;
    next.vx = Math.abs(next.vx);
  } else if (next.ballX > VIEW_W - BALL_R - 6) {
    next.ballX = VIEW_W - BALL_R - 6;
    next.vx = -Math.abs(next.vx);
  }
  if (next.ballY < TOP + BALL_R) {
    next.ballY = TOP + BALL_R;
    next.vy = Math.abs(next.vy);
  }

  const onPaddle = next.vy > 0
    && next.ballY + BALL_R >= PADDLE_Y
    && next.ballY - BALL_R <= PADDLE_Y + PADDLE_H
    && next.ballX >= next.paddleX - PADDLE_W / 2 - BALL_R
    && next.ballX <= next.paddleX + PADDLE_W / 2 + BALL_R;
  if (onPaddle) {
    next.ballY = PADDLE_Y - BALL_R;
    next.vy = -Math.abs(next.vy);
    const offset = (next.ballX - next.paddleX) / (PADDLE_W / 2);
    next.vx = offset * level.speed * 0.9;
    const mag = Math.hypot(next.vx, next.vy) || 1;
    next.vx = (next.vx / mag) * level.speed;
    next.vy = (next.vy / mag) * level.speed;
    if (next.vy > -40) next.vy = -level.speed * 0.7;
  }

  for (const brick of next.bricks) {
    if (hitBrick(next, brick)) break;
  }

  if (next.ballY - BALL_R > 704) {
    parkBall(next);
    next.toast = "Try again.";
    next.toastMs = 1200;
  }

  if (next.bricks.every((brick) => brick.hp <= 0)) {
    next.phase = "clear";
    next.stuck = true;
    next.toast = "You broke every brick!";
    next.toastMs = 2400;
  }
  return next;
}

export function advanceBreaker(state: BreakerState): BreakerState {
  if (state.phase === "done") return createBreaker();
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= BREAKER_LEVELS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 5 levels.", toastMs: 4000 };
  }
  return createBreaker(state.levelIndex + 1, state.score);
}

export function pauseAt(x: number, y: number): boolean {
  return x >= PAUSE_BOX.x && x < PAUSE_BOX.x + PAUSE_BOX.w && y >= PAUSE_BOX.y && y < PAUSE_BOX.y + PAUSE_BOX.h;
}
