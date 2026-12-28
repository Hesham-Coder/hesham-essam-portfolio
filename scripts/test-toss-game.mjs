// «ارمي الورقة», played: a good throw scores, three bad ones end the round. node scripts/test-toss-game.mjs [URL]
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { BIN, FLOOR, aimAt } from "../src/components/idea-os/toss-physics.ts";

const base = (process.argv[2] ?? "http://127.0.0.1:8530").replace(/\/$/, "");
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });

async function play(label, path, viewport) {
  const phone = viewport.width <= 820, context = await browser.newContext({ viewport, isMobile: phone, hasTouch: phone });
  try {
    const page = await context.newPage(), errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`${base}/${path}#games`);
    const game = page.locator("[data-toss]"), field = game.locator("canvas");
    await field.waitFor(); await page.waitForTimeout(400);
    const read = async (name) => Number(await game.getAttribute(`data-${name}`));
    const box = await field.boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= viewport.width, "the field is cut at the side");
    if (viewport.height > 500) {
      await field.scrollIntoViewIfNeeded();
      const whole = await field.evaluate((node) => { const a = node.getBoundingClientRect(), b = node.closest("[data-window-body]").getBoundingClientRect(); return a.height <= b.height; });
      assert.ok(whole, "the field does not fit in the window");
    }
    // Pull back by exactly what sends the paper into the bin, wherever it stands and however the wind blows.
    const throwAt = async (targetX) => {
      const wind = await read("wind"), at = await field.boundingBox(), unit = at.width / 520;
      const { vx, vy } = aimAt(targetX, FLOOR - BIN.height - 6, wind, .85);
      const from = { x: at.x + at.width * .5, y: at.y + at.height * .4 };
      await page.mouse.move(from.x, from.y); await page.mouse.down();
      await page.mouse.move(from.x - vx / 5 * unit, from.y - vy / 5 * unit, { steps: 6 }); await page.mouse.up();
    };
    const settle = async (throws) => page.waitForFunction((n) => Number(document.querySelector("[data-toss]").dataset.score) + Number(document.querySelector("[data-toss]").dataset.misses) >= n, throws, { timeout: 12000 });
    for (let i = 1; i <= 3; i++) { await field.scrollIntoViewIfNeeded(); await throwAt(await read("bin")); await settle(i); }
    assert.equal(await read("score"), 3, "a well aimed throw misses");
    for (let i = 4; i <= 6; i++) { await field.scrollIntoViewIfNeeded(); await throwAt(150); await settle(i); }
    await game.locator("[data-toss-over]").waitFor();
    const link = new URL(await game.locator("[data-toss-over] a").getAttribute("href"));
    assert.equal(link.hostname, "wa.me");
    assert.ok(link.searchParams.get("text").includes("3"), "the message lacks the score");
    assert.ok(await read("score") === 3 && await read("points") >= 3, "three hits give no points");
    assert.equal(await page.evaluate(() => localStorage.getItem("idea-os:toss-points")), String(await read("points")));
    await game.locator("[data-toss-over] button").click();
    assert.equal(await read("score") + await read("misses"), 0);
    // And without a pointer.
    await field.focus(); await page.keyboard.press("ArrowUp"); await page.keyboard.press("Space"); await settle(1);
    assert.deepEqual(errors, []);
    console.log("PASS", label);
  } finally { await context.close(); }
}

const results = await Promise.allSettled([
  play("Arabic desktop", "ar/", { width: 1366, height: 768 }),
  play("English phone", "", { width: 390, height: 780 }),
  play("narrow phone", "ar/", { width: 320, height: 640 }),
]);
await browser.close();
for (const { reason } of results) if (reason) { console.error("FAIL", String(reason.stack ?? reason).slice(0, 500)); process.exitCode = 1; }
