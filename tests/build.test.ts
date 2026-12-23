import { describe, expect, it } from "vitest";
import { BUILD_LEVELS, advanceBuild, blankBuildInput, createBuild, pieceAt, slotAt, tickBuild, type BuildState } from "../src/build/sim";

function step(state: BuildState, input: Partial<ReturnType<typeof blankBuildInput>> = {}, ms = 16): BuildState {
  return tickBuild(state, { ...blankBuildInput(), ...input }, ms);
}

describe("build pup", () => {
  it("has five builds, and later builds need more pieces", () => {
    expect(BUILD_LEVELS).toHaveLength(5);
    expect(BUILD_LEVELS.map((level) => level.name)).toEqual(["Pup House", "River Bridge", "Lookout", "Slide Ramp", "Big Tower"]);
    for (let i = 1; i < BUILD_LEVELS.length; i += 1) {
      expect(BUILD_LEVELS[i].pieces.length).toBeGreaterThan(BUILD_LEVELS[i - 1].pieces.length);
    }
  });

  it("places a matching piece and keeps the score on the wrong spot", () => {
    let state = createBuild();
    const piece = state.pieces[0];
    const slot = state.slots.find((item) => item.kind === piece.kind)!;
    const other = state.slots.find((item) => item.kind !== piece.kind)!;
    state = step(state, { tapX: piece.x, tapY: piece.y });
    expect(state.held).toBe(piece.id);
    state = step(state, { tapX: other.x, tapY: other.y });
    expect(state.toast).toBe("Try that spot.");
    expect(state.score).toBe(0);
    expect(state.slots.find((item) => item.id === other.id)?.filled).toBe(false);

    state = step(state, { tapX: piece.x, tapY: piece.y });
    state = step(state, { tapX: slot.x, tapY: slot.y });
    expect(state.pieces[0].placed).toBe(true);
    expect(state.score).toBe(20);
    expect(pieceAt(piece.x, piece.y, state.pieces)).toBeNull();
    expect(slotAt(slot.x, slot.y, state.slots)?.filled).toBe(true);
  });

  it("finishes a build, carries the score, and deals a new game after the last build", () => {
    let state = createBuild(0, 40);
    state = {
      ...state,
      pieces: state.pieces.map((piece) => ({ ...piece, placed: true })),
      slots: state.slots.map((slot) => ({ ...slot, filled: true })),
    };
    state = step(state);
    expect(state.phase).toBe("clear");
    expect(state.toast).toBe("Build done!");
    const next = advanceBuild(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(40);

    let last = createBuild(4, 90);
    last = {
      ...last,
      pieces: last.pieces.map((piece) => ({ ...piece, placed: true })),
      slots: last.slots.map((slot) => ({ ...slot, filled: true })),
    };
    last = step(last);
    const done = advanceBuild(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 5 builds.");
    const again = advanceBuild(done);
    expect(again.levelIndex).toBe(0);
    expect(again.score).toBe(0);
  });

  it("pauses and ignores a tap while paused", () => {
    const paused = step(createBuild(), { pause: true });
    const piece = paused.pieces[0];
    const tapped = step(paused, { tapX: piece.x, tapY: piece.y });
    expect(tapped.held).toBeNull();
    expect(step(paused, { pause: true }).phase).toBe("playing");
  });
});
