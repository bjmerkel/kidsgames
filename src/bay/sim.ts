export type BayPhase = "playing" | "paused" | "clear" | "done";

export type BayInput = {
  dx: number;
  dy: number;
  pause: boolean;
  confirm: boolean;
};

export type BayFriend = {
  id: string;
  name: string;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  color: string;
  saved: boolean;
};

export type BayRock = { x: number; y: number; r: number };

export type BayLevel = {
  name: string;
  blurb: string;
  friends: { id: string; name: string; x: number; y: number; color: string }[];
  rocks: BayRock[];
};

export type BayState = {
  phase: BayPhase;
  levelIndex: number;
  score: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  dock: { x: number; y: number };
  friends: BayFriend[];
  rocks: BayRock[];
  towing: string | null;
  toast: string;
  toastMs: number;
  bumpMs: number;
};

const SPEED = 170;

export const BAY_LEVELS: BayLevel[] = [
  { name: "Calm Bay", blurb: "Swim to your friend, then bring them to the dock.", friends: [{ id: "f1", name: "Pip", x: 240, y: 280, color: "#f2c14e" }], rocks: [] },
  { name: "Two Floats", blurb: "Two friends. One at a time.", friends: [{ id: "f1", name: "Pip", x: 120, y: 240, color: "#f2c14e" }, { id: "f2", name: "Sunny", x: 360, y: 360, color: "#e15b86" }], rocks: [{ x: 240, y: 300, r: 22 }] },
  { name: "Rocky Water", blurb: "Swim around the rocks.", friends: [{ id: "f1", name: "Pip", x: 90, y: 220, color: "#f2c14e" }, { id: "f2", name: "Sunny", x: 390, y: 250, color: "#e15b86" }, { id: "f3", name: "Moss", x: 240, y: 420, color: "#5fbf6a" }], rocks: [{ x: 180, y: 280, r: 24 }, { x: 310, y: 340, r: 22 }, { x: 200, y: 460, r: 22 }] },
  { name: "Busy Bay", blurb: "Four friends. More rocks.", friends: [{ id: "f1", name: "Pip", x: 80, y: 200, color: "#f2c14e" }, { id: "f2", name: "Sunny", x: 400, y: 210, color: "#e15b86" }, { id: "f3", name: "Moss", x: 90, y: 450, color: "#5fbf6a" }, { id: "f4", name: "Bean", x: 390, y: 460, color: "#3d8fd1" }], rocks: [{ x: 200, y: 250, r: 22 }, { x: 300, y: 300, r: 24 }, { x: 180, y: 380, r: 22 }, { x: 320, y: 430, r: 22 }] },
  { name: "Big Swim", blurb: "Five friends. Bring everyone in.", friends: [{ id: "f1", name: "Pip", x: 70, y: 190, color: "#f2c14e" }, { id: "f2", name: "Sunny", x: 410, y: 200, color: "#e15b86" }, { id: "f3", name: "Moss", x: 80, y: 470, color: "#5fbf6a" }, { id: "f4", name: "Bean", x: 400, y: 480, color: "#3d8fd1" }, { id: "f5", name: "Clover", x: 240, y: 330, color: "#c084fc" }], rocks: [{ x: 170, y: 240, r: 22 }, { x: 320, y: 250, r: 22 }, { x: 160, y: 360, r: 24 }, { x: 330, y: 380, r: 22 }, { x: 240, y: 470, r: 22 }] },
];

export function blankBayInput(): BayInput {
  return { dx: 0, dy: 0, pause: false, confirm: false };
}

export function createBay(levelIndex = 0, score = 0): BayState {
  const index = BAY_LEVELS[levelIndex] ? levelIndex : 0;
  const level = BAY_LEVELS[index];
  return {
    phase: "playing",
    levelIndex: index,
    score,
    x: 240,
    y: 560,
    startX: 240,
    startY: 560,
    dock: { x: 240, y: 560 },
    friends: level.friends.map((item) => ({ ...item, homeX: item.x, homeY: item.y, saved: false })),
    rocks: level.rocks.map((rock) => ({ ...rock })),
    towing: null,
    toast: level.blurb,
    toastMs: 2200,
    bumpMs: 0,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function tickBay(state: BayState, input: BayInput, dtMs: number): BayState {
  const dt = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: BayState = {
    ...state,
    friends: state.friends.map((item) => ({ ...item })),
    rocks: state.rocks.map((rock) => ({ ...rock })),
    dock: { ...state.dock },
  };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.toastMs = Math.max(0, next.toastMs - dt * 1000);
  next.bumpMs = Math.max(0, next.bumpMs - dt * 1000);
  const dx = input.dx === 0 ? 0 : input.dx > 0 ? 1 : -1;
  const dy = dx !== 0 ? 0 : input.dy === 0 ? 0 : input.dy > 0 ? 1 : -1;
  next.x = clamp(next.x + dx * SPEED * dt, 28, 452);
  next.y = clamp(next.y + dy * SPEED * dt, 100, 620);

  if (next.bumpMs <= 0) {
    for (const rock of next.rocks) {
      if (Math.hypot(next.x - rock.x, next.y - rock.y) > rock.r + 8) continue;
      const towed = next.friends.find((item) => item.id === next.towing);
      if (towed) {
        towed.x = towed.homeX;
        towed.y = towed.homeY;
      }
      next.towing = null;
      next.x = next.startX;
      next.y = next.startY;
      next.toast = "Bump!";
      next.toastMs = 800;
      next.bumpMs = 400;
      break;
    }
  }

  if (!next.towing) {
    const friend = next.friends.find((item) => !item.saved && Math.hypot(next.x - item.x, next.y - item.y) < 30);
    if (friend) {
      next.towing = friend.id;
      next.toast = "Hold on!";
      next.toastMs = 600;
    }
  }

  const towed = next.friends.find((item) => item.id === next.towing);
  if (towed) {
    towed.x = next.x;
    towed.y = next.y + 22;
    if (Math.hypot(next.x - next.dock.x, next.y - next.dock.y) < 34) {
      towed.saved = true;
      next.towing = null;
      next.score += 20;
      next.toast = "Safe!";
      next.toastMs = 700;
    }
  }

  if (next.friends.every((item) => item.saved)) {
    next.phase = "clear";
    next.toast = "Everyone is safe!";
    next.toastMs = 2400;
  }
  return next;
}

export function advanceBay(state: BayState): BayState {
  if (state.phase === "done") return createBay();
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= BAY_LEVELS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 5 swims.", toastMs: 4000 };
  }
  return createBay(state.levelIndex + 1, state.score);
}
