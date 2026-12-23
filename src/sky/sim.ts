export type SkyPhase = "playing" | "paused" | "clear" | "done";

export type SkyInput = {
  dx: number;
  dy: number;
  pause: boolean;
  confirm: boolean;
};

export type SkyFriend = {
  id: string;
  name: string;
  x: number;
  y: number;
  color: string;
  saved: boolean;
};

export type SkyLevel = {
  name: string;
  blurb: string;
  wind: number;
  friends: Omit<SkyFriend, "saved">[];
};

export type SkyState = {
  phase: SkyPhase;
  levelIndex: number;
  score: number;
  x: number;
  y: number;
  pad: { x: number; y: number };
  friends: SkyFriend[];
  toast: string;
  toastMs: number;
};

const SPEED = 180;

function friend(id: string, name: string, x: number, y: number, color: string): Omit<SkyFriend, "saved"> {
  return { id, name, x, y, color };
}

export const SKY_LEVELS: SkyLevel[] = [
  { name: "First Cloud", blurb: "Fly to your friend, then land on the gold pad.", wind: 0, friends: [friend("f1", "Pip", 240, 260, "#f2c14e")] },
  { name: "Two Friends", blurb: "Two friends are waiting on the clouds.", wind: 0, friends: [friend("f1", "Pip", 120, 220, "#f2c14e"), friend("f2", "Sunny", 360, 340, "#e15b86")] },
  { name: "Windy Sky", blurb: "The wind pushes a little. Keep flying.", wind: 28, friends: [friend("f1", "Pip", 90, 200, "#f2c14e"), friend("f2", "Sunny", 380, 250, "#e15b86"), friend("f3", "Moss", 240, 400, "#5fbf6a")] },
  { name: "High Clouds", blurb: "Four friends. The wind is stronger.", wind: 42, friends: [friend("f1", "Pip", 80, 180, "#f2c14e"), friend("f2", "Sunny", 400, 200, "#e15b86"), friend("f3", "Moss", 100, 420, "#5fbf6a"), friend("f4", "Bean", 380, 440, "#3d8fd1")] },
  { name: "Sunset Flight", blurb: "Five friends. Bring everyone home.", wind: 56, friends: [friend("f1", "Pip", 70, 170, "#f2c14e"), friend("f2", "Sunny", 410, 180, "#e15b86"), friend("f3", "Moss", 80, 460, "#5fbf6a"), friend("f4", "Bean", 400, 470, "#3d8fd1"), friend("f5", "Clover", 240, 300, "#c084fc")] },
];

export function blankSkyInput(): SkyInput {
  return { dx: 0, dy: 0, pause: false, confirm: false };
}

export function createSky(levelIndex = 0, score = 0): SkyState {
  const index = SKY_LEVELS[levelIndex] ? levelIndex : 0;
  const level = SKY_LEVELS[index];
  return {
    phase: "playing",
    levelIndex: index,
    score,
    x: 240,
    y: 560,
    pad: { x: 240, y: 120 },
    friends: level.friends.map((item) => ({ ...item, saved: false })),
    toast: level.blurb,
    toastMs: 2200,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function tickSky(state: SkyState, input: SkyInput, dtMs: number): SkyState {
  const dt = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: SkyState = { ...state, friends: state.friends.map((item) => ({ ...item })), pad: { ...state.pad } };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.toastMs = Math.max(0, next.toastMs - dt * 1000);
  const level = SKY_LEVELS[next.levelIndex];
  const dx = input.dx === 0 ? 0 : input.dx > 0 ? 1 : -1;
  const dy = dx !== 0 ? 0 : input.dy === 0 ? 0 : input.dy > 0 ? 1 : -1;
  next.x = clamp(next.x + dx * SPEED * dt + level.wind * dt, 28, 452);
  next.y = clamp(next.y + dy * SPEED * dt, 90, 620);

  for (const item of next.friends) {
    if (item.saved) continue;
    if (Math.hypot(next.x - item.x, next.y - item.y) > 30) continue;
    item.saved = true;
    next.score += 20;
    next.toast = "On board!";
    next.toastMs = 700;
  }

  if (next.friends.every((item) => item.saved) && Math.hypot(next.x - next.pad.x, next.y - next.pad.y) < 36) {
    next.phase = "clear";
    next.toast = "Everyone is home!";
    next.toastMs = 2400;
  }
  return next;
}

export function advanceSky(state: SkyState): SkyState {
  if (state.phase === "done") return createSky();
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= SKY_LEVELS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 5 flights.", toastMs: 4000 };
  }
  return createSky(state.levelIndex + 1, state.score);
}
