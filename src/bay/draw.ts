import { VIEW_H, VIEW_W } from "../game/constants";
import { drawHud, drawPup } from "../pack/hud";
import { BAY_LEVELS, type BayState } from "./sim";

export function drawBay(ctx: CanvasRenderingContext2D, state: BayState): void {
  const level = BAY_LEVELS[state.levelIndex];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#4f9ec4";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "#e7d7a8";
  ctx.fillRect(0, 600, VIEW_W, 120);
  ctx.fillStyle = "#8a5a32";
  ctx.fillRect(state.dock.x - 40, state.dock.y - 10, 80, 18);
  for (const rock of state.rocks) {
    ctx.fillStyle = "#6b7280";
    ctx.beginPath();
    ctx.ellipse(rock.x, rock.y, rock.r, rock.r * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const friend of state.friends) {
    drawPup(ctx, friend.x, friend.y, friend.color, friend.saved);
  }
  drawPup(ctx, state.x, state.y, "#3d8fd1");
  drawHud(ctx, state, level.name, "All 5 swims!", "Everyone is safe!");
}
