// Start the portfolio, then run: node scripts/test-pixel-show.mjs [base URL] [screenshot folder]
// Plays the show as a visitor would: Pixel takes the arrow, every stop waits for a move, and the arrow comes back.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const origin = new URL(process.argv[2] ?? "http://localhost:8397/");
if (!origin.pathname.endsWith("/")) origin.pathname += "/";
const shots = process.argv[3];
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
const desktop = { viewport: { width: 1366, height: 768 } };
const shell = "main[data-motion]";

async function visit(options, run) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(origin.href, { waitUntil: "load" });
  await page.waitForTimeout(1800);
  await run(page);
  assert.deepEqual(errors, [], "Page errors");
  await context.close();
}
const snap = (page, name) => shots && page.screenshot({ path: `${shots}/${name}.png` });
// The first stop comes 18 seconds in, plus the time the sound needs to load.
const hold = (page, id) => page.locator(`[data-show-hold="${id}"]`).waitFor({ timeout: 35_000 });
const cursor = (page) => page.locator(shell).evaluate((node) => getComputedStyle(node).cursor);
const wiggle = async (page) => {
  for (let i = 0; i < 6; i++) await page.mouse.move(600 + i * 22, 330 + i * 9);
};

const scenarios = {
  async "steal, search and return"() {
    await visit(desktop, async (page) => {
      assert.equal(await page.locator("[data-show-stage], [data-pixel-heist]").count(), 0, "Nothing may start before the mouse moves");
      await wiggle(page);
      await page.locator("[data-pixel-heist]").waitFor();
      assert.equal(await cursor(page), "none", "The real arrow should be hidden during the theft");
      await page.waitForTimeout(1150);
      await snap(page, "heist-grab");
      await page.waitForTimeout(800);
      await snap(page, "heist-run");
      await page.locator('[data-show-scene="1"]').waitFor();
      assert.match(await cursor(page), /url\(/, "The visitor needs a working pointer during the search");
      await hold(page, "files");
      await snap(page, "files");
      const width = () => page.locator("[data-show-actor]").evaluate((node) => node.style.getPropertyValue("--body-scale") + node.style.getPropertyValue("--body-clip"));
      assert.equal(await width(), "1.000none", "Pixel must stay whole and full size while he waits");
      await page.locator('[data-file="1"]').hover();
      await page.locator('[data-show-actor] [data-pose="point"]').waitFor();
      const before = await page.locator("[data-show-time]").getAttribute("data-show-time");
      await page.waitForTimeout(2500);
      assert.equal(await page.locator("[data-show-time]").getAttribute("data-show-time"), before, "The show moved on without the visitor");
      await page.locator('[data-file="2"]').click();
      assert.equal(await page.locator('[data-show-scene="1"]').count(), 1, "Pixel should guard the third folder once");
      await page.locator('[data-file="0"]').click();
      await hold(page, "clinic");
      await snap(page, "clinic");
      await page.locator("[data-show-hotspot]").click();
      await hold(page, "center");
      await snap(page, "center");
      await page.locator('[data-show-choice="0"]').click();
      await hold(page, "book");
      await snap(page, "book");
      await page.locator("[data-show-hotspot]").click();
      await hold(page, "caper");
      await page.locator('[data-show-choice="0"]').click();
      await hold(page, "curtain");
      await snap(page, "curtain");
      await page.locator("[data-show-hotspot]").click();
      await hold(page, "folder");
      await snap(page, "folder");
      await page.locator("[data-show-hotspot]").click();
      await page.locator("[data-cursor-return]").waitFor({ state: "attached" });
      await page.waitForTimeout(350);
      await snap(page, "return");
      await hold(page, "idea");
      assert.equal(await page.locator("[data-cursor-stolen]").count(), 0, "The arrow was not returned");
      await page.locator('[data-show-choice="0"]').click();
      await page.locator('[data-window="contact"][data-active="true"] textarea').fill("Keep this draft");
      assert.equal(await page.locator("[data-show-stage]").count(), 0, "Pixel should leave when the visitor writes");
      assert.equal(await page.locator('[data-window="contact"] textarea').inputValue(), "Keep this draft");
      await page.reload();
      await page.waitForTimeout(1500);
      await wiggle(page);
      await page.waitForTimeout(500);
      assert.equal(await page.locator("[data-pixel-heist]").count(), 0, "A reload stole the arrow again");
    });
  },
  async "leaving always gives the arrow back"() {
    await visit(desktop, async (page) => {
      await wiggle(page);
      await page.locator("[data-pixel-heist]").waitFor();
      await page.keyboard.press("Escape");
      await page.locator("[data-pixel-heist]").waitFor({ state: "detached" });
      assert.notEqual(await cursor(page), "none");
      await page.waitForTimeout(3000);
      assert.equal(await page.locator("[data-show-stage]").count(), 0, "A cancelled theft still opened the show");
      await page.locator("[data-start-show]").click();
      await page.locator("[data-pixel-heist]").waitFor();
      await page.locator('[data-show-scene="1"]').waitFor();
      await page.locator("[data-show-skip]").click();
      assert.equal(await page.locator("[data-cursor-stolen], [data-cursor-heist]").count(), 0);
      await page.locator("[data-start-show]").click();
      await page.locator('[data-show-scene="1"]').waitFor();
      await page.keyboard.press("Escape");
      assert.equal(await page.locator("[data-cursor-stolen]").count(), 0);
      await page.locator("[data-start-show]").focus();
      await page.keyboard.press("Enter");
      await page.locator('[data-show-scene="0"]').waitFor();
      assert.equal(await page.locator("[data-cursor-stolen]").count(), 0, "Keyboard visitors have no arrow to steal");
    });
  },
  async "clicks pass through and cancel"() {
    await visit(desktop, async (page) => {
      await wiggle(page);
      await page.locator("[data-pixel-heist]").waitFor();
      await page.locator('[data-pixel-target="explore"]').click();
      await page.locator('[data-window="work"][data-active="true"]').waitFor();
      assert.equal(await page.locator("[data-pixel-heist], [data-show-stage]").count(), 0);
    });
  },
  async "phone"() {
    await visit({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, async (page) => {
      await page.waitForTimeout(1500);
      assert.equal(await page.locator("[data-show-stage]").count(), 0, "The show must not take over a phone");
      await page.locator("[data-start-show]").tap();
      await page.locator('[data-show-scene="0"]').waitFor();
      await hold(page, "files");
      await snap(page, "phone-files");
      await page.locator('[data-file="1"]').tap();
      await hold(page, "book");
      await snap(page, "phone-book");
      await page.locator("[data-show-hotspot]").tap();
      await hold(page, "caper");
      await snap(page, "phone-caper");
      await page.locator('[data-show-choice="1"]').tap();
      await hold(page, "folder");
      await page.locator('[data-show-choice="0"]').tap();
      await hold(page, "idea");
      await snap(page, "phone-idea");
    });
  },
  async "reduced motion"() {
    await visit({ ...desktop, reducedMotion: "reduce" }, async (page) => {
      await wiggle(page);
      await page.waitForTimeout(600);
      assert.equal(await page.locator("[data-pixel-heist], [data-show-stage]").count(), 0);
      await page.locator("[data-start-show]").click();
      await page.locator('[data-show-scene="0"]').waitFor();
      assert.equal(await page.locator("[data-cursor-stolen]").count(), 0);
    });
  },
};

try {
  const results = await Promise.allSettled(Object.entries(scenarios).map(([, run]) => run()));
  results.forEach((result, i) => console.log(result.status === "fulfilled" ? "PASS" : "FAIL", Object.keys(scenarios)[i], result.reason?.message ?? ""));
  if (results.some(({ status }) => status === "rejected")) process.exitCode = 1;
} finally {
  await browser.close();
}
