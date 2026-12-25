// Scenery only. Coordinates share the ground baseline with the platforms.
export function blossomPath(c: CanvasRenderingContext2D) {
  const wood = "#80514e",
    cream = "#fff2da",
    rose = "#ce5864";
  function rect(color: string, x: number, y: number, w: number, h: number) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function tree(x: number) {
    c.save();
    c.translate(x, 0);
    rect(wood, -4, -66, 8, 66);
    for (let i = 0; i < 10; i++) {
      rect(wood, 2 * i, -40 - 3 * i, 5, 5);
      rect(wood, -3 * i, -38 - 2 * i, 5, 6);
    }
    for (const [a, b, r] of [
      [-27, -58, 14],
      [24, -68, 17],
      [7, -85, 18],
      [-14, -78, 16],
      [0, -62, 19],
    ]) {
      for (let i = -r; i <= r; i++) {
        const d = Math.round(Math.sqrt(r * r - i * i));
        rect(
          i > r * 0.55 ? "#df818e" : i < -r * 0.45 ? "#ffcfcb" : "#f69fa8",
          a - d,
          b + i,
          d * 2 + 1,
          1,
        );
      }
      for (let i = 0; i < 6; i++) {
        const u = a + ((i * 13) % 21) - 10,
          v = b + ((i * 7) % 19) - 10;
        rect("#ffe1d6", u - 2, v, 5, 1);
        rect("#ffe1d6", u, v - 2, 1, 5);
      }
    }
    for (let i = 0; i < 15; i++)
      rect("#e78e98", ((i * 17) % 87) - 43, -2 - (i % 3), 3, 1);
    c.restore();
  }
  tree(2479);
  tree(2592);
  tree(3210);
  tree(3330);
  // Stationery shop with a striped awning and pencil sign
  c.save();
  c.translate(2860, 0);
  rect(wood, -36, -81, 72, 81);
  rect(cream, -33, -78, 66, 78);
  rect(wood, -29, -48, 36, 42);
  rect("#ffcf87", -27, -46, 32, 37);
  rect(wood, 11, -48, 17, 48);
  rect("#b7d3cf", 13, -46, 13, 25);
  for (let i = 0; i < 5; i++)
    rect(
      [rose, wood, "#52837d"][i % 3],
      -24 + i * 6,
      -27 - i * 3,
      4,
      18 + i * 3,
    );
  for (let i = 0; i < 10; i++)
    rect(i % 2 ? cream : rose, -40 + i * 8, -63, 8, 12);
  rect(wood, -40, -64, 80, 2);
  rect("#ee9d47", -14, -74, 28, 6);
  rect(rose, 10, -74, 5, 6);
  for (let i = 0; i < 3; i++) rect(wood, -19 + i * 2, -72 - i, 2, 2 + i * 2);
  c.restore();
  // Platform canopy and station clock
  c.save();
  c.translate(3070, 0);
  for (const x of [-54, 48]) rect("#61626b", x, -86, 4, 86);
  rect("#535662", -61, -90, 122, 5);
  rect("#879699", -57, -93, 114, 3);
  rect(wood, 0, -86, 2, 9);
  for (let i = -11; i <= 11; i++) {
    const d = Math.round(Math.sqrt(121 - i * i));
    rect(wood, 1 - d, -68 + i, 2 * d + 1, 1);
    if (Math.abs(i) <= 9) rect(cream, 3 - d, -68 + i, 2 * d - 3, 1);
  }
  rect(wood, 0, -75, 2, 8);
  rect(wood, 1, -69, 6, 2);
  c.restore();
}
