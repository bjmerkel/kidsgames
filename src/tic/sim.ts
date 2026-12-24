export type TicPhase = "playing" | "paused" | "clear" | "retry" | "done";
export type TicMark = "" | "X" | "O";

export type TicInput = {
  cell: number | null;
  pause: boolean;
  confirm: boolean;
};

export type TicLevel = {
  name: string;
  blurb: string;
  skill: number;
};

export type TicState = {
  phase: TicPhase;
  levelIndex: number;
  score: number;
  board: TicMark[];
  turn: "player" | "computer";
  toast: string;
  toastMs: number;
  seed: number;
};

export const TIC_LEVELS: TicLevel[] = [
  { name: "First Marks", blurb: "Tap a square. You are X. The computer is O.", skill: 1 },
  { name: "Take Center", blurb: "The computer likes the middle square.", skill: 2 },
  { name: "Block It", blurb: "The computer blocks a line of two.", skill: 3 },
  { name: "Win or Block", blurb: "The computer takes a win, then blocks.", skill: 4 },
  { name: "Sharp Play", blurb: "The computer looks ahead.", skill: 5 },
];

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function nextSeed(seed: number): number {
  return (seed * 1664525 + 1013904223) >>> 0;
}

export function blankTicInput(): TicInput {
  return { cell: null, pause: false, confirm: false };
}

export function winner(board: TicMark[]): TicMark {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return "";
}

function emptyCells(board: TicMark[]): number[] {
  return board.flatMap((mark, index) => (mark === "" ? [index] : []));
}

function findsWin(board: TicMark[], mark: TicMark): number | null {
  for (const index of emptyCells(board)) {
    const next = [...board];
    next[index] = mark;
    if (winner(next) === mark) return index;
  }
  return null;
}

function pickRandom(state: TicState, choices: number[]): number {
  state.seed = nextSeed(state.seed);
  return choices[state.seed % choices.length];
}

function minimax(board: TicMark[], turn: "O" | "X"): number {
  const won = winner(board);
  if (won === "O") return 1;
  if (won === "X") return -1;
  const open = emptyCells(board);
  if (open.length === 0) return 0;
  let best = turn === "O" ? -2 : 2;
  for (const index of open) {
    const next = [...board];
    next[index] = turn;
    const score = minimax(next, turn === "O" ? "X" : "O");
    best = turn === "O" ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

function sharpMove(board: TicMark[]): number {
  let best = emptyCells(board)[0];
  let bestScore = -2;
  for (const index of emptyCells(board)) {
    const next = [...board];
    next[index] = "O";
    const score = minimax(next, "X");
    if (score > bestScore) {
      bestScore = score;
      best = index;
    }
  }
  return best;
}

function computerCell(state: TicState): number {
  const skill = TIC_LEVELS[state.levelIndex].skill;
  const open = emptyCells(state.board);
  const win = findsWin(state.board, "O");
  if (win != null) return win;
  if (skill >= 3) {
    const block = findsWin(state.board, "X");
    if (block != null) return block;
  }
  if (skill >= 5) return sharpMove(state.board);
  if (skill >= 2 && state.board[4] === "") return 4;
  if (skill >= 4) {
    const corner = [0, 2, 6, 8].find((index) => state.board[index] === "");
    if (corner != null) return corner;
  }
  return pickRandom(state, open);
}

function settle(state: TicState): void {
  const won = winner(state.board);
  if (won === "X") {
    state.phase = "clear";
    state.score += 100;
    state.toast = "You win!";
    state.toastMs = 2400;
    return;
  }
  if (won === "O") {
    state.phase = "retry";
    state.toast = "Computer wins. Try again.";
    state.toastMs = 2400;
    return;
  }
  if (emptyCells(state.board).length === 0) {
    state.phase = "retry";
    state.toast = "A tie. Try again.";
    state.toastMs = 2400;
  }
}

function computerTurn(state: TicState): void {
  const cell = computerCell(state);
  state.board[cell] = "O";
  state.toast = "Computer plays.";
  state.toastMs = 700;
  state.turn = "player";
}

export function createTic(levelIndex = 0, score = 0): TicState {
  const index = TIC_LEVELS[levelIndex] ? levelIndex : 0;
  const level = TIC_LEVELS[index];
  return {
    phase: "playing",
    levelIndex: index,
    score,
    board: ["", "", "", "", "", "", "", "", ""],
    turn: "player",
    toast: level.blurb,
    toastMs: 2200,
    seed: 2000 + index * 91 + score,
  };
}

export function tickTic(state: TicState, input: TicInput, dtMs: number): TicState {
  const dt = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: TicState = { ...state, board: [...state.board] };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.toastMs = Math.max(0, next.toastMs - dt * 1000);

  if (next.turn === "computer") {
    computerTurn(next);
    settle(next);
    return next;
  }

  if (input.cell == null) return next;
  if (input.cell < 0 || input.cell > 8 || next.board[input.cell] !== "") {
    next.toast = "That square is taken.";
    next.toastMs = 800;
    return next;
  }
  next.board[input.cell] = "X";
  next.toast = "Your turn.";
  next.toastMs = 400;
  settle(next);
  if (next.phase !== "playing") return next;
  next.turn = "computer";
  computerTurn(next);
  settle(next);
  return next;
}

export function advanceTic(state: TicState): TicState {
  if (state.phase === "done") return createTic();
  if (state.phase === "retry") return createTic(state.levelIndex, state.score);
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= TIC_LEVELS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 5 rounds.", toastMs: 4000 };
  }
  return createTic(state.levelIndex + 1, state.score);
}
