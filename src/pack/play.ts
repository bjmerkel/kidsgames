import { STEP_MS } from "../game/constants";
import { slideDirection } from "../game/touchpad";
import { drawBay } from "../bay/draw";
import { BAY_LEVELS, advanceBay, blankBayInput, createBay, tickBay, type BayState } from "../bay/sim";
import { drawDig } from "../dig/draw";
import { DIG_LEVELS, advanceDig, blankDigInput, createDig, tickDig, type DigState } from "../dig/sim";
import { drawFix } from "../fix/draw";
import { FIX_LEVELS, advanceFix, blankFixInput, createFix, tickFix, toolAt, type FixState } from "../fix/sim";
import { SPRAY_BOX, drawHose } from "../hose/draw";
import { HOSE_LEVELS, advanceHose, blankHoseInput, createHose, tickHose, type HoseState } from "../hose/sim";
import { drawSky } from "../sky/draw";
import { SKY_LEVELS, advanceSky, blankSkyInput, createSky, tickSky, type SkyState } from "../sky/sim";
import { drawBuild } from "../build/draw";
import { BUILD_LEVELS, advanceBuild, blankBuildInput, createBuild, tickBuild, type BuildState } from "../build/sim";
import { cardAt, drawAt, drawCards } from "../cards/draw";
import { CARD_LEVELS, advanceCards, blankCardInput, createCards, tickCards, type CardState } from "../cards/sim";
import { cellAt, drawTic } from "../tic/draw";
import { TIC_LEVELS, advanceTic, blankTicInput, createTic, tickTic, type TicState } from "../tic/sim";
import { drawJar, pushAt } from "../jar/draw";
import { JAR_LEVELS, advanceJar, blankJarInput, createJar, tickJar, type JarState } from "../jar/sim";
import { drawSong } from "../song/draw";
import { KEY_PARTS, SONG_LEVELS, advanceSong, blankSongInput, createSong, partAt, tickSong, type BodyPart, type SongState } from "../song/sim";
import { inside, pauseAt } from "./hud";

export type PackMode = "sky" | "hose" | "dig" | "bay" | "fix" | "build" | "cards" | "tic" | "jar" | "song";

const PACK_MODES: PackMode[] = ["sky", "hose", "dig", "bay", "fix", "build", "cards", "tic", "jar", "song"];

const TITLES: Record<PackMode, string> = {
  sky: "Sky Pup",
  hose: "Hose Pup",
  dig: "Dig Pup",
  bay: "Bay Pup",
  fix: "Fix Pup",
  build: "Build Pup",
  cards: "Color Cards",
  tic: "Tic Tac Toe",
  jar: "Melon Jar",
  song: "Body Song",
};

type Finger = { x0: number; y0: number; x: number; y: number };

function canvasOf(id: string): { surface: HTMLCanvasElement; gfx: CanvasRenderingContext2D; stage: HTMLElement | null } {
  const surface = document.querySelector<HTMLCanvasElement>(`#${id}-canvas`);
  if (!surface) throw new Error(`missing ${id} canvas`);
  const gfx = surface.getContext("2d");
  if (!gfx) throw new Error(`missing ${id} context`);
  return { surface, gfx, stage: document.querySelector<HTMLElement>(`#${id}-stage`) };
}

function point(surface: HTMLCanvasElement, event: PointerEvent): { x: number; y: number } {
  const rect = surface.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) * surface.width) / rect.width,
    y: ((event.clientY - rect.top) * surface.height) / rect.height,
  };
}

export function isPackMode(mode: string): mode is PackMode {
  return mode === "sky" || mode === "hose" || mode === "dig" || mode === "bay" || mode === "fix" || mode === "build" || mode === "cards" || mode === "tic" || mode === "jar" || mode === "song";
}

export function packTitle(mode: PackMode): string {
  return TITLES[mode];
}

