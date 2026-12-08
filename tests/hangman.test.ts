import { describe, expect, it } from "vitest";
import {
  DIFFICULTIES,
  HANGMAN_KEYS,
  HANGMAN_TABS,
  HINT_BOX,
  PAUSE_BOX,
  WORD_BANK,
  dealWords,
  hitHangman,
  type Difficulty,
} from "../src/hangman/words";
import {
  MAX_MISSES,
  ROUND_WORDS,
  advanceHangman,
  blankHangmanInput,
  createHangman,
  startHangman,
  tickHangman,
  type HangmanState,
} from "../src/hangman/sim";

function guess(state: HangmanState, letter: string): HangmanState {
  return tickHangman(state, { ...blankHangmanInput(), letter }, 16);
}

function tap(state: HangmanState, x: number, y: number): HangmanState {
  return tickHangman(state, { ...blankHangmanInput(), x, y }, 16);
}

describe("hangman", () => {
  it("has grade-leveled word banks for 4th, 5th, and 6th grade", () => {
    expect(DIFFICULTIES.map((item) => ({ id: item.id, label: item.label, grade: item.grade }))).toEqual([
      { id: "easy", label: "Easy", grade: "4th grade" },
      { id: "medium", label: "Medium", grade: "5th grade" },
      { id: "hard", label: "Hard", grade: "6th grade" },
    ]);

    const seen = new Set<string>();
    const avgLen: Record<Difficulty, number> = { easy: 0, medium: 0, hard: 0 };
    for (const diff of ["easy", "medium", "hard"] as const) {
      const list = WORD_BANK[diff];
      expect(list.length).toBeGreaterThanOrEqual(15);
      let total = 0;
      for (const entry of list) {
        expect(entry.word).toMatch(/^[A-Z]{5,10}$/);
        expect(entry.topic.length).toBeGreaterThan(0);
        expect(entry.clue.length).toBeGreaterThan(0);
        expect(seen.has(entry.word)).toBe(false);
        seen.add(entry.word);
        total += entry.word.length;
      }
      avgLen[diff] = total / list.length;
    }
    expect(avgLen.easy).toBeLessThan(avgLen.medium);
    expect(avgLen.medium).toBeLessThan(avgLen.hard);

    const dealA = dealWords("easy", 7);
    const dealB = dealWords("easy", 99);
    expect(dealA).toHaveLength(ROUND_WORDS);
    expect(new Set(dealA.map((item) => item.word)).size).toBe(ROUND_WORDS);
    expect(dealA.map((item) => item.word)).not.toEqual(dealB.map((item) => item.word));
  });

  it("keeps all tabs, buttons, and A-Z keys inside 480x720 without overlap", () => {
    const letters = HANGMAN_KEYS.map((key) => key.letter).join("");
    expect(letters).toBe("ABCDEFGHIJKLMNOPQRSTUVWXYZ");

    const all = [
      HINT_BOX,
      PAUSE_BOX,
      ...HANGMAN_TABS,
      ...HANGMAN_KEYS,
    ];
    for (let i = 0; i < all.length; i += 1) {
      const a = all[i];
      expect(a.x).toBeGreaterThanOrEqual(0);
      expect(a.y).toBeGreaterThanOrEqual(0);
      expect(a.x + a.w).toBeLessThanOrEqual(480);
      expect(a.y + a.h).toBeLessThanOrEqual(720);
      for (let j = i + 1; j < all.length; j += 1) {
        const b = all[j];
        const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
        expect(apart).toBe(true);
      }
    }

    const firstKey = HANGMAN_KEYS[0];
    expect(hitHangman(firstKey.x + 10, firstKey.y + 10)).toEqual({ kind: "letter", letter: "A" });
    const mediumTab = HANGMAN_TABS.find((tab) => tab.id === "medium");
    if (!mediumTab) throw new Error("missing medium tab");
    expect(hitHangman(mediumTab.x + 10, mediumTab.y + 10)).toEqual({ kind: "difficulty", difficulty: "medium" });
    expect(hitHangman(HINT_BOX.x + 10, HINT_BOX.y + 10)).toEqual({ kind: "hint" });
    expect(hitHangman(PAUSE_BOX.x + 10, PAUSE_BOX.y + 10)).toEqual({ kind: "pause" });
  });

  it("reveals right letters, counts misses, and ignores repeated letters", () => {
    let state = createHangman("easy", 1);
    const word = state.words[0].word;
    const hitLetter = word[0];
    const missLetter = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").find((ch) => !word.includes(ch));
    if (!missLetter) throw new Error("no missing letter");

    state = guess(state, hitLetter.toLowerCase());
    expect(state.guessed).toContain(hitLetter);
    expect(state.misses).toBe(0);

    const beforeRepeat = state.misses;
    state = guess(state, hitLetter);
    expect(state.misses).toBe(beforeRepeat);

    state = guess(state, missLetter);
    expect(state.guessed).toContain(missLetter);
    expect(state.misses).toBe(1);

    state = guess(state, missLetter);
    expect(state.misses).toBe(1);
  });

  it("solves a word, scores remaining tries, and advances through all 5 words", () => {
    let state = createHangman("medium", 3);
    expect(state.difficulty).toBe("medium");
    for (let index = 0; index < ROUND_WORDS; index += 1) {
      const word = state.words[state.wordIndex].word;
      const unique = [...new Set(word.split(""))];
      for (const ch of unique) {
        if (state.phase !== "playing") break;
        state = guess(state, ch);
      }
      expect(state.phase).toBe("clear");
      expect(state.solved).toBe(index + 1);
      state = advanceHangman(state);
    }
    expect(state.phase).toBe("done");
    expect(state.score).toBe(ROUND_WORDS * (100 + MAX_MISSES * 15));

    const again = advanceHangman(state);
    expect(again.phase).toBe("playing");
    expect(again.difficulty).toBe("medium");
    expect(again.wordIndex).toBe(0);
    expect(again.score).toBe(0);
  });

  it("ends a word on 6 misses, reveals it, and still lets you move on", () => {
    let state = createHangman("hard", 5);
    const word = state.words[0].word;
    const wrong = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").filter((ch) => !word.includes(ch));
    for (let i = 0; i < MAX_MISSES; i += 1) {
      state = guess(state, wrong[i]);
    }
    expect(state.misses).toBe(MAX_MISSES);
    expect(state.phase).toBe("miss");
    expect(state.toast).toContain(word);
    expect(state.score).toBe(0);

    const next = advanceHangman(state);
    expect(next.phase).toBe("playing");
    expect(next.wordIndex).toBe(1);
    expect(next.misses).toBe(0);
  });

  it("lets you use one hint per word and switch difficulty tabs", () => {
    let state = startHangman("easy", 11);
    state = tap(state, HINT_BOX.x + 10, HINT_BOX.y + 10);
    expect(state.hintUsed).toBe(true);
    expect(state.guessed).toHaveLength(1);
    expect(state.words[0].word).toContain(state.guessed[0]);

    const afterFirstHint = [...state.guessed];
    state = tap(state, HINT_BOX.x + 10, HINT_BOX.y + 10);
    expect(state.guessed).toEqual(afterFirstHint);

    const hardTab = HANGMAN_TABS.find((tab) => tab.id === "hard");
    if (!hardTab) throw new Error("missing hard tab");
    state = tap(state, hardTab.x + 10, hardTab.y + 10);
    expect(state.difficulty).toBe("hard");
    expect(state.wordIndex).toBe(0);
    expect(state.score).toBe(0);
    expect(state.guessed).toHaveLength(0);
  });

  it("pauses and ignores letter input while paused", () => {
    let state = createHangman("easy", 2);
    state = tickHangman(state, { ...blankHangmanInput(), pause: true }, 16);
    expect(state.phase).toBe("paused");
    state = guess(state, "A");
    expect(state.guessed).toHaveLength(0);
    state = tickHangman(state, { ...blankHangmanInput(), pause: true }, 16);
    expect(state.phase).toBe("playing");
  });
});
