// Start the portfolio, then run node scripts/test-pixel-tour.mjs [base URL].
// Chrome's virtual clock checks a complete minute without real-time sleeps.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const origin = new URL(process.argv[2] ?? "http://localhost:3000/");
if (!origin.pathname.endsWith("/")) origin.pathname += "/";
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });

try {
  for (const [path, width, height] of [["ar/", 545, 700], ["", 1366, 768], ["ar/", 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.clock.install();
    await page.addInitScript(() => localStorage.setItem("idea-os:show-seen", "1"));
    await page.goto(new URL(path, origin).href, { waitUntil: "networkidle" });

    await page.locator("[data-pixel-dock]").click();
    await page.locator('[data-pixel-chat="start"] button').last().click();
    const launch = page.locator("[data-start-tour]");
    await launch.waitFor();
    const fits = await launch.evaluate(button => {
      const hero = button.closest("#idea-pixel-suggestion").getBoundingClientRect();
      const rect = button.getBoundingClientRect();
      return rect.bottom <= hero.bottom && rect.left >= hero.left && rect.right <= hero.right;
    });
    assert(fits, "Tour launcher clipped");
    await launch.click();
    const tour = page.locator("dialog[data-pixel-tour]");
    const check = async index => {
      await page.locator(`dialog[open][data-step="${index}"]`).waitFor({ timeout: 3000 });
      assert(await tour.evaluate(node => node.scrollWidth <= node.clientWidth + 1), "Tour overflows");
    };
    await check(0);
    const pause = tour.locator("[data-pause]");
    await pause.click();
    await page.clock.fastForward(65_000);
    await check(0);
    const first = await tour.locator("h2").innerText();
    await pause.click();
    await page.clock.fastForward(18_100);
    await check(1);
    assert.notEqual(await tour.locator("h2").innerText(), first);
    await page.clock.fastForward(18_000);
    await check(2);
    const cv = await tour.locator("a[download]").getAttribute("href");
    const pdf = await page.request.get(new URL(cv, origin).href);
    assert(pdf.ok() && (await pdf.body()).subarray(0, 4).toString() === "%PDF", "Missing CV");
    await page.clock.fastForward(14_000);
    await check(3);
    await page.clock.fastForward(10_000);
    await page.locator('[data-window="contact"][data-active="true"]').waitFor();
    assert.equal(await tour.count(), 0);
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`Passed ${path || "en"} ${width}px — pause, two projects, CV and Contact`);
  }
} finally {
  await browser.close();
}
