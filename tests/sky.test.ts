import { describe, expect, it } from "vitest";
import { SKY_LEVELS, advanceSky, blankSkyInput, createSky, tickSky, type SkyState } from "../src/sky/sim";

function step(state: SkyState, input: Partial<ReturnType<typeof blankSkyInput>> = {}, ms = 16): SkyState {
  return tickSky(state, { ...blankSkyInput(), ...input }, ms);
}

describe("sky pup", () => {
  it("has five flights, and later flights need more friends", () => {
    expect(SKY_LEVELS).toHaveLength(5);
    expect(SKY_LEVELS.map((level) => level.name)).toEqual(["First Cloud", "Two Friends", "Windy Sky", "High Clouds", "Sunset Flight"]);
    for (let i = 1; i < SKY_LEVELS.length; i += 1) {
      expect(SKY_LEVELS[i].friends.length).toBeGreaterThan(SKY_LEVELS[i - 1].friends.length);
    }
  });

  it("picks up a friend by flying close, then lands on the pad", () => {
    let state = createSky();
    const friend = state.friends[0];
    state = { ...state, x: friend.x, y: friend.y };
    state = step(state);
    expect(state.friends[0].saved).toBe(true);
    expect(state.score).toBe(20);
    state = { ...state, x: state.pad.x, y: state.pad.y };
    state = step(state);
    expect(state.phase).toBe("clear");
    expect(state.toast).toBe("Everyone is home!");
  });

  it("carries the score and deals a new game after the last flight", () => {
    let state = createSky(0, 40);
    state = { ...state, friends: state.friends.map((friend) => ({ ...friend, saved: true })), x: state.pad.x, y: state.pad.y };
    state = step(state);
    const next = advanceSky(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(40);

    let last = createSky(4, 90);
    last = { ...last, friends: last.friends.map((friend) => ({ ...friend, saved: true })), x: last.pad.x, y: last.pad.y };
    last = step(last);
    const done = advanceSky(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 5 flights.");
    expect(advanceSky(done).score).toBe(0);
  });

  it("pauses and ignores a flight while paused", () => {
    const paused = step(createSky(), { pause: true });
    expect(paused.phase).toBe("paused");
    expect(step(paused, { dx: 1 }, 50).x).toBe(paused.x);
  });
});
