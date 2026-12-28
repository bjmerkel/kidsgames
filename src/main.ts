import { cameraTop } from "./game/camera";
import { STEP_MS, VIEW_H, VIEW_W } from "./game/constants";
import { continueLabel } from "./game/copy";
import { blankInput, buttonToInput, keyDown, mergeInput } from "./game/input";
import { LEVELS } from "./game/levels";
import { createGame, tick } from "./game/sim";
import { applyTunes, defaultTunes, loadTunes, saveTunes, type LevelTune } from "./game/tune";
import type { InputFrame } from "./game/types";
import { mountLevelSettings } from "./settings/panel";
import { drawFrame } from "./render/draw";
import { CHARACTERS, characterById } from "./race/characters";
import { drawGarage, drawRace } from "./race/draw";
import { mountRaceView } from "./race/view";
import { advanceCup, blankRaceInput, createRace, tickRace, type RaceInput, type RaceState } from "./race/sim";
import { TRACKS } from "./race/tracks";
import { drawPond } from "./fish/draw";
import { FISH_LEVELS } from "./fish/levels";
import { advancePond, blankPondInput, createPond, tickPond, type PondInput, type PondState } from "./fish/sim";
import { drawRiver } from "./river/draw";
import { RIVER_LEVELS } from "./river/levels";
import { advanceRiver, blankRiverInput, createRiver, riverCamera, tickRiver, type RiverInput, type RiverState } from "./river/sim";
import { drawAxo } from "./axolotl/draw";
import { AXO_LEVELS } from "./axolotl/levels";
import { advanceAxo, blankAxoInput, createAxo, tickAxo, type AxoInput, type AxoState } from "./axolotl/sim";
import { drawRascal } from "./rascal/draw";
import { ROOF_LEVELS } from "./rascal/levels";
import { advanceRascal, blankRascalInput, createRascal, hookAtPoint, rascalCameraX, tickRascal, type RascalInput, type RascalState } from "./rascal/sim";
import { drawCapy } from "./capy/draw";
import { JUNGLE_LEVELS } from "./capy/levels";
import { advanceCapy, blankCapyInput, createCapy, tickCapy, type CapyInput, type CapyState } from "./capy/sim";
import { capyTouchRead } from "./capy/touch";
import { drawWaddle } from "./waddle/draw";
import { ICE_LEVELS } from "./waddle/mazes";
import { advanceWaddle, blankWaddleInput, createWaddle, tickWaddle, type WaddleInput, type WaddleState } from "./waddle/sim";
import { drawSpot, drawSpotPick } from "./spot/draw";
import { advanceSpot, blankSpotInput, startSpot, tickSpot, type SpotInput, type SpotSet, type SpotState } from "./spot/sim";
import { drawTide } from "./tide/draw";
import { TIDE_SPOTS } from "./tide/pads";
import { tideFingerCommand } from "./tide/touch";
import { advanceTide, blankTideInput, createTide, tickTide, type TideInput, type TideState } from "./tide/sim";
import { TIDE_MISSIONS } from "./tide/world";
import { bindMenuCard } from "./game/menu";
import { isPackMode, mountPack } from "./pack/play";
import { drawPattern } from "./pattern/draw";
import { choiceAt, pauseAt } from "./pattern/levels";
import { advancePattern, blankPatternInput, startPattern, tickPattern, type PatternInput, type PatternState } from "./pattern/sim";
import { drawEscape } from "./escape/draw";
import { advanceEscape, blankEscapeInput, createEscape, tickEscape, type EscapeInput, type EscapeState } from "./escape/sim";
import { drawBreaker } from "./breaker/draw";
import { BREAKER_LEVELS, advanceBreaker, blankBreakerInput, createBreaker, pauseAt as breakerPauseAt, tickBreaker, type BreakerState } from "./breaker/sim";
import { drawMaze } from "./maze/draw";
import { MAZE_LEVELS, advanceMaze, blankMazeInput, createMaze, pauseAt as mazePauseAt, tickMaze, type MazeState } from "./maze/sim";
import { drawCrane } from "./crane/draw";
import { CRANE_JOBS, advanceCrane, blankCraneInput, craneButtonAt, createCrane, tickCrane, type CraneState } from "./crane/sim";
import { drawHero } from "./hero/draw";
import { HERO_LEVELS, advanceHero, blankHeroInput, createHero, laneAt, pauseAt as heroPauseAt, tickHero, type HeroState } from "./hero/sim";
import { mountHeroView } from "./hero/view";
import { drawPups } from "./pups/draw";
import { PUP_MISSIONS, advancePups, blankPupInput, createPups, pauseAt as pupPauseAt, rescueAt, tickPups, type PupState } from "./pups/sim";
import { drawHat } from "./hat/draw";
import { HAT_ROOMS, advanceHat, blankHatInput, createHat, jumpAt, pauseAt as hatPauseAt, tickHat, type HatState } from "./hat/sim";
import { drawHangman } from "./hangman/draw";
import { difficultyMeta, hitHangman } from "./hangman/words";
import { advanceHangman, blankHangmanInput, startHangman, tickHangman, type HangmanInput, type HangmanState } from "./hangman/sim";
import { drawBurst } from "./burst/draw";
import { BURST_LEVELS } from "./burst/levels";
import { advanceBurst, blankBurstInput, createBurst, tickBurst, type BurstInput, type BurstState } from "./burst/sim";
import { drawHunt } from "./hunt/draw";
import { metrics as huntMetrics } from "./hunt/puzzles";
import { advanceHunt, blankHuntInput, startHunt, tickHunt, type HuntInput, type HuntState } from "./hunt/sim";
import { drawSkate } from "./skate/draw";
import { mountSkateView } from "./skate/view";
import { SKATE_LEVELS } from "./skate/levels";
import { advanceSkate, blankSkateInput, createSkate, tickSkate, type SkateInput, type SkateState } from "./skate/sim";
import { blankSkateTouch, readSkateTouch, skateOriginAt, skateTapJump, type SkatePointer, type SkateTouchHeld } from "./skate/touch";
import { AXO_SPOTS, CAPY_SPOTS, CRAB_SPOTS, FISH_SPOTS, LOOK_SPOTS, RACE_SPOTS, RASCAL_SPOTS, RIVER_SPOTS, WADDLE_SPOTS } from "./game/pads";
import { TouchPad, drawTouchPad, runnerPush, runnerTap, sideSteer, slideDirection } from "./game/touchpad";

const canvas = document.querySelector<HTMLCanvasElement>("#game");
if (!canvas) throw new Error("missing canvas");
const gameCanvas: HTMLCanvasElement = canvas;
const maybeContext = canvas.getContext("2d");
if (!maybeContext) throw new Error("missing canvas context");
const context: CanvasRenderingContext2D = maybeContext;
const raceCanvas = document.querySelector<HTMLCanvasElement>("#race-canvas");
if (!raceCanvas) throw new Error("missing race canvas");
const raceSurface: HTMLCanvasElement = raceCanvas;
const raceContext = raceCanvas.getContext("2d");
if (!raceContext) throw new Error("missing race context");
const raceGfx: CanvasRenderingContext2D = raceContext;
const continueButton = document.querySelector<HTMLButtonElement>("#continue");
const stage = document.querySelector<HTMLElement>("#stage");
const raceWorld = document.querySelector<HTMLCanvasElement>("#race-world");
if (!raceWorld) throw new Error("missing race world");
const raceView = mountRaceView(raceWorld);
const raceFrameQuery = document.querySelector("#race-frame");
if (!(raceFrameQuery instanceof HTMLElement)) throw new Error("missing race frame");
const raceFrame: HTMLElement = raceFrameQuery;
const raceStage = document.querySelector<HTMLElement>("#race-stage");
const menu = document.querySelector<HTMLElement>("#menu");
const crabSection = document.querySelector<HTMLElement>("#crab");
const raceSection = document.querySelector<HTMLElement>("#race");
const settingsSection = document.querySelector<HTMLElement>("#settings");
const tuneTabs = document.querySelector<HTMLElement>("#tune-tabs");
const tuneForm = document.querySelector<HTMLElement>("#tune-form");
const picker = document.querySelector<HTMLElement>("#race-picker");
const racePad = document.querySelector<HTMLElement>("#race-pad");
const raceHeading = document.querySelector<HTMLElement>("#race-heading");
const raceNext = document.querySelector<HTMLButtonElement>("#race-next");
const raceUse = document.querySelector<HTMLButtonElement>("#race-pad button[data-race='use']");
const fishCanvas = document.querySelector<HTMLCanvasElement>("#fish-canvas");
if (!fishCanvas) throw new Error("missing fish canvas");
const fishSurface: HTMLCanvasElement = fishCanvas;
const fishContext = fishCanvas.getContext("2d");
if (!fishContext) throw new Error("missing fish context");
const fishGfx: CanvasRenderingContext2D = fishContext;
const fishStage = document.querySelector<HTMLElement>("#fish-stage");
const fishSection = document.querySelector<HTMLElement>("#fish");
const fishHeading = document.querySelector<HTMLElement>("#fish-heading");
const fishNext = document.querySelector<HTMLButtonElement>("#fish-next");
const fishPad = document.querySelector<HTMLElement>("#fish-pad");
const riverCanvas = document.querySelector<HTMLCanvasElement>("#river-canvas");
if (!riverCanvas) throw new Error("missing river canvas");
const riverSurface: HTMLCanvasElement = riverCanvas;
const riverContext = riverCanvas.getContext("2d");
if (!riverContext) throw new Error("missing river context");
const riverGfx: CanvasRenderingContext2D = riverContext;
const riverStage = document.querySelector<HTMLElement>("#river-stage");
const riverSection = document.querySelector<HTMLElement>("#river");
const riverHeading = document.querySelector<HTMLElement>("#river-heading");
const riverNext = document.querySelector<HTMLButtonElement>("#river-next");
const riverPad = document.querySelector<HTMLElement>("#river-pad");
const axoCanvas = document.querySelector<HTMLCanvasElement>("#axo-canvas");
if (!axoCanvas) throw new Error("missing axolotl canvas");
const axoSurface: HTMLCanvasElement = axoCanvas;
const axoContext = axoCanvas.getContext("2d");
if (!axoContext) throw new Error("missing axolotl context");
const axoGfx: CanvasRenderingContext2D = axoContext;
const axoStage = document.querySelector<HTMLElement>("#axo-stage");
const axoSection = document.querySelector<HTMLElement>("#axo");
const axoHeading = document.querySelector<HTMLElement>("#axo-heading");
const axoNext = document.querySelector<HTMLButtonElement>("#axo-next");
const axoPad = document.querySelector<HTMLElement>("#axo-pad");
const rascalCanvas = document.querySelector<HTMLCanvasElement>("#rascal-canvas");
if (!rascalCanvas) throw new Error("missing rascal canvas");
const rascalSurface: HTMLCanvasElement = rascalCanvas;
const rascalContext = rascalCanvas.getContext("2d");
if (!rascalContext) throw new Error("missing rascal context");
const rascalGfx: CanvasRenderingContext2D = rascalContext;
const rascalStage = document.querySelector<HTMLElement>("#rascal-stage");
const rascalSection = document.querySelector<HTMLElement>("#rascal");
const rascalHeading = document.querySelector<HTMLElement>("#rascal-heading");
const rascalNext = document.querySelector<HTMLButtonElement>("#rascal-next");
const rascalPad = document.querySelector<HTMLElement>("#rascal-pad");
const capyCanvas = document.querySelector<HTMLCanvasElement>("#capy-canvas");
if (!capyCanvas) throw new Error("missing capybara canvas");
const capySurface: HTMLCanvasElement = capyCanvas;
const capyContext = capyCanvas.getContext("2d");
if (!capyContext) throw new Error("missing capybara context");
const capyGfx: CanvasRenderingContext2D = capyContext;
const capyStage = document.querySelector<HTMLElement>("#capy-stage");
const capySection = document.querySelector<HTMLElement>("#capy");
const capyHeading = document.querySelector<HTMLElement>("#capy-heading");
const capyNext = document.querySelector<HTMLButtonElement>("#capy-next");
const capyPad = document.querySelector<HTMLElement>("#capy-pad");
const waddleCanvas = document.querySelector<HTMLCanvasElement>("#waddle-canvas");
if (!waddleCanvas) throw new Error("missing waddle canvas");
const waddleSurface: HTMLCanvasElement = waddleCanvas;
const waddleContext = waddleCanvas.getContext("2d");
if (!waddleContext) throw new Error("missing waddle context");
const waddleGfx: CanvasRenderingContext2D = waddleContext;
const waddleStage = document.querySelector<HTMLElement>("#waddle-stage");
const waddleSection = document.querySelector<HTMLElement>("#waddle");
const waddleHeading = document.querySelector<HTMLElement>("#waddle-heading");
const waddleNext = document.querySelector<HTMLButtonElement>("#waddle-next");
const waddlePad = document.querySelector<HTMLElement>("#waddle-pad");
const spotCanvas = document.querySelector<HTMLCanvasElement>("#spot-canvas");
if (!spotCanvas) throw new Error("missing spot canvas");
const spotSurface: HTMLCanvasElement = spotCanvas;
const spotContext = spotCanvas.getContext("2d");
if (!spotContext) throw new Error("missing spot context");
const spotGfx: CanvasRenderingContext2D = spotContext;
const spotStage = document.querySelector<HTMLElement>("#spot-stage");
const spotSection = document.querySelector<HTMLElement>("#spot");
const spotHeading = document.querySelector<HTMLElement>("#spot-heading");
const spotAll = document.querySelector<HTMLButtonElement>("#spot-all");
const spotHard = document.querySelector<HTMLButtonElement>("#spot-hard");
const spotChristmas = document.querySelector<HTMLButtonElement>("#spot-christmas");
const spotNext = document.querySelector<HTMLButtonElement>("#spot-next");
const spotPad = document.querySelector<HTMLElement>("#spot-pad");
const tideCanvas = document.querySelector<HTMLCanvasElement>("#tide-canvas");
if (!tideCanvas) throw new Error("missing tide canvas");
const tideSurface: HTMLCanvasElement = tideCanvas;
const tideContext = tideCanvas.getContext("2d");
if (!tideContext) throw new Error("missing tide context");
const tideGfx: CanvasRenderingContext2D = tideContext;
const tideStage = document.querySelector<HTMLElement>("#tide-stage");
const tideSection = document.querySelector<HTMLElement>("#tide");
const tideHeading = document.querySelector<HTMLElement>("#tide-heading");
const tideNext = document.querySelector<HTMLButtonElement>("#tide-next");
const tidePad = document.querySelector<HTMLElement>("#tide-pad");
const patternCanvas = document.querySelector<HTMLCanvasElement>("#pattern-canvas");
if (!patternCanvas) throw new Error("missing pattern canvas");
const patternSurface: HTMLCanvasElement = patternCanvas;
const patternContext = patternCanvas.getContext("2d");
if (!patternContext) throw new Error("missing pattern context");
const patternGfx: CanvasRenderingContext2D = patternContext;
const patternStage = document.querySelector<HTMLElement>("#pattern-stage");
const patternSection = document.querySelector<HTMLElement>("#pattern");
const patternHeading = document.querySelector<HTMLElement>("#pattern-heading");
const patternNext = document.querySelector<HTMLButtonElement>("#pattern-next");
const patternPad = document.querySelector<HTMLElement>("#pattern-pad");
const escapeCanvas = document.querySelector<HTMLCanvasElement>("#escape-canvas");
if (!escapeCanvas) throw new Error("missing escape canvas");
const escapeSurface: HTMLCanvasElement = escapeCanvas;
const escapeContext = escapeCanvas.getContext("2d");
if (!escapeContext) throw new Error("missing escape context");
const escapeGfx: CanvasRenderingContext2D = escapeContext;
const escapeStage = document.querySelector<HTMLElement>("#escape-stage");
const escapeSection = document.querySelector<HTMLElement>("#escape");
const escapeHeading = document.querySelector<HTMLElement>("#escape-heading");
const escapeNext = document.querySelector<HTMLButtonElement>("#escape-next");
const escapeRooms = document.querySelector<HTMLButtonElement>("#escape-rooms");
const escapeChristmas = document.querySelector<HTMLButtonElement>("#escape-christmas");
const escapePad = document.querySelector<HTMLElement>("#escape-pad");
const hangmanCanvas = document.querySelector<HTMLCanvasElement>("#hangman-canvas");
if (!hangmanCanvas) throw new Error("missing hangman canvas");
const hangmanSurface: HTMLCanvasElement = hangmanCanvas;
const hangmanContext = hangmanCanvas.getContext("2d");
if (!hangmanContext) throw new Error("missing hangman context");
const hangmanGfx: CanvasRenderingContext2D = hangmanContext;
const hangmanStage = document.querySelector<HTMLElement>("#hangman-stage");
const hangmanSection = document.querySelector<HTMLElement>("#hangman");
const hangmanHeading = document.querySelector<HTMLElement>("#hangman-heading");
const hangmanNext = document.querySelector<HTMLButtonElement>("#hangman-next");
const hangmanPad = document.querySelector<HTMLElement>("#hangman-pad");
const breakerCanvas = document.querySelector<HTMLCanvasElement>("#breaker-canvas");
if (!breakerCanvas) throw new Error("missing breaker canvas");
const breakerSurface: HTMLCanvasElement = breakerCanvas;
const breakerContext = breakerCanvas.getContext("2d");
if (!breakerContext) throw new Error("missing breaker context");
const breakerGfx: CanvasRenderingContext2D = breakerContext;
const breakerStage = document.querySelector<HTMLElement>("#breaker-stage");
const breakerSection = document.querySelector<HTMLElement>("#breaker");
const breakerHeading = document.querySelector<HTMLElement>("#breaker-heading");
const breakerNext = document.querySelector<HTMLButtonElement>("#breaker-next");
const breakerPad = document.querySelector<HTMLElement>("#breaker-pad");
const mazeCanvas = document.querySelector<HTMLCanvasElement>("#maze-canvas");
if (!mazeCanvas) throw new Error("missing maze canvas");
const mazeSurface: HTMLCanvasElement = mazeCanvas;
const mazeContext = mazeCanvas.getContext("2d");
if (!mazeContext) throw new Error("missing maze context");
const mazeGfx: CanvasRenderingContext2D = mazeContext;
const mazeStage = document.querySelector<HTMLElement>("#maze-stage");
const mazeSection = document.querySelector<HTMLElement>("#maze");
const mazeHeading = document.querySelector<HTMLElement>("#maze-heading");
const mazeNext = document.querySelector<HTMLButtonElement>("#maze-next");
const mazePad = document.querySelector<HTMLElement>("#maze-pad");
const craneCanvas = document.querySelector<HTMLCanvasElement>("#crane-canvas");
if (!craneCanvas) throw new Error("missing crane canvas");
const craneSurface: HTMLCanvasElement = craneCanvas;
const craneContext = craneCanvas.getContext("2d");
if (!craneContext) throw new Error("missing crane context");
const craneGfx: CanvasRenderingContext2D = craneContext;
const craneStage = document.querySelector<HTMLElement>("#crane-stage");
const craneSection = document.querySelector<HTMLElement>("#crane");
const craneHeading = document.querySelector<HTMLElement>("#crane-heading");
const craneNext = document.querySelector<HTMLButtonElement>("#crane-next");
const cranePad = document.querySelector<HTMLElement>("#crane-pad");
const heroCanvas = document.querySelector<HTMLCanvasElement>("#hero-canvas");
if (!heroCanvas) throw new Error("missing hero canvas");
const heroSurface: HTMLCanvasElement = heroCanvas;
const heroContext = heroCanvas.getContext("2d");
if (!heroContext) throw new Error("missing hero context");
const heroGfx: CanvasRenderingContext2D = heroContext;
const heroStage = document.querySelector<HTMLElement>("#hero-stage");
const heroSection = document.querySelector<HTMLElement>("#hero");
const heroHeading = document.querySelector<HTMLElement>("#hero-heading");
const heroNext = document.querySelector<HTMLButtonElement>("#hero-next");
const heroPad = document.querySelector<HTMLElement>("#hero-pad");
const heroWorld = document.querySelector<HTMLCanvasElement>("#hero-world");
if (!heroWorld) throw new Error("missing hero world");
const heroView = mountHeroView(heroWorld);
const heroFrameQuery = document.querySelector("#hero-frame");
if (!(heroFrameQuery instanceof HTMLElement)) throw new Error("missing hero frame");
const heroFrame: HTMLElement = heroFrameQuery;
const pupsCanvas = document.querySelector<HTMLCanvasElement>("#pups-canvas");
if (!pupsCanvas) throw new Error("missing pups canvas");
const pupsSurface: HTMLCanvasElement = pupsCanvas;
const pupsContext = pupsCanvas.getContext("2d");
if (!pupsContext) throw new Error("missing pups context");
const pupsGfx: CanvasRenderingContext2D = pupsContext;
const pupsStage = document.querySelector<HTMLElement>("#pups-stage");
const pupsSection = document.querySelector<HTMLElement>("#pups");
const pupsHeading = document.querySelector<HTMLElement>("#pups-heading");
const pupsNext = document.querySelector<HTMLButtonElement>("#pups-next");
const pupsPad = document.querySelector<HTMLElement>("#pups-pad");
const hatCanvas = document.querySelector<HTMLCanvasElement>("#hat-canvas");
if (!hatCanvas) throw new Error("missing hat canvas");
const hatSurface: HTMLCanvasElement = hatCanvas;
const hatContext = hatCanvas.getContext("2d");
if (!hatContext) throw new Error("missing hat context");
const hatGfx: CanvasRenderingContext2D = hatContext;
const hatStage = document.querySelector<HTMLElement>("#hat-stage");
const hatSection = document.querySelector<HTMLElement>("#hat");
const hatHeading = document.querySelector<HTMLElement>("#hat-heading");
const hatNext = document.querySelector<HTMLButtonElement>("#hat-next");
const hatPad = document.querySelector<HTMLElement>("#hat-pad");
const pack = mountPack(() => show("menu"));
const burstCanvas = document.querySelector<HTMLCanvasElement>("#burst-canvas");
if (!burstCanvas) throw new Error("missing burst canvas");
const burstSurface: HTMLCanvasElement = burstCanvas;
const burstContext = burstCanvas.getContext("2d");
if (!burstContext) throw new Error("missing burst context");
const burstGfx: CanvasRenderingContext2D = burstContext;
const burstStage = document.querySelector<HTMLElement>("#burst-stage");
const burstSection = document.querySelector<HTMLElement>("#burst");
const burstHeading = document.querySelector<HTMLElement>("#burst-heading");
const burstNext = document.querySelector<HTMLButtonElement>("#burst-next");
const burstPad = document.querySelector<HTMLElement>("#burst-pad");
const huntCanvas = document.querySelector<HTMLCanvasElement>("#hunt-canvas");
if (!huntCanvas) throw new Error("missing hunt canvas");
const huntSurface: HTMLCanvasElement = huntCanvas;
const huntContext = huntCanvas.getContext("2d");
if (!huntContext) throw new Error("missing hunt context");
const huntGfx: CanvasRenderingContext2D = huntContext;
const huntStage = document.querySelector<HTMLElement>("#hunt-stage");
const huntSection = document.querySelector<HTMLElement>("#hunt");
const huntHeading = document.querySelector<HTMLElement>("#hunt-heading");
const huntNext = document.querySelector<HTMLButtonElement>("#hunt-next");
const huntPad = document.querySelector<HTMLElement>("#hunt-pad");
const skateCanvas = document.querySelector<HTMLCanvasElement>("#skate-canvas");
if (!skateCanvas) throw new Error("missing skate canvas");
const skateSurface: HTMLCanvasElement = skateCanvas;
const skateContext = skateCanvas.getContext("2d");
if (!skateContext) throw new Error("missing skate context");
const skateGfx: CanvasRenderingContext2D = skateContext;
const skateWorld = document.querySelector<HTMLCanvasElement>("#skate-world");
if (!skateWorld) throw new Error("missing skate world");
const skateView = mountSkateView(skateWorld);
const skateStage = document.querySelector<HTMLElement>("#skate-stage");
const skateFrameQuery = document.querySelector("#skate-frame");
if (!(skateFrameQuery instanceof HTMLElement)) throw new Error("missing skate frame");
const skateFrame: HTMLElement = skateFrameQuery;
const skateSection = document.querySelector<HTMLElement>("#skate");
const skateHeading = document.querySelector<HTMLElement>("#skate-heading");
const skateNext = document.querySelector<HTMLButtonElement>("#skate-next");
const skatePad = document.querySelector<HTMLElement>("#skate-pad");

