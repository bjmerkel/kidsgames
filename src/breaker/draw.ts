import { VIEW_H, VIEW_W } from "../game/constants";
import { BALL_R, BREAKER_LEVELS, PADDLE_H, PADDLE_W, PADDLE_Y, PAUSE_BOX, type BreakerState } from "./sim";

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

function paintRainbow(ctx: CanvasRenderingContext2D): void {
  const colors = ["#e15b86", "#f08a3a", "#f2c14e", "#5fbf6a", "#3d8fd1", "#7b6ad6"];
  colors.forEach((color, index) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(VIEW_W / 2, 250, 210 - index * 8, Math.PI, 0);
    ctx.stroke();
  });
}

function paintUnicorn(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = "#fffdf8";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  roundRect(ctx, x - PADDLE_W / 2, y + 6, PADDLE_W, PADDLE_H - 4, 14);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x + 28, y + 8, 16, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#f2c14e";
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 2);
  ctx.lineTo(x + 42, y - 22);
  ctx.lineTo(x + 38, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const mane = ["#e15b86", "#f2c14e", "#5fbf6a", "#3d8fd1", "#7b6ad6"];
  mane.forEach((color, index) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x - 28 + index * 10, y + 4 - (index % 2) * 4, 7, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(x + 32, y + 6, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e15b86";
  ctx.beginPath();
  ctx.arc(x + 38, y + 12, 2.2, 0, Math.PI * 2);
  ctx.fill();
}

function paintBrick(ctx: CanvasRenderingContext2D, brick: BreakerState["bricks"][number]): void {
  if (brick.hp <= 0) return;
  ctx.fillStyle = brick.color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  roundRect(ctx, brick.x, brick.y, brick.w, brick.h, 6);
  ctx.fill();
  ctx.stroke();
  if (brick.unicorn) {
    ctx.fillStyle = "#fffdf8";
    ctx.beginPath();
    ctx.arc(brick.x + brick.w / 2, brick.y + brick.h / 2 + 1, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.moveTo(brick.x + brick.w / 2 + 2, brick.y + 4);
    ctx.lineTo(brick.x + brick.w / 2 + 8, brick.y - 2);
    ctx.lineTo(brick.x + brick.w / 2 + 6, brick.y + 8);
    ctx.closePath();
    ctx.fill();
    if (brick.hp === 1) {
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.moveTo(brick.x + 6, brick.y + 6);
      ctx.lineTo(brick.x + brick.w - 6, brick.y + brick.h - 6);
      ctx.stroke();
    }
  }
}

export function drawBreaker(ctx: CanvasRenderingContext2D, state: BreakerState): void {
  const level = BREAKER_LEVELS[state.levelIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, "#9fd4f2");
  sky.addColorStop(1, "#f7f1e6");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  paintRainbow(ctx);
  ctx.fillStyle = "rgba(255, 253, 248, 0.9)";
  ctx.beginPath();
  ctx.ellipse(80, 150, 46, 18, 0, 0, Math.PI * 2);
  ctx.ellipse(400, 180, 52, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = INK;
  ctx.font = "700 16px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Score ${state.score}`, 16, 36);
  ctx.textAlign = "center";
  ctx.fillText(level.name, 220, 36);

  for (const brick of state.bricks) paintBrick(ctx, brick);
  paintUnicorn(ctx, state.paddleX, PADDLE_Y);

  const ball = ctx.createRadialGradient(state.ballX - 2, state.ballY - 2, 2, state.ballX, state.ballY, BALL_R);
  ball.addColorStop(0, "#fffdf8");
  ball.addColorStop(0.45, "#f2c14e");
  ball.addColorStop(1, "#e15b86");
  ctx.fillStyle = ball;
  ctx.beginPath();
  ctx.arc(state.ballX, state.ballY, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();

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

  if (state.stuck && state.phase === "playing") {
    ctx.fillStyle = INK;
    ctx.font = "700 18px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Tap to bounce", VIEW_W / 2, 600);
  }

  if (state.toast && (state.toastMs > 0 || state.phase === "clear" || state.phase === "done")) {
    ctx.font = "700 20px Georgia, serif";
    const width = Math.min(420, ctx.measureText(state.toast).width + 32);
    ctx.fillStyle = "#fffdf8";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRect(ctx, (VIEW_W - width) / 2, 300, width, 44, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.fillText(state.toast, VIEW_W / 2, 328);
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
    ctx.fillText(state.phase === "done" ? "All 5 skies!" : "Nice bounce!", VIEW_W / 2, 312);
    ctx.font = "600 18px Trebuchet MS, sans-serif";
    ctx.fillText(state.toast, VIEW_W / 2, 352);
  }
}
