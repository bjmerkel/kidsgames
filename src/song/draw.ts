import { VIEW_H, VIEW_W } from "../game/constants";
import { INK, drawHud, roundRect } from "../pack/hud";
import { PART_NAMES, SONG_LEVELS, SPOTS, type BodyPart, type SongState } from "./sim";

function glow(ctx: CanvasRenderingContext2D, part: BodyPart, color: string): void {
  ctx.fillStyle = color;
  for (const spot of SPOTS) {
    if (spot.part !== part) continue;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function kid(ctx: CanvasRenderingContext2D): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(150, 290);
  ctx.lineTo(330, 290);
  ctx.moveTo(240, 220);
  ctx.lineTo(240, 400);
  ctx.moveTo(240, 400);
  ctx.lineTo(188, 470);
  ctx.lineTo(168, 600);
  ctx.moveTo(240, 400);
  ctx.lineTo(292, 470);
  ctx.lineTo(312, 600);
  ctx.stroke();

  ctx.fillStyle = "#f3c7a1";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(240, 168, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#5b3a29";
  ctx.beginPath();
  ctx.arc(240, 150, 46, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(214, 188, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(266, 188, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(240, 214, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(240, 238, 12, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = "#f2c14e";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  for (const [x, y] of [[150, 290], [330, 290]] as const) {
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  for (const [x, y] of [[188, 470], [292, 470]] as const) {
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = "#e15b4a";
  for (const x of [168, 312]) {
    ctx.beginPath();
    ctx.ellipse(x, 600, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

export function drawSong(ctx: CanvasRenderingContext2D, state: SongState): void {
  const level = SONG_LEVELS[state.levelIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#d7ecf3";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#b7d7a8";
  ctx.fillRect(0, 560, VIEW_W, 160);

  if (state.hit && state.hitMs > 0) glow(ctx, state.hit, "rgba(242, 193, 78, 0.55)");
  kid(ctx);

  if (state.phase === "playing") {
    ctx.fillStyle = "#fffdf8";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    roundRect(ctx, 70, 336, 340, 58, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.font = "700 32px Georgia, serif";
    ctx.fillText(PART_NAMES[state.part], VIEW_W / 2, 374);
  }

  drawHud(ctx, state, level.name, "All 5 songs!", "You sang it!");
}
