/// <reference types="vite/client" />
import polo from "./striped-polo.svg?raw";

// Both supplied sprites use solid pixel paths on the same 36 × 64 grid.
export function rasterize(source: string) {
  const sprite = document.createElement("canvas");
  sprite.width = 36;
  sprite.height = 64;
  const ctx = sprite.getContext("2d")!;
  const svg = new DOMParser().parseFromString(source, "image/svg+xml");
  for (const path of svg.querySelectorAll("path")) {
    ctx.fillStyle = path.getAttribute("fill")!;
    ctx.fill(new Path2D(path.getAttribute("d")!));
  }
  return sprite;
}
export function blink(sprite: HTMLCanvasElement, girl = false) {
  const closed = document.createElement("canvas");
  closed.width = 36;
  closed.height = 64;
  const ctx = closed.getContext("2d")!;
  ctx.drawImage(sprite, 0, 0);
  for (const x of [11, 21]) {
    const y = girl ? 21 : 17;
    ctx.fillStyle = girl ? "#C67C53" : "#B96D45";
    ctx.fillRect(x, y, 4, 5);
    ctx.fillStyle = "#1B111B";
    ctx.fillRect(x, y + 3, 4, 1);
  }
  return closed;
}
function happy(blush: boolean) {
  const canvas = rasterize(polo);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#602F28";
  ctx.fillRect(15, 23, 6, 1);
  if (blush) {
    ctx.fillStyle = "#f58273";
    for (const x of [10, 23]) ctx.fillRect(x, 21, 3, 2);
  }
  return canvas;
}
const idle = rasterize(polo),
  closed = blink(idle),
  smile = happy(false),
  shy = happy(true);
type Pose = "idle" | "blink" | "jump" | "land" | "happy" | "blush";
export function hero(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  face: number,
  step: number,
  pose: Pose = "idle",
) {
  const sprite =
    pose === "happy"
      ? smile
      : pose === "blush"
        ? shy
        : pose === "blink"
          ? closed
          : idle;
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(face * 0.5, 0.5);
  const crouch = pose === "land" ? 3 : 0;
  c.drawImage(sprite, 0, 0, 36, 46, -18, -63 + crouch, 36, 46);
  // Shift each trouser leg progressively below the hip, keeping the belt fixed.
  for (let row = 46; row < 63; row++) {
    for (const side of [-1, 1]) {
      const left = side < 0 ? 0 : 18;
      const lift =
        pose === "jump" ? (side < 0 ? 6 : 2) : Math.max(0, side * step);
      const shift = Math.round((side * step * (row - 46)) / 16);
      const cut = lift + crouch;
      if (row < 46 + cut) continue;
      c.drawImage(
        sprite,
        left,
        row,
        18,
        1,
        left - 18 + shift,
        row - 63 - lift,
        18,
        1,
      );
    }
  }
  c.restore();
}
