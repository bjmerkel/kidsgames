import { VIEW_H, VIEW_W } from "../game/constants";
import { drawHud, drawPup, roundRect } from "../pack/hud";
import { DIG_LEVELS, type DigState } from "./sim";

export function drawDig(ctx: CanvasRenderingContext2D, state: DigState): void {
  const level = DIG_LEVELS[state.levelIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#c4a46a";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (const tile of state.tiles) {
    ctx.fillStyle = tile.open ? "#8a6232" : "#a9783e";
    ctx.strokeStyle = "#1c1915";
    ctx.lineWidth = 2;
    roundRect(ctx, tile.x - 30, tile.y - 30, 60, 60, 10);
    ctx.fill();
    ctx.stroke();
    if (tile.open && tile.kind === "friend") drawPup(ctx, tile.x, tile.y, "#f2c14e");
    if (tile.kind === "rock" && tile.open) {
      ctx.fillStyle = "#6b7280";
      ctx.beginPath();
      ctx.arc(tile.x, tile.y, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawPup(ctx, 48, 640, "#5fbf6a");
  drawHud(ctx, state, level.name, "All 5 digs!", "Everyone is found!");
}