const tuneStore = levelStore();
let tunes: LevelTune[] = loadTunes(LEVELS, tuneStore);
let state = createGame(applyTunes(LEVELS, tunes));
let pending = blankInput();
let held = blankInput();
let cam = cameraTop(state.crab.y, state.level.height, VIEW_H);
let last = performance.now();
let acc = 0;

type Mode = "menu" | "crab" | "race" | "fish" | "river" | "axo" | "rascal" | "capy" | "waddle" | "spot" | "burst" | "hunt" | "skate" | "pattern" | "tide" | "escape" | "hangman" | "breaker" | "maze" | "crane" | "hero" | "pups" | "hat" | "sky" | "hose" | "dig" | "bay" | "fix" | "build" | "cards" | "tic" | "jar" | "song" | "settings";
let mode: Mode = "menu";
let raceScreen: "select" | "play" = "select";
let selectedId = "woody";
let raceState: RaceState | null = null;
let raceAcc = 0;
const raceKeys = { left: false, right: false, brake: false };
let raceEdge = blankRaceInput();
let fishState: PondState | null = null;
let fishAcc = 0;
const fishKeys = { left: false, right: false, up: false, down: false };
let fishEdge = blankPondInput();
let riverState: RiverState | null = null;
let riverAcc = 0;
const riverKeys = { left: false, right: false, up: false, down: false };
let riverEdge = blankRiverInput();
let riverPop: { x: number; y: number } | null = null;
let riverTapStart: { x: number; y: number } | null = null;
let axoState: AxoState | null = null;
let axoAcc = 0;
const axoKeys = { left: false, right: false, fire: false };
let axoEdge = blankAxoInput();
let rascalState: RascalState | null = null;
let rascalAcc = 0;
const rascalKeys = { left: false, right: false, jump: false };
let rascalEdge = blankRascalInput();
let capyState: CapyState | null = null;
let capyAcc = 0;
const capyKeys = { left: false, right: false, jump: false };
let capyEdge = blankCapyInput();
let capyFieldJump = false;
let waddleState: WaddleState | null = null;
let waddleAcc = 0;
const waddleKeys = { left: false, right: false, up: false, down: false };
let waddleEdge = blankWaddleInput();
let spotState: SpotState | null = null;
let spotAcc = 0;
let spotEdge = blankSpotInput();
let tideState: TideState | null = null;
let tideAcc = 0;
let tideEdge = blankTideInput();
const tideKeys = { up: false, down: false, left: false, right: false };
let patternState: PatternState | null = null;
let escapeState: EscapeState | null = null;
let escapeAcc = 0;
let escapeQueue: EscapeInput[] = [];
let hangmanState: HangmanState | null = null;
let hangmanAcc = 0;
let breakerState: BreakerState | null = null;
let breakerAcc = 0;
const breakerKeys = { left: false, right: false };
let breakerAim: number | null = null;
let breakerLaunch = false;
let breakerPause = false;
let breakerConfirm = false;
let mazeState: MazeState | null = null;
let mazeAcc = 0;
const mazeKeys = { up: false, down: false, left: false, right: false };
let mazePause = false;
let mazeConfirm = false;
const mazeFingers = new Map<number, RunnerFinger>();
const mazeTouch = new TouchPad([], () => {
  mazePause = true;
});
let craneState: CraneState | null = null;
let craneAcc = 0;
const craneKeys = { up: false, down: false, left: false, right: false };
const craneHold = { up: false, down: false };
let craneAction = false;
let cranePause = false;
let craneConfirm = false;
let craneAim: { x: number; y: number } | null = null;
let heroState: HeroState | null = null;
let heroAcc = 0;
const heroLanes = [false, false, false, false];
const heroKeys = [false, false, false, false];
const heroTap = [false, false, false, false];
const heroPointers = new Map<number, number>();
let heroPause = false;
let heroConfirm = false;
let pupsState: PupState | null = null;
let pupsAcc = 0;
const pupsKeys = { up: false, down: false, left: false, right: false };
let pupsRescue = false;
let pupsPause = false;
let pupsConfirm = false;
const pupsFingers = new Map<number, RunnerFinger>();
const pupsTouch = new TouchPad([], () => {
  pupsPause = true;
});
let hatState: HatState | null = null;
let hatAcc = 0;
const hatKeys = { left: false, right: false };
let hatJump = false;
let hatPause = false;
let hatConfirm = false;
const hatFingers = new Map<number, RunnerFinger>();
const hatTouch = new TouchPad([], () => {
  hatPause = true;
});
let hangmanQueue: HangmanInput[] = [];
let patternAcc = 0;
let patternEdge = blankPatternInput();
let burstState: BurstState | null = null;
let burstAcc = 0;
let burstEdge = blankBurstInput();
let huntState: HuntState | null = null;
let huntAcc = 0;
let huntEdge = blankHuntInput();
let huntDrag: { x: number; y: number; x2: number; y2: number; pointer: number } | null = null;
let skateState: SkateState | null = null;
let skateAcc = 0;
const skateKeys = { left: false, right: false, brake: false, crouch: false, jump: false };
let skateEdge = blankSkateInput();
let skatePointers: SkatePointer[] = [];
let skateTouchHeld: SkateTouchHeld = blankSkateTouch();
const touchClaims = new Set<number>();
type RunnerFinger = { id: number; x: number; y: number; x0: number; y0: number; t0: number };
const raceFingers = new Map<number, RunnerFinger>();
const rascalFingers = new Map<number, RunnerFinger>();
const axoFingers = new Map<number, RunnerFinger>();
const riverFingers = new Map<number, RunnerFinger>();
const capyFingers = new Map<number, RunnerFinger>();
const waddleFingers = new Map<number, RunnerFinger>();
const tideFingers = new Map<number, RunnerFinger>();
const crabTouch = new TouchPad(CRAB_SPOTS, (name) => {
  if (name === "tuck") queue({ ...blankInput(), tuck: true });
  if (name === "pause") queue({ ...blankInput(), pause: true });
});
const raceTouch = new TouchPad(RACE_SPOTS, (name) => {
  if (name === "use") raceEdge = { ...raceEdge, use: true };
  if (name === "pause") raceEdge = { ...raceEdge, pause: true };
});
const fishTouch = new TouchPad(FISH_SPOTS, (name) => {
  if (name === "catch") fishEdge = { ...fishEdge, catch: true };
  if (name === "pause") fishEdge = { ...fishEdge, pause: true };
});
const riverTouch = new TouchPad(RIVER_SPOTS, (name) => {
  if (name === "dash") riverEdge = { ...riverEdge, dash: true };
  if (name === "pause") riverEdge = { ...riverEdge, pause: true };
});
const axoTouch = new TouchPad(AXO_SPOTS, (name) => {
  if (name === "pause") axoEdge = { ...axoEdge, pause: true };
});
const rascalTouch = new TouchPad(RASCAL_SPOTS, (name) => {
  if (name === "jump") rascalEdge = { ...rascalEdge, jump: true };
  if (name === "web") rascalEdge = { ...rascalEdge, web: true };
  if (name === "pause") rascalEdge = { ...rascalEdge, pause: true };
});
const capyTouch = new TouchPad(CAPY_SPOTS, (name) => {
  if (name === "jump") capyEdge = { ...capyEdge, jump: true };
  if (name === "pause") capyEdge = { ...capyEdge, pause: true };
});
const waddleTouch = new TouchPad(WADDLE_SPOTS, (name) => {
  if (name === "pause") waddleEdge = { ...waddleEdge, pause: true };
});
const spotTouch = new TouchPad(LOOK_SPOTS, (name) => {
  if (name === "hint") spotEdge = { ...spotEdge, hint: true };
  if (name === "pause") spotEdge = { ...spotEdge, pause: true };
});
const burstTouch = new TouchPad(LOOK_SPOTS, (name) => {
  if (name === "hint") burstEdge = { ...burstEdge, hint: true };
  if (name === "pause") burstEdge = { ...burstEdge, pause: true };
});
const tideTouch = new TouchPad(TIDE_SPOTS, (name) => {
  if (name === "look") tideEdge = { ...tideEdge, action: true };
  if (name === "chart") tideEdge = { ...tideEdge, map: true };
  if (name === "pause") tideEdge = { ...tideEdge, pause: true };
});
const huntTouch = new TouchPad(LOOK_SPOTS, (name) => {
  if (name === "hint") huntEdge = { ...huntEdge, hint: true };
  if (name === "pause") huntEdge = { ...huntEdge, pause: true };
});

function queue(input: InputFrame): void {
  pending = mergeInput(pending, input);
}

function fitBox(box: HTMLElement | null, target: HTMLElement): void {
  if (!box) return;
  const scale = Math.min(box.clientWidth / VIEW_W, box.clientHeight / VIEW_H);
  target.style.width = `${Math.max(1, Math.floor(VIEW_W * scale))}px`;
  target.style.height = `${Math.max(1, Math.floor(VIEW_H * scale))}px`;
}

function fitShell(): void {
  const viewport = window.visualViewport;
  if (!viewport) return;
  document.body.style.width = `${viewport.width}px`;
  document.body.style.height = `${viewport.height}px`;
}

function fit(): void {
  fitShell();
  fitBox(stage, gameCanvas);
  fitBox(raceStage, raceFrame);
  fitBox(fishStage, fishSurface);
  fitBox(riverStage, riverSurface);
  fitBox(axoStage, axoSurface);
  fitBox(rascalStage, rascalSurface);
  fitBox(capyStage, capySurface);
  fitBox(waddleStage, waddleSurface);
  fitBox(spotStage, spotSurface);
  fitBox(patternStage, patternSurface);
  fitBox(escapeStage, escapeSurface);
  fitBox(hangmanStage, hangmanSurface);
  fitBox(breakerStage, breakerSurface);
  fitBox(mazeStage, mazeSurface);
  fitBox(craneStage, craneSurface);
  fitBox(heroStage, heroFrame);
  fitBox(pupsStage, pupsSurface);
  fitBox(hatStage, hatSurface);
  pack.fit(fitBox);
  fitBox(tideStage, tideSurface);
  fitBox(burstStage, burstSurface);
  fitBox(huntStage, huntSurface);
  fitBox(skateStage, skateFrame);
}

