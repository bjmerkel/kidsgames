export type PupPhase = "playing" | "paused" | "clear" | "done";

export type PupInput = {
  dx: number;
  dy: number;
  rescue: boolean;
  pause: boolean;
  confirm: boolean;
};

export type PupFriend = {
  id: string;
  name: string;
  x: number;
  y: number;
  color: string;
  saved: boolean;
};

export type PupPuddle = {
  x: number;
  y: number;
  r: number;
};

export type PupMission = {
  name: string;
  blurb: string;
  friends: Omit<PupFriend, "saved">[];
  puddles: PupPuddle[];
};

export type PupState = {
  phase: PupPhase;
  levelIndex: number;
  score: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  friends: PupFriend[];
  puddles: PupPuddle[];
  toast: string;
  toastMs: number;
  rescueHeld: boolean;
  splashMs: number;
};

export const PAUSE_BOX = { x: 364, y: 14, w: 100, h: 40 };
export const RESCUE_BOX = { x: 250, y: 628, w: 210, h: 72 };

const SPEED = 170;
const RADIUS = 16;

function friend(id: string, name: string, x: number, y: number, color: string): Omit<PupFriend, "saved"> {
  return { id, name, x, y, color };
}

export const PUP_MISSIONS: PupMission[] = [
  {
    name: "Park Day",
    blurb: "Drive to your friend and tap Rescue.",
    friends: [friend("f1", "Pip", 340, 220, "#f2c14e")],
    puddles: [],
  },
  {
    name: "Lost Kite",
    blurb: "Two friends. Watch the puddles.",
    friends: [friend("f1", "Pip", 120, 200, "#f2c14e"), friend("f2", "Sunny", 360, 420, "#e15b86")],
    puddles: [{ x: 220, y: 280, r: 28 }, { x: 300, y: 360, r: 26 }],
  },
  {
    name: "River Path",
    blurb: "The path is wet. Drive around.",
    friends: [friend("f1", "Pip", 90, 180, "#f2c14e"), friend("f2", "Sunny", 380, 240, "#e15b86"), friend("f3", "Moss", 240, 470, "#5fbf6a")],
    puddles: [{ x: 180, y: 250, r: 30 }, { x: 280, y: 300, r: 28 }, { x: 160, y: 400, r: 26 }, { x: 320, y: 430, r: 30 }],
  },
  {
    name: "Busy Street",
    blurb: "Four friends. More puddles.",
    friends: [
      friend("f1", "Pip", 80, 170, "#f2c14e"),
      friend("f2", "Sunny", 400, 190, "#e15b86"),
      friend("f3", "Moss", 100, 460, "#5fbf6a"),
      friend("f4", "Bean", 390, 480, "#3d8fd1"),
    ],
    puddles: [
      { x: 200, y: 220, r: 28 },
      { x: 300, y: 260, r: 26 },
      { x: 180, y: 340, r: 30 },
      { x: 290, y: 390, r: 28 },
      { x: 240, y: 470, r: 26 },
    ],
  },
  {
    name: "Big Rescue",
    blurb: "Five friends. The biggest rescue.",
    friends: [
      friend("f1", "Pip", 70, 160, "#f2c14e"),
      friend("f2", "Sunny", 410, 170, "#e15b86"),
      friend("f3", "Moss", 80, 500, "#5fbf6a"),
      friend("f4", "Bean", 400, 510, "#3d8fd1"),
      friend("f5", "Clover", 240, 300, "#c084fc"),
    ],
    puddles: [
      { x: 160, y: 210, r: 26 },
      { x: 320, y: 220, r: 28 },
      { x: 150, y: 340, r: 28 },
      { x: 330, y: 350, r: 26 },
      { x: 180, y: 450, r: 30 },
      { x: 310, y: 460, r: 28 },
    ],
  },
];

export function blankPupInput(): PupInput {
  return { dx: 0, dy: 0, rescue: false, pause: false, confirm: false };
}

export function createPups(levelIndex = 0, score = 0): PupState {
  const index = PUP_MISSIONS[levelIndex] ? levelIndex : 0;
  const mission = PUP_MISSIONS[index];
  return {
    phase: "playing",
    levelIndex: index,
    score,
    x: 240,
    y: 560,
    startX: 240,
    startY: 560,
    friends: mission.friends.map((item) => ({ ...item, saved: false })),
    puddles: mission.puddles.map((item) => ({ ...item })),
    toast: mission.blurb,
    toastMs: 2200,
    rescueHeld: false,
    splashMs: 0,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function tickPups(state: PupState, input: PupInput, dtMs: number): PupState {
  const dt = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: PupState = {
    ...state,
    friends: state.friends.map((friend) => ({ ...friend })),
    puddles: state.puddles.map((puddle) => ({ ...puddle })),
  };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.toastMs = Math.max(0, next.toastMs - dt * 1000);
  next.splashMs = Math.max(0, next.splashMs - dt * 1000);

  const dx = input.dx === 0 ? 0 : input.dx > 0 ? 1 : -1;
  const dy = dx !== 0 ? 0 : input.dy === 0 ? 0 : input.dy > 0 ? 1 : -1;
  next.x = clamp(next.x + dx * SPEED * dt, 28, 452);
  next.y = clamp(next.y + dy * SPEED * dt, 90, 600);

  if (next.splashMs <= 0) {
    for (const puddle of next.puddles) {
      if (Math.hypot(next.x - puddle.x, next.y - puddle.y) > puddle.r + 6) continue;
      next.x = next.startX;
      next.y = next.startY;
      next.toast = "Splash!";
      next.toastMs = 800;
      next.splashMs = 400;
      break;
    }
  }

  if (input.rescue && !next.rescueHeld) {
    const friend = next.friends.find((item) => !item.saved && Math.hypot(next.x - item.x, next.y - item.y) < 36);
    if (friend) {
      friend.saved = true;
      next.score += 20;
      next.toast = "Rescued!";
      next.toastMs = 700;
    } else {
      next.toast = "Drive closer.";
      next.toastMs = 600;
    }
  }
  next.rescueHeld = input.rescue;

  if (next.friends.every((friend) => friend.saved)) {
    next.phase = "clear";
    next.toast = "Everyone is safe!";
    next.toastMs = 2400;
  }
  return next;
}

export function advancePups(state: PupState): PupState {
  if (state.phase === "done") return createPups();
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= PUP_MISSIONS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 5 rescues.", toastMs: 4000 };
  }
  return createPups(state.levelIndex + 1, state.score);
}

function inside(box: { x: number; y: number; w: number; h: number }, x: number, y: number): boolean {
  return x >= box.x && x < box.x + box.w && y >= box.y && y < box.y + box.h;
}

export function pauseAt(x: number, y: number): boolean {
  return inside(PAUSE_BOX, x, y);
}

export function rescueAt(x: number, y: number): boolean {
  return inside(RESCUE_BOX, x, y);
}

export { RADIUS };
