import { describe, expect, it } from "vitest";
import { FIX_LEVELS, advanceFix, blankFixInput, createFix, tickFix, type FixState } from "../src/fix/sim";

function step(state: FixState, input: Partial<ReturnType<typeof blankFixInput>> = {}, ms = 16): FixState {
  return tickFix(state, { ...blankFixInput(), ...input }, ms);
}

describe("fix pup", () => {
  it("has five jobs, and later jobs need more fixes", () => {
    expect(FIX_LEVELS).toHaveLength(5);
    expect(FIX_LEVELS.map((level) => level.name)).toEqual(["Loose Wheel", "Two Fixes", "Busy Bench", "Tool Time", "Big Fix"]);
    for (let i = 1; i < FIX_LEVELS.length; i += 1) {
      expect(FIX_LEVELS[i].jobs.length).toBeGreaterThan(FIX_LEVELS[i - 1].jobs.length);
    }
  });

  it("scores the right tool and keeps the score on a miss", () => {
    let state = createFix();
    const job = state.jobs[0];
    const wrong = job.tools.find((tool) => tool !== job.answer)!;
    state = step(state, { pick: wrong });
    expect(state.toast).toBe("Try the other tool.");
    expect(state.score).toBe(0);
    state = step(state, { pick: job.answer });
    expect(state.jobs[0].fixed).toBe(true);
    expect(state.score).toBe(20);
    expect(state.phase).toBe("clear");
  });

  it("carries the score and deals a new game after the last job", () => {
    let state = createFix(0, 40);
    state = { ...state, jobs: state.jobs.map((job) => ({ ...job, fixed: true })) };
    state = step(state);
    const next = advanceFix(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(40);

    let last = createFix(4, 90);
    last = { ...last, jobs: last.jobs.map((job) => ({ ...job, fixed: true })) };
    last = step(last);
    const done = advanceFix(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 5 fixes.");
    expect(advanceFix(done).score).toBe(0);
  });

  it("pauses and ignores a tool while paused", () => {
    const paused = step(createFix(), { pause: true });
    const picked = step(paused, { pick: paused.jobs[0].answer });
    expect(picked.score).toBe(0);
  });
});
