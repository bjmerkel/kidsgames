export type JarPhase = "playing" | "paused" | "clear" | "retry" | "done";

export type JarFruit = {
  id: number;
  rank: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

export type JarInput = {
  aimX: number | null;
  drop: boolean;
  push: -1 | 0 | 1;
  pause: boolean;
  confirm: boolean;
};

export type JarLevel = {
  name: string;
  blurb: string;
  goal: number;
  width: number;
  line: number;
  coolMs: number;
};

export type FruitDef = {
  name: string;
  radius: number;
  fill: string;
};

export type JarState = {
  phase: JarPhase;
  levelIndex: number;
  score: number;
  fruits: JarFruit[];
  held: number;
  next: number;
  aimX: number;
  coolMs: number;
  spillMs: number;
  toast: string;
  toastMs: number;
  seed: number;
  nextId: number;
};

export const FRUITS: FruitDef[] = [
  { name: "Cherry", radius: 16, fill: "#e15b86" },
  { name: "Berry", radius: 22, fill: "#3d8fd1" },
  { name: "Grapes", radius: 28, fill: "#8d6ad6" },
  { name: "Orange", radius: 36, fill: "#f0a04b" },
  { name: "Apple", radius: 44, fill: "#e15b4a" },
  { name: "Peach", radius: 52, fill: "#f2a0b5" },
  { name: "Melon", radius: 62, fill: "#7dce6a" },
  { name: "Watermelon", radius: 74, fill: "#3f9a55" },
];

export const JAR_LEVELS: JarLevel[] = [
  { name: "Wide Jar", blurb: "Drop fruit. Same ones merge. Make an apple.", goal: 4, width: 380, line: 250, coolMs: 420 },
  { name: "Berry Jar", blurb: "Make a peach. The jar is smaller.", goal: 5, width: 350, line: 236, coolMs: 400 },
  { name: "Tall Pile", blurb: "Make a melon. Stay under the line.", goal: 6, width: 320, line: 224, coolMs: 380 },
  { name: "Quick Drop", blurb: "Fruit comes faster. Make a melon.", goal: 6, width: 300, line: 214, coolMs: 260 },
  { name: "Watermelon", blurb: "Make a watermelon.", goal: 7, width: 280, line: 204, coolMs: 320 },
];

const FLOOR = 608;
const GRAVITY = 980;

function nextSeed(seed: number): number {
  return (seed * 1664525 + 1013904223) >>> 0;
}

function jarBounds(level: JarLevel): { left: number; right: number } {
  const left = (480 - level.width) / 2;
  return { left, right: left + level.width };
}

export function blankJarInput(): JarInput {
  return { aimX: null, drop: false, push: 0, pause: false, confirm: false };
}

function rollFruit(state: JarState): number {
  state.seed = nextSeed(state.seed);
  return state.seed % 4;
}

function clampAim(state: JarState, x: number): number {
  const level = JAR_LEVELS[state.levelIndex];
  const { left, right } = jarBounds(level);
  const radius = FRUITS[state.held].radius;
  return Math.max(left + radius, Math.min(right - radius, x));
}

function settleWin(state: JarState): void {
  const goal = JAR_LEVELS[state.levelIndex].goal;
  if (state.fruits.some((fruit) => fruit.rank >= goal)) {
    state.phase = "clear";
    state.score += 100;
    state.toast = "You made it!";
    state.toastMs = 2400;
  }
}

function mergeFruits(state: JarState): void {
  let merged = true;
  while (merged) {
    merged = false;
    outer: for (let i = 0; i < state.fruits.length; i += 1) {
      for (let j = i + 1; j < state.fruits.length; j += 1) {
        const a = state.fruits[i];
        const b = state.fruits[j];
        if (a.rank !== b.rank) continue;
        const radius = FRUITS[a.rank].radius;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        if (dx * dx + dy * dy > (radius * 2 + 8) * (radius * 2 + 8)) continue;
        const rank = a.rank;
        state.fruits.splice(j, 1);
        state.fruits.splice(i, 1);
        if (rank >= FRUITS.length - 1) {
          state.score += 40;
          state.toast = "Two watermelons!";
        } else {
          state.fruits.push({
            id: state.nextId,
            rank: rank + 1,
            x: (a.x + b.x) / 2,
            y: (a.y + b.y) / 2,
            vx: (a.vx + b.vx) / 2,
            vy: (a.vy + b.vy) / 2,
          });
          state.nextId += 1;
          state.score += (rank + 1) * 2;
          state.toast = FRUITS[rank + 1].name;
        }
        state.toastMs = 700;
        merged = true;
        break outer;
      }
    }
  }
}

function collide(state: JarState): void {
  const level = JAR_LEVELS[state.levelIndex];
  const { left, right } = jarBounds(level);
  for (const fruit of state.fruits) {
    const radius = FRUITS[fruit.rank].radius;
    if (fruit.x - radius < left) {
      fruit.x = left + radius;
      fruit.vx = Math.abs(fruit.vx) * 0.2;
    }
    if (fruit.x + radius > right) {
      fruit.x = right - radius;
      fruit.vx = -Math.abs(fruit.vx) * 0.2;
    }
    if (fruit.y + radius > FLOOR) {
      fruit.y = FLOOR - radius;
      fruit.vy = Math.min(0, fruit.vy) * -0.15;
      fruit.vx *= 0.86;
    }
  }
  for (let i = 0; i < state.fruits.length; i += 1) {
    for (let j = i + 1; j < state.fruits.length; j += 1) {
      const a = state.fruits[i];
      const b = state.fruits[j];
      const min = FRUITS[a.rank].radius + FRUITS[b.rank].radius;
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      let dist = Math.hypot(dx, dy) || 0.01;
      if (dist >= min) continue;
      if (Math.abs(dx) < 0.8) dx += a.id < b.id ? -1.4 : 1.4;
      dist = Math.hypot(dx, dy) || 0.01;
      const push = (min - dist) / 2;
      dx /= dist;
      dy /= dist;
      a.x -= dx * push;
      a.y -= dy * push;
      b.x += dx * push;
      b.y += dy * push;
      const impact = (b.vx - a.vx) * dx + (b.vy - a.vy) * dy;
      if (impact < 0) {
        a.vx += impact * dx * 0.4;
        a.vy += impact * dy * 0.4;
        b.vx -= impact * dx * 0.4;
        b.vy -= impact * dy * 0.4;
      }
    }
  }
}

export function createJar(levelIndex = 0, score = 0): JarState {
  const index = JAR_LEVELS[levelIndex] ? levelIndex : 0;
  const level = JAR_LEVELS[index];
  const state: JarState = {
    phase: "playing",
    levelIndex: index,
    score,
    fruits: [],
    held: 0,
    next: 0,
    aimX: 240,
    coolMs: 0,
    spillMs: 0,
    toast: level.blurb,
    toastMs: 2400,
    seed: 3000 + index * 53 + score,
    nextId: 1,
  };
  state.next = rollFruit(state);
  state.aimX = clampAim(state, 240);
  return state;
}

export function tickJar(state: JarState, input: JarInput, dtMs: number): JarState {
  const dt = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: JarState = {
    ...state,
    fruits: state.fruits.map((fruit) => ({ ...fruit })),
  };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.toastMs = Math.max(0, next.toastMs - dt * 1000);
  next.coolMs = Math.max(0, next.coolMs - dt * 1000);
  if (input.aimX != null) next.aimX = clampAim(next, input.aimX);

  if (input.push !== 0) {
    for (const fruit of next.fruits) fruit.vx += input.push * 140;
    next.toast = input.push < 0 ? "Push left." : "Push right.";
    next.toastMs = 500;
  }

  if (input.drop && next.coolMs <= 0) {
    const radius = FRUITS[next.held].radius;
    next.fruits.push({
      id: next.nextId,
      rank: next.held,
      x: next.aimX,
      y: 168 + radius,
      vx: ((state.seed % 7) - 3) * 8,
      vy: 40,
    });
    next.nextId += 1;
    next.held = next.next;
    next.next = rollFruit(next);
    next.coolMs = JAR_LEVELS[next.levelIndex].coolMs;
    next.aimX = clampAim(next, next.aimX);
  }

  for (const fruit of next.fruits) {
    fruit.vy += GRAVITY * dt;
    fruit.x += fruit.vx * dt;
    fruit.y += fruit.vy * dt;
  }
  for (let i = 0; i < 4; i += 1) collide(next);
  mergeFruits(next);
  for (let i = 0; i < 4; i += 1) collide(next);
  settleWin(next);
  if (next.phase !== "playing") return next;

  const line = JAR_LEVELS[next.levelIndex].line;
  const spilling = next.fruits.some((fruit) => fruit.y - FRUITS[fruit.rank].radius < line && fruit.vy > -20 && fruit.y > 190);
  next.spillMs = spilling ? next.spillMs + dt * 1000 : 0;
  if (next.spillMs >= 700) {
    next.phase = "retry";
    next.toast = "The jar is full. Try again.";
    next.toastMs = 2400;
  }
  return next;
}

export function advanceJar(state: JarState): JarState {
  if (state.phase === "done") return createJar();
  if (state.phase === "retry") return createJar(state.levelIndex, state.score);
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= JAR_LEVELS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 5 jars.", toastMs: 4000 };
  }
  return createJar(state.levelIndex + 1, state.score);
}

export function jarBox(levelIndex: number): { left: number; right: number; line: number; floor: number } {
  const level = JAR_LEVELS[levelIndex] ?? JAR_LEVELS[0];
  const { left, right } = jarBounds(level);
  return { left, right, line: level.line, floor: FLOOR };
}
