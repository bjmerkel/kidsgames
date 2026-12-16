import { VIEW_H, VIEW_W } from "../game/constants";
import { CHOICE_BOXES, PAUSE_BOX, type Bead, type BeadColor } from "./levels";
import { patternLevel, type PatternState } from "./sim";

const INK = "#1c1915";
const CREAM = "#f7f1e6";
const COLORS: Record<BeadColor, string> = {
  coral: "#e15b86",
  gold: "#f2c14e",
  teal: "#2a9d8f",
  grape: "#7b3fa1",
  red: "#d7263d",
  green: "#2f9e44",
  snow: "#fffdf8",
};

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

function paintBead(ctx: CanvasRenderingContext2D, item: Bead, x: number, y: number): void {
  const radius = item.big ? 30 : 18;
  ctx.fillStyle = COLORS[item.color];
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  if (item.shape === "circle") {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    return;
  }
  if (item.shape === "square") {
    roundRect(ctx, x - radius, y - radius, radius * 2, radius * 2, 8);
    ctx.fill();
    ctx.stroke();
    return;
  }
  if (item.shape === "triangle") {
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.lineTo(x + radius, y + radius * 0.82);
    ctx.lineTo(x - radius, y + radius * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    return;
  }
  if (item.shape === "bauble") {
    ctx.fillRect(x - radius * 0.16, y - radius, radius * 0.32, radius * 0.28);
    ctx.strokeRect(x - radius * 0.16, y - radius, radius * 0.32, radius * 0.28);
    ctx.beginPath();
    ctx.arc(x, y + radius * 0.12, radius * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.strokeStyle = "rgba(255, 253, 248, 0.85)";
    ctx.lineWidth = 3;
    ctx.arc(x - radius * 0.22, y - radius * 0.05, radius * 0.28, Math.PI * 1.1, Math.PI * 1.8);
    ctx.stroke();
    return;
  }
  if (item.shape === "gift") {
    roundRect(ctx, x - radius, y - radius * 0.72, radius * 2, radius * 1.55, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = item.color === "gold" || item.color === "snow" ? "#d7263d" : "#f2c14e";
    ctx.fillRect(x - radius * 0.16, y - radius * 0.72, radius * 0.32, radius * 1.55);
    ctx.fillRect(x - radius, y - radius * 0.08, radius * 2, radius * 0.28);
    ctx.fillRect(x - radius * 0.55, y - radius, radius * 1.1, radius * 0.36);
    return;
  }
  if (item.shape === "tree") {
    ctx.fillStyle = "#8a5a32";
    ctx.fillRect(x - radius * 0.16, y + radius * 0.55, radius * 0.32, radius * 0.45);
    ctx.fillStyle = COLORS[item.color];
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.lineTo(x + radius * 0.72, y - radius * 0.15);
    ctx.lineTo(x - radius * 0.72, y - radius * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - radius * 0.42);
    ctx.lineTo(x + radius, y + radius * 0.72);
    ctx.lineTo(x - radius, y + radius * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    return;
  }
  if (item.shape === "snowflake") {
    ctx.strokeStyle = item.color === "snow" ? "#7eb6d9" : COLORS[item.color];
    ctx.lineWidth = item.big ? 6 : 4;
    ctx.lineCap = "round";
    for (let arm = 0; arm < 6; arm += 1) {
      const angle = arm * (Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
      ctx.stroke();
    }
    ctx.fillStyle = ctx.strokeStyle;
    ctx.beginPath();
    ctx.arc(x, y, item.big ? 5 : 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineCap = "butt";
    return;
  }
  ctx.beginPath();
  for (let point = 0; point < 5; point += 1) {
    const outer = -Math.PI / 2 + point * ((Math.PI * 2) / 5);
    const inner = outer + Math.PI / 5;
    const ox = x + Math.cos(outer) * radius;
    const oy = y + Math.sin(outer) * radius;
    const ix = x + Math.cos(inner) * radius * 0.45;
    const iy = y + Math.sin(inner) * radius * 0.45;
    if (point === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function paintEmpty(ctx: CanvasRenderingContext2D, x: number, y: number, now: number): void {
  const pulse = 30 + Math.sin(now / 280) * 2;
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  ctx.arc(x, y, pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawPattern(ctx: CanvasRenderingContext2D, state: PatternState, now: number): void {
  const level = patternLevel(state);
  const round = level.rounds[state.roundIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (state.christmas) {
    sky.addColorStop(0, "#1d4e89");
    sky.addColorStop(0.55, "#d7ecf7");
    sky.addColorStop(1, "#f7f1e6");
  } else {
    sky.addColorStop(0, "#d7ecf7");
    sky.addColorStop(1, "#f7f1e6");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (state.christmas) {
    ctx.fillStyle = "rgba(255, 253, 248, 0.9)";
    for (let flake = 0; flake < 28; flake += 1) {
      const drift = Math.floor(now / 28);
      const x = (flake * 173 + flake * flake * 19 + drift) % VIEW_W;
      const y = 160 + ((flake * 97 + drift) % 280);
      ctx.beginPath();
      ctx.arc(x, y, flake % 3 === 0 ? 3 : 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = state.christmas ? CREAM : INK;
  ctx.font = "700 34px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("What comes next?", VIEW_W / 2, 118);
  ctx.font = "600 18px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Score ${state.score}`, 20, 40);
  ctx.textAlign = "center";
  ctx.fillText(`${state.roundIndex + 1} of ${level.rounds.length}`, 180, 40);

  if (round) {
    const slots = round.beads.length + 1;
    const gap = Math.min(76, (VIEW_W - 32) / slots);
    const start = (VIEW_W - gap * (slots - 1)) / 2;
    round.beads.forEach((item, index) => paintBead(ctx, item, start + index * gap, 250));
    paintEmpty(ctx, start + round.beads.length * gap, 250, now);
    CHOICE_BOXES.forEach((box, index) => {
      ctx.fillStyle = CREAM;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      roundRect(ctx, box.x, box.y, box.w, box.h, 22);
      ctx.fill();
      ctx.stroke();
      paintBead(ctx, round.choices[index], box.x + box.w / 2, box.y + box.h / 2);
    });
  }

  if (state.phase === "playing") {
    ctx.fillStyle = CREAM;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRect(ctx, PAUSE_BOX.x, PAUSE_BOX.y, PAUSE_BOX.w, PAUSE_BOX.h, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = "700 16px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Pause", PAUSE_BOX.x + PAUSE_BOX.w / 2, PAUSE_BOX.y + 28);
  }

  if (state.toast && (state.toastMs > 0 || state.phase === "clear" || state.phase === "done" || state.phase === "paused")) {
    const text = state.phase === "paused" ? "Paused" : state.toast;
    ctx.font = "700 22px Georgia, serif";
    const width = Math.min(420, ctx.measureText(text).width + 36);
    ctx.fillStyle = CREAM;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRect(ctx, (VIEW_W - width) / 2, 360, width, 48, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.fillText(text, VIEW_W / 2, 392);
  }

  if (state.phase === "clear" || state.phase === "done") {
    ctx.fillStyle = "rgba(28, 25, 21, 0.28)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = CREAM;
    roundRect(ctx, 40, 250, 400, 160, 24);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.font = "700 28px Georgia, serif";
    ctx.fillText(state.phase === "done" ? `All ${state.levels.length} rows!` : "Nice row!", VIEW_W / 2, 320);
    ctx.font = "600 18px Trebuchet MS, sans-serif";
    ctx.fillText(state.toast, VIEW_W / 2, 360);
  }
}
