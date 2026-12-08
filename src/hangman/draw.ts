import { VIEW_H, VIEW_W } from "../game/constants";
import { HANGMAN_KEYS, HANGMAN_TABS, HINT_BOX, PAUSE_BOX, difficultyMeta, type Rect } from "./words";
import { MAX_MISSES, currentWord, type HangmanState } from "./sim";

const INK = "#1c1915";
const CHALK = "#f7f4ea";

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

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function paintButton(ctx: CanvasRenderingContext2D, box: Rect, label: string, fill: string, textColor = INK, font = "700 16px Trebuchet MS, sans-serif"): void {
  ctx.fillStyle = fill;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, box.x + box.w / 2, box.y + box.h / 2);
}

function paintGallows(ctx: CanvasRenderingContext2D, misses: number, won: boolean): void {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Wooden stand in warm chalk
  ctx.strokeStyle = "#e8c888";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(46, 306);
  ctx.lineTo(176, 306);
  ctx.moveTo(78, 306);
  ctx.lineTo(78, 134);
  ctx.lineTo(156, 134);
  ctx.lineTo(156, 158);
  ctx.moveTo(78, 160);
  ctx.lineTo(104, 134);
  ctx.stroke();

  // Chalk figure: 6 misses -> head, body, left arm, right arm, left leg, right leg
  ctx.strokeStyle = CHALK;
  ctx.lineWidth = 4;
  if (misses >= 1) {
    ctx.beginPath();
    ctx.arc(156, 176, 18, 0, Math.PI * 2);
    ctx.stroke();
    // Friendly face
    ctx.fillStyle = CHALK;
    if (misses >= MAX_MISSES) {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(147, 170);
      ctx.lineTo(153, 176);
      ctx.moveTo(153, 170);
      ctx.lineTo(147, 176);
      ctx.moveTo(159, 170);
      ctx.lineTo(165, 176);
      ctx.moveTo(165, 170);
      ctx.lineTo(159, 176);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(156, 187, 5, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.lineWidth = 4;
    } else {
      ctx.beginPath();
      ctx.arc(150, 173, 2, 0, Math.PI * 2);
      ctx.arc(162, 173, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (won) ctx.arc(156, 179, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      else ctx.moveTo(151, 183), ctx.lineTo(161, 183);
      ctx.stroke();
      ctx.lineWidth = 4;
    }
  }
  if (misses >= 2) {
    ctx.beginPath();
    ctx.moveTo(156, 194);
    ctx.lineTo(156, 248);
    ctx.stroke();
  }
  if (misses >= 3) {
    ctx.beginPath();
    ctx.moveTo(156, 208);
    ctx.lineTo(132, 230);
    ctx.stroke();
  }
  if (misses >= 4) {
    ctx.beginPath();
    ctx.moveTo(156, 208);
    ctx.lineTo(180, 230);
    ctx.stroke();
  }
  if (misses >= 5) {
    ctx.beginPath();
    ctx.moveTo(156, 248);
    ctx.lineTo(136, 282);
    ctx.stroke();
  }
  if (misses >= 6) {
    ctx.beginPath();
    ctx.moveTo(156, 248);
    ctx.lineTo(176, 282);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHangman(ctx: CanvasRenderingContext2D, state: HangmanState): void {
  const entry = currentWord(state);
  const meta = difficultyMeta(state.difficulty);

  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, "#d7ecf3");
  bg.addColorStop(1, "#f7f1e6");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Header stats
  ctx.fillStyle = INK;
  ctx.font = "700 18px Trebuchet MS, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(`Score ${state.score}`, 18, 31);
  ctx.fillStyle = "#524c44";
  ctx.font = "700 15px Trebuchet MS, sans-serif";
  ctx.fillText(`Word ${state.wordIndex + 1} of ${state.words.length}`, 138, 31);

  paintButton(ctx, HINT_BOX, "Hint", state.hintUsed ? "#dfd8cb" : "#f2c14e", state.hintUsed ? "#7a7266" : INK);
  paintButton(ctx, PAUSE_BOX, "Pause", "#fffdf8");

  // Difficulty tabs
  for (const tab of HANGMAN_TABS) {
    const active = tab.id === state.difficulty;
    paintButton(
      ctx,
      tab,
      `${tab.label} · ${tab.shortGrade}`,
      active ? "#f2c14e" : "#fffdf8",
      INK,
      active ? "700 15px Trebuchet MS, sans-serif" : "600 15px Trebuchet MS, sans-serif",
    );
  }

  // Chalkboard stage
  ctx.fillStyle = "#244237";
  roundRect(ctx, 16, 108, 448, 224, 18);
  ctx.fill();
  ctx.strokeStyle = "#8a5a32";
  ctx.lineWidth = 5;
  ctx.stroke();

  paintGallows(ctx, state.misses, state.phase === "clear");

  // Right side of chalkboard: topic, clue, tries left
  ctx.fillStyle = "#f2c14e";
  roundRect(ctx, 214, 126, 114, 28, 10);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = "700 13px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(entry.topic.toUpperCase(), 271, 140);

  ctx.fillStyle = "#bfe0d0";
  ctx.font = "700 13px Trebuchet MS, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(meta.grade, 446, 140);

  ctx.fillStyle = CHALK;
  ctx.font = "700 19px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const clueLines = wrap(ctx, entry.clue, 232);
  clueLines.forEach((line, idx) => {
    ctx.fillText(line, 214, 186 + idx * 26);
  });

  // Tries left dots
  const left = Math.max(0, MAX_MISSES - state.misses);
  ctx.fillStyle = "#bfe0d0";
  ctx.font = "700 14px Trebuchet MS, sans-serif";
  ctx.fillText(`Tries left: ${left}`, 214, 276);
  for (let i = 0; i < MAX_MISSES; i += 1) {
    const cx = 224 + i * 26;
    const cy = 298;
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    if (i < left) {
      ctx.fillStyle = "#74c69d";
      ctx.fill();
    } else {
      ctx.fillStyle = "#5b3b3b";
      ctx.fill();
      ctx.strokeStyle = "#e07a7a";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // Word blanks card
  ctx.fillStyle = "#fffdf8";
  roundRect(ctx, 16, 344, 448, 70, 16);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();

  const letters = entry.word.split("");
  const slotStep = Math.min(48, Math.floor(420 / letters.length));
  const slotW = Math.min(36, slotStep - 8);
  const startX = Math.floor((VIEW_W - (letters.length * slotStep - (slotStep - slotW))) / 2);
  const revealAll = state.phase === "miss" || state.phase === "done";
  ctx.font = letters.length >= 9 ? "700 26px Trebuchet MS, sans-serif" : "700 30px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  letters.forEach((ch, index) => {
    const x = startX + index * slotStep;
    const guessed = state.guessed.includes(ch);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 398);
    ctx.lineTo(x + slotW, 398);
    ctx.stroke();
    if (guessed || revealAll) {
      ctx.fillStyle = guessed ? INK : "#c81d25";
      ctx.fillText(ch, x + slotW / 2, 390);
    }
  });

  // Feedback bar
  ctx.fillStyle = "rgba(255, 253, 248, 0.94)";
  roundRect(ctx, 16, 424, 448, 38, 12);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = "700 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(state.toast, VIEW_W / 2, 443);

  // On-screen A-Z keyboard
  for (const key of HANGMAN_KEYS) {
    const tried = state.guessed.includes(key.letter);
    const hit = tried && entry.word.includes(key.letter);
    const fill = hit ? "#74c69d" : tried ? "#d4cec2" : "#fffdf8";
    const textColor = tried && !hit ? "#7b756b" : INK;
    paintButton(ctx, key, key.letter, fill, textColor, "700 20px Trebuchet MS, sans-serif");
  }

  if (state.phase === "paused") {
    ctx.fillStyle = "rgba(247, 241, 230, 0.9)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = INK;
    ctx.font = "700 36px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Paused", VIEW_W / 2, VIEW_H / 2);
  }
}
