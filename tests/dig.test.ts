import { describe, expect, it } from "vitest";
import { DIG_LEVELS, advanceDig, blankDigInput, createDig, tileAt, tickDig, type DigState } from "../src/dig/sim";

function step(state: DigState, input: Partial<ReturnType<typeof blankDigInput>> = {}, ms = 16): DigState {
  return tickDig(state, { ...blankDigInput(), ...input }, ms);
}

describe("dig pup", () => {
  it("has five digs, and later digs hide more friends", () => {
    expect(DIG_LEVELS).toHaveLength(5);
    expect(DIG_LEVELS.map((level) => level.name)).toEqual(["Soft Dirt", "Two Bones", "Rocky Patch", "Deep Yard", "Big Dig"]);
    for (let i = 1; i < DIG_LEVELS.length; i += 1) {
      expect(DIG_LEVELS[i].friends).toBeGreaterThan(DIG_LEVELS[i - 1].friends);
    }
  });

  it("finds a friend under the dirt and bumps a rock", () => {
    let state = createDig();
    const friend = state.tiles.find((tile) => tile.kind === "friend");
    expect(friend).toBeTruthy();
    state = step(state, { tapX: friend!.x, tapY: friend!.y });
    expect(state.tiles.find((tile) => tile.id === friend!.id)?.open).toBe(true);
    expect(state.score).toBe(20);

    let rocky = createDig(2, 40);
    const rock = rocky.tiles.find((tile) => tile.kind === "rock");
    expect(rock).toBeTruthy();
    rocky = step(rocky, { tapX: rock!.x, tapY: rock!.y });
    expect(rocky.toast).toBe("Bump!");
    expect(rocky.score).toBe(40);
    expect(tileAt(rock!.x, rock!.y, rocky.tiles)?.kind).toBe("rock");
  });

  it("carries the score and deals a new game after the last dig", () => {
    let state = createDig(0, 40);
    state = { ...state, tiles: state.tiles.map((tile) => (tile.kind === "friend" ? { ...tile, open: true } : tile)) };
    state = step(state);
    expect(state.phase).toBe("clear");
    const next = advanceDig(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(40);

    let last = createDig(4, 90);
    last = { ...last, tiles: last.tiles.map((tile) => (tile.kind === "friend" ? { ...tile, open: true } : tile)) };
    last = step(last);
    const done = advanceDig(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 5 digs.");
    expect(advanceDig(done).score).toBe(0);
  });

  it("pauses and ignores a dig while paused", () => {
    const paused = step(createDig(), { pause: true });
    const friend = paused.tiles.find((tile) => tile.kind === "friend")!;
    const dug = step(paused, { tapX: friend.x, tapY: friend.y });
    expect(dug.score).toBe(0);
  });
});
