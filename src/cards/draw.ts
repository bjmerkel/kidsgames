import { VIEW_H, VIEW_W } from "../game/constants";
import { INK, drawHud, roundRect } from "../pack/hud";
import { CARD_LEVELS, type Card, type CardColor, type CardState } from "./sim";

export const DRAW_BOX = { x: 24, y: 628, w: 120, h: 72 };

const FILL: Record<CardColor, string> = {
  red: "#e15b86",
  yellow: "#f2c14e",
  green: "#5fbf6a",
  blue: "#3d8fd1",
  wild: "#7c5cbf",
};

export function handBoxes(count: number): { x: number; y: number; w: number; h: number }[] {
  const w = Math.min(68, Math.floor(440 / Math.max(count, 1)) - 6);
  const gap = 6;
  const total = count * w + (count - 1) * gap;
  const left = (VIEW_W - total) / 2;
  return Array.from({ length: count }, (_, index) => ({
    x: left + index * (w + gap),
    y: 520,
    w,
    h: 96,
  }));
}

export function cardAt(x: number, y: number, count: number): number | null {
  const boxes = handBoxes(count);
  const index = boxes.findIndex((box) => x >= box.x && x < box.x + box.w && y >= box.y && y < box.y + box.h);
  return index >= 0 ? index : null;
}

export function drawAt(x: number, y: number): boolean {
  return x >= DRAW_BOX.x && x < DRAW_BOX.x + DRAW_BOX.w && y >= DRAW_BOX.y && y < DRAW_BOX.y + DRAW_BOX.h;
}

function face(ctx: CanvasRenderingContext2D, card: Card, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = FILL[card.color];
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fffdf8";
  ctx.font = `700 ${Math.max(16, Math.floor(w * 0.38))}px Trebuchet MS, sans-serif`;
  ctx.textAlign = "center";
  const label = card.value === "skip" ? "Skip" : card.value === "draw2" ? "+2" : card.value === "wild" ? "Wild" : String(card.value);
  ctx.fillText(label, x + w / 2, y + h / 2 + 8);
}

function back(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = "#1d2433";
  ctx.strokeStyle = "#f7f1e6";
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, 36, 52, 6);
  ctx.fill();
  ctx.stroke();
}

export function drawCards(ctx: CanvasRenderingContext2D, state: CardState): void {
  const level = CARD_LEVELS[state.levelIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#2f6b4f";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.fillStyle = "#f7f1e6";
  ctx.font = "700 16px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`Computer ${state.computer.length}`, VIEW_W / 2, 128);
  const backs = Math.min(state.computer.length, 8);
  for (let i = 0; i < backs; i += 1) back(ctx, 150 + i * 22, 140);

  face(ctx, state.top, 190, 214, 100, 140);
  ctx.fillStyle = "#fffdf8";
  ctx.font = "700 14px Trebuchet MS, sans-serif";
  ctx.fillText(state.color === "wild" ? "Any color" : state.color, 240, 376);

  const boxes = handBoxes(state.player.length);
  state.player.forEach((card, index) => {
    const box = boxes[index];
    face(ctx, card, box.x, box.y, box.w, box.h);
  });

  if (state.phase === "playing") {
    ctx.fillStyle = "#f2c14e";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRect(ctx, DRAW_BOX.x, DRAW_BOX.y, DRAW_BOX.w, DRAW_BOX.h, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = "700 20px Trebuchet MS, sans-serif";
    ctx.fillText("Draw", DRAW_BOX.x + DRAW_BOX.w / 2, DRAW_BOX.y + 44);
  }

  drawHud(ctx, state, level.name, "All 5 rounds!", "You win!");
  if (state.phase === "retry") {
    ctx.fillStyle = "rgba(28, 25, 21, 0.28)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = "#fffdf8";
    roundRect(ctx, 40, 250, 400, 150, 22);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.font = "700 28px Georgia, serif";
    ctx.fillText("Try again", VIEW_W / 2, 312);
    ctx.font = "600 18px Trebuchet MS, sans-serif";
    ctx.fillText(state.toast, VIEW_W / 2, 352);
  }
}
