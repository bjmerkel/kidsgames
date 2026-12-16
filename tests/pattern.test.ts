import { describe, expect, it } from "vitest";
import { CHOICE_BOXES, dealChristmas, dealPattern, expectedNext, PAUSE_BOX, pauseAt, choiceAt, sameBead } from "../src/pattern/levels";
import { advancePattern, blankPatternInput, createPattern, startPattern, tickPattern, type PatternState } from "../src/pattern/sim";

function wait(state: PatternState, ms: number): PatternState {
  let next = state;
  let left = ms;
  while (left > 0) {
    const step = Math.min(16, left);
    next = tickPattern(next, blankPatternInput(), step);
    left -= step;
  }
  return next;
}

describe("pattern pals", () => {
  it("deals 25 rows, keeps the easy ones first, and changes the pictures", () => {
    const first = dealPattern(1);
    const again = dealPattern(1);
    const other = dealPattern(2);
    expect(first).toHaveLength(25);
    expect(again).toEqual(first);
    expect(JSON.stringify(other)).not.toBe(JSON.stringify(first));
    expect(first.map((level) => level.focus)).toEqual([
      "color", "color", "color", "color", "color",
      "shape", "shape", "shape", "shape", "shape",
      "pair", "pair", "pair", "pair", "pair",
      "three", "three", "three", "three", "three",
      "size", "size", "size", "size", "size",
    ]);
    expect(new Set(first.map((level) => level.name)).size).toBe(25);
    expect(first.slice(0, 5).map((level) => level.name).join()).not.toBe(other.slice(0, 5).map((level) => level.name).join());
    for (const level of first) {
      expect(level.blurb.length).toBeGreaterThan(0);
      expect(level.blurb.length).toBeLessThan(32);
      expect(level.rounds).toHaveLength(4);
      for (const round of level.rounds) {
        expect(round.beads.length).toBeGreaterThanOrEqual(4);
        expect(round.choices).toHaveLength(3);
        const answer = expectedNext(round);
        expect(sameBead(round.choices[round.answer], answer)).toBe(true);
        expect(round.choices.filter((choice) => sameBead(choice, answer))).toHaveLength(1);
        const keys = new Set(round.choices.map((choice) => `${choice.shape}-${choice.color}-${choice.big}`));
        expect(keys.size).toBe(3);
      }
    }
  });

  it("keeps a miss on the same picture and scores a clean pick higher", () => {
    const start = createPattern(0);
    const opening = start.levels[0].rounds[0];
    const wrong = tickPattern(start, { choice: (opening.answer + 1) % 3, pause: false, confirm: false }, 16);
    expect(wrong.roundIndex).toBe(0);
    expect(wrong.score).toBe(0);
    expect(wrong.toast).toBe("Look again.");
    expect(wrong.misses).toBe(1);

    const ready = wait(wrong, 300);
    const fixed = tickPattern(ready, { choice: opening.answer, pause: false, confirm: false }, 16);
    expect(fixed.roundIndex).toBe(0);
    expect(fixed.score).toBe(50);
    expect(fixed.toast).toBe("Yes!");
    expect(wait(fixed, 500).roundIndex).toBe(1);

    const fresh = tickPattern(start, { choice: opening.answer, pause: false, confirm: false }, 16);
    expect(fresh.score).toBe(100);
    expect(start.roundIndex).toBe(0);
  });

  it("finishes a row, then all 25 rows, then deals a new game", () => {
    let state = createPattern(0);
    for (let round = 0; round < 4; round += 1) {
      const answer = state.levels[0].rounds[round].answer;
      state = wait(state, 500);
      state = tickPattern(state, { choice: answer, pause: false, confirm: false }, 16);
    }
    expect(state.phase).toBe("clear");
    expect(state.toast).toBe("You finished the row!");
    expect(state.score).toBe(400);

    const next = advancePattern(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(400);
    expect(next.phase).toBe("playing");
    expect(next.levels).toBe(state.levels);

    let last = createPattern(24, 1000);
    for (let round = 0; round < 4; round += 1) {
      last = wait(last, 500);
      last = tickPattern(last, { choice: last.levels[24].rounds[round].answer, pause: false, confirm: false }, 16);
    }
    const done = advancePattern(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 25 rows.");
    const again = advancePattern(done);
    expect(again.levelIndex).toBe(0);
    expect(again.score).toBe(0);
    expect(again.levels).toHaveLength(25);
  });

  it("pauses and finds the three big pictures", () => {
    const paused = tickPattern(createPattern(0), { choice: null, pause: true, confirm: false }, 16);
    expect(paused.phase).toBe("paused");
    expect(tickPattern(paused, { choice: 0, pause: false, confirm: false }, 16).roundIndex).toBe(0);
    const playing = tickPattern(paused, { choice: null, pause: true, confirm: false }, 16);
    expect(playing.phase).toBe("playing");

    CHOICE_BOXES.forEach((box, index) => {
      expect(choiceAt(box.x + box.w / 2, box.y + box.h / 2)).toBe(index);
    });
    expect(choiceAt(240, 120)).toBeNull();
    expect(pauseAt(PAUSE_BOX.x + 10, PAUSE_BOX.y + 10)).toBe(true);
    expect(choiceAt(PAUSE_BOX.x + 10, PAUSE_BOX.y + 10)).toBeNull();
  });

  it("deals 10 Christmas rows, easy ones first, with holiday pictures", () => {
    const first = dealChristmas(1);
    const again = dealChristmas(1);
    const other = dealChristmas(2);
    expect(first).toHaveLength(10);
    expect(again).toEqual(first);
    expect(JSON.stringify(other)).not.toBe(JSON.stringify(first));
    expect(first.map((level) => level.focus)).toEqual([
      "color", "color",
      "shape", "shape",
      "pair", "pair",
      "three", "three",
      "size", "size",
    ]);
    expect(new Set(first.map((level) => level.name)).size).toBe(10);
    expect(first.every((level) => level.theme === "christmas")).toBe(true);
    const holiday = new Set(["bauble", "gift", "tree", "snowflake", "star"]);
    const colors = new Set(["red", "green", "gold", "snow"]);
    for (const level of first) {
      expect(level.blurb.length).toBeGreaterThan(0);
      expect(level.blurb.length).toBeLessThan(32);
      expect(level.rounds).toHaveLength(4);
      for (const round of level.rounds) {
        const pictures = [...round.beads, ...round.choices];
        expect(pictures.every((item) => holiday.has(item.shape) && colors.has(item.color))).toBe(true);
        const answer = expectedNext(round);
        expect(sameBead(round.choices[round.answer], answer)).toBe(true);
        expect(round.choices.filter((choice) => sameBead(choice, answer))).toHaveLength(1);
      }
    }
  });

  it("keeps a Christmas game on 10 rows when you play again", () => {
    const start = startPattern(4, true);
    expect(start.christmas).toBe(true);
    expect(start.levels).toHaveLength(10);
    let last = createPattern(9, 500, start.levels, true);
    for (let round = 0; round < 4; round += 1) {
      last = wait(last, 500);
      last = tickPattern(last, { choice: last.levels[9].rounds[round].answer, pause: false, confirm: false }, 16);
    }
    const done = advancePattern(last);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You finished all 10 rows.");
    const again = advancePattern(done);
    expect(again.christmas).toBe(true);
    expect(again.levelIndex).toBe(0);
    expect(again.score).toBe(0);
    expect(again.levels).toHaveLength(10);
    expect(again.levels.every((level) => level.theme === "christmas")).toBe(true);
  });
});
