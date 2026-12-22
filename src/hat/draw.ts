import { VIEW_H, VIEW_W } from "../game/constants";
import { FLOOR, HAT_ROOMS, JUMP_BOX, PAUSE_BOX, type HatState } from "./sim";

const INK = "#1c1915";

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function cat(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, hat: boolean): void {
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y - 8, 12, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x - 10, y - 28, 5, 8, -0.4, 0, Math.PI * 2);
  ctx.ellipse(x + 10, y - 28, 5, 8, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - 18, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(x - 4, y - 20, 1.5, 0, Math.PI * 2);
  ctx.arc(x + 4, y - 20, 1.5, 0, Math.PI * 2);
  ctx.fill();
  if (hat) {
    ctx.fillStyle = "#3d8fd1";
    ctx.fillRect(x - 10, y - 58, 20, 28);
    ctx.fillStyle = "#f2c14e";
    ctx.fillRect(x - 10, y - 50, 20, 6);
    ctx.fillRect(x - 10, y - 38, 20, 6);
    ctx.strokeRect(x - 10, y - 58, 20, 28);
    ctx.fillStyle = "#3d8fd1";
    ctx.fillRect(x - 16, y - 32, 32, 6);
    ctx.strokeRect(x - 16, y - 32, 32, 6);
  }
}

export function drawHat(ctx: CanvasRenderingContext2D, state: HatState): void {
  const room = HAT_ROOMS[state.levelIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#f4e4c8";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#d7ecf3";
  ctx.fillRect(24, 90, 90, 70);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 90, 90, 70);
  ctx.fillStyle = "#c4a574";
  ctx.fillRect(0, FLOOR, VIEW_W, VIEW_H - FLOOR);
  ctx.fillStyle = "#8a5a32";
  ctx.fillRect(0, FLOOR, VIEW_W, 8);

  ctx.fillStyle = INK;
  ctx.font = "700 16px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Score ${state.score}`, 16, 36);
  ctx.textAlign = "center";
  ctx.fillText(room.name, 220, 36);

  for (const shelf of state.shelves) {
    ctx.fillStyle = "#8a5a32";
    ctx.fillRect(shelf.x, shelf.y, shelf.w, 12);
    ctx.strokeRect(shelf.x, shelf.y, shelf.w, 12);
  }

  for (const spill of state.spills) {
    ctx.fillStyle = "#7ec8e3";
    ctx.beginPath();
    ctx.ellipse(spill.x, spill.y, spill.r, spill.r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const friend of state.friends) {
    ctx.globalAlpha = friend.saved ? 0.3 : 1;
    if (friend.kind === "kitten") cat(ctx, friend.x, friend.y, friend.color, false);
    else {
      ctx.fillStyle = friend.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      roundRect(ctx, friend.x - 14, friend.y - 36, 28, 36, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(friend.x - 4, friend.y - 24, 1.6, 0, Math.PI * 2);
      ctx.arc(friend.x + 4, friend.y - 24, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!friend.saved) {
      ctx.fillStyle = INK;
      ctx.font = "700 12px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(friend.name, friend.x, friend.y - (friend.kind === "kitten" ? 64 : 44));
    }
    ctx.globalAlpha = 1;
  }

  cat(ctx, state.x, state.y, "#f2c14e", true);

  if (state.phase === "playing") {
    ctx.fillStyle = "#fffdf8";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRect(ctx, PAUSE_BOX.x, PAUSE_BOX.y, PAUSE_BOX.w, PAUSE_BOX.h, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = "700 16px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Pause", PAUSE_BOX.x + PAUSE_BOX.w / 2, PAUSE_BOX.y + 26);

    ctx.fillStyle = "#f2c14e";
    roundRect(ctx, JUMP_BOX.x, JUMP_BOX.y, JUMP_BOX.w, JUMP_BOX.h, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = "700 22px Trebuchet MS, sans-serif";
    ctx.fillText("Jump", JUMP_BOX.x + JUMP_BOX.w / 2, JUMP_BOX.y + 44);
  }

  if (state.toast && (state.toastMs > 0 || state.phase === "clear" || state.phase === "done")) {
    ctx.font = "700 18px Georgia, serif";
    const width = Math.min(420, ctx.measureText(state.toast).width + 28);
    ctx.fillStyle = "#fffdf8";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRect(ctx, (VIEW_W - width) / 2, 72, width, 36, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.fillText(state.toast, VIEW_W / 2, 96);
  }

  if (state.phase === "paused") {
    ctx.fillStyle = "rgba(247, 241, 230, 0.82)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = INK;
    ctx.font = "700 36px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Paused", VIEW_W / 2, VIEW_H / 2);
  }

  if (state.phase === "clear" || state.phase === "done") {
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
    ctx.fillText(state.phase === "done" ? "All 5 rooms!" : "All home!", VIEW_W / 2, 312);
    ctx.font = "600 18px Trebuchet MS, sans-serif";
    ctx.fillText(state.toast, VIEW_W / 2, 352);
  }
}
