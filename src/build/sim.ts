export type BuildPhase = "playing" | "paused" | "clear" | "done";

export type BuildInput = {
  tapX: number | null;
  tapY: number | null;
  pause: boolean;
  confirm: boolean;
};

export type BuildPiece = {
  id: string;
  kind: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  placed: boolean;
};

export type BuildSlot = {
  id: string;
  kind: string;
  x: number;
  y: number;
  w: number;
  h: number;
  filled: boolean;
};

export type BuildLevel = {
  name: string;
  blurb: string;
  pieces: { kind: string; label: string; color: string }[];
  slots: { kind: string; x: number; y: number; w: number; h: number }[];
};

export type BuildState = {
  phase: BuildPhase;
  levelIndex: number;
  score: number;
  pieces: BuildPiece[];
  slots: BuildSlot[];
  held: string | null;
  toast: string;
  toastMs: number;
};

function piece(kind: string, label: string, color: string): { kind: string; label: string; color: string } {
  return { kind, label, color };
}

function slot(kind: string, x: number, y: number, w: number, h: number): { kind: string; x: number; y: number; w: number; h: number } {
  return { kind, x, y, w, h };
}

export const BUILD_LEVELS: BuildLevel[] = [
  {
    name: "Pup House",
    blurb: "Tap a piece, then tap its spot.",
    pieces: [piece("base", "Base", "#c4a46a"), piece("wall", "Wall", "#f4d7a8"), piece("roof", "Roof", "#e15b86")],
    slots: [slot("base", 240, 430, 180, 36), slot("wall", 240, 360, 150, 100), slot("roof", 240, 280, 190, 56)],
  },
  {
    name: "River Bridge",
    blurb: "Build the bridge. Four pieces.",
    pieces: [piece("post", "Post", "#8a5a32"), piece("post2", "Post", "#8a5a32"), piece("plank", "Plank", "#c4a46a"), piece("rail", "Rail", "#f2c14e")],
    slots: [slot("post", 150, 400, 36, 120), slot("post2", 330, 400, 36, 120), slot("plank", 240, 330, 230, 28), slot("rail", 240, 290, 230, 18)],
  },
  {
    name: "Lookout",
    blurb: "Build the lookout. Five pieces.",
    pieces: [piece("base", "Base", "#c4a46a"), piece("post", "Post", "#8a5a32"), piece("deck", "Deck", "#f4d7a8"), piece("rail", "Rail", "#f2c14e"), piece("flag", "Flag", "#3d8fd1")],
    slots: [slot("base", 240, 470, 120, 28), slot("post", 240, 380, 28, 150), slot("deck", 240, 290, 150, 28), slot("rail", 240, 255, 150, 16), slot("flag", 300, 210, 40, 50)],
  },
  {
    name: "Slide Ramp",
    blurb: "Build the ramp. Six pieces.",
    pieces: [piece("base", "Base", "#c4a46a"), piece("ramp", "Ramp", "#e15b86"), piece("rail", "Rail", "#f2c14e"), piece("step", "Step", "#8a5a32"), piece("land", "Landing", "#f4d7a8"), piece("flag", "Flag", "#5fbf6a")],
    slots: [slot("base", 240, 480, 220, 24), slot("ramp", 250, 390, 180, 28), slot("rail", 250, 350, 180, 14), slot("step", 140, 420, 50, 70), slot("land", 360, 450, 70, 24), slot("flag", 390, 400, 28, 46)],
  },
  {
    name: "Big Tower",
    blurb: "Build the tower. Seven pieces.",
    pieces: [piece("base", "Base", "#c4a46a"), piece("wall", "Wall", "#f4d7a8"), piece("wall2", "Wall", "#f7efe0"), piece("deck", "Deck", "#8a5a32"), piece("roof", "Roof", "#e15b86"), piece("flag", "Flag", "#3d8fd1"), piece("door", "Door", "#5fbf6a")],
    slots: [slot("base", 240, 500, 140, 24), slot("wall", 240, 430, 110, 110), slot("wall2", 240, 330, 110, 90), slot("deck", 240, 275, 140, 20), slot("roof", 240, 230, 160, 50), slot("flag", 300, 175, 36, 48), slot("door", 240, 455, 36, 60)],
  },
];

const PIECE_W = 70;
const PIECE_H = 52;

function tray(level: BuildLevel): BuildPiece[] {
  const count = level.pieces.length;
  const gap = Math.min(78, 440 / count);
  const start = 240 - ((count - 1) * gap) / 2;
  return level.pieces.map((item, index) => ({
    id: `p${index}`,
    kind: item.kind,
    label: item.label,
    x: start + index * gap,
    y: 620,
    w: Math.min(PIECE_W, gap - 6),
    h: PIECE_H,
    color: item.color,
    placed: false,
  }));
}

export function blankBuildInput(): BuildInput {
  return { tapX: null, tapY: null, pause: false, confirm: false };
}

export function createBuild(levelIndex = 0, score = 0): BuildState {
  const index = BUILD_LEVELS[levelIndex] ? levelIndex : 0;
  const level = BUILD_LEVELS[index];
  return {
    phase: "playing",
    levelIndex: index,
    score,
    pieces: tray(level),
    slots: level.slots.map((item, i) => ({ id: `s${i}`, ...item, filled: false })),
    held: null,
    toast: level.blurb,
    toastMs: 2200,
  };
}

function hits(x: number, y: number, box: { x: number; y: number; w: number; h: number }): boolean {
  return Math.abs(x - box.x) <= box.w / 2 && Math.abs(y - box.y) <= box.h / 2;
}

export function pieceAt(x: number, y: number, pieces: BuildPiece[]): BuildPiece | null {
  return pieces.find((piece) => !piece.placed && hits(x, y, piece)) ?? null;
}

export function slotAt(x: number, y: number, slots: BuildSlot[]): BuildSlot | null {
  return slots.find((slot) => hits(x, y, slot)) ?? null;
}

export function tickBuild(state: BuildState, input: BuildInput, dtMs: number): BuildState {
  const dt = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: BuildState = {
    ...state,
    pieces: state.pieces.map((item) => ({ ...item })),
    slots: state.slots.map((item) => ({ ...item })),
  };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.toastMs = Math.max(0, next.toastMs - dt * 1000);

  if (input.tapX != null && input.tapY != null) {
    const piece = pieceAt(input.tapX, input.tapY, next.pieces);
    const slot = slotAt(input.tapX, input.tapY, next.slots);
    if (piece) {
      next.held = piece.id;
      next.toast = piece.label;
      next.toastMs = 500;
    } else if (slot && next.held) {
      const held = next.pieces.find((item) => item.id === next.held);
      if (held && !slot.filled && held.kind === slot.kind) {
        held.placed = true;
        slot.filled = true;
        next.held = null;
        next.score += 20;
        next.toast = "Placed!";
        next.toastMs = 600;
      } else {
        next.toast = "Try that spot.";
        next.toastMs = 700;
      }
    }
  }

  if (next.slots.every((slot) => slot.filled)) {
    next.phase = "clear";
    next.toast = "Build done!";
    next.toastMs = 2400;
  }
  return next;
}

export function advanceBuild(state: BuildState): BuildState {
  if (state.phase === "done") return createBuild();
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= BUILD_LEVELS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 5 builds.", toastMs: 4000 };
  }
  return createBuild(state.levelIndex + 1, state.score);
}
