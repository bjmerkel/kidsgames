import { describe, expect, it } from "vitest";
import { HAT_ROOMS, advanceHat, blankHatInput, createHat, tickHat, type HatState } from "../src/hat/sim";

function step(state: HatState, input: Partial<ReturnType<typeof blankHatInput>> = {}, ms = 16): HatState {
  return tickHat(state, { ...blankHatInput(), ...input }, ms);
}

function run(state: HatState, ms: number, input: Partial<ReturnType<typeof blankHatInput>> = {}): HatState {
  let next = state;
  for (let elapsed = 0; elapsed < ms; elapsed += 16) next = step(next, input, 16);
  return next;
}

describe("tall hat", () => {
  it("has five rooms, and later rooms need more saves", () => {
    expect(HAT_ROOMS).toHaveLength(5);
    expect(HAT_ROOMS.map((room) => room.name)).toEqual(["Quiet Room", "Messy Hall", "Toy Stairs", "Busy Kitchen", "Whole House"]);
    for (let i = 1; i < HAT_ROOMS.length; i += 1) {
      expect(HAT_ROOMS[i].friends.length).toBeGreaterThan(HAT_ROOMS[i - 1].friends.length);
      expect(HAT_ROOMS[i].spills.length).toBeGreaterThan(HAT_ROOMS[i - 1].spills.length);
    }
  });

  it("walks the cat, jumps, and saves a friend when close", () => {
    let state = createHat();
    const startX = state.x;
    state = run(state, 200, { dx: 1 });
    expect(state.x).toBeGreaterThan(startX);

    const floorY = state.y;
    state = step(state, { jump: true });
    state = run(state, 120);
    expect(state.y).toBeLessThan(floorY);

    state = createHat();
    const friend = state.friends[0];
    state = { ...state, x: friend.x, y: friend.y };
    state = step(state);
    expect(state.friends[0].saved).toBe(true);
    expect(state.score).toBe(20);
    expect(state.toast).toBe("Everyone is home!");
  });

  it("slips on a spill and keeps the score", () => {
    let state = createHat(1, 40);
    const spill = state.spills[0];
    state = { ...state, x: spill.x, y: spill.y, grounded: true };
    state = step(state);
    expect(state.toast).toBe("Oops!");
    expect(state.score).toBe(40);
    expect(state.x !== spill.x || state.y !== spill.y).toBe(true);
  });

  it("clears a room, carries the score, and deals a new game after the last room", () => {
    let state = createHat(0, 40);
    state = { ...state, friends: state.friends.map((friend) => ({ ...friend, saved: true })) };
    state = step(state);
    expect(state.phase).toBe("clear");
    expect(state.toast).toBe("Everyone is home!");
    const next = advanceHat(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(40);

    let last = createHat(4, 90);
    last = { ...last, friends: last.friends.map((friend) => ({ ...friend, saved: true })) };
    last = step(last);
    const done = advanceHat(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 5 rooms.");
    const again = advanceHat(done);
    expect(again.levelIndex).toBe(0);
    expect(again.score).toBe(0);
  });

  it("pauses and ignores a walk while paused", () => {
    const paused = step(createHat(), { pause: true });
    expect(paused.phase).toBe("paused");
    const moved = step(paused, { dx: 1 }, 50);
    expect(moved.x).toBe(paused.x);
    expect(step(paused, { pause: true }).phase).toBe("playing");
  });
});
