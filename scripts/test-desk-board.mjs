// The notes that pin themselves to the board behind the windows: node scripts/test-desk-board.mjs [URL]
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = (process.argv[2] ?? "http://127.0.0.1:8530").replace(/\/$/, "");
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });

async function play(label, viewport, { calm = false, how = "tack" } = {}) {
  const phone = viewport.width <= 820;
  const context = await browser.newContext({ viewport, isMobile: phone, hasTouch: phone, ...(calm ? { reducedMotion: "reduce" } : {}) });
  try {
    const page = await context.newPage(), errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`${base}/ar/#about`);
    const front = page.locator('[data-desk-note="about"]'), pinned = page.locator('[data-pinned="about"]'), toggle = page.locator("[data-desk-toggle]");
    await front.waitFor({ timeout: 6000 });
    assert.equal(await pinned.count(), 0, "the note is on the board while it is still being read");
    await front.waitFor({ state: "detached", timeout: 10000 });
    await pinned.waitFor({ state: "attached" });
    // It stays after the page is left and opened again, and is not read out a second time.
    await page.reload(); await pinned.waitFor({ state: "attached" }); await page.waitForTimeout(2200);
    assert.equal(await front.count(), 0, "a pinned note comes to the front again");
    const open = async () => {
      if (phone) await toggle.click();
      else await page.getByRole("button", { name: "إظهار سطح المكتب" }).click(); // Every window, not only the top one.
      await pinned.waitFor({ state: "visible" }); await page.waitForTimeout(500);
    };
    await open();
    const box = await pinned.boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= viewport.width && box.y >= 0 && box.y + box.height <= viewport.height, "the paper hangs off the screen");
    if (how === "pull") {
      await page.mouse.move(box.x + box.width / 2, box.y + 36); await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2, box.y + 50, { steps: 4 }); await page.mouse.up();
      await page.waitForTimeout(400);
      assert.equal(await pinned.count(), 1, "a small tug knocks it off");
      await page.mouse.move(box.x + box.width / 2, box.y + 36); await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2, box.y + 130, { steps: 8 }); await page.mouse.up();
    } else if (how === "keys") {
      await pinned.locator("button").first().focus(); await page.keyboard.press("Enter");
    } else await pinned.locator("button").first().click();
    await pinned.waitFor({ state: "detached", timeout: 3000 });
    await page.reload(); await page.waitForTimeout(2500);
    assert.equal(await pinned.count() + await front.count(), 0, "a knocked note comes back");
    assert.deepEqual(errors, []);
    console.log("PASS", label);
  } finally { await context.close(); }
}

const results = await Promise.allSettled([
  play("desktop, pulled down", { width: 1366, height: 768 }, { how: "pull" }),
  play("laptop, by keyboard", { width: 1024, height: 700 }, { how: "keys" }),
  play("phone, by its pin", { width: 390, height: 780 }),
  play("phone on its side, less motion", { width: 667, height: 375 }, { calm: true }),
]);
await browser.close();
for (const { reason } of results) if (reason) { console.error("FAIL", String(reason.stack ?? reason).slice(0, 500)); process.exitCode = 1; }
