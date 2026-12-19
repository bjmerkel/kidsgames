import { describe, expect, it } from "vitest";
import { BREAKER_LEVELS, createBreaker, tickBreaker, advanceBreaker, blankBreakerInput, type BreakerState } from "../src/breaker/sim";

function step(state: BreakerState, input: Partial<ReturnType<typeof blankBreakerInput>> = {}, ms = 16): BreakerState {
  return tickBreaker(state, { ...blankBreakerInput(), ...input }, ms);
}

function run(state: BreakerState, ms: number, input: Partial<ReturnType<typeof blankBreakerInput>> = {}): BreakerState {
  let next = state;
  let left = ms;
  while (left > 0) {
    const slice = Math.min(16, left);
    next = step(next, input, slice);
    left -= slice;
  }
  return next;
}

describe("unicorn breaker", () => {
  it("has five levels that add bricks and speed", () => {
    expect(BREAKER_LEVELS).toHaveLength(5);
    expect(BREAKER_LEVELS.map((level) => level.name)).toEqual(["Meadow", "Clouds", "Sunset", "Starlight", "Rainbow Gate"]);
    const counts = BREAKER_LEVELS.map((level) => level.cols * level.rows);
    const speeds = BREAKER_LEVELS.map((level) => level.speed);
    for (let i = 1; i < counts.length; i += 1) {
      expect(counts[i]).toBeGreaterThan(counts[i - 1]);
      expect(speeds[i]).toBeGreaterThan(speeds[i - 1]);
    }
    expect(BREAKER_LEVELS[0].unicorn).toBe(false);
    expect(BREAKER_LEVELS[4].unicorn).toBe(true);
  });

  it("launches the rainbow and bounces it off the wall and the unicorn", () => {
    let state = createBreaker();
    expect(state.stuck).toBe(true);
    state = step(state, { launch: true });
    expect(state.stuck).toBe(false);
    expect(state.vy).toBeLessThan(0);

    state = { ...state, ballX: 12, ballY: 200, vx: -180, vy: 0, stuck: false };
    state = step(state);
    expect(state.vx).toBeGreaterThan(0);

    state = { ...state, paddleX: 240, ballX: 240, ballY: 620, vx: 0, vy: 220, stuck: false };
    state = run(state, 80);
    expect(state.vy).toBeLessThan(0);
    expect(state.stuck).toBe(false);
  });

  it("breaks a brick, keeps the score on a miss, and clears the meadow", () => {
    let state = createBreaker();
    const brick = state.bricks[0];
    state = {
      ...state,
      stuck: false,
      ballX: brick.x + brick.w / 2,
      ballY: brick.y + brick.h + 10,
      vx: 0,
      vy: -240,
    };
    state = run(state, 80);
    expect(state.bricks[0].hp).toBe(0);
    expect(state.score).toBeGreaterThanOrEqual(10);
    const scored = state.score;

    const kept = state.bricks.filter((item) => item.hp > 0).length;
    state = { ...state, ballX: 240, ballY: 700, vx: 0, vy: 240, stuck: false };
    state = run(state, 80);
    expect(state.stuck).toBe(true);
    expect(state.toast).toBe("Try again.");
    expect(state.score).toBe(scored);
    expect(state.bricks.filter((item) => item.hp > 0)).toHaveLength(kept);

    state = { ...state, bricks: state.bricks.map((item) => ({ ...item, hp: 0 })), stuck: false, ballY: 300, vy: -200 };
    state = step(state);
    expect(state.phase).toBe("clear");
    expect(state.toast).toBe("You broke every brick!");
    const next = advanceBreaker(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(scored);
    expect(next.phase).toBe("playing");
  });

  it("finishes all five skies and deals a new game", () => {
    let state = createBreaker(4, 80);
    state = { ...state, bricks: state.bricks.map((item) => ({ ...item, hp: 0 })) };
    state = step(state);
    expect(state.phase).toBe("clear");
    const done = advanceBreaker(state);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 5 levels.");
    expect(done.score).toBe(80);
    const again = advanceBreaker(done);
    expect(again.levelIndex).toBe(0);
    expect(again.score).toBe(0);
    expect(again.bricks.some((brick) => brick.hp > 0)).toBe(true);
  });

  it("pauses and ignores the paddle while paused", () => {
    const paused = step(createBreaker(), { pause: true });
    expect(paused.phase).toBe("paused");
    const moved = step(paused, { dx: 1 });
    expect(moved.paddleX).toBe(paused.paddleX);
    expect(step(paused, { pause: true }).phase).toBe("playing");
  });
});
