import { describe, expect, it } from "vitest";
import { RIVER_LEVELS } from "../src/river/levels";
import {
  HOUSE,
  advanceRiver,
  blankRiverInput,
  createRiver,
  riverCamera,
  tickRiver,
  type RiverState,
} from "../src/river/sim";

const STEP = 1000 / 60;

function idle(state: RiverState, ms: number): RiverState {
  let next = state;
  let left = ms;
  while (left > 0) {
    const dt = Math.min(50, left);
    next = tickRiver(next, blankRiverInput(), dt);
    left -= dt;
  }
  return next;
}

function swim(state: RiverState, dx: number, dy: number, ms: number): RiverState {
  let next = state;
  let left = ms;
  while (left > 0) {
    const dt = Math.min(50, left);
    next = tickRiver(next, { ...blankRiverInput(), dx, dy }, dt);
    left -= dt;
  }
  return next;
}

describe("purple fish river", () => {
  it("has 6 levels that add snakes, obstacles, food, and bubbles", () => {
    expect(RIVER_LEVELS).toHaveLength(6);
    expect(RIVER_LEVELS.map((level) => level.name)).toEqual([
      "Quiet Bend",
      "Reed Bank",
      "Rocky Current",
      "Snake Grass",
      "Bubble Rise",
      "Home Water",
    ]);
    expect(RIVER_LEVELS[0].reeds.every((reed) => !reed.snake)).toBe(true);
    expect(RIVER_LEVELS[0].rocks).toHaveLength(0);
    expect(RIVER_LEVELS[2].rocks.length).toBeGreaterThan(0);
    expect(RIVER_LEVELS[3].reeds.some((reed) => reed.snake)).toBe(true);
    expect(RIVER_LEVELS[4].bubblesNeeded).toBeGreaterThan(0);
    expect(RIVER_LEVELS[5].reeds.filter((reed) => reed.snake).length).toBeGreaterThan(
      RIVER_LEVELS[3].reeds.filter((reed) => reed.snake).length,
    );
    for (const level of RIVER_LEVELS) {
      expect(level.food.length).toBeGreaterThanOrEqual(level.foodNeeded);
      expect(level.foodNeeded).toBeGreaterThan(0);
      expect(level.hunters.length).toBeGreaterThan(0);
      expect(level.reeds.some((reed) => !reed.snake)).toBe(true);
    }
  });

  it("swims the purple fish and does not change the earlier state", () => {
    const start = createRiver(0);
    expect(start.y - riverCamera(start)).toBeLessThan(520);
    const moved = swim(start, 1, -1, 200);
    expect(start.x).toBe(240);
    expect(moved.x).toBeGreaterThan(start.x);
    expect(moved.y).toBeLessThan(start.y);
    const paused = tickRiver(moved, { ...blankRiverInput(), pause: true }, STEP);
    expect(paused.phase).toBe("paused");
    const still = tickRiver(paused, { ...blankRiverInput(), dx: 1 }, STEP);
    expect(still.x).toBe(paused.x);
  });

  it("hides in reeds so a large fish cannot catch the purple fish", () => {
    const start = createRiver(0);
    const reed = start.reeds.find((entry) => !entry.snake);
    if (!reed) throw new Error("missing reed");
    const hunter = start.hunters[0];
    const hidden: RiverState = {
      ...start,
      x: reed.x,
      y: reed.y,
      hunters: [{ ...hunter, x: reed.x, y: reed.y }],
    };
    const safe = tickRiver(hidden, blankRiverInput(), STEP);
    expect(safe.hidden).toBe(true);
    expect(safe.lives).toBe(start.lives);
    expect(safe.phase).toBe("playing");

    const open: RiverState = {
      ...start,
      x: 240,
      y: 500,
      hunters: [{ ...hunter, x: 240, y: 500 }],
      reeds: start.reeds.map((entry) => ({ ...entry, x: 20, y: 20 })),
    };
    const caught = tickRiver(open, blankRiverInput(), STEP);
    expect(caught.hidden).toBe(false);
    expect(caught.lives).toBe(start.lives - 1);
    expect(caught.toast).toContain("Try again");
  });

  it("reveals a snake reed and needs Away to swim off very fast", () => {
    const start = createRiver(3);
    const snake = start.reeds.find((entry) => entry.snake);
    if (!snake) throw new Error("missing snake");
    const inside: RiverState = { ...start, x: snake.x, y: snake.y };
    const revealed = tickRiver(inside, blankRiverInput(), STEP);
    expect(revealed.snakeMs).toBeGreaterThan(0);
    expect(revealed.toast.toLowerCase()).toContain("snake");

    const dashed = tickRiver(revealed, { ...blankRiverInput(), dash: true }, STEP);
    expect(dashed.dashMs).toBeGreaterThan(0);
    expect(Math.hypot(dashed.x - snake.x, dashed.y - snake.y)).toBeGreaterThan(18);
    expect(dashed.lives).toBe(start.lives);

    const late = idle(revealed, 1400);
    expect(late.lives).toBe(start.lives - 1);
    expect(late.toast).toContain("Try again");
  });

  it("blocks the fish on rocks", () => {
    const start = createRiver(2);
    const rock = start.rocks[0];
    if (!rock) throw new Error("missing rock");
    const aimed: RiverState = { ...start, x: rock.x, y: rock.y + rock.r + 20 };
    const bumped = swim(aimed, 0, -1, 400);
    expect(Math.hypot(bumped.x - rock.x, bumped.y - rock.y)).toBeGreaterThan(rock.r);
  });

  it("eats food only after the fish stops", () => {
    const start = createRiver(0);
    const food = start.food[0];
    if (!food) throw new Error("missing food");
    const moving: RiverState = { ...start, x: food.x, y: food.y };
    const rushed = tickRiver(moving, { ...blankRiverInput(), dy: -1 }, STEP);
    expect(rushed.foodEaten).toBe(0);
    expect(rushed.toast.toLowerCase()).toContain("stop");

    const stopped = idle({ ...start, x: food.x, y: food.y }, 80);
    expect(stopped.foodEaten).toBe(1);
    expect(stopped.food[0].eaten).toBe(true);
  });

  it("pops a bubble that comes by", () => {
    const start = createRiver(4);
    const withBubble: RiverState = {
      ...start,
      bubbles: [{ id: 1, x: 200, y: 300, r: 16 }],
    };
    const missed = tickRiver(withBubble, blankRiverInput(), STEP);
    expect(missed.bubblesPopped).toBe(0);
    const popped = tickRiver(withBubble, { ...blankRiverInput(), popX: 200, popY: 300 }, STEP);
    expect(popped.bubblesPopped).toBe(1);
    expect(popped.bubbles).toHaveLength(0);
    expect(popped.score).toBeGreaterThan(start.score);
  });

  it("opens the house after food, bubbles, and the swim home", () => {
    let state = createRiver(0);
    state = {
      ...state,
      x: HOUSE.x,
      y: HOUSE.y,
      foodEaten: 0,
    };
    const early = tickRiver(state, blankRiverInput(), STEP);
    expect(early.phase).toBe("playing");

    state = {
      ...createRiver(0),
      x: HOUSE.x,
      y: HOUSE.y,
      foodEaten: RIVER_LEVELS[0].foodNeeded,
      food: createRiver(0).food.map((entry) => ({ ...entry, eaten: true })),
    };
    const home = tickRiver(state, blankRiverInput(), STEP);
    expect(home.phase).toBe("clear");
    expect(home.toast).toBe("You finished the level!");

    let next = advanceRiver(home);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(home.score);

    next = { ...createRiver(5, 40), phase: "clear" };
    next = advanceRiver(next);
    expect(next.phase).toBe("done");
    next = advanceRiver(next);
    expect(next.levelIndex).toBe(0);
    expect(next.phase).toBe("playing");
  });
});
