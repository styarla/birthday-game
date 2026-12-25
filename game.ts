import { duration, reveal } from "./finale";
import { blossomPath } from "./blossom";
import Phaser from "phaser";
import { hero } from "./characters";
import { landscape, ink } from "./art";
const targets = [
  [92, 0],
  [236, 46],
  [399, 68],
  [496, 28],
  [635, 40],
  [755, 0],
  [895, 42],
  [1095, 60],
  [1200, 32],
  [1350, 46],
  [1510, 44],
  [1720, 68],
  [1840, 0],
  [1990, 40],
  [2190, 60],
  [2360, 44],
  [2520, 0],
  [2670, 42],
  [2780, 28],
  [2940, 68],
  [3100, 40],
  [3250, 0],
  [3480, 54],
];
const ledges = [
  [136, 48, 23],
  [184, 84, 46],
  [359, 80, 68],
  [462, 68, 28],
  [546, 56, 20],
  [602, 66, 40],
  [668, 46, 20],
  [790, 64, 21],
  [854, 76, 42],
  [938, 60, 20],
  [998, 60, 40],
  [1058, 78, 60],
  [1160, 80, 32],
  [1248, 64, 23],
  [1312, 80, 46],
  [1410, 60, 22],
  [1470, 80, 44],
  [1550, 50, 22],
  [1680, 80, 68],
  [1888, 64, 20],
  [1952, 80, 40],
  [2036, 58, 20],
  [2094, 58, 40],
  [2152, 80, 60],
  [2260, 60, 22],
  [2320, 80, 44],
  [2400, 60, 22],
  [2560, 68, 21],
  [2628, 84, 42],
  [2740, 80, 28],
  [2900, 80, 68],
  [2990, 66, 20],
  [3056, 88, 40],
  [3144, 62, 20],
  [3290, 70, 18],
  [3360, 70, 36],
  [3430, 100, 54],
];
const springs = new Map([
  [2, 311],
  [11, 1634],
  [19, 2854],
]);
import { spawn, type Point } from "./progress";
export const controls = {
  safe: spawn,
  checkpoint: () => {},
  active: false,
  title: true,
  count: 0,
  keys: new Set<string>(),
  buffer: 0,
  reset: false,
  collect: () => {},
  offerHelp: () => {},
  assist: false,
  finale: -1,
  finish: () => {},
};
export function checkpointFor(count: number): Point {
  if (!count) return spawn;
  const [x, y] = targets[count - 1];
  return { x, y };
}
export function clear() {
  controls.keys.clear();
  controls.buffer = 0;
}
export function press(code: string) {
  if (!controls.active) return;
  controls.keys.add(code);
  if (["Space", "ArrowUp"].includes(code)) controls.buffer = 0.12;
}
class Garden extends Phaser.Scene {
  x = 32;
  y = 0;
  v = 0;
  face = 1;
  grace = 0.1;
  elapsed = 0;
  landingUntil = 0;
  celebrating = false;
  layer!: HTMLCanvasElement;
  frame!: Phaser.Textures.CanvasTexture;
  floor = 0;
  create() {
    const { count, safe } = controls;
    const maxX = targets[Math.min(count, targets.length - 1)][0] + 14;
    if (
      count === targets.length ||
      safe.x < 12 ||
      safe.x > maxX ||
      (safe.y !== 0 &&
        !ledges.some(
          ([left, width, y]) =>
            y === safe.y && safe.x >= left - 4 && safe.x <= left + width + 4,
        ))
    ) {
      controls.safe = checkpointFor(count);
    }
    this.x = controls.safe.x;
    this.y = controls.safe.y;
    const resize = () => {
      const { width, height } = this.scale;
      const zoom = Math.max(1.25, Math.min(width / 160, height / 185, 3.6));
      const w = Math.ceil(width / zoom),
        h = Math.ceil(height / zoom);
      this.floor = Math.round(h * 0.76);
      this.layer = landscape(w, h, this.floor);
      if (this.frame) this.frame.setSize(w * 2, h * 2);
      else {
        this.frame = this.textures.createCanvas("garden", w * 2, h * 2)!;
        this.add.image(0, 0, "garden").setOrigin(0).setName("view");
      }
      (this.children.getByName("view") as Phaser.GameObjects.Image)
        .setSize(w * 2, h * 2)
        .setDisplaySize(width, height);
    };
    resize();
    this.scale.on("resize", resize);
  }
  misses = 0;
  takeoff: Point | null = null;
  flight: { x: number; y: number; elapsed: number } | null = null;

