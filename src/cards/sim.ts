export type CardPhase = "playing" | "paused" | "clear" | "retry" | "done";
export type CardColor = "red" | "yellow" | "green" | "blue" | "wild";
export type CardValue = 1 | 2 | 3 | 4 | 5 | "skip" | "draw2" | "wild";

export type Card = {
  id: string;
  color: CardColor;
  value: CardValue;
};

export type CardInput = {
  playId: string | null;
  draw: boolean;
  pause: boolean;
  confirm: boolean;
};

export type CardLevel = {
  name: string;
  blurb: string;
  skill: number;
  skips: boolean;
  drawTwos: boolean;
  wilds: boolean;
};

export type CardState = {
  phase: CardPhase;
  levelIndex: number;
  score: number;
  player: Card[];
  computer: Card[];
  deck: Card[];
  top: Card;
  color: CardColor;
  turn: "player" | "computer";
  toast: string;
  toastMs: number;
  seed: number;
};

export const CARD_LEVELS: CardLevel[] = [
  { name: "Easy Deal", blurb: "Match the color or the number. You have 5 cards.", skill: 1, skips: false, drawTwos: false, wilds: false },
  { name: "Color Match", blurb: "The computer watches the color.", skill: 2, skips: false, drawTwos: false, wilds: false },
  { name: "Skip Day", blurb: "Skip cards join the deck.", skill: 3, skips: true, drawTwos: false, wilds: false },
  { name: "Draw Two", blurb: "A draw-two card makes the other player draw.", skill: 4, skips: true, drawTwos: true, wilds: false },
  { name: "Sharp Play", blurb: "Wild cards, and a sharp computer.", skill: 5, skips: true, drawTwos: true, wilds: true },
];

const COLORS: CardColor[] = ["red", "yellow", "green", "blue"];

function nextSeed(seed: number): number {
  return (seed * 1664525 + 1013904223) >>> 0;
}

function shuffle(cards: Card[], seed: number): { cards: Card[]; seed: number } {
  const next = [...cards];
  let current = seed;
  for (let i = next.length - 1; i > 0; i -= 1) {
    current = nextSeed(current);
    const j = current % (i + 1);
    const swap = next[i];
    next[i] = next[j];
    next[j] = swap;
  }
  return { cards: next, seed: current };
}

function buildDeck(level: CardLevel): Card[] {
  const deck: Card[] = [];
  let n = 0;
  for (const color of COLORS) {
    for (const value of [1, 2, 3, 4, 5] as const) {
      deck.push({ id: `c${n}`, color, value });
      n += 1;
      deck.push({ id: `c${n}`, color, value });
      n += 1;
    }
    if (level.skips) {
      deck.push({ id: `c${n}`, color, value: "skip" });
      n += 1;
    }
    if (level.drawTwos) {
      deck.push({ id: `c${n}`, color, value: "draw2" });
      n += 1;
    }
  }
  if (level.wilds) {
    deck.push({ id: `c${n}`, color: "wild", value: "wild" });
    n += 1;
    deck.push({ id: `c${n}`, color: "wild", value: "wild" });
  }
  return deck;
}

export function canPlay(card: Card, top: Card, color: CardColor): boolean {
  if (card.color === "wild") return true;
  return card.color === color || card.value === top.value;
}

export function blankCardInput(): CardInput {
  return { playId: null, draw: false, pause: false, confirm: false };
}

function drawOne(state: CardState): Card | null {
  if (state.deck.length === 0) return null;
  const card = state.deck[0];
  state.deck = state.deck.slice(1);
  return card;
}

function chooseColor(hand: Card[]): CardColor {
  const counts = { red: 0, yellow: 0, green: 0, blue: 0 };
  for (const card of hand) {
    if (card.color !== "wild") counts[card.color] += 1;
  }
  return COLORS.reduce((best, color) => (counts[color as keyof typeof counts] > counts[best as keyof typeof counts] ? color : best), "red" as CardColor);
}

function playCard(state: CardState, who: "player" | "computer", card: Card): void {
  const hand = who === "player" ? state.player : state.computer;
  const nextHand = hand.filter((item) => item.id !== card.id);
  if (who === "player") state.player = nextHand;
  else state.computer = nextHand;
  state.top = card;
  state.color = card.color === "wild" ? chooseColor(nextHand) : card.color;
}

