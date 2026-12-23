import { describe, expect, it } from "vitest";
import { BAY_LEVELS, advanceBay, blankBayInput, createBay, tickBay, type BayState } from "../src/bay/sim";

function step(state: BayState, input: Partial<ReturnType<typeof blankBayInput>> = {}, ms = 16): BayState {
  return tickBay(state, { ...blankBayInput(), ...input }, ms);
}

describe("bay pup", () => {
  it("has five swims, and later swims need more friends", () => {
    expect(BAY_LEVELS).toHaveLength(5);
    expect(BAY_LEVELS.map((level) => level.name)).toEqual(["Calm Bay", "Two Floats", "Rocky Water", "Busy Bay", "Big Swim"]);
    for (let i = 1; i < BAY_LEVELS.length; i += 1) {
      expect(BAY_LEVELS[i].friends.length).toBeGreaterThan(BAY_LEVELS[i - 1].friends.length);
    }
  });

  it("tows a friend to the dock and scores", () => {
    let state = createBay();
    const friend = state.friends[0];
    state = { ...state, x: friend.x, y: friend.y };
    state = step(state);
    expect(state.towing).toBe(friend.id);
    state = { ...state, x: state.dock.x, y: state.dock.y };
    state = step(state);
    expect(state.friends[0].saved).toBe(true);
    expect(state.score).toBe(20);
    expect(state.phase).toBe("clear");
  });

  it("bumps a rock, keeps the score, and carries it to the next swim", () => {
    let state = createBay(2, 40);
    const rock = state.rocks[0];
    state = { ...state, x: rock.x, y: rock.y };
    state = step(state);
    expect(state.toast).toBe("Bump!");
    expect(state.score).toBe(40);

    state = { ...state, friends: state.friends.map((friend) => ({ ...friend, saved: true })) };
    state = step(state);
    const next = advanceBay(state);
    expect(next.levelIndex).toBe(3);
    expect(next.score).toBe(40);

    let last = createBay(4, 90);
    last = { ...last, friends: last.friends.map((friend) => ({ ...friend, saved: true })) };
    last = step(last);
    const done = advanceBay(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 5 swims.");
    expect(advanceBay(done).score).toBe(0);
  });

  it("pauses and ignores a swim while paused", () => {
    const paused = step(createBay(), { pause: true });
    expect(step(paused, { dx: 1 }, 50).x).toBe(paused.x);
  });
});
