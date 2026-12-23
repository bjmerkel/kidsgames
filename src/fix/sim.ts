export type FixPhase = "playing" | "paused" | "clear" | "done";

export type FixTool = "Hammer" | "Tape" | "Wrench";

export type FixInput = {
  pick: FixTool | null;
  pause: boolean;
  confirm: boolean;
};

export type FixJob = {
  id: string;
  name: string;
  answer: FixTool;
  tools: FixTool[];
  fixed: boolean;
};

export type FixLevel = {
  name: string;
  blurb: string;
  jobs: { id: string; name: string; answer: FixTool }[];
};

export type FixState = {
  phase: FixPhase;
  levelIndex: number;
  score: number;
  jobs: FixJob[];
  toast: string;
  toastMs: number;
};

const TOOLS: FixTool[] = ["Hammer", "Tape", "Wrench"];

function job(id: string, name: string, answer: FixTool): { id: string; name: string; answer: FixTool } {
  return { id, name, answer };
}

export const FIX_LEVELS: FixLevel[] = [
  { name: "Loose Wheel", blurb: "Pick the tool that fixes the wheel.", jobs: [job("j1", "Loose wheel", "Wrench")] },
  { name: "Two Fixes", blurb: "Two things need a fix.", jobs: [job("j1", "Loose wheel", "Wrench"), job("j2", "Torn flag", "Tape")] },
  { name: "Busy Bench", blurb: "Three fixes on the bench.", jobs: [job("j1", "Loose wheel", "Wrench"), job("j2", "Torn flag", "Tape"), job("j3", "Bent nail", "Hammer")] },
  { name: "Tool Time", blurb: "Four fixes. Read the job.", jobs: [job("j1", "Loose wheel", "Wrench"), job("j2", "Torn flag", "Tape"), job("j3", "Bent nail", "Hammer"), job("j4", "Wobbly bolt", "Wrench")] },
  { name: "Big Fix", blurb: "Five fixes. You know the tools.", jobs: [job("j1", "Loose wheel", "Wrench"), job("j2", "Torn flag", "Tape"), job("j3", "Bent nail", "Hammer"), job("j4", "Wobbly bolt", "Wrench"), job("j5", "Loose board", "Hammer")] },
];

export const TOOL_BOXES = [
  { tool: "Hammer" as const, x: 24, y: 600, w: 136, h: 88 },
  { tool: "Tape" as const, x: 172, y: 600, w: 136, h: 88 },
  { tool: "Wrench" as const, x: 320, y: 600, w: 136, h: 88 },
];

export function blankFixInput(): FixInput {
  return { pick: null, pause: false, confirm: false };
}

export function createFix(levelIndex = 0, score = 0): FixState {
  const index = FIX_LEVELS[levelIndex] ? levelIndex : 0;
  const level = FIX_LEVELS[index];
  return {
    phase: "playing",
    levelIndex: index,
    score,
    jobs: level.jobs.map((item) => ({ ...item, tools: [...TOOLS], fixed: false })),
    toast: level.blurb,
    toastMs: 2200,
  };
}

export function toolAt(x: number, y: number): FixTool | null {
  const box = TOOL_BOXES.find((item) => x >= item.x && x < item.x + item.w && y >= item.y && y < item.y + item.h);
  return box?.tool ?? null;
}

export function tickFix(state: FixState, input: FixInput, dtMs: number): FixState {
  const dt = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: FixState = { ...state, jobs: state.jobs.map((item) => ({ ...item, tools: [...item.tools] })) };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.toastMs = Math.max(0, next.toastMs - dt * 1000);

  const current = next.jobs.find((item) => !item.fixed);
  if (current && input.pick) {
    if (input.pick === current.answer) {
      current.fixed = true;
      next.score += 20;
      next.toast = "Fixed!";
      next.toastMs = 700;
    } else {
      next.toast = "Try the other tool.";
      next.toastMs = 800;
    }
  }

  if (next.jobs.every((item) => item.fixed)) {
    next.phase = "clear";
    next.toast = "Everything is fixed!";
    next.toastMs = 2400;
  }
  return next;
}

export function advanceFix(state: FixState): FixState {
  if (state.phase === "done") return createFix();
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= FIX_LEVELS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 5 fixes.", toastMs: 4000 };
  }
  return createFix(state.levelIndex + 1, state.score);
}