fit();
window.addEventListener("resize", fit);
window.visualViewport?.addEventListener("resize", fit);
window.visualViewport?.addEventListener("scroll", fit);
if (stage) new ResizeObserver(() => fitBox(stage, gameCanvas)).observe(stage);
if (raceStage) new ResizeObserver(() => fitBox(raceStage, raceFrame)).observe(raceStage);
if (fishStage) new ResizeObserver(() => fitBox(fishStage, fishSurface)).observe(fishStage);
if (riverStage) new ResizeObserver(() => fitBox(riverStage, riverSurface)).observe(riverStage);
if (axoStage) new ResizeObserver(() => fitBox(axoStage, axoSurface)).observe(axoStage);
if (rascalStage) new ResizeObserver(() => fitBox(rascalStage, rascalSurface)).observe(rascalStage);
if (capyStage) new ResizeObserver(() => fitBox(capyStage, capySurface)).observe(capyStage);
if (waddleStage) new ResizeObserver(() => fitBox(waddleStage, waddleSurface)).observe(waddleStage);
if (spotStage) new ResizeObserver(() => fitBox(spotStage, spotSurface)).observe(spotStage);
if (patternStage) new ResizeObserver(() => fitBox(patternStage, patternSurface)).observe(patternStage);
if (escapeStage) new ResizeObserver(() => fitBox(escapeStage, escapeSurface)).observe(escapeStage);
if (hangmanStage) new ResizeObserver(() => fitBox(hangmanStage, hangmanSurface)).observe(hangmanStage);
if (breakerStage) new ResizeObserver(() => fitBox(breakerStage, breakerSurface)).observe(breakerStage);
if (mazeStage) new ResizeObserver(() => fitBox(mazeStage, mazeSurface)).observe(mazeStage);
if (craneStage) new ResizeObserver(() => fitBox(craneStage, craneSurface)).observe(craneStage);
if (heroStage) new ResizeObserver(() => fitBox(heroStage, heroFrame)).observe(heroStage);
if (pupsStage) new ResizeObserver(() => fitBox(pupsStage, pupsSurface)).observe(pupsStage);
if (hatStage) new ResizeObserver(() => fitBox(hatStage, hatSurface)).observe(hatStage);
if (tideStage) new ResizeObserver(() => fitBox(tideStage, tideSurface)).observe(tideStage);
if (burstStage) new ResizeObserver(() => fitBox(burstStage, burstSurface)).observe(burstStage);
if (huntStage) new ResizeObserver(() => fitBox(huntStage, huntSurface)).observe(huntStage);
if (skateStage) new ResizeObserver(() => fitBox(skateStage, skateFrame)).observe(skateStage);

function show(next: Mode): void {
  mode = next;
  if (menu) menu.hidden = next !== "menu";
  if (crabSection) crabSection.hidden = next !== "crab";
  if (raceSection) raceSection.hidden = next !== "race";
  if (fishSection) fishSection.hidden = next !== "fish";
  if (riverSection) riverSection.hidden = next !== "river";
  if (axoSection) axoSection.hidden = next !== "axo";
  if (rascalSection) rascalSection.hidden = next !== "rascal";
  if (capySection) capySection.hidden = next !== "capy";
  if (waddleSection) waddleSection.hidden = next !== "waddle";
  if (spotSection) spotSection.hidden = next !== "spot";
  if (patternSection) patternSection.hidden = next !== "pattern";
  if (escapeSection) escapeSection.hidden = next !== "escape";
  if (hangmanSection) hangmanSection.hidden = next !== "hangman";
  if (breakerSection) breakerSection.hidden = next !== "breaker";
  if (mazeSection) mazeSection.hidden = next !== "maze";
  if (craneSection) craneSection.hidden = next !== "crane";
  if (heroSection) heroSection.hidden = next !== "hero";
  if (pupsSection) pupsSection.hidden = next !== "pups";
  if (hatSection) hatSection.hidden = next !== "hat";
  pack.hide();
  if (tideSection) tideSection.hidden = next !== "tide";
  if (burstSection) burstSection.hidden = next !== "burst";
  if (huntSection) huntSection.hidden = next !== "hunt";
  if (skateSection) skateSection.hidden = next !== "skate";
  if (settingsSection) settingsSection.hidden = next !== "settings";
  const titles: Record<Mode, string> = {
    menu: "Kids Games",
    crab: "Hermit Crab Crossing",
    race: "Woodland Grand Prix",
    fish: "Pond Fishing",
    river: "Purple Fish",
    axo: "Axolotl Patrol",
    rascal: "Web Rascal",
    capy: "Capy Swing",
    waddle: "Ice Waddle",
    spot: "Silk Spot",
    pattern: "Pattern Pals",
    escape: "Escape Room",
    hangman: "Hangman",
    breaker: "Unicorn Breaker",
    maze: "Corn Maze",
    crane: "Yard Crane",
    hero: "Note Hero",
    pups: "Rescue Pups",
    hat: "Tall Hat",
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
    tide: "Treasure Tide",
    burst: "Berry Burst",
    hunt: "Word Hunt",
    skate: "Ollie Cat",
    settings: "Level settings",
  };
  document.title = titles[next];
  if (next === "crab") {
    state = createGame(applyTunes(LEVELS, tunes));
    pending = blankInput();
    held = blankInput();
    crabTouch.clear();
    cam = cameraTop(state.crab.y, state.level.height, VIEW_H);
  }
  if (next === "race") openGarage();
  if (next === "fish") openPond();
  if (next === "river") openRiver();
  if (next === "axo") openAxo();
  if (next === "rascal") openRascal();
  if (next === "capy") openCapy();
  if (next === "waddle") openWaddle();
  if (next === "spot") openSpot();
  if (next === "pattern") openPattern();
  if (next === "escape") openEscape();
  if (next === "hangman") openHangman();
  if (next === "breaker") openBreaker();
  if (next === "maze") openMaze();
  if (next === "crane") openCrane();
  if (next === "hero") openHero();
  if (next === "pups") openPups();
  if (next === "hat") openHat();
  if (isPackMode(next)) pack.open(next);
  if (next === "tide") openTide();
  if (next === "burst") openBurst();
  if (next === "hunt") openHunt();
  if (next === "skate") openSkate();
  requestAnimationFrame(() => fit());
}

function openGarage(): void {
  raceScreen = "select";
  raceState = null;
  raceEdge = blankRaceInput();
  raceTouch.clear();
  raceFingers.clear();
  syncRaceChrome();
}

function syncRaceChrome(): void {
  const character = characterById(selectedId);
  picker?.querySelectorAll<HTMLButtonElement>("button[data-character]").forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.character === selectedId);
  });
  const playing = raceScreen === "play" && raceState;
  if (picker) picker.hidden = Boolean(playing);
  if (racePad) racePad.hidden = !playing;
  if (!playing) {
    if (raceHeading) raceHeading.textContent = `${character.name} the ${character.species}`;
    return;
  }
  if (!raceState) return;
  const track = TRACKS[raceState.trackIndex];
  if (raceHeading) raceHeading.textContent = raceState.phase === "cup" ? "Woodland Cup" : track.name;
  const live = raceState.phase === "racing" || raceState.phase === "countdown" || raceState.phase === "paused";
  if (racePad) racePad.hidden = live;
  if (raceNext) {
    raceNext.hidden = live;
    if (raceState.phase === "cup") raceNext.textContent = "Play again";
    else if (raceState.trackIndex >= TRACKS.length - 1) raceNext.textContent = "The cup";
    else raceNext.textContent = "Next level";
  }
  if (raceUse) {
    const item = raceState.racers[raceState.playerIndex]?.item;
    raceUse.textContent = item === "acorn" ? "Throw acorn" : item === "leaf" ? "Use leaf" : item === "honey" ? "Drop honey" : "Use";
  }
}

function openPond(): void {
  fishState = createPond(0);
  fishAcc = 0;
  fishEdge = blankPondInput();
  fishTouch.clear();
  syncFishChrome();
}

function syncFishChrome(): void {
  if (!fishState) return;
  const level = FISH_LEVELS[fishState.levelIndex];
  if (fishHeading) fishHeading.textContent = fishState.phase === "done" ? "Pond Fishing" : level.name;
  const live = fishState.phase === "playing" || fishState.phase === "paused";
  if (fishPad) fishPad.hidden = live;
  if (fishNext) {
    fishNext.hidden = live;
    fishNext.textContent = fishState.phase === "done" ? "Play again" : fishState.levelIndex >= FISH_LEVELS.length - 1 ? "The creel" : "Next level";
  }
}

function openRiver(): void {
  riverState = createRiver(0);
  riverAcc = 0;
  riverEdge = blankRiverInput();
  riverPop = null;
  riverTouch.clear();
  riverFingers.clear();
  riverKeys.left = false;
  riverKeys.right = false;
  riverKeys.up = false;
  riverKeys.down = false;
  syncRiverChrome();
}

function syncRiverChrome(): void {
  if (!riverState) return;
  const level = RIVER_LEVELS[riverState.levelIndex];
  if (riverHeading) riverHeading.textContent = riverState.phase === "done" ? "Purple Fish" : level.name;
  const live = riverState.phase === "playing" || riverState.phase === "paused";
  if (riverPad) riverPad.hidden = live;
  if (riverNext) {
    riverNext.hidden = live;
    riverNext.textContent = riverState.phase === "done" ? "Play again" : riverState.phase === "retry" ? "Try again" : riverState.levelIndex >= RIVER_LEVELS.length - 1 ? "Home" : "Next level";
  }
}

function riverSlide(): { dx: number; dy: number } {
  for (const finger of riverFingers.values()) {
    const dir = slideDirection(finger.x0, finger.y0, finger.x, finger.y);
    if (dir.dx || dir.dy) return dir;
  }
  return { dx: 0, dy: 0 };
}

function riverInput(): RiverInput {
  const slide = riverSlide();
  const pop = riverPop;
  riverPop = null;
  const cam = riverState ? riverCamera(riverState) : 0;
  return {
    dx: (riverKeys.right || riverTouch.held("right") || slide.dx > 0 ? 1 : 0) - (riverKeys.left || riverTouch.held("left") || slide.dx < 0 ? 1 : 0),
    dy: (riverKeys.down || riverTouch.held("down") || slide.dy > 0 ? 1 : 0) - (riverKeys.up || riverTouch.held("up") || slide.dy < 0 ? 1 : 0),
    dash: riverEdge.dash,
    popX: pop ? pop.x : null,
    popY: pop ? pop.y + cam : null,
    pause: riverEdge.pause,
    confirm: riverEdge.confirm,
  };
}

function openAxo(): void {
  axoState = createAxo(0);
  axoAcc = 0;
  axoEdge = blankAxoInput();
  axoTouch.clear();
  axoFingers.clear();
  axoKeys.left = false;
  axoKeys.right = false;
  axoKeys.fire = false;
  syncAxoChrome();
}

function syncAxoChrome(): void {
  if (!axoState) return;
  const level = AXO_LEVELS[axoState.levelIndex];
  if (axoHeading) axoHeading.textContent = axoState.phase === "done" ? "Axolotl Patrol" : level.name;
  const live = axoState.phase === "playing" || axoState.phase === "paused";
  if (axoPad) axoPad.hidden = live;
  if (axoNext) {
    axoNext.hidden = live;
    axoNext.textContent = axoState.phase === "done" ? "Play again" : axoState.phase === "retry" ? "Try again" : axoState.levelIndex >= AXO_LEVELS.length - 1 ? "The patrol" : "Next level";
  }
}

function axoInput(): AxoInput {
  const finger = [...axoFingers.values()].at(-1);
  return {
    dx: (axoKeys.right || axoTouch.held("right") ? 1 : 0) - (axoKeys.left || axoTouch.held("left") ? 1 : 0),
    fire: axoKeys.fire || axoTouch.held("fire") || axoFingers.size > 0,
    pause: axoEdge.pause,
    confirm: axoEdge.confirm,
    aimX: finger ? finger.x : null,
  };
}

function openRascal(): void {
  rascalState = createRascal(0);
  rascalAcc = 0;
  rascalEdge = blankRascalInput();
  rascalTouch.clear();
  rascalFingers.clear();
  rascalKeys.left = false;
  rascalKeys.right = false;
  rascalKeys.jump = false;
  syncRascalChrome();
}

function syncRascalChrome(): void {
  if (!rascalState) return;
  const level = ROOF_LEVELS[rascalState.levelIndex];
  if (rascalHeading) rascalHeading.textContent = rascalState.phase === "done" ? "Web Rascal" : level.name;
  const live = rascalState.phase === "playing" || rascalState.phase === "paused";
  if (rascalPad) rascalPad.hidden = live;
  if (rascalNext) {
    rascalNext.hidden = live;
    rascalNext.textContent = rascalState.phase === "done" ? "Play again" : rascalState.phase === "retry" ? "Try again" : rascalState.levelIndex >= ROOF_LEVELS.length - 1 ? "The nest" : "Next level";
  }
}

function rascalInput(): RascalInput {
  const running = runnerPush([...rascalFingers.values()], performance.now());
  return {
    dx: (rascalKeys.right || rascalTouch.held("right") || running ? 1 : 0) - (rascalKeys.left || rascalTouch.held("left") ? 1 : 0),
    jump: rascalEdge.jump,
    jumpHeld: rascalKeys.jump || rascalTouch.held("jump"),
    web: rascalEdge.web,
    pause: rascalEdge.pause,
    confirm: rascalEdge.confirm,
  };
}

function openCapy(): void {
  capyState = createCapy(0);
  capyAcc = 0;
  capyEdge = blankCapyInput();
  capyFieldJump = false;
  capyTouch.clear();
  capyFingers.clear();
  capyKeys.left = false;
  capyKeys.right = false;
  capyKeys.jump = false;
  syncCapyChrome();
}

function syncCapyChrome(): void {
  if (!capyState) return;
  const level = JUNGLE_LEVELS[capyState.levelIndex];
  if (capyHeading) capyHeading.textContent = capyState.phase === "done" ? "Capy Swing" : level.name;
  const live = capyState.phase === "playing" || capyState.phase === "paused";
  if (capyPad) capyPad.hidden = live;
  if (capyNext) {
    capyNext.hidden = live;
    capyNext.textContent = capyState.phase === "done" ? "Play again" : capyState.phase === "retry" ? "Try again" : capyState.levelIndex >= JUNGLE_LEVELS.length - 1 ? "The pool" : "Next level";
  }
}

function capyInput(): CapyInput {
  const running = runnerPush([...capyFingers.values()], performance.now());
  const touch = capyTouchRead({
    edgeJump: capyEdge.jump,
    keyHeld: capyKeys.jump,
    buttonHeld: capyTouch.held("jump"),
    fieldDown: capyFieldJump,
    fieldHeld: capyFingers.size > 0,
  });
  return {
    dx: (capyKeys.right || capyTouch.held("right") || running ? 1 : 0) - (capyKeys.left || capyTouch.held("left") ? 1 : 0),
    jump: touch.jump,
    jumpHeld: touch.jumpHeld,
    pause: capyEdge.pause,
    confirm: capyEdge.confirm,
  };
}

function openWaddle(): void {
  waddleState = createWaddle(0);
  waddleAcc = 0;
  waddleEdge = blankWaddleInput();
  waddleTouch.clear();
  waddleFingers.clear();
  waddleKeys.left = false;
  waddleKeys.right = false;
  waddleKeys.up = false;
  waddleKeys.down = false;
  syncWaddleChrome();
}

function syncWaddleChrome(): void {
  if (!waddleState) return;
  const level = ICE_LEVELS[waddleState.levelIndex];
  if (waddleHeading) waddleHeading.textContent = waddleState.phase === "done" ? "Ice Waddle" : level.name;
  const live = waddleState.phase === "playing" || waddleState.phase === "paused";
  if (waddlePad) waddlePad.hidden = live;
  if (waddleNext) {
    waddleNext.hidden = live;
    waddleNext.textContent = waddleState.phase === "done" ? "Play again" : waddleState.phase === "retry" ? "Try again" : waddleState.levelIndex >= ICE_LEVELS.length - 1 ? "The ice" : "Next level";
  }
}

function waddleSlide(): { dx: number; dy: number } {
  for (const finger of waddleFingers.values()) {
    const dir = slideDirection(finger.x0, finger.y0, finger.x, finger.y);
    if (dir.dx || dir.dy) return dir;
  }
  return { dx: 0, dy: 0 };
}

function waddleInput(): WaddleInput {
  const slide = waddleSlide();
  return {
    dx: (waddleKeys.right || slide.dx > 0 ? 1 : 0) - (waddleKeys.left || slide.dx < 0 ? 1 : 0),
    dy: (waddleKeys.down || slide.dy > 0 ? 1 : 0) - (waddleKeys.up || slide.dy < 0 ? 1 : 0),
    pause: waddleEdge.pause,
    confirm: waddleEdge.confirm,
  };
}

function openSpot(): void {
  spotState = null;
  spotAcc = 0;
  spotEdge = blankSpotInput();
  spotTouch.clear();
  syncSpotChrome();
}

function beginSpot(set: SpotSet): void {
  spotState = startSpot(undefined, set);
  spotAcc = 0;
  spotEdge = blankSpotInput();
  spotTouch.clear();
  syncSpotChrome();
}

function syncSpotChrome(): void {
  const live = !!spotState && (spotState.phase === "playing" || spotState.phase === "paused");
  const showSets = !spotState || spotState.phase === "done";
  if (spotPad) spotPad.hidden = live;
  if (spotAll) spotAll.hidden = !showSets;
  if (spotHard) spotHard.hidden = !showSets;
  if (spotChristmas) spotChristmas.hidden = !showSets;
  if (!spotState) {
    if (spotHeading) spotHeading.textContent = "Silk Spot";
    if (spotNext) spotNext.hidden = true;
    return;
  }
  const level = spotState.levels[spotState.levelIndex];
  if (spotHeading) spotHeading.textContent = spotState.phase === "done" ? "Silk Spot" : level.name;
  if (spotNext) {
    spotNext.hidden = live;
    spotNext.textContent = spotState.phase === "done" ? "Play again" : spotState.levelIndex >= spotState.levels.length - 1 ? "The last picture" : "Next picture";
  }
}

