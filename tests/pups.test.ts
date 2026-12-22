import { describe, expect, it } from "vitest";
import { PUP_MISSIONS, advancePups, blankPupInput, createPups, tickPups, type PupState } from "../src/pups/sim";

function step(state: PupState, input: Partial<ReturnType<typeof blankPupInput>> = {}, ms = 16): PupState {
  return tickPups(state, { ...blankPupInput(), ...input }, ms);
}

function run(state: PupState, ms: number, input: Partial<ReturnType<typeof blankPupInput>> = {}): PupState {
  let next = state;
  for (let elapsed = 0; elapsed < ms; elapsed += 16) next = step(next, input, 16);
  return next;
}

describe("rescue pups", () => {
  it("has five missions, and later missions need more rescues", () => {
    expect(PUP_MISSIONS).toHaveLength(5);
    expect(PUP_MISSIONS.map((mission) => mission.name)).toEqual(["Park Day", "Lost Kite", "River Path", "Busy Street", "Big Rescue"]);
    for (let i = 1; i < PUP_MISSIONS.length; i += 1) {
      expect(PUP_MISSIONS[i].friends.length).toBeGreaterThan(PUP_MISSIONS[i - 1].friends.length);
      expect(PUP_MISSIONS[i].puddles.length).toBeGreaterThan(PUP_MISSIONS[i - 1].puddles.length);
    }
  });

  it("drives the pup and scores a rescue when a friend is close", () => {
    let state = createPups();
    const startX = state.x;
    state = run(state, 200, { dx: 1 });
    expect(state.x).toBeGreaterThan(startX);

    const friend = state.friends[0];
    state = { ...state, x: friend.x, y: friend.y };
    state = step(state, { rescue: true });
    expect(state.friends[0].saved).toBe(true);
    expect(state.score).toBe(20);
    expect(state.toast).toBe("Everyone is safe!");
  });

  it("splashes in a puddle and keeps the score", () => {
    let state = createPups(1, 40);
    const puddle = state.puddles[0];
    state = { ...state, x: puddle.x, y: puddle.y };
    state = step(state);
    expect(state.toast).toBe("Splash!");
    expect(state.score).toBe(40);
    expect(state.x !== puddle.x || state.y !== puddle.y).toBe(true);
  });

  it("clears a mission, carries the score, and deals a new game after the last mission", () => {
    let state = createPups(0, 40);
    state = { ...state, friends: state.friends.map((friend) => ({ ...friend, saved: true })) };
    state = step(state);
    expect(state.phase).toBe("clear");
    expect(state.toast).toBe("Everyone is safe!");
    const next = advancePups(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(40);

    let last = createPups(4, 90);
    last = { ...last, friends: last.friends.map((friend) => ({ ...friend, saved: true })) };
    last = step(last);
    const done = advancePups(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 5 rescues.");
    const again = advancePups(done);
    expect(again.levelIndex).toBe(0);
    expect(again.score).toBe(0);
  });

  it("pauses and ignores a drive while paused", () => {
    const paused = step(createPups(), { pause: true });
    expect(paused.phase).toBe("paused");
    const moved = step(paused, { dx: 1 }, 50);
    expect(moved.x).toBe(paused.x);
    expect(step(paused, { pause: true }).phase).toBe("playing");
  });
});
