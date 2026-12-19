import { describe, expect, it } from "vitest";
import { CRANE_JOBS, advanceCrane, blankCraneInput, createCrane, tickCrane, type CraneState } from "../src/crane/sim";

function step(state: CraneState, input: Partial<ReturnType<typeof blankCraneInput>> = {}, ms = 16): CraneState {
  return tickCrane(state, { ...blankCraneInput(), ...input }, ms);
}

function run(state: CraneState, ms: number, input: Partial<ReturnType<typeof blankCraneInput>> = {}): CraneState {
  let next = state;
  for (let elapsed = 0; elapsed < ms; elapsed += 16) next = step(next, input, 16);
  return next;
}

function steer(state: CraneState, x: number, y: number): CraneState {
  let next = state;
  for (let i = 0; i < 500; i += 1) {
    const dx = x - next.trolleyX;
    const dy = y - next.hookY;
    if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return next;
    next = step(next, {
      dx: Math.abs(dx) < 5 ? 0 : dx > 0 ? 1 : -1,
      dy: Math.abs(dy) < 5 ? 0 : dy > 0 ? 1 : -1,
    });
  }
  return next;
}

describe("yard crane", () => {
  it("has five jobs, and later jobs ask for more work", () => {
    expect(CRANE_JOBS).toHaveLength(5);
    expect(CRANE_JOBS.map((job) => job.name)).toEqual(["Stack Walls", "Wrecking Ball", "Bridge Walls", "Clear the Yard", "Big Job"]);
    const work = CRANE_JOBS.map((job) => job.walls.length + job.bricks.length);
    for (let i = 1; i < work.length; i += 1) expect(work[i]).toBeGreaterThan(work[i - 1]);
    expect(CRANE_JOBS[0].tool).toBe("hook");
    expect(CRANE_JOBS[1].tool).toBe("ball");
    expect(CRANE_JOBS.some((job) => job.tool === "both")).toBe(true);
  });

  it("picks up a wall with the hook and scores when it lands on the pad", () => {
    let state = createCrane();
    const wall = state.walls[0];
    state = steer(state, wall.x + wall.w / 2, wall.y);
    state = step(state, { action: true });
    expect(state.holding).toBe(wall.id);
    expect(state.toast).toBe("Got it!");

    const pad = state.pads[0];
    state = steer(state, pad.x + pad.w / 2, pad.y - 80);
    state = step(state, { action: true });
    expect(state.holding).toBe(null);
    expect(state.walls[0].placed).toBe(true);
    expect(state.score).toBe(20);
    expect(state.toast).toBe("Nice stack!");
  });

  it("breaks a brick with the wrecking ball", () => {
    let state = createCrane(1);
    expect(state.tool).toBe("ball");
    for (let i = 0; i < 24 && state.bricks.every((brick) => !brick.broken); i += 1) {
      state = run(state, 360, { dx: 1 });
      state = run(state, 360, { dx: -1 });
    }
    expect(state.bricks.some((brick) => brick.broken)).toBe(true);
    expect(state.score).toBeGreaterThanOrEqual(10);
    expect(state.toast).toBe("Crash!");
  });

  it("clears a job, carries the score, and deals a new game after the last job", () => {
    let state = createCrane(0, 40);
    state = {
      ...state,
      walls: state.walls.map((wall) => ({ ...wall, placed: true })),
    };
    state = step(state);
    expect(state.phase).toBe("clear");
    expect(state.toast).toBe("You finished the job!");
    const next = advanceCrane(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(40);

    let last = createCrane(4, 90);
    last = {
      ...last,
      walls: last.walls.map((wall) => ({ ...wall, placed: true })),
      bricks: last.bricks.map((brick) => ({ ...brick, broken: true })),
    };
    last = step(last);
    const done = advanceCrane(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 5 jobs.");
    const again = advanceCrane(done);
    expect(again.levelIndex).toBe(0);
    expect(again.score).toBe(0);
  });

  it("pauses and ignores a move while paused", () => {
    const paused = step(createCrane(), { pause: true });
    expect(paused.phase).toBe("paused");
    const moved = step(paused, { dx: 1 }, 50);
    expect(moved.trolleyX).toBe(paused.trolleyX);
    expect(step(paused, { pause: true }).phase).toBe("playing");
  });
});
