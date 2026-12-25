import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  p.on("pageerror", console.error);
  p.setDefaultTimeout(4000);
  await p.goto("http://localhost:5173");
  const wait = (n) => p.waitForTimeout(n);
  const shot = async (name) => {
    await wait(200);
    await p.screenshot({ path: "screens/" + name + ".png" });
  };
  await p.waitForSelector("canvas");
  await p.evaluate(() => document.fonts.ready);
  await shot("title");
  const click = (name) => p.getByRole("button", { name }).click();
  await click("Start");
  await shot("guide");
  await click("Skip");
  await shot("game");
  for (let i = 1; i <= 3; i++) {
    await p.keyboard.down("ArrowRight");
    if (i === 2) await wait(50);
    if (i !== 3) await p.keyboard.press("Space");
    if (i === 2) {
      await wait(635);
      await p.keyboard.press("Space");
    }
    await p.getByText("REASON 0" + i + " / 23").waitFor();
    await p.keyboard.up("ArrowRight");
    if (i === 1) await shot("note");
    await click("Keep going");
  }
  await click("Play again");
  await p.setViewportSize({ width: 320, height: 568 });
  await wait(300);
  const session = await p.context().newCDPSession(p);
  const touch = (type, touchPoints) =>
    session.send("Input.dispatchTouchEvent", { type, touchPoints });
  await touch("touchStart", [
    { x: 110, y: 504, id: 1 },
    { x: 256, y: 504, id: 2 },
  ]);
  await wait(820);
  await touch("touchEnd", []);
  await p.getByText("REASON 01 / 23").waitFor();
} finally {
  await b.close();
}
