import { VIEW_H, VIEW_W } from "../game/constants";
import { INK, drawHud, roundRect } from "../pack/hud";
import { TIC_LEVELS, type TicState } from "./sim";

const BOARD = { x: 60, y: 180, size: 360 };
const CELL = BOARD.size / 3;

export function cellAt(x: number, y: number): number | null {
  if (x < BOARD.x || y < BOARD.y || x >= BOARD.x + BOARD.size || y >= BOARD.y + BOARD.size) return null;
  const col = Math.floor((x - BOARD.x) / CELL);
  const row = Math.floor((y - BOARD.y) / CELL);
  return row * 3 + col;
}

function mark(ctx: CanvasRenderingContext2D, value: string, x: number, y: number): void {
  ctx.strokeStyle = value === "X" ? "#e15b86" : "#3d8fd1";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  if (value === "X") {
    ctx.beginPath();
    ctx.moveTo(x - 32, y - 32);
    ctx.lineTo(x + 32, y + 32);
    ctx.moveTo(x + 32, y - 32);
    ctx.lineTo(x - 32, y + 32);
    ctx.stroke();
    return;
  }
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawTic(ctx: CanvasRenderingContext2D, state: TicState): void {
  const level = TIC_LEVELS[state.levelIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#f4efe4";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.fillStyle = "#fffdf8";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  roundRect(ctx, BOARD.x, BOARD.y, BOARD.size, BOARD.size, 18);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  for (let i = 1; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(BOARD.x + i * CELL, BOARD.y + 16);
    ctx.lineTo(BOARD.x + i * CELL, BOARD.y + BOARD.size - 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(BOARD.x + 16, BOARD.y + i * CELL);
    ctx.lineTo(BOARD.x + BOARD.size - 16, BOARD.y + i * CELL);
    ctx.stroke();
  }

  state.board.forEach((value, index) => {
    if (!value) return;
    const col = index % 3;
    const row = Math.floor(index / 3);
    mark(ctx, value, BOARD.x + col * CELL + CELL / 2, BOARD.y + row * CELL + CELL / 2);
  });

  ctx.fillStyle = INK;
  ctx.font = "700 18px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("You are X. Computer is O.", VIEW_W / 2, 150);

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
