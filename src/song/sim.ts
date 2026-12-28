export type SongPhase = "playing" | "paused" | "clear" | "done";

export type BodyPart = "head" | "shoulders" | "knees" | "toes" | "eyes" | "ears" | "mouth" | "nose";

export type SongInput = {
  part: BodyPart | null;
  pause: boolean;
  confirm: boolean;
};

export type SongLevel = {
  name: string;
  blurb: string;
  steps: BodyPart[];
  beatMs: number;
};

export type BodySpot = {
  part: BodyPart;
  x: number;
  y: number;
  r: number;
};

export type SongState = {
  phase: SongPhase;
  levelIndex: number;
  score: number;
  step: number;
  part: BodyPart;
  waitMs: number;
  toast: string;
  toastMs: number;
  hit: BodyPart | null;
  hitMs: number;
};

const FIRST: BodyPart[] = ["head", "shoulders", "knees", "toes"];
const KNEES: BodyPart[] = ["head", "shoulders", "knees", "toes", "knees", "toes"];
const FACE: BodyPart[] = ["head", "shoulders", "knees", "toes", "eyes", "ears", "mouth", "nose"];
const WHOLE: BodyPart[] = ["head", "shoulders", "knees", "toes", "knees", "toes", "eyes", "ears", "mouth", "nose", "head", "shoulders", "knees", "toes"];

export const SONG_LEVELS: SongLevel[] = [
  { name: "First Song", blurb: "Tap the part the song says.", steps: FIRST, beatMs: 0 },
  { name: "Knees Again", blurb: "Knees and toes come twice.", steps: KNEES, beatMs: 0 },
  { name: "Face Song", blurb: "Eyes, ears, mouth, and nose come next.", steps: FACE, beatMs: 0 },
  { name: "Whole Song", blurb: "Sing the whole song.", steps: WHOLE, beatMs: 0 },
  { name: "Quick Song", blurb: "The song goes faster. Keep tapping.", steps: WHOLE, beatMs: 2200 },
];

export const PART_NAMES: Record<BodyPart, string> = {
  head: "Head",
  shoulders: "Shoulders",
  knees: "Knees",
  toes: "Toes",
  eyes: "Eyes",
  ears: "Ears",
  mouth: "Mouth",
  nose: "Nose",
};

export const KEY_PARTS: BodyPart[] = ["head", "shoulders", "knees", "toes", "eyes", "ears", "mouth", "nose"];

export const SPOTS: BodySpot[] = [
  { part: "eyes", x: 214, y: 188, r: 30 },
  { part: "eyes", x: 266, y: 188, r: 30 },
  { part: "ears", x: 164, y: 176, r: 26 },
  { part: "ears", x: 316, y: 176, r: 26 },
  { part: "nose", x: 240, y: 214, r: 16 },
  { part: "mouth", x: 240, y: 238, r: 18 },
  { part: "shoulders", x: 150, y: 290, r: 48 },
  { part: "shoulders", x: 330, y: 290, r: 48 },
  { part: "knees", x: 188, y: 470, r: 44 },
  { part: "knees", x: 292, y: 470, r: 44 },
  { part: "toes", x: 168, y: 600, r: 42 },
  { part: "toes", x: 312, y: 600, r: 42 },
  { part: "head", x: 240, y: 168, r: 58 },
];

export function blankSongInput(): SongInput {
  return { part: null, pause: false, confirm: false };
}

function covers(spot: BodySpot, x: number, y: number): boolean {
  const dx = x - spot.x;
  const dy = y - spot.y;
  return dx * dx + dy * dy <= spot.r * spot.r;
}

export function partAt(x: number, y: number, wanted?: BodyPart): BodyPart | null {
  if (wanted === "head") {
    const head = SPOTS.find((spot) => spot.part === "head");
    if (head && covers(head, x, y)) return "head";
  }
  for (const spot of SPOTS) {
    if (covers(spot, x, y)) return spot.part;
  }
  return null;
}

export function createSong(levelIndex = 0, score = 0): SongState {
  const index = SONG_LEVELS[levelIndex] ? levelIndex : 0;
  const level = SONG_LEVELS[index];
  return {
    phase: "playing",
    levelIndex: index,
    score,
    step: 0,
    part: level.steps[0],
    waitMs: level.beatMs,
    toast: level.blurb,
    toastMs: 2200,
    hit: null,
    hitMs: 0,
  };
}

function finishIfDone(state: SongState): void {
  const level = SONG_LEVELS[state.levelIndex];
  if (state.step < level.steps.length) {
    state.part = level.steps[state.step];
    return;
  }
  state.phase = "clear";
  state.score += 100;
  state.part = level.steps[level.steps.length - 1];
  state.toast = "The score carries.";
  state.toastMs = 2400;
}

export function tickSong(state: SongState, input: SongInput, dtMs: number): SongState {
  const dt = Math.max(0, Math.min(dtMs, 4000));
  const next: SongState = { ...state };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.toastMs = Math.max(0, next.toastMs - dt);
  next.hitMs = Math.max(0, next.hitMs - dt);
  const level = SONG_LEVELS[next.levelIndex];

  if (input.part) {
    if (input.part === next.part) {
      next.score += 10;
      next.step += 1;
      next.hit = input.part;
      next.hitMs = 320;
      next.toast = PART_NAMES[input.part];
      next.toastMs = 500;
      next.waitMs = level.beatMs;
    } else {
      next.toast = `Tap ${PART_NAMES[next.part]}.`;
      next.toastMs = 800;
    }
  } else if (level.beatMs > 0) {
    next.waitMs -= dt;
    if (next.waitMs <= 0) {
      next.toast = PART_NAMES[next.part];
      next.toastMs = 500;
      next.step += 1;
      next.waitMs = level.beatMs;
    }
  }

  finishIfDone(next);
  return next;
}

export function advanceSong(state: SongState): SongState {
  if (state.phase === "done") return createSong();
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= SONG_LEVELS.length - 1) {
    return { ...state, phase: "done", toast: "You sang all 5 songs.", toastMs: 4000 };
  }
  return createSong(state.levelIndex + 1, state.score);
}