function spotInput(): SpotInput {
  return spotEdge;
}

function openTide(): void {
  tideState = createTide();
  tideAcc = 0;
  tideEdge = blankTideInput();
  tideKeys.up = false;
  tideKeys.down = false;
  tideKeys.left = false;
  tideKeys.right = false;
  tideTouch.clear();
  tideFingers.clear();
  syncTideChrome();
}

function syncTideChrome(): void {
  if (!tideState) return;
  if (tideHeading) {
    const mission = TIDE_MISSIONS[tideState.levelIndex];
    tideHeading.textContent = tideState.phase === "done" || !mission ? "Treasure Tide" : `${tideState.levelIndex + 1}. ${mission.name}`;
  }
  const live = tideState.phase === "playing" || tideState.phase === "paused";
  if (tidePad) tidePad.hidden = live;
  if (tideNext) {
    tideNext.hidden = live;
    tideNext.textContent = "Play again";
  }
}

function tideFingerWalk(): { dx: number; dy: number } {
  if (!tideState || tideState.mapOpen || tideState.phase !== "playing") return { dx: 0, dy: 0 };
  for (const finger of tideFingers.values()) {
    const command = tideFingerCommand(finger.x0, finger.y0, finger.x, finger.y, false);
    if (command.dx || command.dy) return command;
  }
  return { dx: 0, dy: 0 };
}

function tideInput(): TideInput {
  const walk = tideFingerWalk();
  const left = tideKeys.left || tideTouch.held("left") || walk.dx < 0;
  const right = tideKeys.right || tideTouch.held("right") || walk.dx > 0;
  const up = tideKeys.up || tideTouch.held("up") || walk.dy < 0;
  const down = tideKeys.down || tideTouch.held("down") || walk.dy > 0;
  return {
    ...tideEdge,
    dx: (left ? -1 : 0) + (right ? 1 : 0),
    dy: (up ? -1 : 0) + (down ? 1 : 0),
  };
}

let patternHoliday = false;

function openPattern(): void {
  patternState = startPattern(undefined, patternHoliday);
  patternAcc = 0;
  patternEdge = blankPatternInput();
  if (patternHoliday) document.title = "Christmas Pals";
  syncPatternChrome();
}

function syncPatternChrome(): void {
  if (!patternState) return;
  const level = patternState.levels[patternState.levelIndex];
  if (patternHeading) patternHeading.textContent = patternState.phase === "done" ? (patternState.christmas ? "Christmas Pals" : "Pattern Pals") : level.name;
  const live = patternState.phase === "playing" || patternState.phase === "paused";
  if (patternPad) patternPad.hidden = live;
  if (patternNext) {
    patternNext.hidden = live;
    patternNext.textContent = patternState.phase === "done" ? "Play again" : patternState.levelIndex >= patternState.levels.length - 1 ? "The last row" : "Next row";
  }
}

function patternInput(): PatternInput {
  return patternEdge;
}

function openEscape(): void {
  escapeState = null;
  escapeAcc = 0;
  escapeQueue = [];
  syncEscapeChrome();
}

function beginEscape(christmas: boolean): void {
  escapeState = createEscape(0, 0, christmas);
  escapeAcc = 0;
  escapeQueue = [];
  document.title = christmas ? "Christmas Escape" : "Escape Room";
  syncEscapeChrome();
}

function syncEscapeChrome(): void {
  const live = !!escapeState && (escapeState.phase === "playing" || escapeState.phase === "paused");
  const picking = !escapeState || escapeState.phase === "done";
  if (escapePad) escapePad.hidden = live;
  if (escapeRooms) escapeRooms.hidden = !picking;
  if (escapeChristmas) escapeChristmas.hidden = !picking;
  if (!escapeState) {
    if (escapeHeading) escapeHeading.textContent = "Escape Room";
    if (escapeNext) escapeNext.hidden = true;
    return;
  }
  const room = escapeState.rooms[escapeState.levelIndex];
  if (escapeHeading) {
    escapeHeading.textContent = escapeState.phase === "done"
      ? (escapeState.christmas ? "Christmas Escape" : "Escape Room")
      : `${escapeState.levelIndex + 1}. ${room.name}`;
  }
  if (escapeNext) {
    escapeNext.hidden = live || picking;
    escapeNext.textContent = escapeState.phase === "done" ? "Play again" : "Next room";
  }
}

function queueEscape(partial: Partial<EscapeInput>): void {
  escapeQueue.push({ ...blankEscapeInput(), ...partial });
}

function openBreaker(): void {
  breakerState = createBreaker();
  breakerAcc = 0;
  breakerAim = null;
  breakerLaunch = false;
  breakerPause = false;
  breakerConfirm = false;
  breakerKeys.left = false;
  breakerKeys.right = false;
  syncBreakerChrome();
}

function syncBreakerChrome(): void {
  if (!breakerState) return;
  const level = BREAKER_LEVELS[breakerState.levelIndex];
  if (breakerHeading) breakerHeading.textContent = breakerState.phase === "done" ? "Unicorn Breaker" : `${breakerState.levelIndex + 1}. ${level.name}`;
  const live = breakerState.phase === "playing" || breakerState.phase === "paused";
  if (breakerPad) breakerPad.hidden = live;
  if (breakerNext) {
    breakerNext.hidden = live;
    breakerNext.textContent = breakerState.phase === "done" ? "Play again" : breakerState.levelIndex >= 4 ? "The last sky" : "Next sky";
  }
}

function openMaze(): void {
  mazeState = createMaze();
  mazeAcc = 0;
  mazePause = false;
  mazeConfirm = false;
  mazeKeys.up = false;
  mazeKeys.down = false;
  mazeKeys.left = false;
  mazeKeys.right = false;
  mazeTouch.clear();
  mazeFingers.clear();
  syncMazeChrome();
}

function syncMazeChrome(): void {
  if (!mazeState) return;
  const level = MAZE_LEVELS[mazeState.levelIndex];
  if (mazeHeading) mazeHeading.textContent = mazeState.phase === "done" ? "Corn Maze" : `${mazeState.levelIndex + 1}. ${level.name}`;
  const live = mazeState.phase === "playing" || mazeState.phase === "paused";
  if (mazePad) mazePad.hidden = live;
  if (mazeNext) {
    mazeNext.hidden = live;
    mazeNext.textContent = mazeState.phase === "done" ? "Play again" : mazeState.levelIndex >= 4 ? "The last maze" : "Next maze";
  }
}

function mazeSlide(): { dx: number; dy: number } {
  for (const finger of mazeFingers.values()) {
    const dir = slideDirection(finger.x0, finger.y0, finger.x, finger.y);
    if (dir.dx || dir.dy) return dir;
  }
  return { dx: 0, dy: 0 };
}

function mazeInput() {
  const slide = mazeSlide();
  const input = {
    ...blankMazeInput(),
    dx: (mazeKeys.right || slide.dx > 0 ? 1 : 0) - (mazeKeys.left || slide.dx < 0 ? 1 : 0),
    dy: (mazeKeys.down || slide.dy > 0 ? 1 : 0) - (mazeKeys.up || slide.dy < 0 ? 1 : 0),
    pause: mazePause,
    confirm: mazeConfirm,
  };
  mazePause = false;
  mazeConfirm = false;
  return input;
}

function openCrane(): void {
  craneState = createCrane();
  craneAcc = 0;
  craneAction = false;
  cranePause = false;
  craneConfirm = false;
  craneAim = null;
  craneKeys.up = false;
  craneKeys.down = false;
  craneKeys.left = false;
  craneKeys.right = false;
  craneHold.up = false;
  craneHold.down = false;
  syncCraneChrome();
}

function syncCraneChrome(): void {
  if (!craneState) return;
  const job = CRANE_JOBS[craneState.levelIndex];
  if (craneHeading) craneHeading.textContent = craneState.phase === "done" ? "Yard Crane" : `${craneState.levelIndex + 1}. ${job.name}`;
  const live = craneState.phase === "playing" || craneState.phase === "paused";
  if (cranePad) cranePad.hidden = live;
  if (craneNext) {
    craneNext.hidden = live;
    craneNext.textContent = craneState.phase === "done" ? "Play again" : craneState.levelIndex >= 4 ? "The last job" : "Next job";
  }
}

function craneInput() {
  let dx = (craneKeys.right ? 1 : 0) - (craneKeys.left ? 1 : 0);
  let dy = (craneKeys.down || craneHold.down ? 1 : 0) - (craneKeys.up || craneHold.up ? 1 : 0);
  if (craneAim && craneState && dx === 0 && dy === 0) {
    const hookY = craneState.tool === "ball" ? craneState.ballY : craneState.hookY;
    if (Math.abs(craneAim.x - craneState.trolleyX) > 6) dx = craneAim.x > craneState.trolleyX ? 1 : -1;
    if (Math.abs(craneAim.y - hookY) > 6) dy = craneAim.y > hookY ? 1 : -1;
  }
  const input = {
    ...blankCraneInput(),
    dx,
    dy,
    action: craneAction,
    pause: cranePause,
    confirm: craneConfirm,
  };
  craneAction = false;
  cranePause = false;
  craneConfirm = false;
  return input;
}

function openHero(): void {
  heroState = createHero();
  heroAcc = 0;
  heroPause = false;
  heroConfirm = false;
  heroLanes[0] = false;
  heroLanes[1] = false;
  heroLanes[2] = false;
  heroLanes[3] = false;
  heroKeys[0] = false;
  heroKeys[1] = false;
  heroKeys[2] = false;
  heroKeys[3] = false;
  heroPointers.clear();
  syncHeroChrome();
}

function syncHeroChrome(): void {
  if (!heroState) return;
  const level = HERO_LEVELS[heroState.levelIndex];
  if (heroHeading) heroHeading.textContent = heroState.phase === "done" ? "Note Hero" : `${heroState.levelIndex + 1}. ${level.name}`;
  const live = heroState.phase === "playing" || heroState.phase === "paused";
  if (heroPad) heroPad.hidden = live;
  if (heroNext) {
    heroNext.hidden = live;
    heroNext.textContent = heroState.phase === "done" ? "Play again" : heroState.levelIndex >= 14 ? "The last song" : "Next song";
  }
}

function openPups(): void {
  pupsState = createPups();
  pupsAcc = 0;
  pupsRescue = false;
  pupsPause = false;
  pupsConfirm = false;
  pupsKeys.up = false;
  pupsKeys.down = false;
  pupsKeys.left = false;
  pupsKeys.right = false;
  pupsTouch.clear();
  pupsFingers.clear();
  syncPupsChrome();
}

function syncPupsChrome(): void {
  if (!pupsState) return;
  const mission = PUP_MISSIONS[pupsState.levelIndex];
  if (pupsHeading) pupsHeading.textContent = pupsState.phase === "done" ? "Rescue Pups" : `${pupsState.levelIndex + 1}. ${mission.name}`;
  const live = pupsState.phase === "playing" || pupsState.phase === "paused";
  if (pupsPad) pupsPad.hidden = live;
  if (pupsNext) {
    pupsNext.hidden = live;
    pupsNext.textContent = pupsState.phase === "done" ? "Play again" : pupsState.levelIndex >= 4 ? "The last mission" : "Next mission";
  }
}

function openHat(): void {
  hatState = createHat();
  hatAcc = 0;
  hatJump = false;
  hatPause = false;
  hatConfirm = false;
  hatKeys.left = false;
  hatKeys.right = false;
  hatTouch.clear();
  hatFingers.clear();
  syncHatChrome();
}

function syncHatChrome(): void {
  if (!hatState) return;
  const room = HAT_ROOMS[hatState.levelIndex];
  if (hatHeading) hatHeading.textContent = hatState.phase === "done" ? "Tall Hat" : `${hatState.levelIndex + 1}. ${room.name}`;
  const live = hatState.phase === "playing" || hatState.phase === "paused";
  if (hatPad) hatPad.hidden = live;
  if (hatNext) {
    hatNext.hidden = live;
    hatNext.textContent = hatState.phase === "done" ? "Play again" : hatState.levelIndex >= 4 ? "The last room" : "Next room";
  }
}

function hatSlide(): number {
  for (const finger of hatFingers.values()) {
    const dir = slideDirection(finger.x0, finger.y0, finger.x, finger.y);
    if (dir.dx) return dir.dx;
  }
  return 0;
}

function hatInput() {
  const slide = hatSlide();
  const input = {
    ...blankHatInput(),
    dx: (hatKeys.right || slide > 0 ? 1 : 0) - (hatKeys.left || slide < 0 ? 1 : 0),
    jump: hatJump,
    pause: hatPause,
    confirm: hatConfirm,
  };
  hatJump = false;
  hatPause = false;
  hatConfirm = false;
  return input;
}

function pupsSlide(): { dx: number; dy: number } {
  for (const finger of pupsFingers.values()) {
    const dir = slideDirection(finger.x0, finger.y0, finger.x, finger.y);
    if (dir.dx || dir.dy) return dir;
  }
  return { dx: 0, dy: 0 };
}

function pupsInput() {
  const slide = pupsSlide();
  const input = {
    ...blankPupInput(),
    dx: (pupsKeys.right || slide.dx > 0 ? 1 : 0) - (pupsKeys.left || slide.dx < 0 ? 1 : 0),
    dy: (pupsKeys.down || slide.dy > 0 ? 1 : 0) - (pupsKeys.up || slide.dy < 0 ? 1 : 0),
    rescue: pupsRescue,
    pause: pupsPause,
    confirm: pupsConfirm,
  };
  pupsRescue = false;
  pupsPause = false;
  pupsConfirm = false;
  return input;
}

function heroInput() {
  heroLanes[0] = false;
  heroLanes[1] = false;
  heroLanes[2] = false;
  heroLanes[3] = false;
  for (const lane of heroPointers.values()) heroLanes[lane] = true;
  const input = {
    ...blankHeroInput(),
    lanes: heroLanes.map((down, lane) => down || heroKeys[lane] || heroTap[lane]),
    pause: heroPause,
    confirm: heroConfirm,
  };
  heroTap[0] = false;
  heroTap[1] = false;
  heroTap[2] = false;
  heroTap[3] = false;
  heroPause = false;
  heroConfirm = false;
  return input;
}

function breakerInput() {
  const input = {
    ...blankBreakerInput(),
    dx: (breakerKeys.right ? 1 : 0) - (breakerKeys.left ? 1 : 0),
    aimX: breakerAim,
    launch: breakerLaunch,
    pause: breakerPause,
    confirm: breakerConfirm,
  };
  breakerLaunch = false;
  breakerPause = false;
  breakerConfirm = false;
  return input;
}

function openHangman(): void {
  hangmanState = startHangman("easy");
  hangmanAcc = 0;
  hangmanQueue = [];
  syncHangmanChrome();
}

function syncHangmanChrome(): void {
  if (!hangmanState) return;
  const meta = difficultyMeta(hangmanState.difficulty);
  if (hangmanHeading) hangmanHeading.textContent = hangmanState.phase === "done" ? "Hangman" : `${meta.label} · ${meta.grade}`;
  const live = hangmanState.phase === "playing" || hangmanState.phase === "paused";
  if (hangmanPad) hangmanPad.hidden = live;
  if (hangmanNext) {
    hangmanNext.hidden = live;
    const last = hangmanState.wordIndex >= hangmanState.words.length - 1;
    hangmanNext.textContent = hangmanState.phase === "done" ? "Play again" : last ? "See score" : "Next word";
  }
}

function queueHangman(partial: Partial<HangmanInput>): void {
  hangmanQueue.push({ ...blankHangmanInput(), ...partial });
}

function openBurst(): void {
  burstState = createBurst(0);
  burstAcc = 0;
  burstEdge = blankBurstInput();
  burstTouch.clear();
  syncBurstChrome();
}

function syncBurstChrome(): void {
  if (!burstState) return;
  const level = BURST_LEVELS[burstState.levelIndex];
  if (burstHeading) burstHeading.textContent = burstState.phase === "done" ? "Berry Burst" : level.name;
  const live = burstState.phase === "playing" || burstState.phase === "paused";
  if (burstPad) burstPad.hidden = live;
  if (burstNext) {
    burstNext.hidden = live;
    burstNext.textContent = burstState.phase === "done" ? "Play again" : burstState.phase === "retry" ? "Try again" : burstState.levelIndex >= BURST_LEVELS.length - 1 ? "The last garden" : "Next garden";
  }
}

function burstInput(): BurstInput {
  return burstEdge;
}

function openHunt(): void {
  huntState = startHunt();
  huntAcc = 0;
  huntEdge = blankHuntInput();
  huntTouch.clear();
  huntDrag = null;
  syncHuntChrome();
}

function syncHuntChrome(): void {
  if (!huntState) return;
  const level = huntState.levels[huntState.levelIndex];
  if (huntHeading) huntHeading.textContent = huntState.phase === "done" ? "Word Hunt" : level.name;
  const live = huntState.phase === "playing" || huntState.phase === "paused";
  if (huntPad) huntPad.hidden = live;
  if (huntNext) {
    huntNext.hidden = live;
    huntNext.textContent = huntState.phase === "done" ? "Play again" : huntState.levelIndex >= huntState.levels.length - 1 ? "The last puzzle" : "Next puzzle";
  }
}

function openSkate(): void {
  skateState = createSkate(0);
  skateAcc = 0;
  skateEdge = blankSkateInput();
  skateKeys.left = false;
  skateKeys.right = false;
  skateKeys.brake = false;
  skateKeys.crouch = false;
  skateKeys.jump = false;
  skatePointers = [];
  skateTouchHeld = blankSkateTouch();
  syncSkateChrome();
}

