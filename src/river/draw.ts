import { VIEW_H, VIEW_W } from "../game/constants";
import { riverLevel } from "./levels";
import { FISH_R, HOUSE, riverCamera, type RiverBubble, type RiverHunter, type RiverReed, type RiverState } from "./sim";

export function drawRiver(ctx: CanvasRenderingContext2D, state: RiverState, nowMs: number): void {
  const level = riverLevel(state.levelIndex);
  const cam = riverCamera(state);
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);

  const water = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  water.addColorStop(0, "#8ec9de");
  water.addColorStop(0.45, "#4f97b5");
  water.addColorStop(1, "#24556f");
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.fillStyle = "#6ea15a";
  ctx.fillRect(0, 0, 36, VIEW_H);
  ctx.fillRect(VIEW_W - 36, 0, 36, VIEW_H);
  ctx.fillStyle = "#4f7d40";
  for (let y = -((cam * 0.4) % 48); y < VIEW_H; y += 48) {
    ctx.beginPath();
    ctx.ellipse(22, y, 10, 18, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(VIEW_W - 22, y + 16, 10, 18, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(0, -cam);
  drawHouse(ctx, nowMs);
  for (const rock of state.rocks) drawRock(ctx, rock.x, rock.y, rock.r);
  for (const food of state.food) if (!food.eaten) drawFood(ctx, food.x, food.y, nowMs);
  for (const reed of state.reeds) drawReed(ctx, reed, nowMs);
  for (const hunter of state.hunters) drawHunter(ctx, hunter, nowMs);
  for (const bubble of state.bubbles) drawBubble(ctx, bubble, nowMs);
  drawPurpleFish(ctx, state, nowMs);
  ctx.restore();

  ctx.fillStyle = "rgba(247, 241, 230, 0.96)";
  roundRect(ctx, 10, 10, 268, state.hidden ? 128 : 98, 12);
  ctx.fill();
  ctx.fillStyle = "#1c1915";
  ctx.textAlign = "left";
  ctx.font = "700 22px Georgia, serif";
  ctx.fillText(level.name, 20, 36);
  ctx.font = "700 15px Trebuchet MS, sans-serif";
  ctx.fillText(`Level ${state.levelIndex + 1} of 6`, 20, 58);
  const bubbleLabel = level.bubblesNeeded > 0 ? `${Math.min(state.bubblesPopped, level.bubblesNeeded)}/${level.bubblesNeeded}` : `${state.bubblesPopped}`;
  ctx.fillText(`Food ${state.foodEaten}/${level.foodNeeded}   Bubbles ${bubbleLabel}`, 20, 80);
  ctx.fillText(`Lives ${Math.max(0, state.lives)}   Score ${state.score}`, 20, 100);
  if (state.hidden) {
    ctx.fillStyle = "#2f6b38";
    ctx.font = "700 16px Trebuchet MS, sans-serif";
    ctx.fillText("Hidden", 20, 124);
  }
  if (state.toastMs > 0 && state.phase === "playing") {
    ctx.fillStyle = "rgba(247, 241, 230, 0.96)";
    roundRect(ctx, 16, 188, 348, 58, 12);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.fillStyle = "#1c1915";
    ctx.font = "700 16px Trebuchet MS, sans-serif";
    wrapText(ctx, state.toast, 190, 214, 320, 20);
  }
  if (state.phase === "paused") banner(ctx, "Paused", "Tap the picture to swim.");
  if (state.phase === "clear") banner(ctx, "You finished the level!", "The purple fish is home.");
  if (state.phase === "retry") banner(ctx, "Try again.", "Hide in the reeds. Stop to eat.");
  if (state.phase === "done") banner(ctx, "You finished all 6 levels.", "The purple fish is home.");
}

function drawHouse(ctx: CanvasRenderingContext2D, nowMs: number): void {
  const glow = 0.35 + Math.sin(nowMs / 280) * 0.1;
  ctx.fillStyle = `rgba(242, 193, 78, ${glow})`;
  ctx.beginPath();
  ctx.arc(HOUSE.x, HOUSE.y + 8, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c4a46a";
  ctx.fillRect(HOUSE.x - 34, HOUSE.y - 8, 68, 42);
  ctx.fillStyle = "#8a3e16";
  ctx.beginPath();
  ctx.moveTo(HOUSE.x - 42, HOUSE.y - 6);
  ctx.lineTo(HOUSE.x, HOUSE.y - 40);
  ctx.lineTo(HOUSE.x + 42, HOUSE.y - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f2c14e";
  ctx.fillRect(HOUSE.x - 10, HOUSE.y + 8, 20, 26);
  ctx.fillStyle = "#d7ecf3";
  ctx.fillRect(HOUSE.x - 26, HOUSE.y + 4, 12, 12);
  ctx.fillRect(HOUSE.x + 14, HOUSE.y + 4, 12, 12);
}

function drawRock(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.fillStyle = "#8d8f93";
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.78, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c7c1b6";
  ctx.beginPath();
  ctx.ellipse(x - r * 0.25, y - r * 0.2, r * 0.28, r * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFood(ctx: CanvasRenderingContext2D, x: number, y: number, nowMs: number): void {
  const bob = Math.sin(nowMs / 220 + x) * 2;
  ctx.fillStyle = "#e07a32";
  ctx.beginPath();
  ctx.ellipse(x, y + bob, 11, 7, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f2c14e";
  ctx.beginPath();
  ctx.arc(x + 4, y + bob - 2, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawReed(ctx: CanvasRenderingContext2D, reed: RiverReed, nowMs: number): void {
  if (reed.spent) return;
  const sway = Math.sin(nowMs / 260 + reed.id) * 4;
  if (reed.snake && reed.revealed) {
    ctx.fillStyle = "#3f7a45";
    ctx.beginPath();
    ctx.ellipse(reed.x, reed.y, 28, 12, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d6b84a";
    ctx.beginPath();
    ctx.arc(reed.x + 18, reed.y - 6, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1c1915";
    ctx.beginPath();
    ctx.arc(reed.x + 21, reed.y - 8, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c81d25";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(reed.x + 26, reed.y - 4);
    ctx.lineTo(reed.x + 34, reed.y - 2);
    ctx.stroke();
    return;
  }
  ctx.strokeStyle = reed.snake ? "#4f7d40" : "#2f6b38";
  ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(reed.x + i * 8, reed.y + 18);
    ctx.quadraticCurveTo(reed.x + i * 8 + sway, reed.y - 8, reed.x + i * 10 + sway, reed.y - 28);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(47, 107, 56, 0.28)";
  ctx.beginPath();
  ctx.ellipse(reed.x, reed.y, reed.r, reed.r * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHunter(ctx: CanvasRenderingContext2D, hunter: RiverHunter, nowMs: number): void {
  const face = hunter.vx >= 0 ? 1 : -1;
  const wobble = Math.sin(nowMs / 180 + hunter.id) * 0.12;
  ctx.save();
  ctx.translate(hunter.x, hunter.y);
  ctx.rotate(wobble);
  ctx.scale(face, 1);
  ctx.fillStyle = "#3d4a3a";
  ctx.beginPath();
  ctx.ellipse(0, 0, hunter.r, hunter.r * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d7e2b5";
  ctx.beginPath();
  ctx.ellipse(4, 4, hunter.r * 0.4, hunter.r * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1c1915";
  ctx.beginPath();
  ctx.moveTo(-hunter.r * 0.7, 0);
  ctx.lineTo(-hunter.r - 10, -9);
  ctx.lineTo(-hunter.r - 10, 9);
  ctx.fill();
  ctx.fillStyle = "#f7f4ee";
  ctx.beginPath();
  ctx.arc(hunter.r * 0.38, -3, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1c1915";
  ctx.beginPath();
  ctx.arc(hunter.r * 0.46, -3, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBubble(ctx: CanvasRenderingContext2D, bubble: RiverBubble, nowMs: number): void {
  const pulse = 1 + Math.sin(nowMs / 160 + bubble.id) * 0.06;
  ctx.strokeStyle = "rgba(247, 241, 230, 0.95)";
  ctx.lineWidth = 3;
  ctx.fillStyle = "rgba(215, 236, 243, 0.35)";
  ctx.beginPath();
  ctx.arc(bubble.x, bubble.y, bubble.r * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(247, 241, 230, 0.8)";
  ctx.beginPath();
  ctx.arc(bubble.x - 5, bubble.y - 5, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawPurpleFish(ctx: CanvasRenderingContext2D, state: RiverState, nowMs: number): void {
  const face = Math.cos(state.face) >= 0 ? 1 : -1;
  const wobble = Math.sin(nowMs / 140) * 0.12;
  ctx.save();
  ctx.translate(state.x, state.y);
  ctx.rotate(wobble);
  ctx.scale(face, 1);
  ctx.globalAlpha = state.hidden ? 0.45 : state.invulnMs > 0 && Math.floor(nowMs / 80) % 2 === 0 ? 0.4 : 1;
  ctx.fillStyle = "#8d6cc2";
  ctx.beginPath();
  ctx.ellipse(0, 0, FISH_R + 4, FISH_R * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d7c4f0";
  ctx.beginPath();
  ctx.ellipse(2, 3, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5b3d8a";
  ctx.beginPath();
  ctx.moveTo(-FISH_R, 0);
  ctx.lineTo(-FISH_R - 12, -8);
  ctx.lineTo(-FISH_R - 12, 8);
  ctx.fill();
  ctx.fillStyle = "#f7f4ee";
  ctx.beginPath();
  ctx.arc(8, -3, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1c1915";
  ctx.beginPath();
  ctx.arc(9, -3, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function banner(ctx: CanvasRenderingContext2D, title: string, body: string): void {
  ctx.fillStyle = "rgba(28, 25, 21, 0.28)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#f7f1e6";
  roundRect(ctx, 36, 250, VIEW_W - 72, 150, 18);
  ctx.fill();
  ctx.fillStyle = "#1c1915";
  ctx.textAlign = "center";
  ctx.font = "700 26px Georgia, serif";
  wrapText(ctx, title, VIEW_W / 2, 310, 360, 32);
  ctx.font = "700 16px Trebuchet MS, sans-serif";
  wrapText(ctx, body, VIEW_W / 2, 360, 340, 22);
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number): void {
  const words = text.split(" ");
  let line = "";
  let cursor = y;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      ctx.fillText(line, x, cursor);
      line = word;
      cursor += lineHeight;
    } else line = next;
  }
  if (line) ctx.fillText(line, x, cursor);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
