import { VIEW_H, VIEW_W } from "../game/constants";
import { HERO_LEVELS, LANE_COLORS, PAUSE_BOX, type HeroState } from "./sim";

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

export function drawHero(ctx: CanvasRenderingContext2D, state: HeroState): void {
  const level = HERO_LEVELS[state.levelIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);

  ctx.fillStyle = "#f7f1e6";
  ctx.font = "700 16px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Score ${state.score}`, 16, 36);
  ctx.textAlign = "center";
  ctx.fillText(level.name, 220, 36);

  const laneW = 440 / level.lanes;
  for (let lane = 0; lane < level.lanes; lane += 1) {
    const x = 20 + lane * laneW + 8;
    ctx.fillStyle = state.held[lane] ? "#fffdf8" : LANE_COLORS[lane];
    ctx.strokeStyle = "#f7f1e6";
    ctx.lineWidth = 3;
    roundRect(ctx, x, 612, laneW - 16, 88, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = "700 22px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(lane + 1), x + (laneW - 16) / 2, 664);
  }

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
    roundRect(ctx, (VIEW_W - width) / 2, 72, width, 40, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.fillText(state.toast, VIEW_W / 2, 99);
  }

  if (state.phase === "paused") {
    ctx.fillStyle = "rgba(20, 24, 36, 0.72)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = "#f7f1e6";
    ctx.font = "700 36px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Paused", VIEW_W / 2, VIEW_H / 2);
  }

  if (state.phase === "clear" || state.phase === "done") {
    ctx.fillStyle = "rgba(20, 24, 36, 0.45)";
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
    ctx.fillText(state.phase === "done" ? "All 15 songs!" : "Song done!", VIEW_W / 2, 312);
    ctx.font = "600 18px Trebuchet MS, sans-serif";
    ctx.fillText(state.toast, VIEW_W / 2, 352);
  }
}
