// The slip on the desktop that leads into «٥:٣٠», and the way back. Run against the static export:
// node scripts/test-film-slip.mjs [URL] [folder for pictures]
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const [,, base = "http://127.0.0.1:8530", pictures] = process.argv;
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
const at = (path) => `${base.replace(/\/$/, "")}/${path}`;
const slip = "[data-film-slip]", film = "[data-film-530]";

async function walk(name, options) {
  const context = await browser.newContext(options), page = await context.newPage(), errors = [], early = [];
  page.on("pageerror", (error) => errors.push(error.message));
  let picked = false;
  page.on("request", (request) => { if (!picked && /film-?530/i.test(new URL(request.url()).pathname)) early.push(request.url()); });
  const shot = (step) => pictures && page.screenshot({ path: `${pictures}/slip-${name}-${step}.png` });
  try {
    await page.goto(at(""));
    await page.waitForTimeout(1500);
    assert.equal(await page.locator(slip).count(), 0, "the slip is there before it falls");
    // A window of the visitor's own, to find again afterwards.
    await page.evaluate(() => { location.hash = "about"; });
    await page.locator('[data-window="about"]').waitFor();
    await page.locator(slip).waitFor();
    await page.waitForTimeout(3200); await shot("1-fallen");
    const box = await page.locator(slip).boundingBox(), { width, height } = page.viewportSize();
    assert.ok(box.x >= 0 && box.x + box.width <= width && box.y < height - 60 - 36, "too little of the slip can be seen");
    assert.deepEqual(early, [], "the film is downloaded before anybody asks for it");
    picked = true;
    const top = await page.locator(slip).evaluate((node) => node.offsetTop);
    const strip = page.locator(slip), grip = { x: box.width / 2, y: 20 };
    await strip.click({ position: grip });
    for (const [wait, step] of [[700, "2-falling"], [900, "3-clock"], [900, "4-paper"]]) { await page.waitForTimeout(wait); await shot(step); }
    await page.locator(`${film}[data-530-status="playing"]`).waitFor({ timeout: 12000 });
    await page.waitForTimeout(1500); await shot("5-film");
    assert.equal(new URL(page.url()).search, "?film=530");
    assert.equal(await page.locator("[data-film-turning]").count(), 0, "the paper stays over the film");
    assert.equal(await page.locator('[data-530-sound]').getAttribute("aria-pressed"), "true");
    const leave = page.locator("[data-530-leave]"), exit = await leave.boundingBox();
    assert.ok(exit.width >= 44 && exit.height >= 44 && exit.x >= 0 && exit.x + exit.width <= width, "the way back is small or cut");
    await leave.click(); await page.waitForTimeout(1100); await shot("6-returning");
    if (await page.locator('[data-film-turning="returning"]').count()) assert.equal(await page.locator(slip).evaluate((node) => getComputedStyle(node).opacity), "0", "there are two slips");
    await page.waitForFunction(() => !document.querySelector("[data-film-turning]") && !document.querySelector("[data-film-530]"));
    assert.equal(new URL(page.url()).search, "");
    assert.equal(await page.locator('[data-window="about"][data-active="true"]').count(), 1, "the visitor's window is gone");
    assert.equal(await page.locator("main[inert]").count(), 0);
    assert.ok(Math.abs(await page.locator(slip).evaluate((node) => node.offsetTop) - top) < 3, "it moved from its place");
    assert.equal(await page.locator(slip).getAttribute("data-film-slip") === "arrived", false, "it arrived although nobody watched");

    // The second time, to the last paper; back with the browser's own button.
    await page.locator(slip).click({ position: grip });
    await page.locator(`${film}[data-530-status="playing"]`).waitFor({ timeout: 12000 });
    await page.locator("[data-530-seek]").evaluate((input) => {
      for (const value of [50, 98]) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, String(value)); input.dispatchEvent(new Event("input", { bubbles: true })); }
    });
    await page.locator("[data-530-play]").click();
    await page.locator(`${film}[data-530-status="waiting"]`).waitFor({ timeout: 12000 });
    await page.goBack();
    await page.locator(`${slip}[data-film-slip="arrived"]`).waitFor();
    await page.waitForFunction(() => !document.querySelector("[data-film-turning]")); await page.waitForTimeout(300); await shot("7-arrived");
    const seen = await page.locator(slip).evaluate((node) => {
      const note = node.querySelector("small").getBoundingClientRect(), top = document.elementFromPoint(note.x + note.width / 2, note.bottom - 3);
      return node.contains(top) && getComputedStyle(node).opacity === "1";
    });
    assert.ok(seen, "nobody can read that it arrived");
    await page.reload(); await page.locator(`${slip}[data-film-slip="arrived"]`).waitFor({ timeout: 9000 });
    assert.deepEqual(errors, []);
    console.log("PASS", name);
  } finally { await context.close(); }
}

try {
  const results = await Promise.allSettled([
    walk("desktop", { viewport: { width: 1366, height: 768 } }),
    walk("phone", { viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true }),
    walk("landscape", { viewport: { width: 667, height: 375 }, isMobile: true, hasTouch: true }),
    walk("calm", { viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" }),
    (async () => {
      const page = await browser.newPage();
      await page.goto(at("en/")); await page.waitForTimeout(5000);
      assert.equal(await page.locator(slip).count(), 0, "the English desktop has an Arabic slip");
      await page.goto(at("?film=530")); await page.locator(`${film}[data-530-status="ready"]`).waitFor();
      assert.equal(await page.locator("[data-530-leave]").count(), 0);
      console.log("PASS English desktop and direct address");
    })(),
  ]);
  for (const { reason } of results) if (reason) { console.error("FAIL", String(reason.stack ?? reason).slice(0, 600)); process.exitCode = 1; }
} finally { await browser.close(); }
