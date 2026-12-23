import { VIEW_H, VIEW_W } from "../game/constants";
import { drawHud, drawPup, roundRect } from "../pack/hud";
import { HOSE_LEVELS, type HoseState } from "./sim";

export const SPRAY_BOX = { x: 250, y: 628, w: 210, h: 72 };

export function drawHose(ctx: CanvasRenderingContext2D, state: HoseState): void {
  const level = HOSE_LEVELS[state.levelIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#8fbf6a";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#d9c48a";
  ctx.fillRect(40, 120, 400, 470);
  for (const fire of state.fires) {
    if (fire.out) {
      ctx.fillStyle = "#6b7280";
      ctx.beginPath();
      ctx.arc(fire.x, fire.y, 16, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.fillStyle = "#e15b4a";
    ctx.beginPath();
    ctx.moveTo(fire.x, fire.y - 28 - fire.heat * 0.08);
    ctx.lineTo(fire.x + 16, fire.y + 12);
    ctx.lineTo(fire.x - 16, fire.y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.moveTo(fire.x, fire.y - 12);
    ctx.lineTo(fire.x + 8, fire.y + 10);
    ctx.lineTo(fire.x - 8, fire.y + 10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = "#3d8fd1";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(state.aimX, state.aimY, 18, 0, Math.PI * 2);
  ctx.stroke();
  drawPup(ctx, 70, 560, "#e15b86");
  if (state.phase === "playing") {
    ctx.fillStyle = "#3d8fd1";
    ctx.strokeStyle = "#1c1915";
    ctx.lineWidth = 3;
    roundRect(ctx, SPRAY_BOX.x, SPRAY_BOX.y, SPRAY_BOX.w, SPRAY_BOX.h, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fffdf8";
    ctx.font = "700 22px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Spray", SPRAY_BOX.x + SPRAY_BOX.w / 2, SPRAY_BOX.y + 44);
  }
  drawHud(ctx, state, level.name, "All 5 calls!", "Every fire is out!");
}
