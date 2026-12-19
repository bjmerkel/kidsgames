export type CranePhase = "playing" | "paused" | "clear" | "done";
export type CraneTool = "hook" | "ball" | "both";

export type CraneInput = {
  dx: number;
  dy: number;
  action: boolean;
  pause: boolean;
  confirm: boolean;
};

export type CraneWall = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  placed: boolean;
};

export type CranePad = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type CraneBrick = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  broken: boolean;
};

export type CraneJob = {
  name: string;
  blurb: string;
  tool: CraneTool;
  walls: Omit<CraneWall, "placed">[];
  pads: CranePad[];
  bricks: Omit<CraneBrick, "broken">[];
};

export type CraneState = {
  phase: CranePhase;
  levelIndex: number;
  score: number;
  tool: "hook" | "ball";
  trolleyX: number;
  cable: number;
  hookY: number;
  ballX: number;
  ballY: number;
  angle: number;
  omega: number;
  holding: string | null;
  walls: CraneWall[];
  pads: CranePad[];
  bricks: CraneBrick[];
  toast: string;
  toastMs: number;
  actionHeld: boolean;
};

export const BOOM_Y = 78;
export const PAUSE_BOX = { x: 364, y: 14, w: 100, h: 40 };
export const UP_BOX = { x: 16, y: 612, w: 108, h: 44 };
export const DOWN_BOX = { x: 16, y: 664, w: 108, h: 44 };
export const ACTION_BOX = { x: 250, y: 624, w: 214, h: 72 };

const TROLLEY_MIN = 72;
const TROLLEY_MAX = 420;
const CABLE_MIN = 48;
const CABLE_MAX = 430;
const MOVE = 190;
const LIFT = 160;
const BALL_R = 16;

function wall(id: string, x: number, y: number): Omit<CraneWall, "placed"> {
  return { id, x, y, w: 54, h: 34 };
}

function pad(id: string, x: number, y: number): CranePad {
  return { id, x, y, w: 70, h: 16 };
}

function brick(id: string, x: number, y: number): Omit<CraneBrick, "broken"> {
  return { id, x, y, w: 34, h: 34 };
}

export const CRANE_JOBS: CraneJob[] = [
  {
    name: "Stack Walls",
    blurb: "Pick up each wall. Set it on the gold pad.",
    tool: "hook",
    walls: [wall("w1", 78, 500), wall("w2", 148, 500), wall("w3", 218, 500)],
    pads: [pad("p1", 330, 528)],
    bricks: [],
  },
  {
    name: "Wrecking Ball",
    blurb: "Swing the ball. Knock the bricks down.",
    tool: "ball",
    walls: [],
    pads: [],
    bricks: [
      brick("b1", 292, 318),
      brick("b2", 328, 318),
      brick("b3", 292, 354),
      brick("b4", 328, 354),
      brick("b5", 292, 390),
      brick("b6", 328, 390),
    ],
  },
  {
    name: "Bridge Walls",
    blurb: "Set a wall on every gold pad.",
    tool: "hook",
    walls: [
      wall("w1", 70, 500),
      wall("w2", 132, 500),
      wall("w3", 194, 500),
      wall("w4", 70, 458),
      wall("w5", 132, 458),
      wall("w6", 194, 458),
      wall("w7", 256, 500),
    ],
    pads: [
      pad("p1", 300, 430),
      pad("p2", 300, 470),
      pad("p3", 300, 510),
      pad("p4", 378, 430),
      pad("p5", 378, 470),
      pad("p6", 378, 510),
      pad("p7", 339, 548),
    ],
    bricks: [],
  },
  {
    name: "Clear the Yard",
    blurb: "Knock the bricks, then stack the walls.",
    tool: "both",
    walls: [wall("w1", 78, 500), wall("w2", 148, 500), wall("w3", 218, 500), wall("w4", 78, 458)],
    pads: [pad("p1", 330, 528)],
    bricks: [brick("b1", 300, 340), brick("b2", 336, 340), brick("b3", 300, 376), brick("b4", 336, 376)],
  },
  {
    name: "Big Job",
    blurb: "Bricks first, then every wall.",
    tool: "both",
    walls: [wall("w1", 70, 500), wall("w2", 132, 500), wall("w3", 194, 500), wall("w4", 70, 458), wall("w5", 132, 458)],
    pads: [pad("p1", 300, 500), pad("p2", 378, 500), pad("p3", 339, 540)],
    bricks: [
      brick("b1", 292, 300),
      brick("b2", 328, 300),
      brick("b3", 292, 336),
      brick("b4", 328, 336),
      brick("b5", 292, 372),
      brick("b6", 328, 372),
    ],
  },
];

