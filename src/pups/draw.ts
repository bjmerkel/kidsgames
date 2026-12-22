import { VIEW_H, VIEW_W } from "../game/constants";
import { PAUSE_BOX, PUP_MISSIONS, RESCUE_BOX, type PupState } from "./sim";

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

function house(ctx: CanvasRenderingContext2D, x: number, y: number, wall: string, roof: string): void {
  ctx.fillStyle = wall;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, 52, 40);
  ctx.strokeRect(x, y, 52, 40);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 6, y);
  ctx.lineTo(x + 26, y - 22);
  ctx.lineTo(x + 58, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#7ec8e3";
  ctx.fillRect(x + 10, y + 12, 12, 12);
  ctx.fillRect(x + 30, y + 12, 12, 12);
  ctx.fillStyle = "#8a5a32";
  ctx.fillRect(x + 22, y + 24, 10, 16);
}

function pup(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, saved: boolean): void {
  ctx.globalAlpha = saved ? 0.35 : 1;
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x - 12, y - 8, 6, 9, -0.4, 0, Math.PI * 2);
  ctx.ellipse(x + 12, y - 8, 6, 9, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fffdf8";
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(x - 4, y - 2, 1.6, 0, Math.PI * 2);
  ctx.arc(x + 4, y - 2, 1.6, 0, Math.PI * 2);
  ctx.arc(x, y + 3, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawPups(ctx: CanvasRenderingContext2D, state: PupState): void {
  const mission = PUP_MISSIONS[state.levelIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#8fbf6a";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  house(ctx, 16, 300, "#f4d7a8", "#c45c4a");
  house(ctx, 412, 300, "#f7efe0", "#3d8fd1");
  house(ctx, 16, 560, "#f7efe0", "#e15b86");
  house(ctx, 412, 560, "#f4d7a8", "#5fbf6a");
  ctx.fillStyle = "#6aa34e";
  for (const spot of [
    [70, 230],
    [90, 400],
    [400, 230],
    [390, 400],
  ] as const) {
    ctx.beginPath();
    ctx.arc(spot[0], spot[1], 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8a5a32";
    ctx.fillRect(spot[0] - 3, spot[1] + 16, 6, 12);
    ctx.fillStyle = "#6aa34e";
  }
  ctx.fillStyle = "#d9c48a";
  ctx.fillRect(150, 80, 180, 530);
  ctx.fillStyle = "#c4a86a";
  ctx.fillRect(228, 80, 24, 530);

  ctx.fillStyle = INK;
  ctx.font = "700 16px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Score ${state.score}`, 16, 36);
  ctx.textAlign = "center";
  ctx.fillText(mission.name, 220, 36);

  for (const puddle of state.puddles) {
    ctx.fillStyle = "#4f8fb5";
    ctx.beginPath();
    ctx.ellipse(puddle.x, puddle.y, puddle.r, puddle.r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const friend of state.friends) {
    pup(ctx, friend.x, friend.y, friend.color, friend.saved);
    if (!friend.saved) {
      ctx.fillStyle = INK;
      ctx.font = "700 12px Trebuchet MS, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(friend.name, friend.x, friend.y - 20);
    }
  }

  ctx.fillStyle = "#e15b86";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  roundRect(ctx, state.x - 20, state.y - 12, 40, 26, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fffdf8";
  ctx.fillRect(state.x - 8, state.y - 8, 16, 8);
  ctx.fillStyle = "#3d8fd1";
  ctx.fillRect(state.x - 6, state.y - 16, 5, 6);
  ctx.fillStyle = "#e15b86";
  ctx.fillRect(state.x + 1, state.y - 16, 5, 6);
  pup(ctx, state.x, state.y - 18, "#f2c14e", false);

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
    roundRect(ctx, RESCUE_BOX.x, RESCUE_BOX.y, RESCUE_BOX.w, RESCUE_BOX.h, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = "700 22px Trebuchet MS, sans-serif";
    ctx.fillText("Rescue", RESCUE_BOX.x + RESCUE_BOX.w / 2, RESCUE_BOX.y + 44);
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
    ctx.fillText(state.phase === "done" ? "All 5 rescues!" : "All safe!", VIEW_W / 2, 312);
    ctx.font = "600 18px Trebuchet MS, sans-serif";
    ctx.fillText(state.toast, VIEW_W / 2, 352);
  }
}