  missed() {
    if (++this.misses < 3) return;
    this.misses = 0;
    controls.offerHelp();
  }
  land(y: number) {
    this.y = y;
    this.v = 0;
    this.grace = 0.1;
    const from = this.takeoff;
    this.takeoff = null;
    if (!from) return;
    // Climbing onto another step on the way to a button is progress.
    const [goal] = targets[controls.count];
    if (y !== from.y && Math.abs(goal - this.x) < Math.abs(goal - from.x))
      return;
    this.missed();
  }
  collect(y: number) {
    this.takeoff = null;
    this.misses = 0;
    this.flight = null;
    this.land(y);
    controls.safe = { x: this.x, y: this.y };
    this.celebrating = true;
    controls.collect();
  }
  guide(dt: number) {
    const [x, y] = targets[controls.count];
    const flight = (this.flight ??= { x: this.x, y: this.y, elapsed: 0 });
    flight.elapsed += dt;
    const t = Math.min(1, flight.elapsed / 0.85);
    // Clear the next ledge before moving across, then descend onto its dome.
    const u = Phaser.Math.Clamp((t - 0.25) / 0.65, 0, 1);
    this.face = x >= flight.x ? 1 : -1;
    this.x = Phaser.Math.Linear(flight.x, x, u * u * (3 - 2 * u));
    const peak = Math.max(flight.y, y) + 35;
    const before = this.y;
    this.y =
      t < 0.5
        ? peak - (peak - flight.y) * (1 - 2 * t) ** 2
        : peak - (peak - y) * (2 * t - 1) ** 2;
    this.v = (this.y - before) / dt;
    if (this.v < 0 && this.y <= y + 5) this.collect(y);
  }
  step(dt: number) {
    if (controls.assist || this.flight) {
      controls.assist = false;
      this.guide(dt);
      return;
    }
    const { keys, count } = controls;
    const dir =
      Number(keys.has("ArrowRight") || keys.has("KeyD")) -
      Number(keys.has("ArrowLeft") || keys.has("KeyA"));
    if (dir) this.face = dir;
    if (controls.buffer > 0 && this.grace > 0) {
      this.takeoff = { x: this.x, y: this.y };
      this.v = 260;
      this.grace = 0;
      controls.buffer = 0;
    }
    controls.buffer -= dt;
    this.grace -= dt;
    this.x = Phaser.Math.Clamp(
      this.x + dir * 110 * dt,
      12,
      targets[Math.min(count, targets.length - 1)][0] + 14,
    );
    for (const [left, width, height] of ledges) {
      if (left < 462 || left === 2900 || left === 1680 || this.y >= height)
        continue;
      if (this.x > left - 4 && this.x < left + width + 4)
        this.x = dir > 0 ? left - 4 : left + width + 4;
    }
    let last = this.y;
    this.v -= 760 * dt;
    this.y += this.v * dt;
    if (this.v > 0) return;
    const crosses = (level: number) => last >= level && this.y <= level;
    if (count < targets.length) {
      const [x, y] = targets[count];
      if (Math.abs(this.x - x) <= 16 && crosses(y + 5)) {
        this.collect(y);
        return;
      }
    }
    const spring = springs.get(count);
    if (
      spring !== undefined &&
      Math.abs(this.x - spring) < 24 &&
      (crosses(6) || last === 0)
    ) {
      // The first launch starts an attempt. Returning to the spring ends it.
      if (this.takeoff?.y === 6) this.missed();
      this.takeoff = { x: this.x, y: 6 };
      this.v = 385;
      this.y = 6;
      this.grace = 0;
      controls.buffer = 0;
      return;
    }
    for (const [x, width, y] of ledges) {
      if (this.x >= x - 4 && this.x <= x + width + 4 && crosses(y)) {
        this.land(y);
        return;
      }
    }
    if (this.y <= 0) {
      this.land(0);
    }
  }
  update(time: number, delta: number) {
    if (controls.reset) {
      this.misses = 0;
      this.takeoff = this.flight = null;
      controls.assist = false;
      this.x = 32;
      this.y = this.v = 0;
      this.face = 1;
      this.grace = 0.1;
      controls.reset = false;
    }
    if (controls.active) {
      this.celebrating = false;
      const airborne = this.v !== 0;
      this.elapsed += Math.min(delta, 60) / 1000;
      while (this.elapsed >= 1 / 120 && controls.active) {
        this.step(1 / 120);
        this.elapsed -= 1 / 120;
      }
      if (controls.active && this.v === 0) {
        const distance = Math.abs(controls.safe.x - this.x);
        if (
          airborne ||
          this.y !== controls.safe.y ||
          distance >= 12 ||
          (distance > 0 && !controls.keys.size)
        ) {
          controls.safe = { x: this.x, y: this.y };
          controls.checkpoint();
        }
      }
      if (airborne && this.v === 0) this.landingUntil = time + 105;
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const blinking = !reduced && time % 3800 > 3670;
    const c = this.frame.context,
      w = this.layer.width,
      g = this.floor;
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.imageSmoothingEnabled = false;
    c.drawImage(this.layer, 0, 0);
    if (controls.title) {
      hero(c, w / 2, g, 1, 0, blinking ? "blink" : "idle");
      return;
    }
    c.save();
    if (controls.finale >= 0) {
      const t = controls.finale;
      controls.finale = reduced ? duration : Math.min(duration, t + delta);
      c.translate(0, g);
      reveal(c, w, controls.finale, this.x, reduced ? 0 : time);
      if (t < duration && controls.finale === duration) controls.finish();
      if (controls.finale >= 2000) {
        c.restore();
        return;
      }
    } else c.translate(-Math.round(this.x - w * 0.31), g);
    gardenDecor(c);
    if (this.x + w > 2460) blossomPath(c);
    for (const [x, width, y] of ledges) {
      if (x >= 1160 && x < 2460) {
        roof(c, x, width, y);
        continue;
      }
      if (x >= 462 && x !== 2900) {
        c.fillStyle = "#c28e73";
        c.fillRect(x + 2, 8 - y, width - 4, y - 8);
        c.fillStyle = "#eac3a0";
        c.fillRect(x + 4, 9 - y, width - 8, y - 9);
      }
      c.fillStyle = ink;
      c.fillRect(x, -y, width, 9);
      c.fillStyle = x >= 2460 ? "#f8adac" : "#f6cb94";
      c.fillRect(x + 1, 1 - y, width - 2, 5);
      for (let i = 3; i < width; i += 7) c.fillRect(x + i, 7 - y, 4, 1);
    }
    for (const [index, x] of springs) {
      c.fillStyle = ink;
      c.fillRect(x - 23, -6, 46, 6);
      for (let i = 0; i < 11; i++) {
        c.fillStyle = i % 2 ? "#fff4d5" : "#d63f47";
        c.fillRect(x - 22 + i * 4, -5, 4, 3);
      }
      if (controls.count === index) {
        c.fillStyle = "#a42f38";
        for (let i = 1; i < 11; i++)
          c.fillRect(x + i * 8, -6 - i * 27 + i * i * 1.95, 1.5, 1.5);
      }
    }
    targets.forEach(([x, y], i) => {
      c.fillStyle = ink;
      c.fillRect(x - 15, -y - 3, 30, 3);
      let done = i < controls.count;
      if (!done) {
        c.fillRect(x - 12, -y - 8, 24, 6);
        c.fillRect(x - 10, -y - 10, 20, 3);
        c.fillStyle = i === controls.count ? "#cf2539" : "#a88c83";
        c.fillRect(x - 11, -y - 7, 22, 4);
        c.fillRect(x - 9, -y - 9, 18, 3);
        c.fillStyle = "#ffb7a0";
        c.fillRect(x - 7, -y - 8, 6, 1);
      }
      c.textAlign = "center";
      c.fillStyle = ink;
      c.font = "bold 11px monospace";
      c.strokeStyle = "#fff3df";
      c.lineWidth = 2;
      c.strokeText(done ? "✓" : String(i + 1).padStart(2, "0"), x, -y - 16);
      c.fillText(done ? "✓" : String(i + 1).padStart(2, "0"), x, -y - 16);
    });
    if (controls.finale >= 0) {
      c.restore();
      return;
    }
    const walking = controls.keys.size && controls.active;
    hero(
      c,
      this.x,
      -this.y,
      this.face,
      this.v ? 4 : walking ? Math.round(Math.sin(time * 0.022) * 3) : 0,
      this.celebrating
        ? "happy"
        : this.v
          ? "jump"
          : !controls.active || reduced
            ? "idle"
            : time < this.landingUntil
              ? "land"
              : blinking
                ? "blink"
                : "idle",
    );
    c.restore();
  }
}
export function start() {
  return new Phaser.Game({
    type: Phaser.CANVAS,
    parent: "world",
    pixelArt: true,
    scale: { mode: Phaser.Scale.RESIZE },
    scene: Garden,
    input: { keyboard: false, mouse: false, touch: false },
  });
}

// Decorative landmarks sit behind the one-way platforms.
function gardenDecor(c: CanvasRenderingContext2D) {
  function lantern(x: number, y: number) {
    c.fillStyle = "#704049";
    c.fillRect(x - 1, y, 2, 12);
    c.fillRect(x - 5, y + 10, 10, 18);
    c.fillStyle = "#bb4542";
    c.fillRect(x - 7, y + 12, 14, 14);
    c.fillStyle = "#ffb96e";
    c.fillRect(x - 4, y + 12, 8, 14);
    c.fillStyle = "#fff3ad";
    c.fillRect(x - 2, y + 13, 4, 12);
    c.fillStyle = "#bb4542";
    c.fillRect(x - 1, y + 28, 2, 5);
  }
  c.fillStyle = "#c67059";
  for (const x of [449, 539]) {
    c.fillRect(x, -91, 6, 91);
    c.fillStyle = "#874949";
    c.fillRect(x, -91, 2, 91);
    c.fillStyle = "#c67059";
  }
  c.fillRect(440, -82, 114, 4);
  c.fillRect(435, -94, 124, 6);
  c.fillStyle = "#65424a";
  c.fillRect(430, -98, 134, 5);
  for (const x of [430, 556]) c.fillRect(x, -101, 8, 4);
  lantern(460, -78);
  lantern(534, -78);
  for (const x of [967, 1027, 1129]) {
    const top = x === 967 ? -78 : x === 1027 ? -98 : -124;
    c.fillStyle = "#875b51";
    c.fillRect(x, top, 3, -top);
    c.fillRect(x - 3, top, 19, 3);
    lantern(x + 11, top + 3);
  }
}

function roof(c: CanvasRenderingContext2D, x: number, w: number, h: number) {
  c.save();
  c.translate(x, -h);
  if (x !== 1680) {
    c.fillStyle = "#ad7060";
    c.fillRect(3, 7, w - 6, h - 7);
    c.fillStyle = "#ffe1b5";
    c.fillRect(6, 9, w - 12, h - 9);
    if (h >= 30) {
      c.fillStyle = "#945852";
      c.fillRect(6, 11, w - 12, 2);
      for (let i = 12; i < w - 12; i += 22) {
        c.fillStyle = "#6d4542";
        c.fillRect(i, 16, 13, 12);
        c.fillStyle = "#ffb765";
        for (let j = 0; j < 3; j++) c.fillRect(i + 1 + j * 4, 17, 3, 10);
      }
    }
  }
  c.fillStyle = ink;
  c.fillRect(0, 0, w, 8);
  c.fillStyle = "#526077";
  c.fillRect(1, 1, w - 2, 5);
  for (let i = 2; i < w - 4; i += 7) {
    c.fillStyle = "#8898a4";
    c.fillRect(i, 1, 4, 5);
    c.fillStyle = ink;
    c.fillRect(i, 6, 4, 3);
    c.fillStyle = "#657086";
    c.fillRect(i + 1, 6, 2, 2);
  }
  if ([1312, 1952, 2320].includes(x)) {
    c.translate(9, 0);
    c.fillStyle = ink;
    c.fillRect(-5, -10, 12, 10);
    c.fillRect(-7, -17, 13, 10);
    for (let i = 0; i < 4; i++) {
      c.fillRect(-7, -20 + i, i + 1, 1);
      c.fillRect(5 - i, -20 + i, i + 1, 1);
    }
    c.fillRect(6, -3, 9, 3);
    c.fillRect(13, -8, 3, 7);
    c.fillStyle = "#ffdc80";
    c.fillRect(-5, -13, 2, 2);
    c.fillRect(1, -13, 2, 2);
    c.fillStyle = "#dd5254";
    c.fillRect(-5, -8, 11, 2);
    c.fillStyle = "#fff3cc";
    c.fillRect(-3, -2, 3, 2);
  }
  c.restore();
}
