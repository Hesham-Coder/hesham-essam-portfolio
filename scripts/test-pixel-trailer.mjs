// Verify the live teaser in a real browser clock, including the absence of video downloads.
// Run against an exported site with node scripts/test-pixel-trailer.mjs [base URL].
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const origin = new URL(process.argv[2] ?? "http://localhost:8397/");
if (!origin.pathname.endsWith("/")) origin.pathname += "/";
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });

try {
  for (const [lang, width, height] of [["ar", 1366, 768], ["en", 390, 844], ["ar", 844, 390]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    page.setDefaultTimeout(7000);
    const errors = [];
    const media = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("request", request => {
      const path = new URL(request.url()).pathname;
      if (/\.(mp3|mp4|vtt)$/.test(path)) media.push(path);
    });
    await page.goto(new URL(lang === "ar" ? "ar/" : "", origin).href, { waitUntil: "networkidle" });
    await page.locator('[data-show-scene="0"]').waitFor();
    assert.deepEqual(media, [], "Muted first visit loaded audio or video");
    assert.equal(await page.locator("video").count(), 0);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Page overflows viewport");

    const player = page.locator("audio");
    const pause = page.locator("[data-show-pause]");
    const sound = page.locator("[data-show-sound]");
    const playing = t => page.waitForFunction(min => {
      const audio = document.querySelector("audio");
      return audio?.readyState >= 2 && !audio.paused && audio.currentTime >= min;
    }, t);
    await sound.click();
    await playing(.5);
    assert(Math.abs(await player.evaluate(node => node.duration) - 75) < .1, "Incorrect soundtrack length");
    await pause.click();
    await page.waitForFunction(() => document.querySelector("audio").paused);
    await pause.click();
    await page.locator("[data-next-scene]").click();
    await playing(9.1);
    await page.locator('[data-show-actor][data-speaking="true"]').waitFor();
    assert(media.length && media.every(path => path.endsWith("/media/show/" + lang + ".mp3")), "Unexpected media");
    await sound.click();
    await page.waitForFunction(() => document.querySelector("audio").paused);
    await page.locator("[data-show-skip]").click();
    await player.waitFor({ state: "detached" });
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`Passed ${lang} ${width}px — silent start, narration, lip sync, pause, seek, mute and exit`);
  }
} finally {
  await browser.close();
}
