import Phaser from "phaser";
import { landscape, hero, ink } from "./art";
const targets = [
  [92, 0],
  [236, 46],
  [399, 68],
];
const ledges = [
  [136, 48, 23],
  [184, 84, 46],
  [359, 80, 68],
];
export const controls = {
  active: false,
  title: true,
  count: 0,
  keys: new Set<string>(),
  buffer: 0,
  reset: false,
  collect: () => {},
};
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
  layer!: HTMLCanvasElement;
  frame!: Phaser.Textures.CanvasTexture;
  floor = 0;
  create() {
    const resize = () => {
      const { width, height } = this.scale;
      const zoom = Math.max(1.25, Math.min(width / 160, height / 185, 3.6));
      const w = Math.ceil(width / zoom),
        h = Math.ceil(height / zoom);
      this.floor = Math.round(h * 0.76);
      this.layer = landscape(w, h, this.floor);
      if (this.frame) this.frame.setSize(w, h);
      else {
        this.frame = this.textures.createCanvas("garden", w, h)!;
        this.add.image(0, 0, "garden").setOrigin(0).setName("view");
      }
      (this.children.getByName("view") as Phaser.GameObjects.Image)
        .setSize(w, h)
        .setDisplaySize(width, height);
    };
    resize();
    this.scale.on("resize", resize);
  }
  step(dt: number) {
    const { keys, count } = controls;
    const dir =
      Number(keys.has("ArrowRight") || keys.has("KeyD")) -
      Number(keys.has("ArrowLeft") || keys.has("KeyA"));
    if (dir) this.face = dir;
    if (controls.buffer > 0 && this.grace > 0) {
      this.v = 260;
      this.grace = 0;
      controls.buffer = 0;
    }
    controls.buffer -= dt;
    this.grace -= dt;
    this.x = Phaser.Math.Clamp(
      this.x + dir * 110 * dt,
      12,
      targets[Math.min(count, 2)][0] + 14,
    );
    let last = this.y;
    this.v -= 760 * dt;
    this.y += this.v * dt;
    if (this.v > 0) return;
    const crosses = (level: number) => last >= level && this.y <= level;
    if (count < 3) {
      const [x, y] = targets[count];
      if (Math.abs(this.x - x) <= 16 && crosses(y + 5)) {
        this.y = y;
        this.v = 0;
        this.grace = 0.1;
        controls.collect();
        return;
      }
    }
    if (count === 2 && Math.abs(this.x - 311) < 24 && crosses(6)) {
      this.v = 385;
      this.y = 6;
      this.grace = 0;
      controls.buffer = 0;
      return;
    }
    for (const [x, width, y] of ledges) {
      if (this.x >= x - 4 && this.x <= x + width + 4 && crosses(y)) {
        this.y = y;
        this.v = 0;
        this.grace = 0.1;
        return;
      }
    }
    if (this.y <= 0) {
      this.y = 0;
      this.v = 0;
      this.grace = 0.1;
    }
  }
  update(time: number, delta: number) {
    if (controls.reset) {
      this.x = 32;
      this.y = this.v = 0;
      this.face = 1;
      this.grace = 0.1;
      controls.reset = false;
    }
    if (controls.active) {
      this.elapsed += Math.min(delta, 60) / 1000;
      while (this.elapsed >= 1 / 120 && controls.active) {
        this.step(1 / 120);
        this.elapsed -= 1 / 120;
      }
    }
    const c = this.frame.context,
      w = this.layer.width,
      g = this.floor;
    c.drawImage(this.layer, 0, 0);
    if (controls.title) {
      hero(c, w / 2, g, 1, 0);
      return;
    }
    c.save();
    c.translate(-Math.round(this.x - w * 0.31), g);
    for (const [x, width, y] of ledges) {
      c.fillStyle = ink;
      c.fillRect(x, -y, width, 9);
      c.fillStyle = "#f6cb94";
      c.fillRect(x + 1, 1 - y, width - 2, 5);
      for (let i = 3; i < width; i += 7) c.fillRect(x + i, 7 - y, 4, 1);
    }
    c.fillStyle = ink;
    c.fillRect(288, -6, 46, 6);
    for (let i = 289; i < 333; i += 4) {
      c.fillStyle = i % 8 === 1 ? "#d63f47" : "#fff4d5";
      c.fillRect(i, -5, 4, 3);
    }
    if (controls.count === 2)
      for (let i = 1; i < 11; i++)
        c.fillRect(311 + i * 8, -6 - i * 27 + i * i * 1.95, 1.5, 1.5);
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
    const walking = controls.keys.size && controls.active;
    hero(
      c,
      this.x,
      -this.y,
      this.face,
      this.v ? 2 : walking ? Math.round(Math.sin(time * 0.022) * 2) : 0,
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
