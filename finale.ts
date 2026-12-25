/// <reference types="vite/client" />
import { hero, rasterize, blink } from "./characters";
export const duration = 4400;
import dressSvg from "./blue-dress.svg?raw";

// Keep the original 36 × 64 artwork intact. Draw the cake pose once at native resolution.
function cakePose() {
  const sprite = rasterize(dressSvg);
  const ctx = sprite.getContext("2d")!;
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const ink = "#1B111B",
    cream = "#FFFDF5",
    skin = "#C67C53",
    berry = "#bb3048";
  // Replace the bouquet stems and support the platter with both hands.
  rect("#8F9FD5", 14, 42, 8, 4);
  rect("#C5D4FA", 15, 45, 6, 3);
  rect("#6174AE", 16, 46, 4, 1);
  for (const x of [12, 20]) {
    rect(ink, x, 42, 4, 3);
    rect(skin, x, 42, 4, 2);
  }
  rect(ink, 5, 41, 26, 2);
  rect("#FFF0CA", 6, 41, 24, 1);
  rect(ink, 8, 35, 20, 6);
  rect("#f38773", 9, 36, 18, 5);
  rect(cream, 9, 39, 18, 1);
  rect(cream, 9, 36, 18, 2);
  for (const x of [12, 17, 22]) {
    rect(berry, x, 33, 2, 3);

    rect(berry, x + 2, 36, 1, 1);
  }
  return sprite;
}
const girl = cakePose(),
  eyesClosed = blink(girl, true);
function birthdayGirl(
  c: CanvasRenderingContext2D,
  x: number,
  step: number,
  t: number,
  flameTime: number,
) {
  c.save();
  const hop = Math.max(0, (t - 4200) / 200);
  c.translate(Math.round(x), -Math.round(3 * Math.sin(Math.PI * hop)));
  c.scale(0.5, 0.5);
  c.imageSmoothingEnabled = false;
  c.drawImage(
    t > 3400 && t < 3520 ? eyesClosed : girl,
    0,
    0,
    36,
    56,
    -18,
    -63,
    36,
    56,
  );
  // The entrance clock stops at the greeting. Candle time continues independently.
  for (const [index, wick] of [-6, -1, 4].entries()) {
    const phase = flameTime / (165 + index * 21) + index * 2;
    const pulse = Math.sin(phase) + 0.45 * Math.sin(phase * 2.4);
    const lean = Math.sin(phase * 0.73) > 0 ? 1 : 0;
    const glow = c.createRadialGradient(
      wick + 1,
      -32,
      0,
      wick + 1,
      -32,
      5 + pulse,
    );
    glow.addColorStop(0, "#ffbc4999");
    glow.addColorStop(1, "#ffab3100");
    c.fillStyle = glow;
    c.fillRect(wick - 6, -39, 14, 14);
    c.fillStyle = "#ee730b";
    c.fillRect(wick, -32, 2, 2);
    c.fillStyle = "#ffce38";
    c.fillRect(wick + lean, pulse > 0.5 ? -34 : -33, 1, pulse > 0.5 ? 3 : 2);
    c.fillStyle = "#fff9c4";
    c.fillRect(wick + 1 - lean, -31, 1, 1);
  }
  for (const side of [-1, 1]) {
    const left = side === -1 ? 0 : 18;
    c.drawImage(girl, left, 56, 18, 7, left - 18 + side * step, -7, 18, 7);
  }
  c.restore();
}
export function reveal(
  c: CanvasRenderingContext2D,
  w: number,
  t: number,
  start: number,
  flameTime: number,
) {
  const pan = Math.min(1, t / 2000);
  const progress = Math.max(0, Math.min(1, (t - 2000) / 2200));
  const zoom = 1 + pan;
  const x = Math.min(3600, start + t * 0.077);
  const drop = Math.max(0, t - (3530 - start) / 0.077);
  const offset = w * 0.31 + (w * 0.19 - 22 * zoom) * pan;
  c.translate(Math.round(offset), 0);
  c.scale(zoom, zoom);
  hero(
    c,
    0,
    Math.min(0, -54 + 0.00038 * drop * drop),
    1,
    x < 3600 ? Math.round(2 * Math.sin(t * 0.022)) : 0,
    t >= 3900 ? "blush" : t > 2400 && t < 2530 ? "blink" : "idle",
  );
  if (t >= 2000) {
    birthdayGirl(
      c,
      44 + (1 - progress) * ((w / zoom) * 0.5 + 30),
      progress < 1 ? Math.round(2 * Math.sin(t * 0.018)) : 0,
      t,
      flameTime,
    );
    if (t >= duration) {
      c.fillStyle = "#ba3749";
      const heart = [
        " 11 11 ",
        "1111111",
        "1111111",
        " 11111 ",
        "  111  ",
        "   1   ",
      ];
      heart.forEach((row, i) =>
        [...row].forEach((a, j) => {
          if (a === "1") c.fillRect(16 + j * 2, -49 + i * 2, 2, 2);
        }),
      );
    }
  }
  c.translate(-Math.round(x), 0);
}
