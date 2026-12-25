type Brush = CanvasRenderingContext2D;
export const ink = "#32262e";
export function landscape(w: number, h: number, g: number) {
  const layer = document.createElement("canvas");
  layer.width = w;
  layer.height = h;
  const c = layer.getContext("2d")!;
  const sky = c.createLinearGradient(0, 0, 0, g);
  sky.addColorStop(0, "#faf7ef");
  sky.addColorStop(1, "#ffe8d6");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, g);

  const r = Math.round(Math.min(w * 0.115, g * 0.105));
  c.fillStyle = "#ce5952";
  for (let y = -r; y <= r; y++) {
    const dx = Math.round(Math.sqrt(r * r - y * y));
    c.fillRect(
      Math.round(w * 0.74) - dx,
      Math.round(g * 0.69) + y,
      2 * dx + 1,
      1,
    );
  }

  // Two quiet ridgelines below the sun.
  for (let x = 0; x < w; x++) {
    const u = x / w;
    const far = Math.round(
      g * (0.89 - 0.15 * Math.exp(-((u - 0.25) ** 2) / 0.038) - 0.08 * u),
    );
    const near = Math.round(g * (0.925 + 0.042 * Math.sin(5 * u - 0.8)));
    c.fillStyle = "#efd6c9";
    c.fillRect(x, far, 1, g - far);
    c.fillStyle = "#dfc2b8";
    c.fillRect(x, near, 1, g - near);
  }
  c.fillStyle = "#f5e4d2";
  c.fillRect(0, g, w, h - g);
  c.fillStyle = ink;
  c.fillRect(0, g, w, 2);
  c.fillStyle = "#dbbba4";
  c.fillRect(0, g + 2, w, 2);
  return layer;
}
