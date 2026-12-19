import { describe, expect, it } from "vitest";
import { MAZE_LEVELS, createMaze, tickMaze, advanceMaze, blankMazeInput, mazeOpen, type MazeState } from "../src/maze/sim";

function step(state: MazeState, input: Partial<ReturnType<typeof blankMazeInput>> = {}, ms = 16): MazeState {
  return tickMaze(state, { ...blankMazeInput(), ...input }, ms);
}

function reach(levelIndex: number): Set<string> {
  const level = MAZE_LEVELS[levelIndex];
  const start = level.rows.join("").indexOf("S");
  const width = level.rows[0].length;
  const seen = new Set<string>();
  const queue = [start];
  seen.add(`${start % width},${Math.floor(start / width)}`);
  while (queue.length) {
    const at = queue.pop()!;
    const x = at % width;
    const y = Math.floor(at / width);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      const key = `${nx},${ny}`;
      if (seen.has(key) || !mazeOpen(levelIndex, nx, ny, true)) continue;
      seen.add(key);
      queue.push(ny * width + nx);
    }
  }
  return seen;
}

describe("corn maze", () => {
  it("has five mazes, and later ones hide more dark cones", () => {
    expect(MAZE_LEVELS).toHaveLength(5);
    expect(MAZE_LEVELS.map((level) => level.name)).toEqual(["First Rows", "Hay Turn", "Cone Path", "Dark Corners", "Night Maze"]);
    const dark = MAZE_LEVELS.map((level) => level.rows.join("").split("D").length - 1);
    const treats = MAZE_LEVELS.map((level) => level.rows.join("").replace(/[^HC]/g, "").length);
    for (let i = 1; i < dark.length; i += 1) {
      expect(dark[i]).toBeGreaterThan(dark[i - 1]);
      expect(treats[i]).toBeGreaterThanOrEqual(treats[i - 1]);
    }
    for (let i = 0; i < MAZE_LEVELS.length; i += 1) {
      const open = reach(i);
      const rows = MAZE_LEVELS[i].rows;
      for (let y = 0; y < rows.length; y += 1) {
        for (let x = 0; x < rows[y].length; x += 1) {
          if (rows[y][x] === "H" || rows[y][x] === "C") expect(open.has(`${x},${y}`)).toBe(true);
        }
      }
    }
  });

  it("stops at corn, collects hay and a bright cone, and keeps score after a dark cone", () => {
    let state = createMaze();
    const startX = state.x;
    const startY = state.y;
    state = step(state, { dy: -1 }, 50);
    expect(state.y).toBe(startY);

    const hay = state.items.find((item) => item.kind === "hay");
    if (!hay) throw new Error("missing hay");
    state = { ...state, x: hay.x, y: hay.y };
    state = step(state);
    expect(state.items.find((item) => item.id === hay.id)?.taken).toBe(true);
    expect(state.score).toBe(10);

    const cone = state.items.find((item) => item.kind === "cone");
    if (!cone) throw new Error("missing cone");
    state = { ...state, x: cone.x, y: cone.y };
    state = step(state);
    expect(state.score).toBe(30);

    const dark = state.items.find((item) => item.kind === "dark");
    if (!dark) throw new Error("missing dark cone");
    state = { ...state, x: dark.x, y: dark.y };
    state = step(state);
    expect(state.toast).toBe("Watch out!");
    expect(state.score).toBe(30);
    expect(state.x).toBe(startX);
    expect(state.y).toBe(startY);
    expect(state.items.find((item) => item.id === dark.id)?.taken).toBe(false);
  });

  it("clears a maze, carries the score, and deals a new game after the last maze", () => {
    let state = createMaze(0, 40);
    state = { ...state, items: state.items.map((item) => item.kind === "dark" ? item : { ...item, taken: true }) };
    state = step(state);
    expect(state.phase).toBe("clear");
    expect(state.toast).toBe("You found every treat!");
    const next = advanceMaze(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(40);

    let last = createMaze(4, 90);
    last = { ...last, items: last.items.map((item) => item.kind === "dark" ? item : { ...item, taken: true }) };
    last = step(last);
    const done = advanceMaze(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 5 mazes.");
    const again = advanceMaze(done);
    expect(again.levelIndex).toBe(0);
    expect(again.score).toBe(0);
  });

  it("pauses and ignores a step while paused", () => {
    const paused = step(createMaze(), { pause: true });
    expect(paused.phase).toBe("paused");
    const moved = step(paused, { dx: 1 }, 50);
    expect(moved.x).toBe(paused.x);
    expect(step(paused, { pause: true }).phase).toBe("playing");
  });
});
