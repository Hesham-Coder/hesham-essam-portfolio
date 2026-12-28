// Run against the static export. The films have their own playback suites.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://127.0.0.1:8530";
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
const legacy = { wallpaper: "sage", motion: "enhanced", pixel: true, personality: "mischievous", sound: true };
const removed = [
  "[data-pixel-dock]", "[data-pixel-scene]", "[data-pixel-target]", "[data-pixel-mode]",
  "[data-pixel-personality]", "#idea-pixel-suggestion", "[data-start-show]", "[data-show-running]",
  "[data-cursor-heist]", "[data-cursor-stolen]", "[data-film-draft]", "[data-film-530]",
].join(",");

async function checkDesktop(path, phone) {
  const context = await browser.newContext({
    viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 768 },
    isMobile: phone, hasTouch: phone,
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("request", request => {
      const { pathname } = new URL(request.url());
      if (/\/(images\/idea-os\/(pixel|show-|film-530)|media\/(pixel|show|film530))/.test(pathname)) errors.push(pathname);
    });
    await page.addInitScript(prefs => {
      localStorage.setItem("idea-os:preferences", JSON.stringify(prefs));
    }, legacy);
    await page.goto(new URL(path, base).href);
    await page.locator('main[data-wallpaper="sage"][data-motion="enhanced"]').waitFor();
    for (const meta of ["og:image", "twitter:image"]) {
      const image = await page.locator(`meta[property="${meta}"],meta[name="${meta}"]`).first().getAttribute("content");
      assert.match(image, /\/og-pixel-(ar|en)\.jpg$/);
    }
    if (!phone) {
      await page.mouse.move(100, 100);
      await page.mouse.move(730, 500, { steps: 20 });
    }
    async function checkWindow(id) {
      const panel = page.locator(`[data-window="${id}"][data-active="true"] [data-window-body]`);
      await panel.locator("h1,h2").first().waitFor();
      assert.equal(await page.locator(removed).count(), 0, id);
      assert.doesNotMatch(await page.locator("main").innerText(), /\bpixel\b|بيكسل/i, id);
      assert.equal(await panel.evaluate(el => el.scrollWidth > el.clientWidth + 1), false, id);
    }
    const apps = ["welcome", "work", "about", "pop", "lab", "inbox", "games", "contact", "settings"];
    await checkWindow("welcome");
    for (const [index, id] of apps.entries()) {
      if (id === "welcome") continue;
      await page.locator('[aria-controls="idea-launcher"]').click();
      await page.locator("#idea-launcher button").nth(index).click();
      await checkWindow(id);
    }
    await page.locator('[name="idea-motion"][value="essential"]').check();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("idea-os:preferences")));
    assert.deepEqual(saved, { motion: "essential", wallpaper: "sage" });
    assert.deepEqual(errors, []);
    console.log("PASS", path, phone ? "phone" : "desktop", "app windows, preferences, social image and asset isolation");
  } finally {
    await context.close();
  }
}

try {
  for (const path of ["/", "/ar/"]) for (const phone of [false, true]) await checkDesktop(path, phone);
} finally {
  await browser.close();
}
