import { VIEW_H, VIEW_W } from "../game/constants";
import { drawHud, drawPup } from "../pack/hud";
import { SKY_LEVELS, type SkyState } from "./sim";

export function drawSky(ctx: CanvasRenderingContext2D, state: SkyState): void {
  const level = SKY_LEVELS[state.levelIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#8ec8f0";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#f7f1e6";
  for (const cloud of [[70, 180], [400, 220], [90, 430], [390, 460], [240, 340]] as const) {
    ctx.beginPath();
    ctx.ellipse(cloud[0], cloud[1], 46, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#f2c14e";
  ctx.strokeStyle = "#1c1915";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(state.pad.x, state.pad.y, 48, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (const friend of state.friends) {
    if (friend.saved) continue;
    ctx.save();
    ctx.translate(friend.x, friend.y);
    ctx.scale(1.45, 1.45);
    drawPup(ctx, 0, 0, friend.color);
    ctx.restore();
  }
  ctx.fillStyle = "#e15b86";
  ctx.strokeStyle = "#1c1915";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(state.x, state.y + 16, 34, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#fffdf8";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(state.x - 28, state.y - 28);
  ctx.lineTo(state.x + 28, state.y - 28);
  ctx.stroke();
  ctx.save();
  ctx.translate(state.x, state.y - 6);
  ctx.scale(1.55, 1.55);
  drawPup(ctx, 0, 0, "#f2c14e");
  ctx.restore();
  drawHud(ctx, state, level.name, "All 5 flights!", "Everyone is home!");
}
