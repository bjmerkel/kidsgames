import { describe, expect, it } from "vitest";
import { FRUITS, JAR_LEVELS, advanceJar, blankJarInput, createJar, tickJar, type JarState } from "../src/jar/sim";

function step(state: JarState, input: Partial<ReturnType<typeof blankJarInput>> = {}, ms = 16): JarState {
  return tickJar(state, { ...blankJarInput(), ...input }, ms);
}

function settle(state: JarState, frames = 90): JarState {
  let next = state;
  for (let i = 0; i < frames; i += 1) next = step(next);
  return next;
}

describe("melon jar", () => {
  it("starts empty and gets harder across five jars", () => {
    expect(JAR_LEVELS).toHaveLength(5);
    expect(JAR_LEVELS.map((level) => level.name)).toEqual(["Wide Jar", "Berry Jar", "Tall Pile", "Quick Drop", "Watermelon"]);
    for (let i = 1; i < JAR_LEVELS.length; i += 1) {
      expect(JAR_LEVELS[i].goal).toBeGreaterThanOrEqual(JAR_LEVELS[i - 1].goal);
      expect(JAR_LEVELS[i].width).toBeLessThan(JAR_LEVELS[i - 1].width);
    }
    expect(JAR_LEVELS[4].goal).toBeGreaterThan(JAR_LEVELS[0].goal);
    expect(JAR_LEVELS[3].coolMs).toBeLessThan(JAR_LEVELS[2].coolMs);
    const state = createJar();
    expect(state.fruits).toHaveLength(0);
    expect(state.held).toBe(0);
    expect(FRUITS[FRUITS.length - 1].name).toBe("Watermelon");
  });

  it("drops the held fruit and merges two matching fruits", () => {
    let state = createJar();
    state = step(state, { drop: true, aimX: 240 });
    expect(state.fruits).toHaveLength(1);
    expect(state.fruits[0].rank).toBe(0);

    state = {
      ...state,
      fruits: [
        { id: 1, rank: 0, x: 200, y: 560, vx: 0, vy: 0 },
        { id: 2, rank: 0, x: 214, y: 560, vx: 0, vy: 0 },
      ],
      held: 1,
      coolMs: 0,
    };
    state = settle(state, 8);
    expect(state.fruits).toHaveLength(1);
    expect(state.fruits[0].rank).toBe(1);
    expect(state.score).toBeGreaterThan(0);

    state = {
      ...state,
      fruits: [
        { id: 8, rank: 1, x: 200, y: 560, vx: 0, vy: 0 },
        { id: 9, rank: 1, x: 250, y: 560, vx: 0, vy: 0 },
      ],
    };
    state = settle(state, 6);
    expect(state.fruits).toHaveLength(1);
    expect(state.fruits[0].rank).toBe(2);
  });

  it("leaves different fruits apart and wins when the goal fruit appears", () => {
    let state = createJar(0, 40);
    state = {
      ...state,
      fruits: [
        { id: 1, rank: 0, x: 180, y: 560, vx: 0, vy: 0 },
        { id: 2, rank: 1, x: 280, y: 550, vx: 0, vy: 0 },
      ],
    };
    state = settle(state, 20);
    expect(state.fruits).toHaveLength(2);

    const goal = JAR_LEVELS[0].goal;
    state = {
      ...state,
      fruits: [
        { id: 3, rank: goal - 1, x: 210, y: 540, vx: 0, vy: 0 },
        { id: 4, rank: goal - 1, x: 250, y: 540, vx: 0, vy: 0 },
      ],
    };
    state = settle(state, 12);
    expect(state.phase).toBe("clear");
    expect(state.score).toBeGreaterThanOrEqual(140);
    const next = advanceJar(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(state.score);
    expect(next.fruits).toHaveLength(0);
  });

  it("retries when fruit spills over the line and keeps the score", () => {
    let state = createJar(0, 40);
    state = {
      ...state,
      fruits: [{ id: 1, rank: 2, x: 240, y: JAR_LEVELS[0].line - 30, vx: 0, vy: 0 }],
      spillMs: 900,
    };
    state = step(state);
    expect(state.phase).toBe("retry");
    expect(state.score).toBe(40);
    const again = advanceJar(state);
    expect(again.levelIndex).toBe(0);
    expect(again.score).toBe(40);
    expect(again.fruits).toHaveLength(0);
  });

  it("finishes after the last jar and pauses without dropping", () => {
    let last = createJar(4, 90);
    const goal = JAR_LEVELS[4].goal;
    last = {
      ...last,
      fruits: [
        { id: 1, rank: goal - 1, x: 220, y: 540, vx: 0, vy: 0 },
        { id: 2, rank: goal - 1, x: 270, y: 540, vx: 0, vy: 0 },
      ],
    };
    last = settle(last, 12);
    const done = advanceJar(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 5 jars.");
    expect(advanceJar(done).score).toBe(0);

    const paused = step(createJar(), { pause: true });
    const dropped = step(paused, { drop: true, aimX: 240 });
    expect(dropped.fruits).toHaveLength(0);
    expect(step(paused, { pause: true }).phase).toBe("playing");
  });

  it("pushes the pile sideways", () => {
    let state = createJar();
    state = {
      ...state,
      fruits: [{ id: 1, rank: 0, x: 240, y: 560, vx: 0, vy: 0 }],
    };
    const before = state.fruits[0].x;
    state = step(state, { push: 1 });
    state = settle(state, 12);
    expect(state.fruits[0].x).toBeGreaterThan(before);
  });
});
