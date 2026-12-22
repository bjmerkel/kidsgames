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
  holdMs: number;
  holding: boolean;
  holdLeft: number;
  holdTick: number;
};

export type HeroChartNote = {
  lane: number;
  atMs: number;
  holdMs?: number;
};

export type HeroLevel = {
  name: string;
  blurb: string;
  lanes: number;
  speed: number;
  notes: HeroChartNote[];
};

export type HeroState = {
  phase: HeroPhase;
  levelIndex: number;
  score: number;
  streak: number;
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

type Step = number | number[] | { lane: number; holdMs: number };

function chart(steps: Step[], gapMs: number, startMs = 1600): HeroChartNote[] {
  const notes: HeroChartNote[] = [];
  steps.forEach((step, index) => {
    const atMs = startMs + index * gapMs;
    if (typeof step === "number") notes.push({ lane: step, atMs });
    else if (Array.isArray(step)) step.forEach((lane) => notes.push({ lane, atMs }));
    else notes.push({ lane: step.lane, atMs, holdMs: step.holdMs });
  });
  return notes;
}

export const HERO_LEVELS: HeroLevel[] = [
  { name: "First Notes", blurb: "Tap the color when the note hits the line.", lanes: 2, speed: 90, notes: chart([0, 1, 0, 1, 0, 0, 1, 1], 900) },
  { name: "Two Beats", blurb: "Two colors. Keep the beat.", lanes: 2, speed: 100, notes: chart([0, 1, 0, 1, 1, 0, 1, 0, 0, 1], 820) },
  { name: "Third String", blurb: "A third color joins in.", lanes: 3, speed: 110, notes: chart([0, 1, 2, 1, 0, 2, 1, 0, 2, 2, 1, 0], 760) },
  { name: "Faster Frets", blurb: "The notes come a little faster.", lanes: 3, speed: 122, notes: chart([0, 2, 1, 0, 1, 2, 0, 1, 2, 1, 0, 2, 1, 0], 700) },
  { name: "Four Colors", blurb: "All four colors.", lanes: 4, speed: 134, notes: chart([0, 1, 2, 3, 2, 1, 0, 3, 1, 2, 0, 3, 2, 1, 3, 0], 640) },
  { name: "Steady Beat", blurb: "Stay with the faster beat.", lanes: 4, speed: 148, notes: chart([0, 1, 2, 3, 0, 2, 1, 3, 0, 1, 3, 2, 1, 0, 2, 3, 0, 1], 580) },
  { name: "Hold the Note", blurb: "Hold the color until the glow ends.", lanes: 4, speed: 156, notes: chart([0, { lane: 1, holdMs: 700 }, 2, 3, { lane: 0, holdMs: 800 }, 1, 2, { lane: 3, holdMs: 700 }, 0, 1, 2, 3, 1, 0, 2, 3, 0, 1, 2], 560) },
  { name: "Two at Once", blurb: "Some notes come in pairs.", lanes: 4, speed: 164, notes: chart([0, [0, 1], 2, [2, 3], 1, [1, 2], 0, 3, [0, 2], 1, [1, 3], 2, 0, [0, 3], 1, 2, [1, 2], 3, 0, 1], 540) },
  { name: "Quick Hands", blurb: "Quick notes. Watch the line.", lanes: 4, speed: 172, notes: chart([0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 0, 2, 1, 3, 0, 1, 2, 3, 1, 0, 2, 3, 0, 1, 2, 3, 0, 1], 500) },
  { name: "Busy Song", blurb: "Lots of notes.", lanes: 4, speed: 180, notes: chart([0, 2, 1, 3, [0, 1], 2, 3, 1, 0, [2, 3], 1, 0, 2, 3, 0, 1, 2, { lane: 3, holdMs: 600 }, 0, 1, 2, 0, 3, 1, 2, 0, 1, 3], 470) },
  { name: "Star Solo", blurb: "A fast solo.", lanes: 4, speed: 190, notes: chart([0, 1, 2, 3, 3, 2, 1, 0, [0, 2], 1, 3, 2, 0, 1, [1, 3], 2, 0, 3, 1, 2, 0, 1, 3, 2, 0, 1, 2, 3, 1, 0], 430) },
  { name: "Bright Stage", blurb: "Holds and pairs together.", lanes: 4, speed: 198, notes: chart([{ lane: 0, holdMs: 640 }, 1, [1, 2], 3, 0, { lane: 2, holdMs: 700 }, 1, 3, [0, 3], 2, 1, 0, [1, 3], 2, 0, 3, 1, { lane: 0, holdMs: 600 }, 2, 3, 1, 0, 2, 1, 3, 0, 2, 1, 3, 0, 1, 2], 410) },
  { name: "Night Concert", blurb: "The stage lights go down.", lanes: 4, speed: 206, notes: chart([0, 1, 2, 3, [0, 1], 2, 3, 0, [2, 3], 1, 0, 2, 1, 3, [0, 2], 1, 3, 0, 2, { lane: 1, holdMs: 560 }, 3, 0, 2, 1, 3, 0, [1, 2], 3, 0, 1, 2, 3, 0, 2, 1], 390) },
  { name: "Encore", blurb: "One more fast song.", lanes: 4, speed: 214, notes: chart([0, 2, 1, 3, 0, 1, [2, 3], 0, 1, 2, 3, [0, 1], 2, 3, 1, 0, { lane: 2, holdMs: 520 }, 3, 0, 1, [1, 3], 2, 0, 3, 1, 2, 0, 1, 3, 2, 0, 1, 2, 3, 0, 2, 1, 3], 370) },
  { name: "Final Concert", blurb: "The fastest song.", lanes: 4, speed: 224, notes: chart([0, 1, 2, 3, [0, 2], 1, 3, 0, 2, [1, 3], 0, 1, 2, 3, { lane: 0, holdMs: 500 }, 1, 2, [2, 3], 0, 1, 3, 2, 0, [0, 1], 2, 3, 1, 0, 2, 3, 1, { lane: 3, holdMs: 480 }, 0, 2, 1, 3, 0, 1, 2, 3, 1, 0], 350) },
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
    streak: 0,
    hitY: HIT_Y,
    elapsedMs: 0,
    notes: level.notes.map((note, i) => ({
      id: `n${i}`,
      lane: note.lane,
      y: HIT_Y - (note.atMs / 1000) * level.speed,
      hit: false,
      missed: false,
      holdMs: note.holdMs ?? 0,
      holding: false,
      holdLeft: 0,
      holdTick: 0,
    })),
    held: [false, false, false, false],
    toast: level.blurb,
    toastMs: 2200,
  };
}