function syncSkateTouch(now = performance.now()): void {
  const reading = readSkateTouch(skatePointers, now);
  skatePointers = reading.pointers;
  skateTouchHeld = reading.held;
  if (reading.jump) skateEdge = { ...skateEdge, jump: true };
  if (reading.pause) skateEdge = { ...skateEdge, pause: true };
}

function syncSkateChrome(): void {
  if (!skateState) return;
  const level = SKATE_LEVELS[skateState.levelIndex];
  if (skateHeading) skateHeading.textContent = skateState.phase === "done" ? "Ollie Cat" : level.name;
  const live = skateState.phase === "playing" || skateState.phase === "paused";
  if (skatePad) skatePad.hidden = live;
  if (skateNext) {
    skateNext.hidden = live;
    skateNext.textContent = skateState.phase === "done" ? "Play again" : skateState.phase === "retry" ? "Try again" : skateState.levelIndex >= SKATE_LEVELS.length - 1 ? "The park" : "Next level";
  }
}

function skateInput(): SkateInput {
  syncSkateTouch();
  return {
    dx: skateKeys.brake ? -1 : 0,
    steer: skateSteer(),
    crouch: skateKeys.crouch || skateTouchHeld.crouch,
    jump: skateEdge.jump,
    pause: skateEdge.pause,
    confirm: skateEdge.confirm,
  };
}

function skateSteer(): number {
  let steer = (skateKeys.right || skateTouchHeld.right ? 1 : 0) - (skateKeys.left || skateTouchHeld.left ? 1 : 0);
  for (const pointer of skatePointers) {
    if (pointer.origin !== "field") continue;
    steer += sideSteer(pointer.x);
  }
  return Math.max(-1, Math.min(1, steer));
}

function huntInput(): HuntInput {
  if (!huntDrag) return huntEdge;
  return { ...huntEdge, tracking: true, x: huntDrag.x, y: huntDrag.y, x2: huntDrag.x2, y2: huntDrag.y2 };
}

function canvasPoint(surface: HTMLCanvasElement, event: PointerEvent): { x: number; y: number } {
  const rect = surface.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) * surface.width) / rect.width,
    y: ((event.clientY - rect.top) * surface.height) / rect.height,
  };
}

function fishInput(): PondInput {
  return {
    dx: (fishKeys.right || fishTouch.held("right") ? 1 : 0) - (fishKeys.left || fishTouch.held("left") ? 1 : 0),
    dy: (fishKeys.down || fishTouch.held("down") ? 1 : 0) - (fishKeys.up || fishTouch.held("up") ? 1 : 0),
    catch: fishEdge.catch,
    pause: fishEdge.pause,
    confirm: fishEdge.confirm,
  };
}

function startRace(): void {
  raceState = createRace(selectedId);
  raceScreen = "play";
  raceAcc = 0;
  raceEdge = blankRaceInput();
  raceTouch.clear();
  raceFingers.clear();
  syncRaceChrome();
  requestAnimationFrame(() => fit());
}

function raceSteer(): number {
  let steer = (raceKeys.right || raceTouch.held("right") ? 1 : 0) - (raceKeys.left || raceTouch.held("left") ? 1 : 0);
  if (raceState?.phase === "racing") {
    for (const finger of raceFingers.values()) {
      const side = sideSteer(finger.x);
      if (side) steer += side;
    }
  }
  return steer;
}

function holdRaceButton(button: HTMLButtonElement, event: PointerEvent): void {
  const name = button.dataset.race ?? "";
  if (name === "left") raceKeys.left = true;
  if (name === "right") raceKeys.right = true;
  if (name === "brake") raceKeys.brake = true;
  if (name === "use" || name === "pause") {
    raceEdge = {
      ...raceEdge,
      use: raceEdge.use || name === "use",
      pause: raceEdge.pause || name === "pause",
    };
  }
  if (name === "left" || name === "right" || name === "brake") {
    button.classList.add("is-held");
    if (!button.hasPointerCapture(event.pointerId)) button.setPointerCapture(event.pointerId);
  }
}

function releaseRaceButton(button: HTMLButtonElement, event: PointerEvent): void {
  const name = button.dataset.race ?? "";
  if (name === "left") raceKeys.left = false;
  if (name === "right") raceKeys.right = false;
  if (name === "brake") raceKeys.brake = false;
  button.classList.remove("is-held");
  if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
}

if (picker) {
  for (const character of CHARACTERS) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.character = character.id;
    button.innerHTML = `${character.name}<small>${character.species}</small>`;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      selectedId = character.id;
      syncRaceChrome();
    });
    picker.append(button);
  }
  const start = document.createElement("button");
  start.type = "button";
  start.id = "race-start";
  start.textContent = "Start race";
  start.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    startRace();
  });
  picker.append(start);
}

function menuCard(id: string, next: Mode): void {
  const button = document.querySelector<HTMLElement>(id);
  if (button) bindMenuCard(button, () => show(next));
}
const patternButton = document.querySelector<HTMLElement>("#play-pattern");
const christmasButton = document.querySelector<HTMLElement>("#play-pattern-christmas");
if (patternButton) bindMenuCard(patternButton, () => {
  patternHoliday = false;
  show("pattern");
});
if (christmasButton) bindMenuCard(christmasButton, () => {
  patternHoliday = true;
  show("pattern");
});
menuCard("#play-escape", "escape");
menuCard("#play-hat", "hat");
menuCard("#play-pups", "pups");
menuCard("#play-sky", "sky");
menuCard("#play-hose", "hose");
menuCard("#play-dig", "dig");
menuCard("#play-bay", "bay");
menuCard("#play-fix", "fix");
menuCard("#play-build", "build");
menuCard("#play-cards", "cards");
menuCard("#play-tic", "tic");
menuCard("#play-jar", "jar");
menuCard("#play-song", "song");
menuCard("#play-hero", "hero");
menuCard("#play-crane", "crane");
menuCard("#play-maze", "maze");
menuCard("#play-breaker", "breaker");
menuCard("#play-hangman", "hangman");
menuCard("#play-tide", "tide");
menuCard("#play-crab", "crab");
menuCard("#play-race", "race");
menuCard("#play-fish", "fish");
menuCard("#play-river", "river");
menuCard("#play-axo", "axo");
menuCard("#play-rascal", "rascal");
menuCard("#play-capy", "capy");
menuCard("#play-waddle", "waddle");
menuCard("#play-spot", "spot");
menuCard("#play-burst", "burst");
menuCard("#play-hunt", "hunt");
menuCard("#play-skate", "skate");
menuCard("#open-settings", "settings");
document.querySelector("#crab-settings")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("settings");
});
document.querySelector("#settings-play")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("crab");
});
document.querySelector("#settings-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#crab-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#race-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#fish-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#river-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#axo-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#rascal-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#capy-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#waddle-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#spot-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#tide-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#pattern-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#escape-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#hangman-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#breaker-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#maze-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#crane-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#hero-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#pups-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#hat-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#burst-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#hunt-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
document.querySelector("#skate-games")?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  show("menu");
});
raceNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!raceState) return;
  if (raceState.phase === "cup") openGarage();
  else raceState = advanceCup(raceState);
  syncRaceChrome();
});
fishNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!fishState) return;
  fishState = advancePond(fishState);
  syncFishChrome();
});
riverNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!riverState) return;
  riverState = advanceRiver(riverState);
  syncRiverChrome();
});
axoNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!axoState) return;
  axoState = advanceAxo(axoState);
  syncAxoChrome();
});
rascalNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!rascalState) return;
  rascalState = advanceRascal(rascalState);
  syncRascalChrome();
});
capyNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!capyState) return;
  capyState = advanceCapy(capyState);
  syncCapyChrome();
});
waddleNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!waddleState) return;
  waddleState = advanceWaddle(waddleState);
  syncWaddleChrome();
});
spotAll?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  beginSpot("all");
});
spotHard?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  beginSpot("hard");
});
spotChristmas?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  beginSpot("christmas");
});
spotNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!spotState) return;
  spotState = advanceSpot(spotState);
  syncSpotChrome();
});
tideNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!tideState) return;
  tideState = advanceTide(tideState);
  syncTideChrome();
});
patternNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!patternState) return;
  patternState = advancePattern(patternState);
  syncPatternChrome();
});
escapeRooms?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  beginEscape(false);
});
escapeChristmas?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  beginEscape(true);
});
escapeNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!escapeState) return;
  escapeState = advanceEscape(escapeState);
  syncEscapeChrome();
});
hangmanNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!hangmanState) return;
  hangmanState = advanceHangman(hangmanState);
  syncHangmanChrome();
});
burstNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!burstState) return;
  burstState = advanceBurst(burstState);
  syncBurstChrome();
});
huntNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!huntState) return;
  huntState = advanceHunt(huntState);
  syncHuntChrome();
});
skateNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!skateState) return;
  skateState = advanceSkate(skateState);
  syncSkateChrome();
});
breakerNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!breakerState) return;
  breakerState = advanceBreaker(breakerState);
  syncBreakerChrome();
});
craneNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!craneState) return;
  craneState = advanceCrane(craneState);
  syncCraneChrome();
});
heroNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!heroState) return;
  heroState = advanceHero(heroState);
  syncHeroChrome();
});
pupsNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!pupsState) return;
  pupsState = advancePups(pupsState);
  syncPupsChrome();
});
hatNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!hatState) return;
  hatState = advanceHat(hatState);
  syncHatChrome();
});
mazeNext?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!mazeState) return;
  mazeState = advanceMaze(mazeState);
  syncMazeChrome();
});

if (tuneTabs && tuneForm) {
  mountLevelSettings(tuneTabs, tuneForm, tunes, defaultTunes(LEVELS), (next) => {
    tunes = next;
    saveTunes(tunes, tuneStore);
  });
}

