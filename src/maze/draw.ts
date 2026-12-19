import { VIEW_H, VIEW_W } from "../game/constants";
import { MAZE_LEVELS, ORIGIN_X, ORIGIN_Y, PAUSE_BOX, TILE, type MazeState } from "./sim";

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

function paintHay(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = "#e0b15a";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  roundRect(ctx, x - 11, y - 8, 22, 16, 4);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 8, y);
  ctx.lineTo(x + 8, y);
  ctx.stroke();
}

function paintCone(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.fillStyle = "#e0b15a";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 7, y + 2);
  ctx.lineTo(x + 7, y + 2);
  ctx.lineTo(x, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y - 2, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export function drawMaze(ctx: CanvasRenderingContext2D, state: MazeState): void {
  const level = MAZE_LEVELS[state.levelIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#d7ecf3";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = INK;
  ctx.font = "700 16px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Score ${state.score}`, 16, 36);
  ctx.textAlign = "center";
  ctx.fillText(level.name, 220, 36);

  level.rows.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      const px = ORIGIN_X + x * TILE;
      const py = ORIGIN_Y + y * TILE;
      if (cell === "#") {
        ctx.fillStyle = "#3f8f3a";
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = "#f2c14e";
        ctx.fillRect(px + 12, py + 4, 8, 24);
        ctx.fillStyle = "#2f6f32";
        ctx.fillRect(px + 6, py + 10, 6, 4);
        ctx.fillRect(px + 20, py + 16, 6, 4);
      } else {
        ctx.fillStyle = "#e7d3a1";
        ctx.fillRect(px, py, TILE, TILE);
      }
    });
  });

  for (const item of state.items) {
    if (item.taken) continue;
    if (item.kind === "hay") paintHay(ctx, item.x, item.y);
    else paintCone(ctx, item.x, item.y, item.color);
  }

  ctx.fillStyle = "#f2c14e";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(state.x, state.y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(state.x - 3, state.y - 2, 1.6, 0, Math.PI * 2);
  ctx.arc(state.x + 3, state.y - 2, 1.6, 0, Math.PI * 2);
  ctx.fill();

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
    ctx.font = "700 20px Georgia, serif";
    const width = Math.min(420, ctx.measureText(state.toast).width + 32);
    ctx.fillStyle = "#fffdf8";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRect(ctx, (VIEW_W - width) / 2, 640, width, 44, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.fillText(state.toast, VIEW_W / 2, 668);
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
    ctx.fillText(state.phase === "done" ? "All 5 mazes!" : "Maze clear!", VIEW_W / 2, 312);
    ctx.font = "600 18px Trebuchet MS, sans-serif";
    ctx.fillText(state.toast, VIEW_W / 2, 352);
  }
}
