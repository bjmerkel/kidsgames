import { describe, expect, it } from "vitest";
import { HOSE_LEVELS, advanceHose, blankHoseInput, createHose, tickHose, type HoseState } from "../src/hose/sim";

function step(state: HoseState, input: Partial<ReturnType<typeof blankHoseInput>> = {}, ms = 16): HoseState {
  return tickHose(state, { ...blankHoseInput(), ...input }, ms);
}

function run(state: HoseState, ms: number, input: Partial<ReturnType<typeof blankHoseInput>> = {}): HoseState {
  let next = state;
  for (let elapsed = 0; elapsed < ms; elapsed += 16) next = step(next, input, 16);
  return next;
}

describe("hose pup", () => {
  it("has five calls, and later calls have more fires", () => {
    expect(HOSE_LEVELS).toHaveLength(5);
    expect(HOSE_LEVELS.map((level) => level.name)).toEqual(["Small Flame", "Two Fires", "Garden Hose", "Busy Yard", "Big Save"]);
    for (let i = 1; i < HOSE_LEVELS.length; i += 1) {
      expect(HOSE_LEVELS[i].fires.length).toBeGreaterThan(HOSE_LEVELS[i - 1].fires.length);
    }
  });

  it("puts out a fire when the spray stays on it", () => {
    let state = createHose();
    const fire = state.fires[0];
    state = { ...state, aimX: fire.x, aimY: fire.y };
    state = run(state, 900, { spray: true });
    expect(state.fires[0].out).toBe(true);
    expect(state.score).toBe(20);
    expect(state.phase).toBe("clear");
  });

  it("carries the score and deals a new game after the last call", () => {
    let state = createHose(0, 40);
    state = { ...state, fires: state.fires.map((fire) => ({ ...fire, out: true, heat: 0 })) };
    state = step(state);
    const next = advanceHose(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(40);

    let last = createHose(4, 90);
    last = { ...last, fires: last.fires.map((fire) => ({ ...fire, out: true, heat: 0 })) };
    last = step(last);
    const done = advanceHose(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 5 calls.");
    expect(advanceHose(done).score).toBe(0);
  });

  it("pauses and ignores spray while paused", () => {
    const paused = step(createHose(), { pause: true });
    const sprayed = step(paused, { spray: true }, 50);
    expect(sprayed.fires[0].heat).toBe(paused.fires[0].heat);
  });
});
