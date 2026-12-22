export type HatPhase = "playing" | "paused" | "clear" | "done";

export type HatInput = {
  dx: number;
  jump: boolean;
  pause: boolean;
  confirm: boolean;
};

export type HatFriend = {
  id: string;
  name: string;
  kind: "kitten" | "helper";
  x: number;
  y: number;
  color: string;
  vx: number;
  saved: boolean;
};

export type HatSpill = {
  x: number;
  y: number;
  r: number;
};

export type HatShelf = {
  x: number;
  y: number;
  w: number;
};

export type HatRoom = {
  name: string;
  blurb: string;
  friends: Omit<HatFriend, "saved">[];
  spills: HatSpill[];
  shelves: HatShelf[];
};

export type HatState = {
  phase: HatPhase;
  levelIndex: number;
  score: number;
  x: number;
  y: number;
  vy: number;
  grounded: boolean;
  startX: number;
  startY: number;
  friends: HatFriend[];
  spills: HatSpill[];
  shelves: HatShelf[];
  toast: string;
  toastMs: number;
  jumpHeld: boolean;
  slipMs: number;
};

export const FLOOR = 600;
export const PAUSE_BOX = { x: 364, y: 14, w: 100, h: 40 };
export const JUMP_BOX = { x: 250, y: 628, w: 210, h: 72 };

const SPEED = 170;
const GRAVITY = 1500;
const JUMP_V = -820;

function kitten(id: string, name: string, x: number, y: number, color: string): Omit<HatFriend, "saved"> {
  return { id, name, kind: "kitten", x, y, color, vx: 0 };
}

function helper(id: string, name: string, x: number, color: string, vx: number): Omit<HatFriend, "saved"> {
  return { id, name, kind: "helper", x, y: FLOOR, color, vx };
}

export const HAT_ROOMS: HatRoom[] = [
  {
    name: "Quiet Room",
    blurb: "Jump up and catch the kitten.",
    friends: [kitten("k1", "Mochi", 330, 500, "#f2c14e")],
    spills: [],
    shelves: [{ x: 280, y: 520, w: 110 }],
  },
  {
    name: "Messy Hall",
    blurb: "A kitten and Zip. Watch the spills.",
    friends: [kitten("k1", "Mochi", 150, 470, "#f2c14e"), helper("h1", "Zip", 360, "#3d8fd1", 70)],
    spills: [
      { x: 200, y: 586, r: 26 },
      { x: 300, y: 586, r: 24 },
    ],
    shelves: [{ x: 100, y: 490, w: 110 }],
  },
  {
    name: "Toy Stairs",
    blurb: "Two kittens and Zap.",
    friends: [
      kitten("k1", "Mochi", 120, 430, "#f2c14e"),
      kitten("k2", "Bean", 340, 500, "#e15b86"),
      helper("h2", "Zap", 240, "#5fbf6a", -80),
    ],
    spills: [
      { x: 160, y: 586, r: 24 },
      { x: 250, y: 586, r: 26 },
      { x: 340, y: 586, r: 24 },
    ],
    shelves: [
      { x: 70, y: 450, w: 110 },
      { x: 290, y: 520, w: 110 },
    ],
  },
  {
    name: "Busy Kitchen",
    blurb: "Kittens, Zip, and Zap.",
    friends: [
      kitten("k1", "Mochi", 110, 420, "#f2c14e"),
      kitten("k2", "Bean", 360, 470, "#e15b86"),
      helper("h1", "Zip", 200, "#3d8fd1", 80),
      helper("h2", "Zap", 320, "#5fbf6a", -70),
    ],
    spills: [
      { x: 140, y: 586, r: 24 },
      { x: 210, y: 586, r: 22 },
      { x: 280, y: 586, r: 26 },
      { x: 360, y: 586, r: 24 },
    ],
    shelves: [
      { x: 60, y: 440, w: 110 },
      { x: 310, y: 490, w: 110 },
    ],
  },
  {
    name: "Whole House",
    blurb: "Everyone is hiding. Bring them home.",
    friends: [
      kitten("k1", "Mochi", 100, 400, "#f2c14e"),
      kitten("k2", "Bean", 250, 460, "#e15b86"),
      kitten("k3", "Pip", 390, 500, "#c084fc"),
      helper("h1", "Zip", 180, "#3d8fd1", 90),
      helper("h2", "Zap", 340, "#5fbf6a", -90),
    ],
    spills: [
      { x: 120, y: 586, r: 22 },
      { x: 180, y: 586, r: 24 },
      { x: 240, y: 586, r: 22 },
      { x: 300, y: 586, r: 26 },
      { x: 370, y: 586, r: 24 },
    ],
    shelves: [
      { x: 50, y: 420, w: 110 },
      { x: 200, y: 480, w: 110 },
      { x: 340, y: 520, w: 110 },
    ],
  },
];

