import { describe, expect, it } from "vitest";
import { SONG_LEVELS, advanceSong, blankSongInput, createSong, partAt, tickSong, type SongState } from "../src/song/sim";

function step(state: SongState, input: Partial<ReturnType<typeof blankSongInput>> = {}, ms = 16): SongState {
  return tickSong(state, { ...blankSongInput(), ...input }, ms);
}

describe("body song", () => {
  it("starts on the first part and gets longer across five songs", () => {
    expect(SONG_LEVELS).toHaveLength(5);
    expect(SONG_LEVELS.map((level) => level.name)).toEqual(["First Song", "Knees Again", "Face Song", "Whole Song", "Quick Song"]);
    for (let i = 1; i < 4; i += 1) {
      expect(SONG_LEVELS[i].steps.length).toBeGreaterThan(SONG_LEVELS[i - 1].steps.length);
    }
    expect(SONG_LEVELS[4].steps).toEqual(SONG_LEVELS[3].steps);
    expect(SONG_LEVELS[4].beatMs).toBeGreaterThan(0);
    expect(SONG_LEVELS[3].beatMs).toBe(0);
    const state = createSong();
    expect(state.step).toBe(0);
    expect(state.part).toBe("head");
    expect(state.score).toBe(0);
  });

  it("scores a matching tap and keeps the same part on a miss", () => {
    let state = createSong();
    state = step(state, { part: "shoulders" });
    expect(state.part).toBe("head");
    expect(state.score).toBe(0);
    expect(state.toast).toBe("Tap Head.");

    state = step(state, { part: "head" });
    expect(state.part).toBe("shoulders");
    expect(state.score).toBe(10);

    const shoulder = partAt(150, 290);
    const otherShoulder = partAt(330, 290);
    expect(shoulder).toBe("shoulders");
    expect(otherShoulder).toBe("shoulders");
    expect(partAt(240, 188)).toBe("eyes");
    expect(partAt(240, 188, "head")).toBe("head");
    expect(partAt(240, 188, "eyes")).toBe("eyes");
    expect(partAt(240, 150)).toBe("head");
  });

  it("finishes the song, keeps the score, and opens the next song", () => {
    let state = createSong(0, 20);
    const steps = SONG_LEVELS[0].steps;
    for (const part of steps) state = step(state, { part });
    expect(state.phase).toBe("clear");
    expect(state.score).toBe(20 + steps.length * 10 + 100);
    const next = advanceSong(state);
    expect(next.levelIndex).toBe(1);
    expect(next.score).toBe(state.score);
    expect(next.part).toBe(SONG_LEVELS[1].steps[0]);
  });

  it("moves on when the quick song beat runs out and still finishes", () => {
    let state = createSong(4, 40);
    const beat = SONG_LEVELS[4].beatMs;
    state = step(state, {}, beat + 20);
    expect(state.part).toBe(SONG_LEVELS[4].steps[1]);
    expect(state.score).toBe(40);

    while (state.phase === "playing") state = step(state, { part: state.part });
    expect(state.phase).toBe("clear");
    const done = advanceSong(state);
    expect(done.phase).toBe("done");
    expect(done.toast).toBe("You sang all 5 songs.");
    expect(advanceSong(done).score).toBe(0);
  });

  it("pauses without taking a tap", () => {
    const paused = step(createSong(), { pause: true });
    const tapped = step(paused, { part: "head" });
    expect(tapped.phase).toBe("paused");
    expect(tapped.score).toBe(0);
    expect(step(paused, { pause: true }).phase).toBe("playing");
  });
});