window.addEventListener("keydown", (event) => {
  const target = event.target;
  if (target instanceof HTMLElement && target.closest("input, textarea, select")) return;
  if (mode === "tide") {
    if (event.code === "ArrowLeft" || event.code === "KeyA") tideKeys.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") tideKeys.right = true;
    if (event.code === "ArrowUp" || event.code === "KeyW") tideKeys.up = true;
    if (event.code === "ArrowDown" || event.code === "KeyS") tideKeys.down = true;
    if (!event.repeat && (event.code === "Space" || event.code === "Enter" || event.code === "KeyF")) tideEdge = { ...tideEdge, action: true };
    if (!event.repeat && event.code === "KeyM") tideEdge = { ...tideEdge, map: true };
    if (event.code === "Escape") tideEdge = { ...tideEdge, pause: true };
    if (event.code === "Enter") tideEdge = { ...tideEdge, confirm: true };
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS", "Space"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "hat") {
    if (!hatState) return;
    if (event.code === "ArrowLeft" || event.code === "KeyA") hatKeys.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") hatKeys.right = true;
    if (!event.repeat && (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW")) hatJump = true;
    if (!event.repeat && event.code === "Escape") hatPause = true;
    if (!event.repeat && event.code === "Enter") hatConfirm = true;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "KeyA", "KeyD", "KeyW", "Space", "Enter"].includes(event.code)) event.preventDefault();
    return;
  }
  if (isPackMode(mode)) {
    pack.keydown(mode, event);
    return;
  }
  if (mode === "pups") {
    if (!pupsState) return;
    if (event.code === "ArrowLeft" || event.code === "KeyA") pupsKeys.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") pupsKeys.right = true;
    if (event.code === "ArrowUp" || event.code === "KeyW") pupsKeys.up = true;
    if (event.code === "ArrowDown" || event.code === "KeyS") pupsKeys.down = true;
    if (!event.repeat && event.code === "Space") pupsRescue = true;
    if (!event.repeat && event.code === "Escape") pupsPause = true;
    if (!event.repeat && event.code === "Enter") pupsConfirm = true;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS", "Space", "Enter"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "hero") {
    if (!heroState) return;
    if (event.code === "Digit1" || event.code === "KeyD") {
      heroKeys[0] = true;
      heroTap[0] = true;
    }
    if (event.code === "Digit2" || event.code === "KeyF") {
      heroKeys[1] = true;
      heroTap[1] = true;
    }
    if (event.code === "Digit3" || event.code === "KeyJ") {
      heroKeys[2] = true;
      heroTap[2] = true;
    }
    if (event.code === "Digit4" || event.code === "KeyK") {
      heroKeys[3] = true;
      heroTap[3] = true;
    }
    if (!event.repeat && event.code === "Escape") heroPause = true;
    if (!event.repeat && event.code === "Enter") heroConfirm = true;
    if (["Digit1", "Digit2", "Digit3", "Digit4", "KeyD", "KeyF", "KeyJ", "KeyK", "Enter"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "crane") {
    if (!craneState) return;
    if (event.code === "ArrowLeft" || event.code === "KeyA") craneKeys.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") craneKeys.right = true;
    if (event.code === "ArrowUp" || event.code === "KeyW") craneKeys.up = true;
    if (event.code === "ArrowDown" || event.code === "KeyS") craneKeys.down = true;
    if (!event.repeat && event.code === "Space") craneAction = true;
    if (!event.repeat && event.code === "Escape") cranePause = true;
    if (!event.repeat && event.code === "Enter") craneConfirm = true;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS", "Space", "Enter"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "maze") {
    if (!mazeState) return;
    if (event.code === "ArrowLeft" || event.code === "KeyA") mazeKeys.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") mazeKeys.right = true;
    if (event.code === "ArrowUp" || event.code === "KeyW") mazeKeys.up = true;
    if (event.code === "ArrowDown" || event.code === "KeyS") mazeKeys.down = true;
    if (!event.repeat && event.code === "Escape") mazePause = true;
    if (!event.repeat && event.code === "Enter") mazeConfirm = true;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS", "Enter"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "breaker") {
    if (!breakerState) return;
    if (event.code === "ArrowLeft" || event.code === "KeyA") breakerKeys.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") breakerKeys.right = true;
    if (event.code === "Space") breakerLaunch = true;
    if (event.code === "Escape") breakerPause = true;
    if (event.code === "Enter") breakerConfirm = true;
    if (["ArrowLeft", "ArrowRight", "KeyA", "KeyD", "Space", "Enter"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "hangman") {
    if (!event.ctrlKey && !event.metaKey && !event.altKey && event.code.startsWith("Key") && event.code.length === 4) {
      queueHangman({ letter: event.code.slice(3) });
      event.preventDefault();
      return;
    }
    if (event.code === "Digit1" || event.code === "Numpad1") queueHangman({ difficulty: "easy" });
    if (event.code === "Digit2" || event.code === "Numpad2") queueHangman({ difficulty: "medium" });
    if (event.code === "Digit3" || event.code === "Numpad3") queueHangman({ difficulty: "hard" });
    if (event.code === "Escape") queueHangman({ pause: true });
    if (event.code === "Enter" || event.code === "NumpadEnter") queueHangman({ confirm: true });
    if (["Digit1", "Digit2", "Digit3", "Numpad1", "Numpad2", "Numpad3", "Enter", "NumpadEnter"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "escape") {
    if (!escapeState) return;
    const digit = event.code.startsWith("Digit") ? Number(event.code.slice(5)) : event.code.startsWith("Numpad") && event.code.length === 7 ? Number(event.code.slice(6)) : null;
    if (digit != null && digit >= 0 && digit <= 9) queueEscape({ digit });
    if (event.code === "Backspace") queueEscape({ back: true });
    if (event.code === "Escape") queueEscape({ pause: true });
    if (event.code === "Enter" || event.code === "NumpadEnter") queueEscape({ open: true, confirm: true });
    if (event.code.startsWith("Digit") || event.code.startsWith("Numpad") || event.code === "Backspace" || event.code === "Enter") event.preventDefault();
    return;
  }
  if (mode === "pattern") {
    if (event.code === "Digit1" || event.code === "Numpad1") patternEdge = { ...patternEdge, choice: 0 };
    if (event.code === "Digit2" || event.code === "Numpad2") patternEdge = { ...patternEdge, choice: 1 };
    if (event.code === "Digit3" || event.code === "Numpad3") patternEdge = { ...patternEdge, choice: 2 };
    if (event.code === "Escape") patternEdge = { ...patternEdge, pause: true };
    if (event.code === "Enter") patternEdge = { ...patternEdge, confirm: true };
    if (["Digit1", "Digit2", "Digit3", "Numpad1", "Numpad2", "Numpad3"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "hunt") {
    if (event.code === "KeyH") huntEdge = { ...huntEdge, hint: true };
    if (event.code === "Escape") huntEdge = { ...huntEdge, pause: true };
    if (event.code === "Enter") huntEdge = { ...huntEdge, confirm: true };
    if (event.code === "KeyH") event.preventDefault();
    return;
  }
  if (mode === "burst") {
    if (event.code === "KeyH") burstEdge = { ...burstEdge, hint: true };
    if (event.code === "Escape") burstEdge = { ...burstEdge, pause: true };
    if (event.code === "Enter") burstEdge = { ...burstEdge, confirm: true };
    if (event.code === "KeyH") event.preventDefault();
    return;
  }
  if (mode === "spot") {
    if (event.code === "KeyH") spotEdge = { ...spotEdge, hint: true };
    if (event.code === "Escape") spotEdge = { ...spotEdge, pause: true };
    if (event.code === "Enter") spotEdge = { ...spotEdge, confirm: true };
    if (event.code === "KeyH") event.preventDefault();
    return;
  }
  if (mode === "waddle") {
    if (event.code === "ArrowLeft" || event.code === "KeyA") waddleKeys.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") waddleKeys.right = true;
    if (event.code === "ArrowUp" || event.code === "KeyW") waddleKeys.up = true;
    if (event.code === "ArrowDown" || event.code === "KeyS") waddleKeys.down = true;
    if (event.code === "Escape") waddleEdge = { ...waddleEdge, pause: true };
    if (event.code === "Enter") waddleEdge = { ...waddleEdge, confirm: true };
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "capy") {
    if (event.code === "ArrowLeft" || event.code === "KeyA") capyKeys.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") capyKeys.right = true;
    if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") capyKeys.jump = true;
    if (!event.repeat && (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW")) capyEdge = { ...capyEdge, jump: true };
    if (event.code === "Escape") capyEdge = { ...capyEdge, pause: true };
    if (event.code === "Enter") capyEdge = { ...capyEdge, confirm: true };
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "KeyA", "KeyD", "KeyW", "Space"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "skate") {
    if (event.code === "ArrowLeft" || event.code === "KeyA") skateKeys.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") skateKeys.right = true;
    if (event.code === "ArrowDown" || event.code === "KeyS") skateKeys.crouch = true;
    if (event.code === "ShiftLeft" || event.code === "ShiftRight") skateKeys.brake = true;
    if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") skateKeys.jump = true;
    if (!event.repeat && (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW")) skateEdge = { ...skateEdge, jump: true };
    if (event.code === "Escape") skateEdge = { ...skateEdge, pause: true };
    if (event.code === "Enter") skateEdge = { ...skateEdge, confirm: true };
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS", "Space"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "rascal") {
    if (event.code === "ArrowLeft" || event.code === "KeyA") rascalKeys.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") rascalKeys.right = true;
    if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") rascalKeys.jump = true;
    if (!event.repeat && (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW")) rascalEdge = { ...rascalEdge, jump: true };
    if (!event.repeat && (event.code === "KeyF" || event.code === "ShiftLeft" || event.code === "ShiftRight")) rascalEdge = { ...rascalEdge, web: true };
    if (event.code === "Escape") rascalEdge = { ...rascalEdge, pause: true };
    if (event.code === "Enter") rascalEdge = { ...rascalEdge, confirm: true };
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "KeyA", "KeyD", "KeyW", "Space", "KeyF"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "axo") {
    if (event.code === "ArrowLeft" || event.code === "KeyA") axoKeys.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") axoKeys.right = true;
    if (event.code === "Space") axoKeys.fire = true;
    if (event.code === "Escape") axoEdge = { ...axoEdge, pause: true };
    if (event.code === "Enter") axoEdge = { ...axoEdge, confirm: true };
    if (["ArrowLeft", "ArrowRight", "KeyA", "KeyD", "Space"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "river") {
    if (event.code === "ArrowLeft" || event.code === "KeyA") riverKeys.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") riverKeys.right = true;
    if (event.code === "ArrowUp" || event.code === "KeyW") riverKeys.up = true;
    if (event.code === "ArrowDown" || event.code === "KeyS") riverKeys.down = true;
    if (!event.repeat && event.code === "Space") riverEdge = { ...riverEdge, dash: true };
    if (event.code === "Escape") riverEdge = { ...riverEdge, pause: true };
    if (event.code === "Enter") riverEdge = { ...riverEdge, confirm: true };
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS", "Space"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "fish") {
    if (event.code === "ArrowLeft" || event.code === "KeyA") fishKeys.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") fishKeys.right = true;
    if (event.code === "ArrowUp" || event.code === "KeyW") fishKeys.up = true;
    if (event.code === "ArrowDown" || event.code === "KeyS") fishKeys.down = true;
    if (event.code === "Space") fishEdge = { ...fishEdge, catch: true };
    if (event.code === "Escape") fishEdge = { ...fishEdge, pause: true };
    if (event.code === "Enter") fishEdge = { ...fishEdge, confirm: true };
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS", "Space"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode === "race") {
    if (event.code === "ArrowLeft" || event.code === "KeyA") raceKeys.left = true;
    if (event.code === "ArrowRight" || event.code === "KeyD") raceKeys.right = true;
    if (event.code === "ArrowDown" || event.code === "KeyS") raceKeys.brake = true;
    if (event.code === "Space") raceEdge = { ...raceEdge, use: true };
    if (event.code === "Escape") raceEdge = { ...raceEdge, pause: true };
    if (event.code === "Enter") raceEdge = { ...raceEdge, confirm: true };
    if (["ArrowLeft", "ArrowRight", "ArrowDown", "KeyA", "KeyD", "KeyS", "Space"].includes(event.code)) event.preventDefault();
    return;
  }
  if (mode !== "crab") return;
  const input = keyDown(event.code, state.phase);
  if (input.dx || input.dy || input.tuck || input.pause || input.confirm || input.start) {
    event.preventDefault();
    queue(input);
  }
});

window.addEventListener("keyup", (event) => {
  pack.keyup(event);
  if (event.code === "Digit1" || event.code === "KeyD") heroKeys[0] = false;
  if (event.code === "Digit2" || event.code === "KeyF") heroKeys[1] = false;
  if (event.code === "Digit3" || event.code === "KeyJ") heroKeys[2] = false;
  if (event.code === "Digit4" || event.code === "KeyK") heroKeys[3] = false;
  if (event.code === "ArrowLeft" || event.code === "KeyA") {
    raceKeys.left = false;
    fishKeys.left = false;
    axoKeys.left = false;
    rascalKeys.left = false;
    capyKeys.left = false;
    waddleKeys.left = false;
    riverKeys.left = false;
    skateKeys.left = false;
    tideKeys.left = false;
    breakerKeys.left = false;
    mazeKeys.left = false;
    craneKeys.left = false;
    pupsKeys.left = false;
    hatKeys.left = false;
  }
  if (event.code === "ArrowRight" || event.code === "KeyD") {
    raceKeys.right = false;
    fishKeys.right = false;
    axoKeys.right = false;
    rascalKeys.right = false;
    capyKeys.right = false;
    waddleKeys.right = false;
    riverKeys.right = false;
    skateKeys.right = false;
    tideKeys.right = false;
    breakerKeys.right = false;
    mazeKeys.right = false;
    craneKeys.right = false;
    pupsKeys.right = false;
    hatKeys.right = false;
  }
  if (event.code === "ArrowUp" || event.code === "KeyW") {
    waddleKeys.up = false;
    riverKeys.up = false;
    tideKeys.up = false;
    mazeKeys.up = false;
    craneKeys.up = false;
    pupsKeys.up = false;
  }
  if (event.code === "ArrowDown" || event.code === "KeyS") {
    waddleKeys.down = false;
    riverKeys.down = false;
    skateKeys.crouch = false;
    tideKeys.down = false;
    mazeKeys.down = false;
    craneKeys.down = false;
    pupsKeys.down = false;
  }
  if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") {
    rascalKeys.jump = false;
    capyKeys.jump = false;
    skateKeys.jump = false;
  }
  if (event.code === "Space") axoKeys.fire = false;
  if (event.code === "ShiftLeft" || event.code === "ShiftRight") skateKeys.brake = false;
  if (event.code === "ArrowUp" || event.code === "KeyW") fishKeys.up = false;
  if (event.code === "ArrowDown" || event.code === "KeyS") {
    raceKeys.brake = false;
    fishKeys.down = false;
  }
});

document.querySelectorAll<HTMLButtonElement>("button[data-input]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    if (mode !== "crab") return;
    event.preventDefault();
    const input = buttonToInput(button.dataset.input ?? "");
    if (input.dx !== 0 || input.dy !== 0) {
      held = { ...blankInput(), dx: input.dx, dy: input.dy };
      button.classList.add("is-held");
      if (!button.hasPointerCapture(event.pointerId)) button.setPointerCapture(event.pointerId);
    }
    queue(input);
  });
  const release = (event: PointerEvent) => {
    const input = buttonToInput(button.dataset.input ?? "");
    button.classList.remove("is-held");
    if (input.dx !== 0 || input.dy !== 0) {
      if (held.dx === input.dx && held.dy === input.dy) held = blankInput();
    }
    if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

function beginSkatePointer(event: PointerEvent): void {
  if (mode !== "skate" || !skateState) return;
  event.preventDefault();
  if (skateState.phase === "clear" || skateState.phase === "retry" || skateState.phase === "done") {
    skateEdge = { ...skateEdge, confirm: true };
    return;
  }
  if (skateState.phase === "paused") {
    skateEdge = { ...skateEdge, pause: true };
    return;
  }
  const point = canvasPoint(skateSurface, event);
  const pointer: SkatePointer = {
    id: event.pointerId,
    x: point.x,
    y: point.y,
    x0: point.x,
    y0: point.y,
    t0: performance.now(),
    origin: skateOriginAt(point.x, point.y),
    jumpSent: false,
    pauseSent: false,
  };
  skatePointers = skatePointers.filter((item) => item.id !== event.pointerId).concat(pointer);
  if (!skateSurface.hasPointerCapture(event.pointerId)) skateSurface.setPointerCapture(event.pointerId);
  syncSkateTouch();
}

function moveSkatePointer(event: PointerEvent): void {
  const pointer = skatePointers.find((item) => item.id === event.pointerId);
  if (!pointer || mode !== "skate") return;
  const point = canvasPoint(skateSurface, event);
  pointer.x = point.x;
  pointer.y = point.y;
  syncSkateTouch();
}

function endSkatePointer(event: PointerEvent): void {
  const pointer = skatePointers.find((item) => item.id === event.pointerId);
  skatePointers = skatePointers.filter((item) => item.id !== event.pointerId);
  if (pointer && skateState?.phase === "playing" && skateTapJump(pointer, performance.now())) skateEdge = { ...skateEdge, jump: true };
  if (skateSurface.hasPointerCapture(event.pointerId)) skateSurface.releasePointerCapture(event.pointerId);
  syncSkateTouch();
}

skateSurface.addEventListener("pointerdown", beginSkatePointer);
skateSurface.addEventListener("pointermove", moveSkatePointer);
skateSurface.addEventListener("pointerup", endSkatePointer);
skateSurface.addEventListener("pointercancel", endSkatePointer);
skateSurface.addEventListener("contextmenu", (event) => event.preventDefault());

document.querySelectorAll<HTMLButtonElement>("button[data-hunt]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const name = button.dataset.hunt ?? "";
    if (name === "hint") huntEdge = { ...huntEdge, hint: true };
    if (name === "pause") huntEdge = { ...huntEdge, pause: true };
  });
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

document.querySelectorAll<HTMLButtonElement>("button[data-burst]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const name = button.dataset.burst ?? "";
    if (name === "hint") burstEdge = { ...burstEdge, hint: true };
    if (name === "pause") burstEdge = { ...burstEdge, pause: true };
  });
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

document.querySelectorAll<HTMLButtonElement>("button[data-spot]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const name = button.dataset.spot ?? "";
    if (name === "hint") spotEdge = { ...spotEdge, hint: true };
    if (name === "pause") spotEdge = { ...spotEdge, pause: true };
  });
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

document.querySelectorAll<HTMLButtonElement>("button[data-waddle]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const name = button.dataset.waddle ?? "";
    if (name === "left") waddleKeys.left = true;
    if (name === "right") waddleKeys.right = true;
    if (name === "up") waddleKeys.up = true;
    if (name === "down") waddleKeys.down = true;
    if (name === "pause") waddleEdge = { ...waddleEdge, pause: true };
    if (name !== "pause") {
      button.classList.add("is-held");
      if (!button.hasPointerCapture(event.pointerId)) button.setPointerCapture(event.pointerId);
    }
  });
  const release = (event: PointerEvent) => {
    const name = button.dataset.waddle ?? "";
    if (name === "left") waddleKeys.left = false;
    if (name === "right") waddleKeys.right = false;
    if (name === "up") waddleKeys.up = false;
    if (name === "down") waddleKeys.down = false;
    button.classList.remove("is-held");
    if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

document.querySelectorAll<HTMLButtonElement>("button[data-capy]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const name = button.dataset.capy ?? "";
    if (name === "left") capyKeys.left = true;
    if (name === "right") capyKeys.right = true;
    if (name === "jump") {
      capyKeys.jump = true;
      capyEdge = { ...capyEdge, jump: true };
    }
    if (name === "pause") capyEdge = { ...capyEdge, pause: true };
    if (name === "left" || name === "right" || name === "jump") {
      button.classList.add("is-held");
      if (!button.hasPointerCapture(event.pointerId)) button.setPointerCapture(event.pointerId);
    }
  });
  const release = (event: PointerEvent) => {
    const name = button.dataset.capy ?? "";
    if (name === "left") capyKeys.left = false;
    if (name === "right") capyKeys.right = false;
    if (name === "jump") capyKeys.jump = false;
    button.classList.remove("is-held");
    if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

document.querySelectorAll<HTMLButtonElement>("button[data-rascal]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const name = button.dataset.rascal ?? "";
    if (name === "left") rascalKeys.left = true;
    if (name === "right") rascalKeys.right = true;
    if (name === "jump") {
      rascalKeys.jump = true;
      rascalEdge = { ...rascalEdge, jump: true };
    }
    if (name === "web") rascalEdge = { ...rascalEdge, web: true };
    if (name === "pause") rascalEdge = { ...rascalEdge, pause: true };
    if (name === "left" || name === "right" || name === "jump" || name === "web") {
      button.classList.add("is-held");
      if (!button.hasPointerCapture(event.pointerId)) button.setPointerCapture(event.pointerId);
    }
  });
  const release = (event: PointerEvent) => {
    const name = button.dataset.rascal ?? "";
    if (name === "left") rascalKeys.left = false;
    if (name === "right") rascalKeys.right = false;
    if (name === "jump") rascalKeys.jump = false;
    button.classList.remove("is-held");
    if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

document.querySelectorAll<HTMLButtonElement>("button[data-axo]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const name = button.dataset.axo ?? "";
    if (name === "left") axoKeys.left = true;
    if (name === "right") axoKeys.right = true;
    if (name === "fire") axoKeys.fire = true;
    if (name === "pause") axoEdge = { ...axoEdge, pause: true };
    if (name === "left" || name === "right" || name === "fire") {
      button.classList.add("is-held");
      if (!button.hasPointerCapture(event.pointerId)) button.setPointerCapture(event.pointerId);
    }
  });
  const release = (event: PointerEvent) => {
    const name = button.dataset.axo ?? "";
    if (name === "left") axoKeys.left = false;
    if (name === "right") axoKeys.right = false;
    if (name === "fire") axoKeys.fire = false;
    button.classList.remove("is-held");
    if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

document.querySelectorAll<HTMLButtonElement>("button[data-fish]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const name = button.dataset.fish ?? "";
    if (name === "left") fishKeys.left = true;
    if (name === "right") fishKeys.right = true;
    if (name === "up") fishKeys.up = true;
    if (name === "down") fishKeys.down = true;
    if (name === "catch") fishEdge = { ...fishEdge, catch: true };
    if (name === "pause") fishEdge = { ...fishEdge, pause: true };
    if (name === "left" || name === "right" || name === "up" || name === "down") {
      button.classList.add("is-held");
      if (!button.hasPointerCapture(event.pointerId)) button.setPointerCapture(event.pointerId);
    }
  });
  const release = (event: PointerEvent) => {
    const name = button.dataset.fish ?? "";
    if (name === "left") fishKeys.left = false;
    if (name === "right") fishKeys.right = false;
    if (name === "up") fishKeys.up = false;
    if (name === "down") fishKeys.down = false;
    button.classList.remove("is-held");
    if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

document.querySelectorAll<HTMLButtonElement>("button[data-race]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    holdRaceButton(button, event);
  });
  const release = (event: PointerEvent) => releaseRaceButton(button, event);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

function bindPad(
  surface: HTMLCanvasElement,
  pad: TouchPad,
  opts: {
    active: () => boolean;
    armed: () => boolean;
    paused: () => boolean;
    resume: () => void;
    fingers?: Map<number, RunnerFinger>;
    allow?: (x: number, y: number) => boolean;
    onDown?: () => void;
    onTap?: () => void;
  },
): void {
  surface.addEventListener("pointerdown", (event) => {
    if (!opts.active()) return;
    if (opts.paused()) {
      opts.resume();
      touchClaims.add(event.pointerId);
      event.preventDefault();
      return;
    }
    if (!opts.armed()) return;
    const point = canvasPoint(surface, event);
    if (pad.down(event.pointerId, point.x, point.y)) {
      touchClaims.add(event.pointerId);
      if (!surface.hasPointerCapture(event.pointerId)) surface.setPointerCapture(event.pointerId);
      event.preventDefault();
      return;
    }
    if (opts.fingers && (opts.allow?.(point.x, point.y) ?? true)) {
      opts.fingers.set(event.pointerId, { id: event.pointerId, x: point.x, y: point.y, x0: point.x, y0: point.y, t0: performance.now() });
      opts.onDown?.();
    }
  }, true);
  surface.addEventListener("pointermove", (event) => {
    const finger = opts.fingers?.get(event.pointerId);
    if (!finger) return;
    const point = canvasPoint(surface, event);
    finger.x = point.x;
    finger.y = point.y;
  }, true);
  const end = (event: PointerEvent) => {
    const finger = opts.fingers?.get(event.pointerId);
    pad.up(event.pointerId);
    opts.fingers?.delete(event.pointerId);
    if (finger && opts.armed() && opts.onTap && runnerTap(finger, performance.now())) opts.onTap();
    if (touchClaims.delete(event.pointerId) && surface.hasPointerCapture(event.pointerId)) surface.releasePointerCapture(event.pointerId);
  };
  surface.addEventListener("pointerup", end, true);
  surface.addEventListener("pointercancel", end, true);
  surface.addEventListener("contextmenu", (event) => event.preventDefault());
}

bindPad(canvas, crabTouch, {
  active: () => mode === "crab",
  armed: () => state.phase === "playing",
  paused: () => state.phase === "paused",
  resume: () => queue({ ...blankInput(), pause: true }),
});
bindPad(raceSurface, raceTouch, {
  active: () => mode === "race" && raceScreen === "play" && !!raceState,
  armed: () => raceState?.phase === "racing",
  paused: () => raceState?.phase === "paused",
  resume: () => { raceEdge = { ...raceEdge, pause: true }; },
  fingers: raceFingers,
});
bindPad(fishSurface, fishTouch, {
  active: () => mode === "fish" && !!fishState,
  armed: () => fishState?.phase === "playing",
  paused: () => fishState?.phase === "paused",
  resume: () => { fishEdge = { ...fishEdge, pause: true }; },
});
bindPad(riverSurface, riverTouch, {
  active: () => mode === "river" && !!riverState,
  armed: () => riverState?.phase === "playing",
  paused: () => riverState?.phase === "paused",
  resume: () => { riverEdge = { ...riverEdge, pause: true }; },
  fingers: riverFingers,
});
bindPad(axoSurface, axoTouch, {
  active: () => mode === "axo" && !!axoState,
  armed: () => axoState?.phase === "playing",
  paused: () => axoState?.phase === "paused",
  resume: () => { axoEdge = { ...axoEdge, pause: true }; },
  fingers: axoFingers,
});
bindPad(rascalSurface, rascalTouch, {
  active: () => mode === "rascal" && !!rascalState,
  armed: () => rascalState?.phase === "playing",
  paused: () => rascalState?.phase === "paused",
  resume: () => { rascalEdge = { ...rascalEdge, pause: true }; },
  fingers: rascalFingers,
  allow: (x, y) => !(rascalState && hookAtPoint(rascalState, x + rascalCameraX(rascalState), y)),
  onTap: () => { rascalEdge = { ...rascalEdge, jump: true }; },
});
bindPad(capySurface, capyTouch, {
  active: () => mode === "capy" && !!capyState,
  armed: () => capyState?.phase === "playing",
  paused: () => capyState?.phase === "paused",
  resume: () => { capyEdge = { ...capyEdge, pause: true }; },
  fingers: capyFingers,
  onDown: () => { capyFieldJump = true; },
});
bindPad(waddleSurface, waddleTouch, {
  active: () => mode === "waddle" && !!waddleState,
  armed: () => waddleState?.phase === "playing",
  paused: () => waddleState?.phase === "paused",
  resume: () => { waddleEdge = { ...waddleEdge, pause: true }; },
  fingers: waddleFingers,
});
bindPad(spotSurface, spotTouch, {
  active: () => mode === "spot" && !!spotState,
  armed: () => spotState?.phase === "playing",
  paused: () => spotState?.phase === "paused",
  resume: () => { spotEdge = { ...spotEdge, pause: true }; },
});
bindPad(burstSurface, burstTouch, {
  active: () => mode === "burst" && !!burstState,
  armed: () => burstState?.phase === "playing",
  paused: () => burstState?.phase === "paused",
  resume: () => { burstEdge = { ...burstEdge, pause: true }; },
});
bindPad(hatSurface, hatTouch, {
  active: () => mode === "hat" && !!hatState,
  armed: () => hatState?.phase === "playing",
  paused: () => hatState?.phase === "paused",
  resume: () => { hatPause = true; },
  fingers: hatFingers,
  allow: (x, y) => !hatPauseAt(x, y) && !jumpAt(x, y),
  onTap: () => { hatJump = true; },
});
bindPad(pupsSurface, pupsTouch, {
  active: () => mode === "pups" && !!pupsState,
  armed: () => pupsState?.phase === "playing",
  paused: () => pupsState?.phase === "paused",
  resume: () => { pupsPause = true; },
  fingers: pupsFingers,
  allow: (x, y) => !pupPauseAt(x, y) && !rescueAt(x, y),
});
bindPad(mazeSurface, mazeTouch, {
  active: () => mode === "maze" && !!mazeState,
  armed: () => mazeState?.phase === "playing",
  paused: () => mazeState?.phase === "paused",
  resume: () => { mazePause = true; },
  fingers: mazeFingers,
  allow: (x, y) => !mazePauseAt(x, y),
});
bindPad(tideSurface, tideTouch, {
  active: () => mode === "tide" && !!tideState,
  armed: () => tideState?.phase === "playing",
  paused: () => tideState?.phase === "paused",
  resume: () => { tideEdge = { ...tideEdge, pause: true }; },
  fingers: tideFingers,
  allow: (_x, y) => y < 570,
  onTap: () => {
    if (!tideState || tideState.mapOpen || tideState.phase !== "playing") return;
    tideEdge = { ...tideEdge, action: true };
  },
});
bindPad(huntSurface, huntTouch, {
  active: () => mode === "hunt" && !!huntState,
  armed: () => huntState?.phase === "playing",
  paused: () => huntState?.phase === "paused",
  resume: () => { huntEdge = { ...huntEdge, pause: true }; },
});

canvas.addEventListener("pointerdown", () => {
  if (mode === "crab" && state.phase !== "playing") queue({ ...blankInput(), confirm: true, start: true });
});

document.querySelectorAll<HTMLElement>("#pad .dpad, #pad .actions").forEach((el) => {
  el.hidden = true;
});

waddleSurface.addEventListener("pointerdown", () => {
  if (mode !== "waddle" || !waddleState) return;
  if (waddleState.phase === "clear" || waddleState.phase === "retry" || waddleState.phase === "done") {
    waddleState = advanceWaddle(waddleState);
    syncWaddleChrome();
  }
});

riverSurface.addEventListener("pointerdown", (event) => {
  if (mode !== "river" || !riverState) return;
  if (riverState.phase === "clear" || riverState.phase === "retry" || riverState.phase === "done") {
    riverState = advanceRiver(riverState);
    syncRiverChrome();
    return;
  }
  if (riverState.phase !== "playing") return;
  const point = canvasPoint(riverSurface, event);
  riverTapStart = point;
});

riverSurface.addEventListener("pointerup", (event) => {
  if (mode !== "river" || !riverState || riverState.phase !== "playing" || !riverTapStart) return;
  const point = canvasPoint(riverSurface, event);
  const start = riverTapStart;
  riverTapStart = null;
  if (Math.hypot(point.x - start.x, point.y - start.y) > 24) return;
  riverPop = point;
});

function heroPoint(event: PointerEvent): { x: number; y: number } {
  const rect = heroSurface.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) * heroSurface.width) / rect.width,
    y: ((event.clientY - rect.top) * heroSurface.height) / rect.height,
  };
}

heroSurface.addEventListener("pointerdown", (event) => {
  if (mode !== "hero" || !heroState) return;
  if (heroState.phase === "paused") {
    heroPause = true;
    return;
  }
  if (heroState.phase === "clear" || heroState.phase === "done") {
    heroState = advanceHero(heroState);
    syncHeroChrome();
    return;
  }
  const point = heroPoint(event);
  if (heroPauseAt(point.x, point.y)) {
    heroPause = true;
    return;
  }
  const lane = laneAt(point.x, point.y, HERO_LEVELS[heroState.levelIndex].lanes);
  if (lane != null) {
    heroPointers.set(event.pointerId, lane);
    heroLanes[lane] = true;
    heroTap[lane] = true;
  }
});
function releaseHeroPointer(event: PointerEvent): void {
  heroPointers.delete(event.pointerId);
}
heroSurface.addEventListener("pointerup", releaseHeroPointer);
heroSurface.addEventListener("pointercancel", releaseHeroPointer);
function cranePoint(event: PointerEvent): { x: number; y: number } {
  const rect = craneSurface.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) * craneSurface.width) / rect.width,
    y: ((event.clientY - rect.top) * craneSurface.height) / rect.height,
  };
}

craneSurface.addEventListener("pointerdown", (event) => {
  if (mode !== "crane" || !craneState) return;
  if (craneState.phase === "paused") {
    cranePause = true;
    return;
  }
  if (craneState.phase === "clear" || craneState.phase === "done") {
    craneState = advanceCrane(craneState);
    syncCraneChrome();
    return;
  }
  const point = cranePoint(event);
  const button = craneButtonAt(point.x, point.y);
  if (button === "pause") {
    cranePause = true;
    return;
  }
  if (button === "up") {
    craneHold.up = true;
    return;
  }
  if (button === "down") {
    craneHold.down = true;
    return;
  }
  if (button === "action") {
    craneAction = true;
    return;
  }
  craneAim = point;
});
craneSurface.addEventListener("pointermove", (event) => {
  if (mode !== "crane" || !craneAim) return;
  craneAim = cranePoint(event);
});
craneSurface.addEventListener("pointerup", () => {
  craneAim = null;
  craneHold.up = false;
  craneHold.down = false;
});
craneSurface.addEventListener("pointercancel", () => {
  craneAim = null;
  craneHold.up = false;
  craneHold.down = false;
});
spotSurface.addEventListener("pointerdown", (event) => {
  if (touchClaims.has(event.pointerId)) return;
  if (mode !== "spot" || !spotState) return;
  if (spotState.phase === "clear" || spotState.phase === "done") {
    spotState = advanceSpot(spotState);
    syncSpotChrome();
    return;
  }
  const rect = spotSurface.getBoundingClientRect();
  spotEdge = {
    ...spotEdge,
    tap: true,
    x: ((event.clientX - rect.left) * spotSurface.width) / rect.width,
    y: ((event.clientY - rect.top) * spotSurface.height) / rect.height,
  };
});

tideSurface.addEventListener("pointerdown", (event) => {
  if (touchClaims.has(event.pointerId)) return;
  if (mode !== "tide" || !tideState) return;
  if (tideState.phase === "done") {
    tideState = advanceTide(tideState);
    syncTideChrome();
  }
});
patternSurface.addEventListener("pointerdown", (event) => {
  if (touchClaims.has(event.pointerId)) return;
  if (mode !== "pattern" || !patternState) return;
  if (patternState.phase === "paused") {
    patternEdge = { ...patternEdge, pause: true };
    return;
  }
  if (patternState.phase === "clear" || patternState.phase === "done") {
    patternState = advancePattern(patternState);
    syncPatternChrome();
    return;
  }
  const rect = patternSurface.getBoundingClientRect();
  const x = ((event.clientX - rect.left) * patternSurface.width) / rect.width;
  const y = ((event.clientY - rect.top) * patternSurface.height) / rect.height;
  if (pauseAt(x, y)) {
    patternEdge = { ...patternEdge, pause: true };
    return;
  }
  const choice = choiceAt(x, y);
  if (choice != null) patternEdge = { ...patternEdge, choice };
});
escapeSurface.addEventListener("pointerdown", (event) => {
  if (touchClaims.has(event.pointerId)) return;
  if (mode !== "escape" || !escapeState) return;
  if (escapeState.phase === "paused") {
    queueEscape({ pause: true });
    return;
  }
  if (escapeState.phase === "clear" || escapeState.phase === "done") {
    escapeState = advanceEscape(escapeState);
    syncEscapeChrome();
    return;
  }
  const rect = escapeSurface.getBoundingClientRect();
  queueEscape({
    x: ((event.clientX - rect.left) * escapeSurface.width) / rect.width,
    y: ((event.clientY - rect.top) * escapeSurface.height) / rect.height,
  });
});
function breakerPoint(event: PointerEvent): { x: number; y: number } {
  const rect = breakerSurface.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) * breakerSurface.width) / rect.width,
    y: ((event.clientY - rect.top) * breakerSurface.height) / rect.height,
  };
}

hatSurface.addEventListener("pointerdown", (event) => {
  if (touchClaims.has(event.pointerId)) return;
  if (mode !== "hat" || !hatState) return;
  if (hatState.phase === "clear" || hatState.phase === "done") {
    hatState = advanceHat(hatState);
    syncHatChrome();
    return;
  }
  const rect = hatSurface.getBoundingClientRect();
  const x = ((event.clientX - rect.left) * hatSurface.width) / rect.width;
  const y = ((event.clientY - rect.top) * hatSurface.height) / rect.height;
  if (hatState.phase === "playing" && hatPauseAt(x, y)) hatPause = true;
  if (hatState.phase === "playing" && jumpAt(x, y)) hatJump = true;
});
pupsSurface.addEventListener("pointerdown", (event) => {
  if (touchClaims.has(event.pointerId)) return;
  if (mode !== "pups" || !pupsState) return;
  if (pupsState.phase === "clear" || pupsState.phase === "done") {
    pupsState = advancePups(pupsState);
    syncPupsChrome();
    return;
  }
  const rect = pupsSurface.getBoundingClientRect();
  const x = ((event.clientX - rect.left) * pupsSurface.width) / rect.width;
  const y = ((event.clientY - rect.top) * pupsSurface.height) / rect.height;
  if (pupsState.phase === "playing" && pupPauseAt(x, y)) pupsPause = true;
  if (pupsState.phase === "playing" && rescueAt(x, y)) pupsRescue = true;
});
mazeSurface.addEventListener("pointerdown", (event) => {
  if (touchClaims.has(event.pointerId)) return;
  if (mode !== "maze" || !mazeState) return;
  if (mazeState.phase === "clear" || mazeState.phase === "done") {
    mazeState = advanceMaze(mazeState);
    syncMazeChrome();
    return;
  }
  const rect = mazeSurface.getBoundingClientRect();
  const x = ((event.clientX - rect.left) * mazeSurface.width) / rect.width;
  const y = ((event.clientY - rect.top) * mazeSurface.height) / rect.height;
  if (mazeState.phase === "playing" && mazePauseAt(x, y)) mazePause = true;
});
breakerSurface.addEventListener("pointerdown", (event) => {
  if (touchClaims.has(event.pointerId)) return;
  if (mode !== "breaker" || !breakerState) return;
  if (breakerState.phase === "paused") {
    breakerPause = true;
    return;
  }
  if (breakerState.phase === "clear" || breakerState.phase === "done") {
    breakerState = advanceBreaker(breakerState);
    syncBreakerChrome();
    return;
  }
  const point = breakerPoint(event);
  if (breakerPauseAt(point.x, point.y)) {
    breakerPause = true;
    return;
  }
  breakerAim = point.x;
  if (breakerState.stuck) breakerLaunch = true;
});
breakerSurface.addEventListener("pointermove", (event) => {
  if (mode !== "breaker" || !breakerState || breakerAim == null) return;
  breakerAim = breakerPoint(event).x;
});
breakerSurface.addEventListener("pointerup", () => {
  breakerAim = null;
});
breakerSurface.addEventListener("pointercancel", () => {
  breakerAim = null;
});
hangmanSurface.addEventListener("pointerdown", (event) => {
  if (touchClaims.has(event.pointerId)) return;
  if (mode !== "hangman" || !hangmanState) return;
  if (hangmanState.phase === "paused") {
    queueHangman({ pause: true });
    return;
  }
  const rect = hangmanSurface.getBoundingClientRect();
  const x = ((event.clientX - rect.left) * hangmanSurface.width) / rect.width;
  const y = ((event.clientY - rect.top) * hangmanSurface.height) / rect.height;
  if (hangmanState.phase === "clear" || hangmanState.phase === "miss" || hangmanState.phase === "done") {
    const hit = hitHangman(x, y);
    if (hit?.kind === "difficulty") {
      queueHangman({ difficulty: hit.difficulty });
      return;
    }
    hangmanState = advanceHangman(hangmanState);
    syncHangmanChrome();
    return;
  }
  queueHangman({ x, y });
});
burstSurface.addEventListener("pointerdown", (event) => {
  if (touchClaims.has(event.pointerId)) return;
  if (mode !== "burst" || !burstState) return;
  if (burstState.phase === "clear" || burstState.phase === "retry" || burstState.phase === "done") {
    burstState = advanceBurst(burstState);
    syncBurstChrome();
    return;
  }
  const rect = burstSurface.getBoundingClientRect();
  burstEdge = {
    ...burstEdge,
    tap: true,
    x: ((event.clientX - rect.left) * burstSurface.width) / rect.width,
    y: ((event.clientY - rect.top) * burstSurface.height) / rect.height,
  };
});

huntSurface.addEventListener("pointerdown", (event) => {
  if (touchClaims.has(event.pointerId)) return;
  if (mode !== "hunt" || !huntState) return;
  if (huntState.phase === "clear" || huntState.phase === "done") {
    huntState = advanceHunt(huntState);
    syncHuntChrome();
    return;
  }
  const point = canvasPoint(huntSurface, event);
  huntDrag = { x: point.x, y: point.y, x2: point.x, y2: point.y, pointer: event.pointerId };
  if (!huntSurface.hasPointerCapture(event.pointerId)) huntSurface.setPointerCapture(event.pointerId);
});
huntSurface.addEventListener("pointermove", (event) => {
  if (touchClaims.has(event.pointerId)) return;
  if (!huntDrag || huntDrag.pointer !== event.pointerId || mode !== "hunt") return;
  const point = canvasPoint(huntSurface, event);
  huntDrag.x2 = point.x;
  huntDrag.y2 = point.y;
});
const finishHuntDrag = (event: PointerEvent) => {
  if (touchClaims.has(event.pointerId)) return;
  if (!huntDrag || huntDrag.pointer !== event.pointerId || mode !== "hunt" || !huntState) return;
  const point = canvasPoint(huntSurface, event);
  const tile = huntMetrics(huntState.levels[huntState.levelIndex].size).tile;
  const moved = Math.hypot(point.x - huntDrag.x, point.y - huntDrag.y) > tile * 0.55;
  huntEdge = moved
    ? { ...huntEdge, drag: true, x: huntDrag.x, y: huntDrag.y, x2: point.x, y2: point.y }
    : { ...huntEdge, tap: true, x: point.x, y: point.y };
  huntDrag = null;
};
huntSurface.addEventListener("pointerup", finishHuntDrag);
huntSurface.addEventListener("pointercancel", () => {
  huntDrag = null;
});

capySurface.addEventListener("pointerdown", () => {
  if (mode !== "capy" || !capyState) return;
  if (capyState.phase === "clear" || capyState.phase === "retry" || capyState.phase === "done") {
    capyState = advanceCapy(capyState);
    syncCapyChrome();
  }
});

rascalSurface.addEventListener("pointerdown", (event) => {
  if (touchClaims.has(event.pointerId)) return;
  if (mode !== "rascal" || !rascalState) return;
  if (rascalState.phase === "clear" || rascalState.phase === "retry" || rascalState.phase === "done") {
    rascalState = advanceRascal(rascalState);
    syncRascalChrome();
    return;
  }
  if (rascalState.phase !== "playing") return;
  const rect = rascalSurface.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return;
  const viewX = ((event.clientX - rect.left) / rect.width) * VIEW_W;
  const viewY = ((event.clientY - rect.top) / rect.height) * VIEW_H;
  if (hookAtPoint(rascalState, viewX + rascalCameraX(rascalState), viewY)) {
    rascalEdge = { ...rascalEdge, web: true };
  }
});

axoSurface.addEventListener("pointerdown", () => {
  if (mode !== "axo" || !axoState) return;
  if (axoState.phase === "clear" || axoState.phase === "retry" || axoState.phase === "done") {
    axoState = advanceAxo(axoState);
    syncAxoChrome();
  }
});

raceSurface.addEventListener("pointerdown", () => {
  if (mode !== "race" || !raceState) return;
  if (raceState.phase === "countdown") raceEdge = { ...raceEdge, confirm: true };
  if (raceState.phase === "results" || raceState.phase === "cup") {
    if (raceState.phase === "cup") openGarage();
    else raceState = advanceCup(raceState);
    syncRaceChrome();
  }
});

function raceInput(): RaceInput {
  return {
    steer: raceSteer(),
    brake: raceKeys.brake || raceTouch.held("brake"),
    use: raceEdge.use,
    pause: raceEdge.pause,
    confirm: raceEdge.confirm,
  };
}

function frame(now: number): void {
  const delta = Math.min(100, now - last);
  last = now;
  if (mode === "crab") {
    const touchX = ((crabTouch.held("right") ? 1 : 0) - (crabTouch.held("left") ? 1 : 0)) as -1 | 0 | 1;
    const touchY = ((crabTouch.held("down") ? 1 : 0) - (crabTouch.held("up") ? 1 : 0)) as -1 | 0 | 1;
    if (touchX || touchY) held = { ...blankInput(), dx: touchX, dy: touchY };
    else if (!pending.dx && !pending.dy) held = { ...held, dx: 0, dy: 0 };
    acc += delta;
    let steps = 0;
    while (acc >= STEP_MS && steps < 5) {
      state = tick(state, mergeInput(pending, held), STEP_MS);
      pending = blankInput();
      acc -= STEP_MS;
      steps += 1;
    }
    if (continueButton) {
      continueButton.textContent = continueLabel(state.phase);
      continueButton.hidden = state.phase === "playing";
    }
    const target = cameraTop(state.crab.y, state.level.height, VIEW_H);
    cam += (target - cam) * 0.12;
    drawFrame(context, state, cam, now);
    if (state.phase === "playing") drawTouchPad(context, crabTouch.spots, (name) => crabTouch.pressed(name));
  }
  if (mode === "race") {
    if (raceScreen === "select") {
      if (raceEdge.confirm) {
        raceEdge = blankRaceInput();
        startRace();
      } else drawGarage(raceGfx, characterById(selectedId), now);
    } else if (raceState) {
      raceAcc += delta;
      let steps = 0;
      while (raceAcc >= STEP_MS && steps < 5 && raceScreen === "play" && raceState) {
        const input = raceInput();
        if (input.confirm && raceState.phase === "cup") {
          openGarage();
          break;
        }
        if (input.confirm && raceState.phase === "results") raceState = advanceCup(raceState);
        else raceState = tickRace(raceState, input, STEP_MS);
        raceEdge = blankRaceInput();
        raceAcc -= STEP_MS;
        steps += 1;
      }
      if (raceScreen === "play" && raceState) {
        raceView.render(raceState, now);
        drawRace(raceGfx, raceState, now);
        if (raceState.phase === "racing" && raceState.goMs <= 0) {
          const item = raceState.racers[raceState.playerIndex]?.item;
          const use = item === "acorn" ? "Acorn" : item === "leaf" ? "Leaf" : item === "honey" ? "Honey" : "Use";
          drawTouchPad(raceGfx, raceTouch.spots, (name) => raceTouch.pressed(name), { use });
        }
        syncRaceChrome();
      }
    }
  }
  if (mode === "river" && riverState) {
    riverAcc += delta;
    let steps = 0;
    while (riverAcc >= STEP_MS && steps < 5) {
      const input = riverInput();
      if (input.confirm && (riverState.phase === "clear" || riverState.phase === "retry" || riverState.phase === "done")) riverState = advanceRiver(riverState);
      else riverState = tickRiver(riverState, input, STEP_MS);
      riverEdge = blankRiverInput();
      riverAcc -= STEP_MS;
      steps += 1;
    }
    drawRiver(riverGfx, riverState, now);
    if (riverState.phase === "playing") drawTouchPad(riverGfx, riverTouch.spots, (name) => riverTouch.pressed(name));
    syncRiverChrome();
  }
  if (mode === "fish" && fishState) {
    fishAcc += delta;
    let steps = 0;
    while (fishAcc >= STEP_MS && steps < 5) {
      const input = fishInput();
      if (input.confirm && (fishState.phase === "clear" || fishState.phase === "done")) fishState = advancePond(fishState);
      else fishState = tickPond(fishState, input, STEP_MS);
      fishEdge = blankPondInput();
      fishAcc -= STEP_MS;
      steps += 1;
    }
    drawPond(fishGfx, fishState, now);
    if (fishState.phase === "playing") drawTouchPad(fishGfx, fishTouch.spots, (name) => fishTouch.pressed(name));
    syncFishChrome();
  }
  if (mode === "axo" && axoState) {
    axoAcc += delta;
    let steps = 0;
    while (axoAcc >= STEP_MS && steps < 5) {
      const input = axoInput();
      if (input.confirm && (axoState.phase === "clear" || axoState.phase === "retry" || axoState.phase === "done")) axoState = advanceAxo(axoState);
      else axoState = tickAxo(axoState, input, STEP_MS);
      axoEdge = blankAxoInput();
      axoAcc -= STEP_MS;
      steps += 1;
    }
    drawAxo(axoGfx, axoState, now);
    if (axoState.phase === "playing") drawTouchPad(axoGfx, axoTouch.spots, (name) => axoTouch.pressed(name));
    syncAxoChrome();
  }
  if (mode === "rascal" && rascalState) {
    rascalAcc += delta;
    let steps = 0;
    while (rascalAcc >= STEP_MS && steps < 5) {
      const input = rascalInput();
      if (input.confirm && (rascalState.phase === "clear" || rascalState.phase === "retry" || rascalState.phase === "done")) rascalState = advanceRascal(rascalState);
      else rascalState = tickRascal(rascalState, input, STEP_MS);
      rascalEdge = blankRascalInput();
      rascalAcc -= STEP_MS;
      steps += 1;
    }
    drawRascal(rascalGfx, rascalState, now);
    if (rascalState.phase === "playing") drawTouchPad(rascalGfx, rascalTouch.spots, (name) => rascalTouch.pressed(name));
    syncRascalChrome();
  }
  if (mode === "capy" && capyState) {
    capyAcc += delta;
    let steps = 0;
    while (capyAcc >= STEP_MS && steps < 5) {
      const input = capyInput();
      if (input.confirm && (capyState.phase === "clear" || capyState.phase === "retry" || capyState.phase === "done")) capyState = advanceCapy(capyState);
      else capyState = tickCapy(capyState, input, STEP_MS);
      capyEdge = blankCapyInput();
      capyFieldJump = false;
      capyAcc -= STEP_MS;
      steps += 1;
    }
    drawCapy(capyGfx, capyState, now);
    if (capyState.phase === "playing") drawTouchPad(capyGfx, capyTouch.spots, (name) => capyTouch.pressed(name));
    syncCapyChrome();
  }
  if (mode === "waddle" && waddleState) {
    waddleAcc += delta;
    let steps = 0;
    while (waddleAcc >= STEP_MS && steps < 5) {
      const input = waddleInput();
      if (input.confirm && (waddleState.phase === "clear" || waddleState.phase === "retry" || waddleState.phase === "done")) waddleState = advanceWaddle(waddleState);
      else waddleState = tickWaddle(waddleState, input, STEP_MS);
      waddleEdge = blankWaddleInput();
      waddleAcc -= STEP_MS;
      steps += 1;
    }
    drawWaddle(waddleGfx, waddleState, now);
    if (waddleState.phase === "playing") drawTouchPad(waddleGfx, waddleTouch.spots, (name) => waddleTouch.pressed(name));
    syncWaddleChrome();
  }
  if (mode === "spot") {
    if (!spotState) {
      drawSpotPick(spotGfx);
      syncSpotChrome();
    } else {
      spotAcc += delta;
      let steps = 0;
      while (spotAcc >= STEP_MS && steps < 5) {
        const input = spotInput();
        if (input.confirm && (spotState.phase === "clear" || spotState.phase === "done")) spotState = advanceSpot(spotState);
        else spotState = tickSpot(spotState, input, STEP_MS);
        spotEdge = blankSpotInput();
        spotAcc -= STEP_MS;
        steps += 1;
      }
      drawSpot(spotGfx, spotState, now);
      if (spotState.phase === "playing") drawTouchPad(spotGfx, spotTouch.spots, (name) => spotTouch.pressed(name));
      syncSpotChrome();
    }
  }
  if (mode === "tide" && tideState) {
    tideAcc += delta;
    let steps = 0;
    while (tideAcc >= STEP_MS && steps < 5) {
      const input = tideInput();
      if (input.confirm && tideState.phase === "done") tideState = advanceTide(tideState);
      else tideState = tickTide(tideState, input, STEP_MS);
      tideEdge = blankTideInput();
      tideAcc -= STEP_MS;
      steps += 1;
    }
    drawTide(tideGfx, tideState, now);
    if (tideState.phase === "playing") drawTouchPad(tideGfx, tideTouch.spots, (name) => tideTouch.pressed(name));
    syncTideChrome();
  }
  if (mode === "pattern" && patternState) {
    patternAcc += delta;
    let steps = 0;
    while (patternAcc >= STEP_MS && steps < 5) {
      const input = patternInput();
      if (input.confirm && (patternState.phase === "clear" || patternState.phase === "done")) patternState = advancePattern(patternState);
      else patternState = tickPattern(patternState, input, STEP_MS);
      patternEdge = blankPatternInput();
      patternAcc -= STEP_MS;
      steps += 1;
    }
    drawPattern(patternGfx, patternState, now);
    syncPatternChrome();
  }
  if (mode === "escape" && escapeState) {
    escapeAcc += delta;
    let steps = 0;
    while (escapeAcc >= STEP_MS && steps < 5) {
      const input = escapeQueue.shift() ?? blankEscapeInput();
      if (input.confirm && (escapeState.phase === "clear" || escapeState.phase === "done")) escapeState = advanceEscape(escapeState);
      else escapeState = tickEscape(escapeState, input, STEP_MS);
      escapeAcc -= STEP_MS;
      steps += 1;
    }
    drawEscape(escapeGfx, escapeState);
    syncEscapeChrome();
  }
  if (mode === "hat" && hatState) {
    hatAcc += delta;
    let steps = 0;
    while (hatAcc >= STEP_MS && steps < 5) {
      const input = hatInput();
      if (input.confirm && (hatState.phase === "clear" || hatState.phase === "done")) hatState = advanceHat(hatState);
      else hatState = tickHat(hatState, input, STEP_MS);
      hatAcc -= STEP_MS;
      steps += 1;
    }
    drawHat(hatGfx, hatState);
    syncHatChrome();
  }
  if (isPackMode(mode)) pack.frame(mode, delta);
  if (mode === "pups" && pupsState) {
    pupsAcc += delta;
    let steps = 0;
    while (pupsAcc >= STEP_MS && steps < 5) {
      const input = pupsInput();
      if (input.confirm && (pupsState.phase === "clear" || pupsState.phase === "done")) pupsState = advancePups(pupsState);
      else pupsState = tickPups(pupsState, input, STEP_MS);
      pupsAcc -= STEP_MS;
      steps += 1;
    }
    drawPups(pupsGfx, pupsState);
    syncPupsChrome();
  }
  if (mode === "hero" && heroState) {
    heroAcc += delta;
    let steps = 0;
    while (heroAcc >= STEP_MS && steps < 5) {
      const input = heroInput();
      if (input.confirm && (heroState.phase === "clear" || heroState.phase === "done")) heroState = advanceHero(heroState);
      else heroState = tickHero(heroState, input, STEP_MS);
      heroAcc -= STEP_MS;
      steps += 1;
    }
    heroView.render(heroState);
    drawHero(heroGfx, heroState);
    syncHeroChrome();
  }
  if (mode === "crane" && craneState) {
    craneAcc += delta;
    let steps = 0;
    while (craneAcc >= STEP_MS && steps < 5) {
      const input = craneInput();
      if (input.confirm && (craneState.phase === "clear" || craneState.phase === "done")) craneState = advanceCrane(craneState);
      else craneState = tickCrane(craneState, input, STEP_MS);
      craneAcc -= STEP_MS;
      steps += 1;
    }
    drawCrane(craneGfx, craneState);
    syncCraneChrome();
  }
  if (mode === "maze" && mazeState) {
    mazeAcc += delta;
    let steps = 0;
    while (mazeAcc >= STEP_MS && steps < 5) {
      const input = mazeInput();
      if (input.confirm && (mazeState.phase === "clear" || mazeState.phase === "done")) mazeState = advanceMaze(mazeState);
      else mazeState = tickMaze(mazeState, input, STEP_MS);
      mazeAcc -= STEP_MS;
      steps += 1;
    }
    drawMaze(mazeGfx, mazeState);
    syncMazeChrome();
  }
  if (mode === "breaker" && breakerState) {
    breakerAcc += delta;
    let steps = 0;
    while (breakerAcc >= STEP_MS && steps < 5) {
      const input = breakerInput();
      if (input.confirm && (breakerState.phase === "clear" || breakerState.phase === "done")) breakerState = advanceBreaker(breakerState);
      else breakerState = tickBreaker(breakerState, input, STEP_MS);
      breakerAcc -= STEP_MS;
      steps += 1;
    }
    drawBreaker(breakerGfx, breakerState);
    syncBreakerChrome();
  }
  if (mode === "hangman" && hangmanState) {
    hangmanAcc += delta;
    let steps = 0;
    while (hangmanAcc >= STEP_MS && steps < 5) {
      const input = hangmanQueue.shift() ?? blankHangmanInput();
      if (input.confirm && (hangmanState.phase === "clear" || hangmanState.phase === "miss" || hangmanState.phase === "done")) {
        hangmanState = advanceHangman(hangmanState);
      } else {
        hangmanState = tickHangman(hangmanState, input, STEP_MS);
      }
      hangmanAcc -= STEP_MS;
      steps += 1;
    }
    drawHangman(hangmanGfx, hangmanState);
    syncHangmanChrome();
  }
  if (mode === "burst" && burstState) {
    burstAcc += delta;
    let steps = 0;
    while (burstAcc >= STEP_MS && steps < 5) {
      const input = burstInput();
      if (input.confirm && (burstState.phase === "clear" || burstState.phase === "retry" || burstState.phase === "done")) burstState = advanceBurst(burstState);
      else burstState = tickBurst(burstState, input, STEP_MS);
      burstEdge = blankBurstInput();
      burstAcc -= STEP_MS;
      steps += 1;
    }
    drawBurst(burstGfx, burstState, now);
    if (burstState.phase === "playing") drawTouchPad(burstGfx, burstTouch.spots, (name) => burstTouch.pressed(name));
    syncBurstChrome();
  }
  if (mode === "hunt" && huntState) {
    huntAcc += delta;
    let steps = 0;
    while (huntAcc >= STEP_MS && steps < 5) {
      const input = huntInput();
      if (input.confirm && (huntState.phase === "clear" || huntState.phase === "done")) huntState = advanceHunt(huntState);
      else huntState = tickHunt(huntState, input, STEP_MS);
      huntEdge = blankHuntInput();
      huntAcc -= STEP_MS;
      steps += 1;
    }
    drawHunt(huntGfx, huntState, now);
    if (huntState.phase === "playing") drawTouchPad(huntGfx, huntTouch.spots, (name) => huntTouch.pressed(name));
    syncHuntChrome();
  }
  if (mode === "skate" && skateState) {
    skateAcc += delta;
    let steps = 0;
    while (skateAcc >= STEP_MS && steps < 5) {
      const input = skateInput();
      if (input.confirm && (skateState.phase === "clear" || skateState.phase === "retry" || skateState.phase === "done")) skateState = advanceSkate(skateState);
      else skateState = tickSkate(skateState, input, STEP_MS);
      skateEdge = blankSkateInput();
      skateAcc -= STEP_MS;
      steps += 1;
    }
    skateView.render(skateState, now);
    drawSkate(skateGfx, skateState, now, skateTouchHeld);
    syncSkateChrome();
  }
  requestAnimationFrame(frame);
}

function levelStore(): Storage | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

syncRaceChrome();
requestAnimationFrame(frame);