export function blankCraneInput(): CraneInput {
  return { dx: 0, dy: 0, action: false, pause: false, confirm: false };
}

function startTool(job: CraneJob, bricksLeft: boolean): "hook" | "ball" {
  if (job.tool === "both") return bricksLeft ? "ball" : "hook";
  return job.tool;
}

export function createCrane(levelIndex = 0, score = 0): CraneState {
  const index = CRANE_JOBS[levelIndex] ? levelIndex : 0;
  const job = CRANE_JOBS[index];
  const ballJob = startTool(job, job.bricks.length > 0) === "ball";
  const cable = ballJob ? 280 : 150;
  const trolleyX = ballJob ? 210 : 150;
  return {
    phase: "playing",
    levelIndex: index,
    score,
    tool: startTool(job, job.bricks.length > 0),
    trolleyX,
    cable,
    hookY: BOOM_Y + cable,
    ballX: trolleyX,
    ballY: BOOM_Y + cable,
    angle: 0,
    omega: 0,
    holding: null,
    walls: job.walls.map((item) => ({ ...item, placed: false })),
    pads: job.pads.map((item) => ({ ...item })),
    bricks: job.bricks.map((item) => ({ ...item, broken: false })),
    toast: job.blurb,
    toastMs: 2200,
    actionHeld: false,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function wallCenter(wall: CraneWall): { x: number; y: number } {
  return { x: wall.x + wall.w / 2, y: wall.y + wall.h / 2 };
}

function padFor(state: CraneState, wall: CraneWall): { pad: CranePad; y: number } | undefined {
  const cx = wall.x + wall.w / 2;
  const pad = state.pads.find((item) => cx >= item.x - 10 && cx <= item.x + item.w + 10 && wall.y + wall.h >= item.y - 36 && wall.y <= item.y + 16);
  if (!pad) return undefined;
  const stacked = state.walls.filter((other) => other.placed && Math.abs(other.x + other.w / 2 - (pad.x + pad.w / 2)) < 24).length;
  return { pad, y: pad.y - wall.h * (stacked + 1) };
}

function carry(state: CraneState): void {
  if (!state.holding) return;
  const held = state.walls.find((wall) => wall.id === state.holding);
  if (!held) return;
  held.x = state.trolleyX - held.w / 2;
  held.y = state.hookY + 8;
}

function grabOrDrop(state: CraneState): void {
  if (state.tool !== "hook") {
    state.omega += state.ballX >= state.trolleyX ? 220 : -220;
    state.toast = "Swing!";
    state.toastMs = 500;
    return;
  }
  if (state.holding) {
    const held = state.walls.find((wall) => wall.id === state.holding);
    state.holding = null;
    if (!held) return;
    const landed = padFor(state, held);
    if (landed) {
      held.x = landed.pad.x + landed.pad.w / 2 - held.w / 2;
      held.y = landed.y;
      held.placed = true;
      state.score += 20;
      state.toast = "Nice stack!";
      state.toastMs = 800;
    } else {
      held.y = 500;
      state.toast = "Try the gold pad.";
      state.toastMs = 800;
    }
    return;
  }
  let best: CraneWall | null = null;
  let bestDist = 34;
  for (const wall of state.walls) {
    if (wall.placed) continue;
    const center = wallCenter(wall);
    const dist = Math.hypot(state.trolleyX - center.x, state.hookY - center.y);
    if (dist < bestDist) {
      best = wall;
      bestDist = dist;
    }
  }
  if (!best) {
    state.toast = "Move to a wall.";
    state.toastMs = 700;
    return;
  }
  state.holding = best.id;
  state.toast = "Got it!";
  state.toastMs = 700;
  carry(state);
}

function swingBall(state: CraneState, trolleyVel: number, dt: number): void {
  state.omega += (state.trolleyX - state.ballX) * 36 * dt;
  state.omega += trolleyVel * 0.35 * dt;
  state.omega *= Math.pow(0.18, dt);
  state.ballX = clamp(state.ballX + state.omega * dt, 40, 450);
  state.ballY = BOOM_Y + state.cable;
  state.angle = Math.atan2(state.ballX - state.trolleyX, Math.max(40, state.cable));
  if (Math.abs(state.omega) < 40) return;
  for (const brick of state.bricks) {
    if (brick.broken) continue;
    const cx = brick.x + brick.w / 2;
    const cy = brick.y + brick.h / 2;
    if (Math.abs(state.ballX - cx) > BALL_R + brick.w / 2 || Math.abs(state.ballY - cy) > BALL_R + brick.h / 2) continue;
    brick.broken = true;
    state.score += 10;
    state.toast = "Crash!";
    state.toastMs = 700;
    state.omega *= -0.4;
  }
}

function jobDone(state: CraneState): boolean {
  return state.walls.every((wall) => wall.placed) && state.bricks.every((brick) => brick.broken);
}

export function tickCrane(state: CraneState, input: CraneInput, dtMs: number): CraneState {
  const dt = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: CraneState = {
    ...state,
    walls: state.walls.map((wall) => ({ ...wall })),
    pads: state.pads.map((pad) => ({ ...pad })),
    bricks: state.bricks.map((brick) => ({ ...brick })),
  };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.toastMs = Math.max(0, next.toastMs - dt * 1000);

  const dx = input.dx === 0 ? 0 : input.dx > 0 ? 1 : -1;
  const dy = input.dy === 0 ? 0 : input.dy > 0 ? 1 : -1;
  const before = next.trolleyX;
  next.trolleyX = clamp(next.trolleyX + dx * MOVE * dt, TROLLEY_MIN, TROLLEY_MAX);
  next.cable = clamp(next.cable + dy * LIFT * dt, CABLE_MIN, CABLE_MAX);
  const trolleyVel = dt > 0 ? (next.trolleyX - before) / dt : 0;

  if (next.tool === "ball") swingBall(next, trolleyVel, dt);
  else {
    next.hookY = BOOM_Y + next.cable;
    next.ballX = next.trolleyX;
    next.ballY = next.hookY;
    next.angle = 0;
    next.omega = 0;
  }

  if (input.action && !next.actionHeld) grabOrDrop(next);
  next.actionHeld = input.action;
  carry(next);

  if (next.tool === "ball" && next.bricks.length > 0 && next.bricks.every((brick) => brick.broken) && next.walls.some((wall) => !wall.placed)) {
    next.tool = "hook";
    next.hookY = BOOM_Y + next.cable;
    next.toast = "Now pick up the walls.";
    next.toastMs = 1400;
  }

  if (jobDone(next)) {
    next.phase = "clear";
    next.toast = "You finished the job!";
    next.toastMs = 2400;
  }
  return next;
}

export function advanceCrane(state: CraneState): CraneState {
  if (state.phase === "done") return createCrane();
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= CRANE_JOBS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 5 jobs.", toastMs: 4000 };
  }
  return createCrane(state.levelIndex + 1, state.score);
}

function inside(box: { x: number; y: number; w: number; h: number }, x: number, y: number): boolean {
  return x >= box.x && x < box.x + box.w && y >= box.y && y < box.y + box.h;
}

export function pauseAt(x: number, y: number): boolean {
  return inside(PAUSE_BOX, x, y);
}

export function craneButtonAt(x: number, y: number): "up" | "down" | "action" | "pause" | null {
  if (pauseAt(x, y)) return "pause";
  if (inside(UP_BOX, x, y)) return "up";
  if (inside(DOWN_BOX, x, y)) return "down";
  if (inside(ACTION_BOX, x, y)) return "action";
  return null;
}
