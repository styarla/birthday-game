import { chromium } from "playwright";
import { preview } from "vite";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
const password = randomUUID();
process.env.GAME_PASSWORD = password;
process.env.SESSION_SECRET = randomUUID();
const server = await preview({ preview: { host: "127.0.0.1", port: 4174 } });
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
  await p.goto(server.resolvedUrls.local[0]);
  const wait = (n) => p.waitForTimeout(n);
  const shot = async (name) => {
    await wait(200);
    await p.screenshot({ path: "screens/" + name + ".png" });
  };
  const input = p.getByLabel("What’s our secret password?");
  const submit = p.getByRole("button", { name: /Unlock/ });
  await submit.waitFor();
  assert.equal(
    (await p.request.get(new URL("/api/gift", p.url()).href)).status(),
    401,
  );
  await shot("password");
  await input.fill("wrong");
  await submit.click();
  await p.getByText(/Almost/).waitFor();
  assert.equal(await p.locator("canvas").count(), 0);
  await input.fill(password);
  await submit.click();
  await p.waitForSelector("canvas");
  await p.reload();
  await p.waitForSelector("canvas");
  await p.evaluate(() => document.fonts.ready);
  await shot("title");
  const click = (name) => p.getByRole("button", { name }).click();
  await click("Start");
  await shot("guide");
  await click("Skip");
  await shot("game");
  const gallery = p.locator("dialog.album:not(.help)");
  const help = p.locator("dialog.help");
  for (const choice of ["I'll try again", "Help me jump"]) {
    for (let miss = 1; miss <= 3; miss++) {
      await p.keyboard.press("Space");
      await wait(850);
      if (miss < 3) assert.equal(await help.isVisible(), false);
    }
    await help.waitFor();
    await shot("jump-help");
    await click(choice);
    await wait(100);
  }
  await p.getByText("REASON 01 / 23").waitFor();
  await p.reload();
  await click("Keep going");
  await p.reload();
  await click("Start over");
  await click("Start over");
  await wait(200);
  await click("My Cards");
  assert.equal(await gallery.locator("button:disabled").count(), 23);
  await click("Resume");
  await wait(100);
  for (let i = 1; i <= 23; i++) {
    if (i >= 4) {
      if (i === 9) {
        const save = () =>
          p.evaluate(() => localStorage.getItem("birthday.ending.v1"));
        const before = await save();
        await p.locator(".counter").focus();
        await p.keyboard.press("Enter");
        await shot("my-cards");
        assert.equal(await gallery.locator("button:disabled").count(), 15);
        const card = gallery.getByRole("button", { name: "3", exact: true });
        await card.click();
        await shot("reread");
        await p.keyboard.press("Escape");
        await card.waitFor();
        assert(await card.evaluate((el) => el === document.activeElement));
        await p.keyboard.press("Escape");
        await gallery.waitFor({ state: "hidden" });
        assert.equal(await save(), before);
        await click("Pause");
        await click("My Cards");
        await gallery.getByRole("button", { name: "Close" }).click();
        await click("Resume");
      }
      if (i === 4) await shot("gate");
      const note = p.getByText(
        "REASON " + String(i).padStart(2, "0") + " / 23",
      );
      await p.keyboard.down("ArrowRight");
      await wait(340);
      await shot("level" + i);
      if (i === 12 || i === 20) await note.waitFor();
      for (let jump = 0; jump < 5 && !(await note.isVisible()); jump++) {
        await p.keyboard.press("Space");
        await wait(800);
        if (i === 8 && jump === 0) await shot("stairs");
        if (i === 23 && jump === 1) await shot("final-stairs");
      }
      await p.keyboard.up("ArrowRight");
      await note.waitFor();
      if (i === 12) {
        await p.reload();
        await note.waitFor();
      }
      if (i === 14) await shot("call");
      if (i === 23) {
        await shot("last-note");
        await p.reload();
        await note.waitFor();
        await p.emulateMedia({ reducedMotion: "no-preference" });
      }
      await click(i === 23 ? "One last thing" : "Keep going");
      if (i === 12 || i === 22) {
        await p.keyboard.press("Space");
        await wait(200);
        await p.reload();
        await p.getByRole("button", { name: /Continue/ }).waitFor();
        await shot("continue" + i);
        await click("Start over");
        await shot("confirm" + i);
        await click("Cancel");
        await click("Continue");
        await p
          .locator("nav")
          .getByText(i + " / 23", { exact: false })
          .waitFor();
      }
      continue;
    }
    await p.keyboard.down("ArrowRight");
    if (i === 2) await wait(50);
    if (i !== 3) await p.keyboard.press("Space");
    if (i === 2) {
      await wait(635);
      await p.keyboard.press("Space");
    }
    await p
      .getByText("REASON " + String(i).padStart(2, "0") + " / 23")
      .waitFor();
    await p.keyboard.up("ArrowRight");
    if (i === 1) await shot("note");
    await click("Keep going");
  }
  await wait(2900);
  await shot("entrance");
  await p.getByText("Hoi Bubu, I love you.").waitFor();
  await shot("birthday");
  await click("A letter for you");
  await p.locator("dialog.letter p").last().waitFor();
  await shot("letter");
  await p.keyboard.press("Escape");
  await click("A letter for you");
  await click("Close letter");
  await click("Read all 23");
  await shot("gallery");
  await p.getByRole("button", { name: "23", exact: true }).click();
  await click("Back to cards");
  await click("Close");
  await click("Play again");
  await click("Cancel");
  await click("Play again");
  await click("Start over");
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
  await server.close();
}
