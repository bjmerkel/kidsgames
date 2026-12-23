import { VIEW_H, VIEW_W } from "../game/constants";
import { INK, drawHud, drawPup, roundRect } from "../pack/hud";
import { BUILD_LEVELS, type BuildState } from "./sim";

function paint(ctx: CanvasRenderingContext2D, kind: string, x: number, y: number, w: number, h: number, color: string, ghost: boolean): void {
  ctx.globalAlpha = 1;
  ctx.fillStyle = ghost ? "rgba(255, 253, 248, 0.2)" : color;
  ctx.strokeStyle = ghost ? "#fffdf8" : INK;
  ctx.lineWidth = ghost ? 3 : 2;
  if (kind === "roof") {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y + h / 2);
    ctx.lineTo(x, y - h / 2);
    ctx.lineTo(x + w / 2, y + h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === "flag") {
    ctx.fillStyle = "#8a5a32";
    ctx.fillRect(x - 3, y - h / 2, 6, h);
    ctx.fillStyle = color;
    ctx.fillRect(x + 3, y - h / 2, w / 2, h / 2);
  } else {
    roundRect(ctx, x - w / 2, y - h / 2, w, h, 8);
    ctx.fill();
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawBuild(ctx: CanvasRenderingContext2D, state: BuildState): void {
  const level = BUILD_LEVELS[state.levelIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#8fbf6a";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#d9c48a";
  ctx.fillRect(30, 140, 420, 400);

  for (const slot of state.slots) {
    const piece = state.pieces.find((item) => item.kind === slot.kind);
    paint(ctx, slot.kind, slot.x, slot.y, slot.w, slot.h, piece?.color ?? "#fffdf8", !slot.filled);
  }

  for (const piece of state.pieces) {
    if (piece.placed) continue;
    paint(ctx, piece.kind, piece.x, piece.y, piece.w, piece.h, piece.color, false);
    if (state.held === piece.id) {
      ctx.strokeStyle = "#fffdf8";
      ctx.lineWidth = 4;
      roundRect(ctx, piece.x - piece.w / 2 - 4, piece.y - piece.h / 2 - 4, piece.w + 8, piece.h + 8, 10);
      ctx.stroke();
    }
    ctx.fillStyle = INK;
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(piece.label, piece.x, piece.y + piece.h / 2 + 14);
  }

  drawPup(ctx, 48, 560, "#f2c14e");
  drawHud(ctx, state, level.name, "All 5 builds!", "Build done!");
}