export function blankHatInput(): HatInput {
  return { dx: 0, jump: false, pause: false, confirm: false };
}

export function createHat(levelIndex = 0, score = 0): HatState {
  const index = HAT_ROOMS[levelIndex] ? levelIndex : 0;
  const room = HAT_ROOMS[index];
  return {
    phase: "playing",
    levelIndex: index,
    score,
    x: 70,
    y: FLOOR,
    vy: 0,
    grounded: true,
    startX: 70,
    startY: FLOOR,
    friends: room.friends.map((friend) => ({ ...friend, saved: false })),
    spills: room.spills.map((spill) => ({ ...spill })),
    shelves: room.shelves.map((shelf) => ({ ...shelf })),
    toast: room.blurb,
    toastMs: 2200,
    jumpHeld: false,
    slipMs: 0,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function land(state: HatState, prevY: number): void {
  state.grounded = false;
  if (state.vy >= 0 && prevY <= FLOOR && state.y >= FLOOR) {
    state.y = FLOOR;
    state.vy = 0;
    state.grounded = true;
  }
  for (const shelf of state.shelves) {
    if (state.x < shelf.x - 8 || state.x > shelf.x + shelf.w + 8) continue;
    if (state.vy >= 0 && prevY <= shelf.y && state.y >= shelf.y) {
      state.y = shelf.y;
      state.vy = 0;
      state.grounded = true;
    }
  }
}

export function tickHat(state: HatState, input: HatInput, dtMs: number): HatState {
  const dt = Math.max(0, Math.min(dtMs, 50)) / 1000;
  const next: HatState = {
    ...state,
    friends: state.friends.map((friend) => ({ ...friend })),
    spills: state.spills.map((spill) => ({ ...spill })),
    shelves: state.shelves.map((shelf) => ({ ...shelf })),
  };
  if (input.pause && (next.phase === "playing" || next.phase === "paused")) {
    next.phase = next.phase === "playing" ? "paused" : "playing";
    return next;
  }
  if (next.phase !== "playing") return next;

  next.toastMs = Math.max(0, next.toastMs - dt * 1000);
  next.slipMs = Math.max(0, next.slipMs - dt * 1000);

  const dx = input.dx === 0 ? 0 : input.dx > 0 ? 1 : -1;
  next.x = clamp(next.x + dx * SPEED * dt, 28, 452);

  if (input.jump && !next.jumpHeld && next.grounded) {
    next.vy = JUMP_V;
    next.grounded = false;
  }
  next.jumpHeld = input.jump;

  const prevY = next.y;
  next.vy = Math.min(700, next.vy + GRAVITY * dt);
  next.y += next.vy * dt;
  land(next, prevY);

  for (const friend of next.friends) {
    if (friend.saved || friend.kind !== "helper") continue;
    friend.x += friend.vx * dt;
    if (friend.x < 40 || friend.x > 440) friend.vx *= -1;
    friend.x = clamp(friend.x, 40, 440);
  }

  if (next.slipMs <= 0 && next.y > FLOOR - 30) {
    for (const spill of next.spills) {
      if (Math.hypot(next.x - spill.x, next.y - spill.y) > spill.r + 8) continue;
      next.x = next.startX;
      next.y = next.startY;
      next.vy = 0;
      next.grounded = true;
      next.toast = "Oops!";
      next.toastMs = 800;
      next.slipMs = 400;
      break;
    }
  }

  for (const friend of next.friends) {
    if (friend.saved) continue;
    if (Math.hypot(next.x - friend.x, next.y - friend.y) > 34) continue;
    friend.saved = true;
    next.score += 20;
    next.toast = "Saved!";
    next.toastMs = 700;
  }

  if (next.friends.every((friend) => friend.saved)) {
    next.phase = "clear";
    next.toast = "Everyone is home!";
    next.toastMs = 2400;
  }
  return next;
}

export function advanceHat(state: HatState): HatState {
  if (state.phase === "done") return createHat();
  if (state.phase !== "clear") return state;
  if (state.levelIndex >= HAT_ROOMS.length - 1) {
    return { ...state, phase: "done", toast: "You finished all 5 rooms.", toastMs: 4000 };
  }
  return createHat(state.levelIndex + 1, state.score);
}

function inside(box: { x: number; y: number; w: number; h: number }, x: number, y: number): boolean {
  return x >= box.x && x < box.x + box.w && y >= box.y && y < box.y + box.h;
}

export function pauseAt(x: number, y: number): boolean {
  return inside(PAUSE_BOX, x, y);
}

export function jumpAt(x: number, y: number): boolean {
  return inside(JUMP_BOX, x, y);
}
