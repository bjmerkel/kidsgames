import { VIEW_H, VIEW_W } from "../game/constants";
import { INK, drawHud, roundRect } from "../pack/hud";
import { FRUITS, JAR_LEVELS, jarBox, type JarState } from "./sim";

export const LEFT_BOX = { x: 16, y: 636, w: 88, h: 64 };
export const RIGHT_BOX = { x: 376, y: 636, w: 88, h: 64 };

export function pushAt(x: number, y: number): -1 | 0 | 1 {
  if (x >= LEFT_BOX.x && x < LEFT_BOX.x + LEFT_BOX.w && y >= LEFT_BOX.y && y < LEFT_BOX.y + LEFT_BOX.h) return -1;
  if (x >= RIGHT_BOX.x && x < RIGHT_BOX.x + RIGHT_BOX.w && y >= RIGHT_BOX.y && y < RIGHT_BOX.y + RIGHT_BOX.h) return 1;
  return 0;
}

function fruit(ctx: CanvasRenderingContext2D, rank: number, x: number, y: number): void {
  const def = FRUITS[rank];
  ctx.fillStyle = def.fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, def.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fffdf8";
  ctx.beginPath();
  ctx.arc(x - def.radius * 0.28, y - def.radius * 0.28, Math.max(3, def.radius * 0.16), 0, Math.PI * 2);
  ctx.fill();
  if (def.radius >= 22) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fffdf8";
    ctx.fillStyle = INK;
    ctx.font = `700 ${Math.max(10, Math.floor(def.radius * 0.36))}px Trebuchet MS, sans-serif`;
    ctx.textAlign = "center";
    ctx.strokeText(def.name, x, y + 4);
    ctx.fillText(def.name, x, y + 4);
  }
}

export function drawJar(ctx: CanvasRenderingContext2D, state: JarState): void {
  const level = JAR_LEVELS[state.levelIndex];
  const box = jarBox(state.levelIndex);
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#f6e7c1";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.fillStyle = "#fffdf8";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  roundRect(ctx, box.left, box.line, box.right - box.left, box.floor - box.line, 16);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#e15b86";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(box.left + 8, box.line);
  ctx.lineTo(box.right - 8, box.line);
  ctx.stroke();

  for (const item of state.fruits) fruit(ctx, item.rank, item.x, item.y);

  if (state.phase === "playing" && state.coolMs <= 0) {
    ctx.strokeStyle = "rgba(28, 25, 21, 0.28)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(state.aimX, 168 + FRUITS[state.held].radius + 4);
    ctx.lineTo(state.aimX, box.line);
    ctx.stroke();
    ctx.setLineDash([]);
    fruit(ctx, state.held, state.aimX, 168);
  }

  ctx.fillStyle = INK;
  ctx.font = "700 14px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Next ${FRUITS[state.next].name}`, 16, 128);
  ctx.fillText(`Make a ${FRUITS[level.goal].name}`, 16, 148);

  if (state.phase === "playing") {
    for (const boxButton of [LEFT_BOX, RIGHT_BOX]) {
      ctx.fillStyle = "#f2c14e";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      roundRect(ctx, boxButton.x, boxButton.y, boxButton.w, boxButton.h, 14);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = INK;
    ctx.font = "700 16px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Push", LEFT_BOX.x + LEFT_BOX.w / 2, LEFT_BOX.y + 28);
    ctx.fillText("left", LEFT_BOX.x + LEFT_BOX.w / 2, LEFT_BOX.y + 48);
    ctx.fillText("Push", RIGHT_BOX.x + RIGHT_BOX.w / 2, RIGHT_BOX.y + 28);
    ctx.fillText("right", RIGHT_BOX.x + RIGHT_BOX.w / 2, RIGHT_BOX.y + 48);
  }

  drawHud(ctx, state, level.name, "All 5 jars!", "You made it!");
  if (state.phase === "retry") {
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
    ctx.fillText("Try again", VIEW_W / 2, 312);
    ctx.font = "600 18px Trebuchet MS, sans-serif";
    ctx.fillText(state.toast, VIEW_W / 2, 352);
  }
}