function computerTurn(state: CardState): void {
  const level = CARD_LEVELS[state.levelIndex];
  const legal = state.computer.filter((card) => canPlay(card, state.top, state.color));
  if (legal.length === 0) {
    const drawn = drawOne(state);
    if (drawn) state.computer = [...state.computer, drawn];
    state.toast = "Computer draws.";
    state.toastMs = 700;
    state.turn = "player";
    return;
  }
  let pick = legal[0];
  if (level.skill >= 2) {
    pick = legal.find((card) => card.color === state.color) ?? legal[0];
  }
  if (level.skill >= 3) {
    const skip = legal.find((card) => card.value === "skip");
    if (skip && state.player.length <= 3) pick = skip;
  }
  if (level.skill >= 4) {
    const draw2 = legal.find((card) => card.value === "draw2");
    if (draw2 && state.player.length <= 3) pick = draw2;
  }
  if (level.skill >= 5) {
    pick = [...legal].sort((a, b) => rank(b) - rank(a))[0];
  }
  playCard(state, "computer", pick);
  state.toast = "Computer plays.";
  state.toastMs = 700;
  if (pick.value === "draw2") {
    for (let i = 0; i < 2; i += 1) {
      const drawn = drawOne(state);
      if (drawn) state.player = [...state.player, drawn];
    }
  }
  if (pick.value === "skip" || pick.value === "draw2") {
    state.turn = "computer";
    return;
  }
  state.turn = "player";
}

function rank(card: Card): number {
  if (card.value === "draw2") return 5;
  if (card.value === "skip") return 4;
  if (card.value === "wild") return 1;
  return 2;
}

function settle(state: CardState): void {
  if (state.player.length === 0) {
    state.phase = "clear";
    state.score += 100;
    state.toast = "You win!";
    state.toastMs = 2400;
    return;
  }
  if (state.computer.length === 0) {
    state.phase = "retry";
    state.toast = "Computer wins. Try again.";
    state.toastMs = 2400;
  }
}

export function createCards(levelIndex = 0, score = 0): CardState {
  const index = CARD_LEVELS[levelIndex] ? levelIndex : 0;
  const level = CARD_LEVELS[index];
  let seed = 1000 + index * 97 + score;
  const shuffled = shuffle(buildDeck(level), seed);
  seed = shuffled.seed;
  const deck = shuffled.cards;
  const player = deck.splice(0, 5);
  const computer = deck.splice(0, 5);
  let top = deck.shift()!;
  while (top.color === "wild" && deck.length > 0) {
    deck.push(top);
    top = deck.shift()!;
  }
  const state: CardState = {
    phase: "playing",
    levelIndex: index,
    score,
    player,
    computer,
    deck,
    top,
    color: top.color === "wild" ? "red" : top.color,
    turn: "player",
    toast: level.blurb,
    toastMs: 2200,
    seed,
  };
  if (!state.player.some((card) => canPlay(card, state.top, state.color))) {
    const swap = state.deck.findIndex((card) => canPlay(card, state.top, state.color) && card.color !== "wild");
    if (swap >= 0) {
      const card = state.deck[swap];
      state.deck[swap] = state.player[0];
      state.player[0] = card;
    }
  }
  return state;
}

export function tickCards(state: CardState, input: CardInput, dtMs: number): CardState {
  const dt = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: CardState = {
    ...state,
    player: state.player.map((card) => ({ ...card })),
    computer: state.computer.map((card) => ({ ...card })),
    deck: state.deck.map((card) => ({ ...card })),
    top: { ...state.top },
  };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;
  next.toastMs = Math.max(0, next.toastMs - dt * 1000);
  settle(next);
  if (next.phase !== "playing") return next;

  if (next.turn === "computer") {
    computerTurn(next);
    settle(next);
    if (next.phase === "playing" && next.turn === "computer" && next.computer.length > 0) {
      computerTurn(next);
      settle(next);
    }
    return next;
  }

  if (input.playId) {
    const card = next.player.find((item) => item.id === input.playId);
    if (!card || !canPlay(card, next.top, next.color)) {
      next.toast = "Match the color or number.";
      next.toastMs = 800;
      return next;
    }
    playCard(next, "player", card);
    next.toast = "Your turn.";
    next.toastMs = 400;
    if (card.value === "draw2") {
      for (let i = 0; i < 2; i += 1) {
        const drawn = drawOne(next);
        if (drawn) next.computer = [...next.computer, drawn];
      }
    }
    settle(next);
    if (next.phase !== "playing") return next;
    if (card.value === "skip" || card.value === "draw2") next.turn = "player";
    else {
      next.turn = "computer";
      computerTurn(next);
      settle(next);
      if (next.phase === "playing" && next.turn === "computer") {
        computerTurn(next);
        settle(next);
      }
    }
    return next;
  }

  if (input.draw) {
    const drawn = drawOne(next);
    if (drawn) next.player = [...next.player, drawn];
    next.toast = "You draw.";
    next.toastMs = 600;
    next.turn = "computer";
    computerTurn(next);
    settle(next);
    if (next.phase === "playing" && next.turn === "computer") {
      computerTurn(next);
      settle(next);
    }
  }
  return next;
}

export function advanceCards(state: CardState): CardState {
  if (state.phase === "done") return createCards();
  if (state.phase === "retry") return createCards(state.levelIndex, state.score);
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= CARD_LEVELS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 5 rounds.", toastMs: 4000 };
  }
  return createCards(state.levelIndex + 1, state.score);
}