export function mountPack(showMenu: () => void): {
  hide: () => void;
  open: (mode: PackMode) => void;
  fit: (fitBox: (box: HTMLElement | null, target: HTMLElement) => void) => void;
  frame: (mode: PackMode, delta: number) => void;
  keydown: (mode: PackMode, event: KeyboardEvent) => void;
  keyup: (event: KeyboardEvent) => void;
} {
  const sky = canvasOf("sky");
  const hose = canvasOf("hose");
  const dig = canvasOf("dig");
  const bay = canvasOf("bay");
  const fix = canvasOf("fix");
  const build = canvasOf("build");
  const cards = canvasOf("cards");
  const tic = canvasOf("tic");
  const jar = canvasOf("jar");
  const song = canvasOf("song");
  const boards = { sky, hose, dig, bay, fix, build, cards, tic, jar, song };

  let skyState: SkyState | null = null;
  let hoseState: HoseState | null = null;
  let digState: DigState | null = null;
  let bayState: BayState | null = null;
  let fixState: FixState | null = null;
  let buildState: BuildState | null = null;
  let cardState: CardState | null = null;
  let ticState: TicState | null = null;
  let jarState: JarState | null = null;
  let songState: SongState | null = null;
  let acc = 0;
  const keys = { up: false, down: false, left: false, right: false };
  let pause = false;
  let confirm = false;
  let spray = false;
  let digTap: { x: number; y: number } | null = null;
  let fixPick: ReturnType<typeof toolAt> = null;
  let buildTap: { x: number; y: number } | null = null;
  let cardPlay: string | null = null;
  let cardDraw = false;
  let ticCell: number | null = null;
  let jarAim: number | null = null;
  let jarDrop = false;
  let jarPush: -1 | 0 | 1 = 0;
  let jarHeld = false;
  let songPart: BodyPart | null = null;
  let songSaid = "";
  let hoseAim: { x: number; y: number } | null = null;
  const fingers = new Map<number, Finger>();

  function section(mode: PackMode): HTMLElement | null {
    return document.querySelector<HTMLElement>(`#${mode}`);
  }

  function chrome(mode: PackMode, phase: string, levelIndex: number, last: number, label: string): void {
    const heading = document.querySelector<HTMLElement>(`#${mode}-heading`);
    const pad = document.querySelector<HTMLElement>(`#${mode}-pad`);
    const next = document.querySelector<HTMLButtonElement>(`#${mode}-next`);
    if (heading) heading.textContent = phase === "done" ? TITLES[mode] : `${levelIndex + 1}. ${label}`;
    const live = phase === "playing" || phase === "paused";
    if (pad) pad.hidden = live;
    if (next) {
      next.hidden = live;
      next.textContent = phase === "done" ? "Play again" : phase === "retry" ? "Try again" : levelIndex >= last ? "The last one" : "Next";
    }
  }

  function slide(): { dx: number; dy: number } {
    for (const finger of fingers.values()) {
      const dir = slideDirection(finger.x0, finger.y0, finger.x, finger.y);
      if (dir.dx || dir.dy) return dir;
    }
    return { dx: 0, dy: 0 };
  }

  function drive(): { dx: number; dy: number } {
    const dir = slide();
    return {
      dx: (keys.right || dir.dx > 0 ? 1 : 0) - (keys.left || dir.dx < 0 ? 1 : 0),
      dy: (keys.down || dir.dy > 0 ? 1 : 0) - (keys.up || dir.dy < 0 ? 1 : 0),
    };
  }

  function bind(mode: PackMode): void {
    const board = boards[mode];
    document.querySelector(`#${mode}-games`)?.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      showMenu();
    });
    document.querySelector(`#${mode}-next`)?.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      advance(mode);
    });
    board.surface.addEventListener("pointerdown", (event) => {
      const at = point(board.surface, event);
      fingers.set(event.pointerId, { x0: at.x, y0: at.y, x: at.x, y: at.y });
      if (mode === "sky" && skyState) tapSky(at.x, at.y);
      if (mode === "hose" && hoseState) tapHose(at.x, at.y);
      if (mode === "dig" && digState) tapDig(at.x, at.y);
      if (mode === "bay" && bayState) tapBay(at.x, at.y);
      if (mode === "fix" && fixState) tapFix(at.x, at.y);
      if (mode === "build" && buildState) tapBuild(at.x, at.y);
      if (mode === "cards" && cardState) tapCards(at.x, at.y);
      if (mode === "tic" && ticState) tapTic(at.x, at.y);
      if (mode === "jar" && jarState) tapJar(at.x, at.y);
      if (mode === "song" && songState) tapSong(at.x, at.y);
    });
    board.surface.addEventListener("pointermove", (event) => {
      const finger = fingers.get(event.pointerId);
      if (!finger) return;
      const at = point(board.surface, event);
      finger.x = at.x;
      finger.y = at.y;
      if (mode === "hose" && hoseState?.phase === "playing" && !pauseAt(at.x, at.y) && !inside(SPRAY_BOX, at.x, at.y)) {
        hoseAim = at;
        spray = true;
      }
      if (mode === "jar" && jarHeld && jarState?.phase === "playing") jarAim = at.x;
    });
    const end = (event: PointerEvent) => {
      fingers.delete(event.pointerId);
      if (mode === "hose") spray = false;
      if (mode === "jar" && jarHeld) {
        jarHeld = false;
        jarDrop = true;
      }
    };
    board.surface.addEventListener("pointerup", end);
    board.surface.addEventListener("pointercancel", end);
  }

  function tapSky(x: number, y: number): void {
    if (!skyState) return;
    if (skyState.phase === "clear" || skyState.phase === "done") {
      skyState = advanceSky(skyState);
      return;
    }
    if (skyState.phase === "paused" || (skyState.phase === "playing" && pauseAt(x, y))) pause = true;
  }

  function tapHose(x: number, y: number): void {
    if (!hoseState) return;
    if (hoseState.phase === "clear" || hoseState.phase === "done") {
      hoseState = advanceHose(hoseState);
      return;
    }
    if (hoseState.phase === "paused" || (hoseState.phase === "playing" && pauseAt(x, y))) {
      pause = true;
      return;
    }
    if (hoseState.phase !== "playing") return;
    hoseAim = { x, y };
    spray = true;
  }

  function tapDig(x: number, y: number): void {
    if (!digState) return;
    if (digState.phase === "clear" || digState.phase === "done") {
      digState = advanceDig(digState);
      return;
    }
    if (digState.phase === "paused" || (digState.phase === "playing" && pauseAt(x, y))) {
      pause = true;
      return;
    }
    if (digState.phase === "playing") digTap = { x, y };
  }

  function tapBay(x: number, y: number): void {
    if (!bayState) return;
    if (bayState.phase === "clear" || bayState.phase === "done") {
      bayState = advanceBay(bayState);
      return;
    }
    if (bayState.phase === "paused" || (bayState.phase === "playing" && pauseAt(x, y))) pause = true;
  }

  function tapFix(x: number, y: number): void {
    if (!fixState) return;
    if (fixState.phase === "clear" || fixState.phase === "done") {
      fixState = advanceFix(fixState);
      return;
    }
    if (fixState.phase === "paused" || (fixState.phase === "playing" && pauseAt(x, y))) {
      pause = true;
      return;
    }
    if (fixState.phase === "playing") fixPick = toolAt(x, y);
  }

  function tapBuild(x: number, y: number): void {
    if (!buildState) return;
    if (buildState.phase === "clear" || buildState.phase === "done") {
      buildState = advanceBuild(buildState);
      return;
    }
    if (buildState.phase === "paused" || (buildState.phase === "playing" && pauseAt(x, y))) {
      pause = true;
      return;
    }
    if (buildState.phase === "playing") buildTap = { x, y };
  }

  function tapCards(x: number, y: number): void {
    if (!cardState) return;
    if (cardState.phase === "clear" || cardState.phase === "retry" || cardState.phase === "done") {
      cardState = advanceCards(cardState);
      return;
    }
    if (cardState.phase === "paused" || (cardState.phase === "playing" && pauseAt(x, y))) {
      pause = true;
      return;
    }
    if (cardState.phase !== "playing") return;
    if (drawAt(x, y)) {
      cardDraw = true;
      return;
    }
    const index = cardAt(x, y, cardState.player.length);
    if (index != null) cardPlay = cardState.player[index].id;
  }

  function tapTic(x: number, y: number): void {
    if (!ticState) return;
    if (ticState.phase === "clear" || ticState.phase === "retry" || ticState.phase === "done") {
      ticState = advanceTic(ticState);
      return;
    }
    if (ticState.phase === "paused" || (ticState.phase === "playing" && pauseAt(x, y))) {
      pause = true;
      return;
    }
    if (ticState.phase !== "playing") return;
    const cell = cellAt(x, y);
    if (cell != null) ticCell = cell;
  }

  function tapJar(x: number, y: number): void {
    if (!jarState) return;
    if (jarState.phase === "clear" || jarState.phase === "retry" || jarState.phase === "done") {
      jarState = advanceJar(jarState);
      return;
    }
    if (jarState.phase === "paused" || (jarState.phase === "playing" && pauseAt(x, y))) {
      pause = true;
      return;
    }
    if (jarState.phase !== "playing") return;
    const push = pushAt(x, y);
    if (push !== 0) {
      jarPush = push;
      return;
    }
    jarHeld = true;
    jarAim = x;
  }

  function speak(text: string): void {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.9;
    synth.speak(utter);
  }

  function tapSong(x: number, y: number): void {
    if (!songState) return;
    if (songState.phase === "clear" || songState.phase === "done") {
      songState = advanceSong(songState);
      songSaid = "";
      return;
    }
    if (songState.phase === "paused" || (songState.phase === "playing" && pauseAt(x, y))) {
      pause = true;
      return;
    }
    if (songState.phase !== "playing") return;
    songPart = partAt(x, y, songState.part);
  }

  function advance(mode: PackMode): void {
    if (mode === "sky" && skyState) skyState = advanceSky(skyState);
    if (mode === "hose" && hoseState) hoseState = advanceHose(hoseState);
    if (mode === "dig" && digState) digState = advanceDig(digState);
    if (mode === "bay" && bayState) bayState = advanceBay(bayState);
    if (mode === "fix" && fixState) fixState = advanceFix(fixState);
    if (mode === "build" && buildState) buildState = advanceBuild(buildState);
    if (mode === "cards" && cardState) cardState = advanceCards(cardState);
    if (mode === "tic" && ticState) ticState = advanceTic(ticState);
    if (mode === "jar" && jarState) jarState = advanceJar(jarState);
    if (mode === "song" && songState) {
      songState = advanceSong(songState);
      songSaid = "";
    }
  }

  for (const mode of PACK_MODES) bind(mode);

  return {
    hide() {
      for (const mode of PACK_MODES) {
        const node = section(mode);
        if (node) node.hidden = true;
      }
    },
    open(mode) {
      acc = 0;
      pause = false;
      confirm = false;
      spray = false;
      digTap = null;
      fixPick = null;
      buildTap = null;
      cardPlay = null;
      cardDraw = false;
      ticCell = null;
      jarAim = null;
      jarDrop = false;
      jarPush = 0;
      jarHeld = false;
      songPart = null;
      songSaid = "";
      hoseAim = null;
      fingers.clear();
      keys.up = false;
      keys.down = false;
      keys.left = false;
      keys.right = false;
      if (mode === "sky") skyState = createSky();
      if (mode === "hose") hoseState = createHose();
      if (mode === "dig") digState = createDig();
      if (mode === "bay") bayState = createBay();
      if (mode === "fix") fixState = createFix();
      if (mode === "build") buildState = createBuild();
      if (mode === "cards") cardState = createCards();
      if (mode === "tic") ticState = createTic();
      if (mode === "jar") jarState = createJar();
      if (mode === "song") songState = createSong();
      const node = section(mode);
      if (node) node.hidden = false;
    },
    fit(fitBox) {
      for (const mode of PACK_MODES) fitBox(boards[mode].stage, boards[mode].surface);
    },
    frame(mode, delta) {
      acc += delta;
      let steps = 0;
      while (acc >= STEP_MS && steps < 5) {
        const dir = drive();
        if (mode === "sky" && skyState) {
          const input = { ...blankSkyInput(), ...dir, pause, confirm };
          if (input.confirm && (skyState.phase === "clear" || skyState.phase === "done")) skyState = advanceSky(skyState);
          else skyState = tickSky(skyState, input, STEP_MS);
        }
        if (mode === "hose" && hoseState) {
          const input = { ...blankHoseInput(), ...dir, aimX: hoseAim?.x ?? null, aimY: hoseAim?.y ?? null, spray, pause, confirm };
          if (input.confirm && (hoseState.phase === "clear" || hoseState.phase === "done")) hoseState = advanceHose(hoseState);
          else hoseState = tickHose(hoseState, input, STEP_MS);
        }
        if (mode === "dig" && digState) {
          const input = { ...blankDigInput(), tapX: digTap?.x ?? null, tapY: digTap?.y ?? null, pause, confirm };
          if (input.confirm && (digState.phase === "clear" || digState.phase === "done")) digState = advanceDig(digState);
          else digState = tickDig(digState, input, STEP_MS);
          digTap = null;
        }
        if (mode === "bay" && bayState) {
          const input = { ...blankBayInput(), ...dir, pause, confirm };
          if (input.confirm && (bayState.phase === "clear" || bayState.phase === "done")) bayState = advanceBay(bayState);
          else bayState = tickBay(bayState, input, STEP_MS);
        }
        if (mode === "fix" && fixState) {
          const input = { ...blankFixInput(), pick: fixPick, pause, confirm };
          if (input.confirm && (fixState.phase === "clear" || fixState.phase === "done")) fixState = advanceFix(fixState);
          else fixState = tickFix(fixState, input, STEP_MS);
          fixPick = null;
        }
        if (mode === "build" && buildState) {
          const input = { ...blankBuildInput(), tapX: buildTap?.x ?? null, tapY: buildTap?.y ?? null, pause, confirm };
          if (input.confirm && (buildState.phase === "clear" || buildState.phase === "done")) buildState = advanceBuild(buildState);
          else buildState = tickBuild(buildState, input, STEP_MS);
          buildTap = null;
        }
        if (mode === "cards" && cardState) {
          const input = { ...blankCardInput(), playId: cardPlay, draw: cardDraw, pause, confirm };
          if (input.confirm && (cardState.phase === "clear" || cardState.phase === "retry" || cardState.phase === "done")) cardState = advanceCards(cardState);
          else cardState = tickCards(cardState, input, STEP_MS);
          cardPlay = null;
          cardDraw = false;
        }
        if (mode === "tic" && ticState) {
          const input = { ...blankTicInput(), cell: ticCell, pause, confirm };
          if (input.confirm && (ticState.phase === "clear" || ticState.phase === "retry" || ticState.phase === "done")) ticState = advanceTic(ticState);
          else ticState = tickTic(ticState, input, STEP_MS);
          ticCell = null;
        }
        if (mode === "jar" && jarState) {
          const keyAim = jarState.aimX + ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * 8;
          const input = { ...blankJarInput(), aimX: jarAim ?? (keys.left || keys.right ? keyAim : null), drop: jarDrop, push: jarPush, pause, confirm };
          if (input.confirm && (jarState.phase === "clear" || jarState.phase === "retry" || jarState.phase === "done")) jarState = advanceJar(jarState);
          else jarState = tickJar(jarState, input, STEP_MS);
          jarDrop = false;
          jarPush = 0;
        }
        if (mode === "song" && songState) {
          const input = { ...blankSongInput(), part: songPart, pause, confirm };
          if (input.confirm && (songState.phase === "clear" || songState.phase === "done")) {
            songState = advanceSong(songState);
            songSaid = "";
          } else songState = tickSong(songState, input, STEP_MS);
          songPart = null;
          if (songState.phase === "playing" && songState.part !== songSaid) {
            songSaid = songState.part;
            speak(songState.part);
          }
        }
        pause = false;
        confirm = false;
        acc -= STEP_MS;
        steps += 1;
      }
      if (mode === "sky" && skyState) {
        drawSky(sky.gfx, skyState);
        chrome("sky", skyState.phase, skyState.levelIndex, 4, SKY_LEVELS[skyState.levelIndex].name);
      }
      if (mode === "hose" && hoseState) {
        drawHose(hose.gfx, hoseState);
        chrome("hose", hoseState.phase, hoseState.levelIndex, 4, HOSE_LEVELS[hoseState.levelIndex].name);
      }
      if (mode === "dig" && digState) {
        drawDig(dig.gfx, digState);
        chrome("dig", digState.phase, digState.levelIndex, 4, DIG_LEVELS[digState.levelIndex].name);
      }
      if (mode === "bay" && bayState) {
        drawBay(bay.gfx, bayState);
        chrome("bay", bayState.phase, bayState.levelIndex, 4, BAY_LEVELS[bayState.levelIndex].name);
      }
      if (mode === "fix" && fixState) {
        drawFix(fix.gfx, fixState);
        chrome("fix", fixState.phase, fixState.levelIndex, 4, FIX_LEVELS[fixState.levelIndex].name);
      }
      if (mode === "build" && buildState) {
        drawBuild(build.gfx, buildState);
        chrome("build", buildState.phase, buildState.levelIndex, 4, BUILD_LEVELS[buildState.levelIndex].name);
      }
      if (mode === "cards" && cardState) {
        drawCards(cards.gfx, cardState);
        chrome("cards", cardState.phase, cardState.levelIndex, 4, CARD_LEVELS[cardState.levelIndex].name);
      }
      if (mode === "tic" && ticState) {
        drawTic(tic.gfx, ticState);
        chrome("tic", ticState.phase, ticState.levelIndex, 4, TIC_LEVELS[ticState.levelIndex].name);
      }
      if (mode === "jar" && jarState) {
        drawJar(jar.gfx, jarState);
        chrome("jar", jarState.phase, jarState.levelIndex, 4, JAR_LEVELS[jarState.levelIndex].name);
      }
      if (mode === "song" && songState) {
        drawSong(song.gfx, songState);
        chrome("song", songState.phase, songState.levelIndex, 4, SONG_LEVELS[songState.levelIndex].name);
      }
    },
    keydown(mode, event) {
      if (event.code === "ArrowLeft" || event.code === "KeyA") keys.left = true;
      if (event.code === "ArrowRight" || event.code === "KeyD") keys.right = true;
      if (event.code === "ArrowUp" || event.code === "KeyW") keys.up = true;
      if (event.code === "ArrowDown" || event.code === "KeyS") keys.down = true;
      if (event.code === "Space") spray = true;
      if (!event.repeat && event.code === "Escape") pause = true;
      if (!event.repeat && event.code === "Enter") confirm = true;
      if (mode === "fix" && !event.repeat) {
        if (event.code === "Digit1") fixPick = "Hammer";
        if (event.code === "Digit2") fixPick = "Tape";
        if (event.code === "Digit3") fixPick = "Wrench";
      }
      if (mode === "cards" && !event.repeat && cardState) {
        const index = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9"].indexOf(event.code);
        if (index >= 0 && cardState.player[index]) cardPlay = cardState.player[index].id;
        if (event.code === "Space" || event.code === "KeyD") cardDraw = true;
      }
      if (mode === "tic" && !event.repeat && ticState) {
        const index = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9"].indexOf(event.code);
        if (index >= 0) ticCell = index;
      }
      if (mode === "jar" && !event.repeat && event.code === "Space") jarDrop = true;
      if (mode === "song" && !event.repeat) {
        const index = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8"].indexOf(event.code);
        if (index >= 0) songPart = KEY_PARTS[index];
      }
      if (mode === "build" && !event.repeat && buildState) {
        const index = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7"].indexOf(event.code);
        const piece = index >= 0 ? buildState.pieces[index] : null;
        if (piece && !piece.placed) buildTap = { x: piece.x, y: piece.y };
        if (event.code === "Space" && buildState.held) {
          const held = buildState.pieces.find((item) => item.id === buildState?.held);
          const slot = buildState.slots.find((item) => item.kind === held?.kind && !item.filled);
          if (slot) buildTap = { x: slot.x, y: slot.y };
        }
      }
      if (mode === "dig" && !event.repeat && event.code === "Space" && digState) {
        const tile = digState.tiles.find((item) => !item.open && item.kind !== "rock") ?? digState.tiles.find((item) => !item.open);
        if (tile) digTap = { x: tile.x, y: tile.y };
      }
      event.preventDefault();
    },
    keyup(event) {
      if (event.code === "ArrowLeft" || event.code === "KeyA") keys.left = false;
      if (event.code === "ArrowRight" || event.code === "KeyD") keys.right = false;
      if (event.code === "ArrowUp" || event.code === "KeyW") keys.up = false;
      if (event.code === "ArrowDown" || event.code === "KeyS") keys.down = false;
      if (event.code === "Space") spray = false;
    },
  };
}
