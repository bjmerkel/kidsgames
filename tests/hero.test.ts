import { describe, expect, it } from "vitest";
import { HERO_LEVELS, advanceHero, blankHeroInput, createHero, tickHero, type HeroState } from "../src/hero/sim";

function step(state: HeroState, input: Partial<ReturnType<typeof blankHeroInput>> = {}, ms = 16): HeroState {
  return tickHero(state, { ...blankHeroInput(), ...input }, ms);
}

function run(state: HeroState, ms: number, input: Partial<ReturnType<typeof blankHeroInput>> = {}): HeroState {
  let next = state;
  for (let elapsed = 0; elapsed < ms; elapsed += 16) next = step(next, input, 16);
  return next;
}

describe("note hero", () => {
  it("has ten songs, and later songs are faster with more notes", () => {
    expect(HERO_LEVELS).toHaveLength(10);
    expect(HERO_LEVELS.map((level) => level.name)).toEqual([
      "First Notes",
      "Two Beats",
      "Third String",
      "Faster Frets",
      "Four Colors",
      "Steady Beat",
      "Quick Hands",
      "Busy Song",
      "Star Solo",
      "Final Concert",
    ]);
    for (let i = 1; i < HERO_LEVELS.length; i += 1) {
      expect(HERO_LEVELS[i].speed).toBeGreaterThan(HERO_LEVELS[i - 1].speed);
      expect(HERO_LEVELS[i].notes.length).toBeGreaterThan(HERO_LEVELS[i - 1].notes.length);
      expect(HERO_LEVELS[i].lanes).toBeGreaterThanOrEqual(HERO_LEVELS[i - 1].lanes);
    }
    expect(HERO_LEVELS[0].lanes).toBe(2);
    expect(HERO_LEVELS[9].lanes).toBe(4);
  });

  it("scores when the matching lane is tapped as a note reaches the line", () => {
    let state = createHero();
    const note = state.notes[0];
    const travel = (state.hitY - note.y) / HERO_LEVELS[0].speed;
    state = run(state, Math.round(travel * 1000) - 16);
    state = step(state, { lanes: [true, false, false, false] });
    expect(state.notes[0].hit).toBe(true);
    expect(state.score).toBe(10);
    expect(state.toast).toBe("Nice!");
  });

  it("lets a missed note pass and keeps the score", () => {
    let state = createHero(0, 30);
    state = run(state, 8000);
    expect(state.notes[0].missed).toBe(true);
    expect(state.score).toBe(30);
  });

  it("finishes a song, carries the score, and deals a new game after the last song", () => {
    let state = createHero(0, 40);
    state = { ...state, notes: state.notes.map((note) => ({ ...note, hit: true })) };
    state = step(state);
    expect(state.phase).toBe("clear");
    expect(state.toast).toBe("Song done!");
    const next = advanceHero(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(40);

    let last = createHero(9, 90);
    last = { ...last, notes: last.notes.map((note) => ({ ...note, hit: true })) };
    last = step(last);
    const done = advanceHero(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 10 songs.");
    const again = advanceHero(done);
    expect(again.levelIndex).toBe(0);
    expect(again.score).toBe(0);
  });

  it("pauses and ignores a tap while paused", () => {
    const paused = step(createHero(), { pause: true });
    expect(paused.phase).toBe("paused");
    const tapped = step(paused, { lanes: [true, false, false, false] });
    expect(tapped.score).toBe(paused.score);
    expect(step(paused, { pause: true }).phase).toBe("playing");
  });
});
