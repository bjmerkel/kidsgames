import {
  dealWords,
  difficultyMeta,
  hitHangman,
  type Difficulty,
  type WordEntry,
} from "./words";

export const MAX_MISSES = 6;
export const ROUND_WORDS = 5;

export type HangmanPhase = "playing" | "paused" | "clear" | "miss" | "done";

export type HangmanInput = {
  x: number | null;
  y: number | null;
  letter: string | null;
  difficulty: Difficulty | null;
  hint: boolean;
  pause: boolean;
  confirm: boolean;
};

export type HangmanState = {
  phase: HangmanPhase;
  difficulty: Difficulty;
  seed: number;
  words: WordEntry[];
  wordIndex: number;
  guessed: string[];
  misses: number;
  hintUsed: boolean;
  score: number;
  solved: number;
  streak: number;
  toast: string;
  toastMs: number;
  elapsedMs: number;
};

export function blankHangmanInput(): HangmanInput {
  return { x: null, y: null, letter: null, difficulty: null, hint: false, pause: false, confirm: false };
}

function randomSeed(): number {
  return 1 + Math.floor(Math.random() * 2147483646);
}

export function createHangman(difficulty: Difficulty = "easy", seed = 1): HangmanState {
  const words = dealWords(difficulty, seed, ROUND_WORDS);
  const meta = difficultyMeta(difficulty);
  return {
    phase: "playing",
    difficulty,
    seed,
    words,
    wordIndex: 0,
    guessed: [],
    misses: 0,
    hintUsed: false,
    score: 0,
    solved: 0,
    streak: 0,
    toast: `${meta.grade}. Pick a letter.`,
    toastMs: 2400,
    elapsedMs: 0,
  };
}

export function startHangman(difficulty: Difficulty = "easy", seed = randomSeed()): HangmanState {
  return createHangman(difficulty, seed);
}

export function currentWord(state: HangmanState): WordEntry {
  return state.words[state.wordIndex] ?? state.words[0];
}

function say(state: HangmanState, text: string, ms = 1600): void {
  state.toast = text;
  state.toastMs = ms;
}

function wordSolved(word: string, guessed: string[]): boolean {
  return word.split("").every((ch) => guessed.includes(ch));
}

function finishWordWin(state: HangmanState): void {
  const bonus = (MAX_MISSES - state.misses) * 15;
  const penalty = state.hintUsed ? 25 : 0;
  const earned = Math.max(50, 100 + bonus - penalty);
  state.score += earned;
  state.solved += 1;
  state.streak += 1;
  state.phase = "clear";
  say(state, `You got it! +${earned}`, 2600);
}

function applyLetter(state: HangmanState, raw: string): void {
  const letter = raw.toUpperCase();
  if (!/^[A-Z]$/.test(letter)) return;
  if (state.guessed.includes(letter)) return;
  state.guessed.push(letter);
  const word = currentWord(state).word;
  const hits = word.split("").filter((ch) => ch === letter).length;
  if (hits > 0) {
    if (wordSolved(word, state.guessed)) {
      finishWordWin(state);
      return;
    }
    say(state, hits === 1 ? `Yes! One ${letter}.` : `Yes! ${hits} ${letter}'s.`);
    return;
  }
  state.misses += 1;
  if (state.misses >= MAX_MISSES) {
    state.streak = 0;
    state.phase = "miss";
    say(state, `The word was ${word}.`, 3200);
    return;
  }
  const left = MAX_MISSES - state.misses;
  say(state, left === 1 ? `No ${letter}. Last try.` : `No ${letter}. ${left} tries left.`);
}

function applyHint(state: HangmanState): void {
  if (state.hintUsed) {
    say(state, "You already used the hint.");
    return;
  }
  const word = currentWord(state).word;
  const hidden = word.split("").find((ch) => !state.guessed.includes(ch));
  if (!hidden) return;
  state.hintUsed = true;
  state.guessed.push(hidden);
  if (wordSolved(word, state.guessed)) {
    finishWordWin(state);
    return;
  }
  say(state, `Hint: the word has ${hidden}.`);
}

export function switchHangmanDifficulty(state: HangmanState, difficulty: Difficulty, seed = randomSeed()): HangmanState {
  if (difficulty === state.difficulty && state.wordIndex === 0 && state.guessed.length === 0 && state.phase === "playing") {
    return state;
  }
  return createHangman(difficulty, seed);
}

export function tickHangman(state: HangmanState, input: HangmanInput, dtMs: number): HangmanState {
  const step = Math.max(0, Math.min(dtMs, 50));
  if (input.difficulty) {
    return switchHangmanDifficulty(state, input.difficulty, state.seed + 17);
  }
  if (input.x != null && input.y != null) {
    const hit = hitHangman(input.x, input.y);
    if (hit?.kind === "difficulty") {
      return switchHangmanDifficulty(state, hit.difficulty, state.seed + 17);
    }
    if (hit?.kind === "pause" && (state.phase === "playing" || state.phase === "paused")) {
      return { ...state, phase: state.phase === "playing" ? "paused" : "playing" };
    }
    if (state.phase === "playing") {
      const next: HangmanState = { ...state, guessed: [...state.guessed] };
      next.elapsedMs += step;
      next.toastMs = Math.max(0, next.toastMs - step);
      if (hit?.kind === "hint") applyHint(next);
      else if (hit?.kind === "letter") applyLetter(next, hit.letter);
      return next;
    }
  }
  const next: HangmanState = { ...state, guessed: [...state.guessed] };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.elapsedMs += step;
  next.toastMs = Math.max(0, next.toastMs - step);
  if (input.hint) applyHint(next);
  if (input.letter) applyLetter(next, input.letter);
  return next;
}

export function advanceHangman(state: HangmanState): HangmanState {
  if (state.phase === "done") return startHangman(state.difficulty);
  if (state.phase !== "clear" && state.phase !== "miss") return state;
  if (state.wordIndex >= state.words.length - 1) {
    const meta = difficultyMeta(state.difficulty);
    return {
      ...state,
      phase: "done",
      toast: `${meta.grade} done! ${state.solved} of ${state.words.length} solved.`,
      toastMs: 4000,
    };
  }
  return {
    ...state,
    phase: "playing",
    wordIndex: state.wordIndex + 1,
    guessed: [],
    misses: 0,
    hintUsed: false,
    toast: `Word ${state.wordIndex + 2} of ${state.words.length}. Pick a letter.`,
    toastMs: 2000,
  };
}
