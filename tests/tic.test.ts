import { describe, expect, it } from "vitest";
import { TIC_LEVELS, advanceTic, blankTicInput, createTic, tickTic, type TicState } from "../src/tic/sim";

function step(state: TicState, input: Partial<ReturnType<typeof blankTicInput>> = {}, ms = 16): TicState {
  return tickTic(state, { ...blankTicInput(), ...input }, ms);
}

describe("tic tac toe", () => {
  it("starts an empty board and gets harder across five rounds", () => {
    expect(TIC_LEVELS).toHaveLength(5);
    expect(TIC_LEVELS.map((level) => level.name)).toEqual(["First Marks", "Take Center", "Block It", "Win or Block", "Sharp Play"]);
    for (let i = 1; i < TIC_LEVELS.length; i += 1) {
      expect(TIC_LEVELS[i].skill).toBeGreaterThan(TIC_LEVELS[i - 1].skill);
    }
    const state = createTic();
    expect(state.board).toEqual(["", "", "", "", "", "", "", "", ""]);
    expect(state.turn).toBe("player");
  });

  it("places an X, lets the computer answer, and rejects a taken square", () => {
    let state = createTic();
    state = step(state, { cell: 0 });
    expect(state.board[0]).toBe("X");
    expect(state.board.filter((mark) => mark === "O")).toHaveLength(1);
    expect(state.turn).toBe("player");

    const taken = state.board.findIndex((mark) => mark === "O");
    state = step(state, { cell: taken });
    expect(state.toast).toBe("That square is taken.");
    expect(state.board.filter((mark) => mark !== "")).toHaveLength(2);
  });

  it("blocks a winning line once the computer is watching", () => {
    let state = createTic(2);
    state = {
      ...state,
      board: ["X", "X", "", "O", "", "", "", "", ""],
      turn: "computer",
    };
    state = step(state);
    expect(state.board[2]).toBe("O");
  });

  it("wins a round, carries the score, and keeps the score on a retry", () => {
    let state = createTic(0, 40);
    state = {
      ...state,
      board: ["X", "X", "", "O", "O", "", "", "", ""],
      turn: "player",
    };
    state = step(state, { cell: 2 });
    expect(state.phase).toBe("clear");
    expect(state.score).toBe(140);
    const next = advanceTic(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(140);
    expect(next.board.every((mark) => mark === "")).toBe(true);

    let lost = createTic(0, 40);
    lost = {
      ...lost,
      board: ["O", "O", "", "X", "X", "", "", "", ""],
      turn: "computer",
    };
    lost = step(lost);
    expect(lost.phase).toBe("retry");
    expect(lost.score).toBe(40);
    const again = advanceTic(lost);
    expect(again.levelIndex).toBe(0);
    expect(again.score).toBe(40);
  });

  it("finishes after the last round and pauses without placing a mark", () => {
    let last = createTic(4, 90);
    last = {
      ...last,
      board: ["X", "X", "", "O", "O", "", "", "", ""],
      turn: "player",
    };
    last = step(last, { cell: 2 });
    const done = advanceTic(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 5 rounds.");
    expect(advanceTic(done).score).toBe(0);

    const paused = step(createTic(), { pause: true });
    const played = step(paused, { cell: 4 });
    expect(played.board[4]).toBe("");
    expect(step(paused, { pause: true }).phase).toBe("playing");
  });
});
