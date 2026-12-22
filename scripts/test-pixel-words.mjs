// Checks that the words on screen keep up with Pixel's voice: node scripts/test-pixel-words.mjs [base URL] [ar|en] [screenshot folder]
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";
const [,, root = "http://localhost:8397", lang = "ar", out] = process.argv;
const voice = JSON.parse(readFileSync(new URL(`../public/media/show/${lang}.json`, import.meta.url)));
const browser = await chromium.launch({ channel: "chrome", args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(`${root}/${lang === "ar" ? "ar/" : ""}`, { waitUntil: "load" });
await page.waitForTimeout(1800);
await page.locator("[data-start-show]").focus();
await page.keyboard.press("Enter");
await page.locator("[data-show-stage]").waitFor();
const sound = page.locator("[data-show-sound]");
if ((await sound.getAttribute("aria-pressed")) !== "true") await sound.click();
await page.evaluate(() => {
  const log = window.__log = [];
  const watch = () => {
    const words = [...document.querySelectorAll("[data-said]")];
    const actor = document.querySelector("[data-show-actor]");
    log.push({
      at: document.querySelector("audio")?.currentTime, hold: document.querySelector("[data-show-hold]")?.dataset.showHold,
      text: words.map((word) => word.textContent).join(" "), total: words.length, said: words.filter((word) => word.dataset.said === "true").length,
      voice: Number(actor?.style.getPropertyValue("--voice")), pose: actor?.querySelector("[data-pose]")?.dataset.pose,
    });
    requestAnimationFrame(watch);
  };
  watch();
});
const deadline = Date.now() + 62000;
let hold, since = 0, shots = 0;
while (Date.now() < deadline) {
  const now = await page.evaluate(() => window.__log.at(-1));
  if (now.hold !== hold) { hold = now.hold; since = Date.now(); }
  // Let him finish his direction, then make the move.
  if (hold && Date.now() - since > 3800) {
    const next = page.locator(hold === "files" ? '[data-file="0"]' : "[data-show-choice]").first();
    await next.click({ timeout: 1500 }).catch(() => {});
  }
  if (out && now.said && now.said < now.total && shots < 24) await page.screenshot({ path: `${out}/word-${String(shots++).padStart(2, "0")}.png` });
  await page.waitForTimeout(out ? 700 : 150);
}
const log = await page.evaluate(() => window.__log);
await browser.close();

const late = [];
let lines = 0;
for (const times of voice.words) {
  const played = log.filter(({ at, hold: waiting }) => !waiting && at >= times[0] && at < times.at(-1));
  if (played.length < 10 || played.at(-1).at < times.at(-1) - 0.2) continue;
  // The first frame or two may still show the line before.
  const frames = played.filter(({ text }) => text === played.at(-1).text);
  lines++;
  for (let index = 0; index < times.length - 1; index++) {
    const first = frames.find(({ said }) => said > index);
    const gap = first ? first.at - times[index] : 9;
    late.push(gap);
    if (Math.abs(gap) > 0.15) console.log(`  word ${index + 1} of the line at ${times[0]}s: ${gap.toFixed(2)}s`);
  }
}
const prompts = log.filter(({ hold: waiting, said, total }) => waiting && said > 0 && said < total);
const poses = {};
for (const { hold: waiting, voice: level, pose } of log) if (!waiting && level > 0.1) poses[pose] = (poses[pose] ?? 0) + 1;
const worst = Math.max(...late.map(Math.abs));
console.log(`${lang}: ${lines} lines, ${late.length} words, worst gap ${worst.toFixed(2)}s, directions word by word: ${prompts.length > 20}`);
console.log("poses while speaking:", JSON.stringify(poses));
if (lines < 8 || worst > 0.15 || prompts.length <= 20) { console.log("FAIL"); process.exitCode = 1; } else console.log("PASS");
