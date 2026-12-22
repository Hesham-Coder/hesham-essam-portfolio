// Against an already-running server: node scripts/test-pixel-sync.mjs [base URL] [ar|en]
// Delays the mix by two seconds and checks picture/caption time against audio time.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const origin = new URL(process.argv[2] ?? "http://localhost:8397/");
if (!origin.pathname.endsWith("/")) origin.pathname += "/";
const lang = process.argv[3] === "en" ? "en" : "ar";
const path = lang === "ar" ? "ar/" : "";
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
let releaseAudio;
let requestStarted;
const requestSeen = new Promise(resolve => { requestStarted = resolve; });
const audioHeld = new Promise(resolve => { releaseAudio = resolve; });
await page.route(`**/media/show/${lang}.mp3`, async route => {
  requestStarted();
  const response = await route.fetch();
  await audioHeld;
  await route.fulfill({ response });
});

try {
  await page.goto(new URL(path, origin).href, { waitUntil: "networkidle" });
  const launch = page.locator("[data-start-show]");
  // Starting from the keyboard skips the cursor theft and plays from the first second.
  await launch.focus();
  await page.keyboard.press("Enter");
  await page.locator("[data-show-stage]").waitFor();
  const sound = page.locator("[data-show-sound]");
  if ((await sound.getAttribute("aria-pressed")) !== "true") await sound.click();
  await requestSeen;
  await page.waitForTimeout(2000);
  const delayed = await page.evaluate(() => ({
    time: Number(document.querySelector("[data-show-time]")?.getAttribute("data-show-time")),
    caption: document.querySelector("[data-show-controls] [aria-live]")?.textContent?.trim(),
  }));
  assert(Number.isFinite(delayed.time), "Show stage is missing its [data-show-time] clock");
  assert(delayed.time <= 0.15, `Show advanced to ${delayed.time.toFixed(2)}s while MP3 was held; caption: ${delayed.caption}`);
  releaseAudio();
  await page.waitForFunction(() => {
    const player = document.querySelector("audio");
    return player && player.readyState >= 2 && !player.paused && player.currentTime > 0.2;
  }, null, { timeout: 12000 });

  const sample = () => page.evaluate(() => ({
    audio: document.querySelector("audio").currentTime,
    show: Number(document.querySelector("[data-show-time]")?.getAttribute("data-show-time")),
    scene: Number(document.querySelector("[data-show-stage]")?.getAttribute("data-show-scene")),
    caption: document.querySelector("[data-show-controls] [aria-live]")?.textContent?.trim(),
  }));
  const aligned = async label => {
    const value = await sample();
    assert(Number.isFinite(value.show), "Show stage is missing its [data-show-time] clock");
    assert(Math.abs(value.show - value.audio) <= 0.15,
      `${label}: show ${value.show.toFixed(2)}s vs audio ${value.audio.toFixed(2)}s (caption: ${value.caption})`);
    return value;
  };
  await page.waitForTimeout(850);
  await aligned("Normal playback drift exceeded 0.15s");

  await page.locator("audio").evaluate(player => { player.playbackRate = 0.55; });
  await page.waitForTimeout(1100);
  await aligned("0.55× playback drift exceeded 0.15s");

  await page.locator("audio").evaluate(player => { player.playbackRate = 1; });
  // The show waits at the folders. Sound and picture must both stand still.
  await page.locator('[data-show-hold="files"]').waitFor({ timeout: 25000 });
  await page.waitForTimeout(200);
  const frozen = await sample();
  await page.waitForTimeout(500);
  const still = await sample();
  assert(Math.abs(still.audio - frozen.audio) <= 0.02, "Audio advanced while waiting for the visitor");
  assert.equal(still.show, frozen.show, "Show time advanced while waiting for the visitor");

  await page.locator('[data-file="0"]').click();
  await page.waitForTimeout(700);
  assert.equal((await aligned("Folder seek drift exceeded 0.15s")).scene, 2);
  await page.locator('[data-show-hold="clinic"]').waitFor({ timeout: 12000 });
  await page.locator('[data-show-choice="0"]').click();
  await page.waitForTimeout(700);
  await aligned("Continuing drift exceeded 0.15s");
  console.log(`Passed ${lang} audio sync: delayed startup, normal/0.55× playback, waiting, folder choice and continuing`);
} finally {
  releaseAudio?.();
  await browser.close();
}
