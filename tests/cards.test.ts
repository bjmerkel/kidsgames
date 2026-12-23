import { describe, expect, it } from "vitest";
import { CARD_LEVELS, advanceCards, blankCardInput, canPlay, createCards, tickCards, type CardState } from "../src/cards/sim";

function step(state: CardState, input: Partial<ReturnType<typeof blankCardInput>> = {}, ms = 16): CardState {
  return tickCards(state, { ...blankCardInput(), ...input }, ms);
}

describe("color cards", () => {
  it("deals five cards and gets harder across five rounds", () => {
    expect(CARD_LEVELS).toHaveLength(5);
    expect(CARD_LEVELS.map((level) => level.name)).toEqual(["Easy Deal", "Color Match", "Skip Day", "Draw Two", "Sharp Play"]);
    for (let i = 1; i < CARD_LEVELS.length; i += 1) {
      expect(CARD_LEVELS[i].skill).toBeGreaterThan(CARD_LEVELS[i - 1].skill);
    }
    const state = createCards();
    expect(state.player).toHaveLength(5);
    expect(state.computer).toHaveLength(5);
  });

  it("plays a matching card and rejects a card that does not match", () => {
    let state = createCards();
    const match = state.player.find((card) => canPlay(card, state.top, state.color));
    const miss = state.player.find((card) => !canPlay(card, state.top, state.color));
    expect(match).toBeTruthy();
    if (miss) {
      state = step(state, { playId: miss.id });
      expect(state.toast).toBe("Match the color or number.");
      expect(state.player).toHaveLength(5);
    }
    state = { ...state, player: match ? [match, ...state.player.filter((card) => card.id !== match.id)] : state.player };
    const before = state.player.length;
    const played = state.player[0].id;
    state = step(state, { playId: played });
    expect(state.player.some((card) => card.id === played)).toBe(false);
    expect(state.player.length).toBeLessThan(before);
  });

  it("draws a card, lets the computer play, and keeps the score on a retry", () => {
    let state = createCards(0, 40);
    state = step(state, { draw: true });
    expect(state.player.length).toBeGreaterThanOrEqual(5);
    expect(state.turn).toBe("player");

    state = { ...state, computer: [], player: state.player.slice(0, 2), phase: "playing" };
    state = step(state);
    expect(state.phase).toBe("retry");
    expect(state.score).toBe(40);
    const again = advanceCards(state);
    expect(again.levelIndex).toBe(0);
    expect(again.score).toBe(40);
    expect(again.player).toHaveLength(5);
  });

  it("wins a round, carries the score, and deals a new game after the last round", () => {
    let state = createCards(0, 40);
    state = { ...state, player: [], phase: "playing" };
    state = step(state);
    expect(state.phase).toBe("clear");
    expect(state.score).toBe(140);
    const next = advanceCards(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(140);

    let last = createCards(4, 90);
    last = { ...last, player: [] };
    last = step(last);
    const done = advanceCards(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 5 rounds.");
    expect(advanceCards(done).score).toBe(0);
  });

  it("pauses and ignores a play while paused", () => {
    const paused = step(createCards(), { pause: true });
    const played = step(paused, { playId: paused.player[0].id });
    expect(played.player).toHaveLength(5);
    expect(step(paused, { pause: true }).phase).toBe("playing");
  });
});
