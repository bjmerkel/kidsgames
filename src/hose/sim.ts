export type HosePhase = "playing" | "paused" | "clear" | "done";

export type HoseInput = {
  dx: number;
  dy: number;
  aimX: number | null;
  aimY: number | null;
  spray: boolean;
  pause: boolean;
  confirm: boolean;
};

export type HoseFire = {
  id: string;
  x: number;
  y: number;
  heat: number;
  out: boolean;
};

export type HoseLevel = {
  name: string;
  blurb: string;
  fires: { id: string; x: number; y: number }[];
};

export type HoseState = {
  phase: HosePhase;
  levelIndex: number;
  score: number;
  aimX: number;
  aimY: number;
  fires: HoseFire[];
  toast: string;
  toastMs: number;
};

const SPEED = 220;

export const HOSE_LEVELS: HoseLevel[] = [
  { name: "Small Flame", blurb: "Aim at the fire and hold Spray.", fires: [{ id: "a", x: 240, y: 280 }] },
  { name: "Two Fires", blurb: "Put out both fires.", fires: [{ id: "a", x: 140, y: 240 }, { id: "b", x: 340, y: 400 }] },
  { name: "Garden Hose", blurb: "Three fires in the yard.", fires: [{ id: "a", x: 110, y: 220 }, { id: "b", x: 360, y: 260 }, { id: "c", x: 240, y: 460 }] },
  { name: "Busy Yard", blurb: "Four fires. Keep the spray on each one.", fires: [{ id: "a", x: 100, y: 200 }, { id: "b", x: 380, y: 220 }, { id: "c", x: 120, y: 460 }, { id: "d", x: 360, y: 480 }] },
  { name: "Big Save", blurb: "Five fires. You can do it.", fires: [{ id: "a", x: 90, y: 190 }, { id: "b", x: 390, y: 200 }, { id: "c", x: 240, y: 320 }, { id: "d", x: 110, y: 480 }, { id: "e", x: 370, y: 490 }] },
];

export function blankHoseInput(): HoseInput {
  return { dx: 0, dy: 0, aimX: null, aimY: null, spray: false, pause: false, confirm: false };
}

export function createHose(levelIndex = 0, score = 0): HoseState {
  const index = HOSE_LEVELS[levelIndex] ? levelIndex : 0;
  const level = HOSE_LEVELS[index];
  return {
    phase: "playing",
    levelIndex: index,
    score,
    aimX: 240,
    aimY: 520,
    fires: level.fires.map((fire) => ({ ...fire, heat: 100, out: false })),
    toast: level.blurb,
    toastMs: 2200,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function tickHose(state: HoseState, input: HoseInput, dtMs: number): HoseState {
  const dt = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: HoseState = { ...state, fires: state.fires.map((fire) => ({ ...fire })) };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.toastMs = Math.max(0, next.toastMs - dt * 1000);
  const dx = input.dx === 0 ? 0 : input.dx > 0 ? 1 : -1;
  const dy = dx !== 0 ? 0 : input.dy === 0 ? 0 : input.dy > 0 ? 1 : -1;
  if (input.aimX != null && input.aimY != null) {
    next.aimX = clamp(input.aimX, 28, 452);
    next.aimY = clamp(input.aimY, 100, 600);
  } else {
    next.aimX = clamp(next.aimX + dx * SPEED * dt, 28, 452);
    next.aimY = clamp(next.aimY + dy * SPEED * dt, 100, 600);
  }

  if (input.spray) {
    for (const fire of next.fires) {
      if (fire.out) continue;
      if (Math.hypot(next.aimX - fire.x, next.aimY - fire.y) > 42) continue;
      fire.heat = Math.max(0, fire.heat - 140 * dt);
      if (fire.heat <= 0) {
        fire.out = true;
        next.score += 20;
        next.toast = "All out!";
        next.toastMs = 700;
      }
    }
  }

  if (next.fires.every((fire) => fire.out)) {
    next.phase = "clear";
    next.toast = "Every fire is out!";
    next.toastMs = 2400;
  }
  return next;
}

export function advanceHose(state: HoseState): HoseState {
  if (state.phase === "done") return createHose();
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= HOSE_LEVELS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 5 calls.", toastMs: 4000 };
  }
  return createHose(state.levelIndex + 1, state.score);
}
