import { VIEW_H, VIEW_W } from "../game/constants";

export const INK = "#1c1915";
export const PAUSE_BOX = { x: 364, y: 14, w: 100, h: 40 };

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function inside(box: { x: number; y: number; w: number; h: number }, x: number, y: number): boolean {
  return x >= box.x && x < box.x + box.w && y >= box.y && y < box.y + box.h;
}

export function pauseAt(x: number, y: number): boolean {
  return inside(PAUSE_BOX, x, y);
}

export function drawPup(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, saved = false): void {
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

export function drawHud(
  ctx: CanvasRenderingContext2D,
  state: { phase: string; score: number; toast: string; toastMs: number },
  title: string,
  doneTitle: string,
  clearTitle: string,
): void {
  ctx.fillStyle = INK;
  ctx.font = "700 16px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Score ${state.score}`, 16, 36);
  ctx.textAlign = "center";
  ctx.fillText(title, 220, 36);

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
    ctx.fillText(state.phase === "done" ? doneTitle : clearTitle, VIEW_W / 2, 312);
    ctx.font = "600 18px Trebuchet MS, sans-serif";
    ctx.fillText(state.toast, VIEW_W / 2, 352);
  }
}