function songDone(state: HeroState): boolean {
  return state.notes.every((note) => (note.hit || note.missed) && !note.holding);
}

export function tickHero(state: HeroState, input: HeroInput, dtMs: number): HeroState {
  const dt = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const stepMs = Math.max(0, Math.min(dtMs, 50));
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
  next.elapsedMs += stepMs;
  next.toastMs = Math.max(0, next.toastMs - stepMs);

  for (const note of next.notes) {
    if (note.holding) {
      if (!input.lanes[note.lane]) {
        note.holding = false;
        continue;
      }
      note.holdLeft -= stepMs;
      note.holdTick += stepMs;
      if (note.holdTick >= 160) {
        note.holdTick -= 160;
        next.score += 5;
      }
      if (note.holdLeft <= 0) {
        note.holding = false;
        next.toast = "Hold!";
        next.toastMs = 400;
      }
      continue;
    }
    if (note.hit || note.missed) continue;
    note.y += level.speed * dt;
    if (note.y > next.hitY + HIT_SLOP) {
      note.missed = true;
      next.streak = 0;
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
        if (note.hit || note.missed || note.holding || note.lane !== lane) continue;
        const dist = Math.abs(note.y - next.hitY);
        if (dist <= bestDist) {
          best = note;
          bestDist = dist;
        }
      }
      if (best) {
        best.hit = true;
        next.score += 10;
        next.streak += 1;
        if (best.holdMs > 0) {
          best.holding = true;
          best.holdLeft = best.holdMs;
          best.holdTick = 0;
        }
        next.toast = next.streak >= 4 ? `${next.streak} in a row!` : "Nice!";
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
    return { ...state, phase: "done", toast: "You finished all 15 songs.", toastMs: 4000 };
  }
  return createHero(state.levelIndex + 1, state.score);
}

export function pauseAt(x: number, y: number): boolean {
  return x >= PAUSE_BOX.x && x < PAUSE_BOX.x + PAUSE_BOX.w && y >= PAUSE_BOX.y && y < PAUSE_BOX.y + PAUSE_BOX.h;
}

export function laneAt(x: number, y: number, lanes: number): number | null {
  if (y < 70 || y > 710) return null;
  const width = 440 / lanes;
  const lane = Math.floor((x - 20) / width);
  if (lane < 0 || lane >= lanes) return null;
  return lane;
}

export { NOTE_H };
