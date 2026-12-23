import { VIEW_H, VIEW_W } from "../game/constants";
import { INK, drawHud, drawPup, roundRect } from "../pack/hud";
import { FIX_LEVELS, TOOL_BOXES, type FixState } from "./sim";

export function drawFix(ctx: CanvasRenderingContext2D, state: FixState): void {
  const level = FIX_LEVELS[state.levelIndex];
  const current = state.jobs.find((job) => !job.fixed);
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#f4d7a8";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#8a5a32";
  roundRect(ctx, 70, 180, 340, 220, 18);
  ctx.fill();
  drawPup(ctx, 240, 250, "#f2c14e");
  ctx.fillStyle = "#fffdf8";
  ctx.font = "700 22px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(current ? current.name : "All fixed!", 240, 330);
  ctx.font = "600 16px Trebuchet MS, sans-serif";
  ctx.fillText(`${state.jobs.filter((job) => job.fixed).length} of ${state.jobs.length} fixed`, 240, 362);
  if (state.phase === "playing") {
    for (const box of TOOL_BOXES) {
      ctx.fillStyle = "#fffdf8";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      roundRect(ctx, box.x, box.y, box.w, box.h, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = "700 18px Trebuchet MS, sans-serif";
      ctx.fillText(box.tool, box.x + box.w / 2, box.y + 52);
    }
  }
  drawHud(ctx, state, level.name, "All 5 fixes!", "Everything is fixed!");
}
