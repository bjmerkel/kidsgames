import { VIEW_H, VIEW_W } from "../game/constants";
import { ACTION_BOX, BOOM_Y, CRANE_JOBS, DOWN_BOX, PAUSE_BOX, UP_BOX, type CraneState } from "./sim";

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

function button(ctx: CanvasRenderingContext2D, box: { x: number; y: number; w: number; h: number }, label: string, gold = false): void {
  ctx.fillStyle = gold ? "#f2c14e" : "#fffdf8";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  roundRect(ctx, box.x, box.y, box.w, box.h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = "700 18px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, box.x + box.w / 2, box.y + box.h / 2 + 6);
}

export function drawCrane(ctx: CanvasRenderingContext2D, state: CraneState): void {
  const job = CRANE_JOBS[state.levelIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#d7ecf3";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#cbb892";
  ctx.fillRect(0, 560, VIEW_W, 48);
  ctx.fillStyle = "#8d8f93";
  ctx.fillRect(0, 560, VIEW_W, 6);

  ctx.fillStyle = INK;
  ctx.font = "700 16px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Score ${state.score}`, 16, 36);
  ctx.textAlign = "center";
  ctx.fillText(job.name, 220, 36);

  ctx.fillStyle = "#f2c14e";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillRect(36, BOOM_Y, 18, 482);
  ctx.strokeRect(36, BOOM_Y, 18, 482);
  ctx.fillRect(36, BOOM_Y - 12, 400, 16);
  ctx.strokeRect(36, BOOM_Y - 12, 400, 16);
  ctx.fillStyle = "#e0b03a";
  ctx.fillRect(state.trolleyX - 16, BOOM_Y - 8, 32, 18);
  ctx.strokeRect(state.trolleyX - 16, BOOM_Y - 8, 32, 18);

  const tipX = state.tool === "ball" ? state.ballX : state.trolleyX;
  const tipY = state.tool === "ball" ? state.ballY : state.hookY;
  ctx.strokeStyle = "#6b4f2a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(state.trolleyX, BOOM_Y + 8);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();

  if (state.tool === "ball") {
    ctx.fillStyle = "#5e6468";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(state.ballX, state.ballY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(state.trolleyX, state.hookY + 8, 10, 0.15 * Math.PI, 0.95 * Math.PI);
    ctx.stroke();
  }

  for (const pad of state.pads) {
    ctx.fillStyle = "#f2c14e";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    roundRect(ctx, pad.x, pad.y, pad.w, pad.h, 6);
    ctx.fill();
    ctx.stroke();
  }

  for (const wall of state.walls) {
    ctx.fillStyle = wall.placed ? "#b7a48c" : "#c4b29a";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    roundRect(ctx, wall.x, wall.y, wall.w, wall.h, 4);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#8c7b68";
    ctx.beginPath();
    ctx.moveTo(wall.x + 6, wall.y + wall.h / 2);
    ctx.lineTo(wall.x + wall.w - 6, wall.y + wall.h / 2);
    ctx.stroke();
  }

  for (const brick of state.bricks) {
    if (brick.broken) continue;
    ctx.fillStyle = "#c4622d";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(brick.x, brick.y, brick.w, brick.h);
    ctx.strokeRect(brick.x, brick.y, brick.w, brick.h);
  }

  if (state.phase === "playing") {
    button(ctx, PAUSE_BOX, "Pause");
    button(ctx, UP_BOX, "Up");
    button(ctx, DOWN_BOX, "Down");
    button(ctx, ACTION_BOX, state.tool === "ball" ? "Swing" : state.holding ? "Drop" : "Grab", true);
  }

  if (state.toast && (state.toastMs > 0 || state.phase === "clear" || state.phase === "done")) {
    ctx.font = "700 18px Georgia, serif";
    const width = Math.min(440, ctx.measureText(state.toast).width + 28);
    ctx.fillStyle = "#fffdf8";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRect(ctx, (VIEW_W - width) / 2, 572, width, 36, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.fillText(state.toast, VIEW_W / 2, 596);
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
    ctx.fillText(state.phase === "done" ? "All 5 jobs!" : "Job done!", VIEW_W / 2, 312);
    ctx.font = "600 18px Trebuchet MS, sans-serif";
    ctx.fillText(state.toast, VIEW_W / 2, 352);
  }
}
