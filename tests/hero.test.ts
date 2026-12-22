import { describe, expect, it } from "vitest";
import { HERO_LEVELS, advanceHero, blankHeroInput, createHero, laneAt, tickHero, type HeroState } from "../src/hero/sim";

function step(state: HeroState, input: Partial<ReturnType<typeof blankHeroInput>> = {}, ms = 16): HeroState {
  return tickHero(state, { ...blankHeroInput(), ...input }, ms);
}

function run(state: HeroState, ms: number, input: Partial<ReturnType<typeof blankHeroInput>> = {}): HeroState {
  let next = state;
  for (let elapsed = 0; elapsed < ms; elapsed += 16) next = step(next, input, 16);
  return next;
}

describe("note hero", () => {
  it("has fifteen songs, and later songs are faster with more notes", () => {
    expect(HERO_LEVELS).toHaveLength(15);
    expect(HERO_LEVELS.map((level) => level.name)).toEqual([
      "First Notes",
      "Two Beats",
      "Third String",
      "Faster Frets",
      "Four Colors",
      "Steady Beat",
      "Hold the Note",
      "Two at Once",
      "Quick Hands",
      "Busy Song",
      "Star Solo",
      "Bright Stage",
      "Night Concert",
      "Encore",
      "Final Concert",
    ]);
    for (let i = 1; i < HERO_LEVELS.length; i += 1) {
      expect(HERO_LEVELS[i].speed).toBeGreaterThan(HERO_LEVELS[i - 1].speed);
      expect(HERO_LEVELS[i].notes.length).toBeGreaterThan(HERO_LEVELS[i - 1].notes.length);
      expect(HERO_LEVELS[i].lanes).toBeGreaterThanOrEqual(HERO_LEVELS[i - 1].lanes);
    }
    expect(HERO_LEVELS[0].lanes).toBe(2);
    expect(HERO_LEVELS[14].lanes).toBe(4);
    expect(HERO_LEVELS.some((level) => level.notes.some((note) => (note.holdMs ?? 0) > 0))).toBe(true);
    expect(HERO_LEVELS.some((level) => level.notes.some((note, index, notes) => notes.some((other, otherIndex) => otherIndex !== index && other.atMs === note.atMs && other.lane !== note.lane)))).toBe(true);
  });

  it("lets a finger tap a lane anywhere on the highway", () => {
    expect(laneAt(80, 280, 2)).toBe(0);
    expect(laneAt(300, 280, 2)).toBe(1);
    expect(laneAt(80, 640, 2)).toBe(0);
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

    let last = createHero(14, 90);
    last = { ...last, notes: last.notes.map((note) => ({ ...note, hit: true })) };
    last = step(last);
    const done = advanceHero(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 15 songs.");
    const again = advanceHero(done);
    expect(again.levelIndex).toBe(0);
    expect(again.score).toBe(0);
  });

  it("hits both notes of a chord and scores a held note", () => {
    const chordLevel = HERO_LEVELS.findIndex((level) => level.notes.some((note, index, notes) => notes.some((other, otherIndex) => otherIndex !== index && other.atMs === note.atMs)));
    let chord = createHero(chordLevel);
    const first = chord.notes.find((note) => chord.notes.some((other) => other.id !== note.id && other.y === note.y && other.lane !== note.lane));
    const second = chord.notes.find((note) => first && note.id !== first.id && note.y === first.y && note.lane !== first.lane);
    expect(first && second).toBeTruthy();
    chord = {
      ...chord,
      notes: chord.notes.map((note) => (note.id === first?.id || note.id === second?.id ? { ...note, y: chord.hitY } : note)),
    };
    const lanes = [false, false, false, false];
    lanes[first!.lane] = true;
    lanes[second!.lane] = true;
    chord = step(chord, { lanes });
    expect(chord.notes.find((note) => note.id === first!.id)?.hit).toBe(true);
    expect(chord.notes.find((note) => note.id === second!.id)?.hit).toBe(true);
    expect(chord.score).toBe(20);

    const holdLevel = HERO_LEVELS.findIndex((level) => level.notes.some((note) => (note.holdMs ?? 0) > 0));
    let hold = createHero(holdLevel);
    const heldNote = hold.notes.find((note) => (note.holdMs ?? 0) > 0)!;
    hold = { ...hold, notes: hold.notes.map((note) => (note.id === heldNote.id ? { ...note, y: hold.hitY } : note)) };
    const holdLanes = [false, false, false, false];
    holdLanes[heldNote.lane] = true;
    hold = step(hold, { lanes: holdLanes });
    expect(hold.notes.find((note) => note.id === heldNote.id)?.hit).toBe(true);
    const afterHit = hold.score;
    hold = run(hold, 240, { lanes: holdLanes });
    expect(hold.score).toBeGreaterThan(afterHit);
  });

  it("pauses and ignores a tap while paused", () => {
    const paused = step(createHero(), { pause: true });
    expect(paused.phase).toBe("paused");
    const tapped = step(paused, { lanes: [true, false, false, false] });
    expect(tapped.score).toBe(paused.score);
    expect(step(paused, { pause: true }).phase).toBe("playing");
  });
});
