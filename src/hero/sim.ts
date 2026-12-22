export type HeroPhase = "playing" | "paused" | "clear" | "done";

export type HeroInput = {
  lanes: boolean[];
  pause: boolean;
  confirm: boolean;
};

export type HeroNote = {
  id: string;
  lane: number;
  y: number;
  hit: boolean;
  missed: boolean;
};

export type HeroLevel = {
  name: string;
  blurb: string;
  lanes: number;
  speed: number;
  notes: { lane: number; atMs: number }[];
};

export type HeroState = {
  phase: HeroPhase;
  levelIndex: number;
  score: number;
  hitY: number;
  elapsedMs: number;
  notes: HeroNote[];
  held: boolean[];
  toast: string;
  toastMs: number;
};

export const HIT_Y = 540;
export const PAUSE_BOX = { x: 364, y: 14, w: 100, h: 40 };
export const LANE_COLORS = ["#e15b86", "#f2c14e", "#3d8fd1", "#5fbf6a"];

const NOTE_H = 22;
const HIT_SLOP = 48;

function chart(lanes: number, count: number, gapMs: number): { lane: number; atMs: number }[] {
  return Array.from({ length: count }, (_, index) => ({
    lane: index % lanes,
    atMs: 1600 + index * gapMs,
  }));
}

export const HERO_LEVELS: HeroLevel[] = [
  { name: "First Notes", blurb: "Tap the color when the note hits the line.", lanes: 2, speed: 90, notes: chart(2, 8, 900) },
  { name: "Two Beats", blurb: "Two colors. Keep the beat.", lanes: 2, speed: 100, notes: chart(2, 10, 820) },
  { name: "Third String", blurb: "A third color joins in.", lanes: 3, speed: 110, notes: chart(3, 12, 760) },
  { name: "Faster Frets", blurb: "The notes come a little faster.", lanes: 3, speed: 122, notes: chart(3, 14, 700) },
  { name: "Four Colors", blurb: "All four colors.", lanes: 4, speed: 134, notes: chart(4, 16, 640) },
  { name: "Steady Beat", blurb: "Stay with the faster beat.", lanes: 4, speed: 148, notes: chart(4, 18, 580) },
  { name: "Quick Hands", blurb: "Quick notes. Watch the line.", lanes: 4, speed: 162, notes: chart(4, 22, 520) },
  { name: "Busy Song", blurb: "Lots of notes.", lanes: 4, speed: 176, notes: chart(4, 26, 470) },
  { name: "Star Solo", blurb: "A fast solo.", lanes: 4, speed: 192, notes: chart(4, 30, 420) },
  { name: "Final Concert", blurb: "The fastest song.", lanes: 4, speed: 210, notes: chart(4, 36, 380) },
];

export function blankHeroInput(): HeroInput {
  return { lanes: [false, false, false, false], pause: false, confirm: false };
}

export function createHero(levelIndex = 0, score = 0): HeroState {
  const index = HERO_LEVELS[levelIndex] ? levelIndex : 0;
  const level = HERO_LEVELS[index];
  return {
    phase: "playing",
    levelIndex: index,
    score,
    hitY: HIT_Y,
    elapsedMs: 0,
    notes: level.notes.map((note, i) => ({
      id: `n${i}`,
      lane: note.lane,
      y: HIT_Y - (note.atMs / 1000) * level.speed,
      hit: false,
      missed: false,
    })),
    held: [false, false, false, false],
    toast: level.blurb,
    toastMs: 2200,
  };
}

function songDone(state: HeroState): boolean {
  return state.notes.every((note) => note.hit || note.missed);
}

export function tickHero(state: HeroState, input: HeroInput, dtMs: number): HeroState {
  const dt = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: HeroState = {
    ...state,
    notes: state.notes.map((note) => ({ ...note })),
    held: [...state.held],
  };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;

  const level = HERO_LEVELS[next.levelIndex];
  next.elapsedMs += dt * 1000;
  next.toastMs = Math.max(0, next.toastMs - dt * 1000);

  for (const note of next.notes) {
    if (note.hit || note.missed) continue;
    note.y += level.speed * dt;
    if (note.y > next.hitY + HIT_SLOP) {
      note.missed = true;
      next.toast = "Miss";
      next.toastMs = 400;
    }
  }

  for (let lane = 0; lane < 4; lane += 1) {
    const down = !!input.lanes[lane];
    if (down && !next.held[lane]) {
      let best: HeroNote | null = null;
      let bestDist = HIT_SLOP;
      for (const note of next.notes) {
        if (note.hit || note.missed || note.lane !== lane) continue;
        const dist = Math.abs(note.y - next.hitY);
        if (dist <= bestDist) {
          best = note;
          bestDist = dist;
        }
      }
      if (best) {
        best.hit = true;
        next.score += 10;
        next.toast = "Nice!";
        next.toastMs = 400;
      }
    }
    next.held[lane] = down;
  }

  if (songDone(next)) {
    next.phase = "clear";
    next.toast = "Song done!";
    next.toastMs = 2400;
  }
  return next;
}

export function advanceHero(state: HeroState): HeroState {
  if (state.phase === "done") return createHero();
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= HERO_LEVELS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 10 songs.", toastMs: 4000 };
  }
  return createHero(state.levelIndex + 1, state.score);
}

export function pauseAt(x: number, y: number): boolean {
  return x >= PAUSE_BOX.x && x < PAUSE_BOX.x + PAUSE_BOX.w && y >= PAUSE_BOX.y && y < PAUSE_BOX.y + PAUSE_BOX.h;
}

export function laneAt(x: number, y: number, lanes: number): number | null {
  if (y < 600 || y > 700) return null;
  const width = 440 / lanes;
  const lane = Math.floor((x - 20) / width);
  if (lane < 0 || lane >= lanes) return null;
  return lane;
}

export { NOTE_H };
