// Start the portfolio, then run: node scripts/test-pixel-guide.mjs [site root] [screenshot folder] [only scenarios starting with]
// Checks Pixel's conversation, the message it prepares, and that he stays off the page.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const root = new URL(process.argv[2] ?? "http://localhost:3000/").href.replace(/\/?$/, "/");
const shots = process.argv[3];
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
const wide = { viewport: { width: 1366, height: 768 } };
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

async function visit(path, options, run) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.setDefaultTimeout(15_000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(root + path, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  await run(page);
  assert.deepEqual(errors, []);
  await context.close();
}
const answer = (page, step, index) => page.locator(`[data-pixel-chat="${step}"] [aria-live] >> xpath=../following-sibling::div//button`).nth(index).click();
const field = (page) => page.locator('[data-window="contact"] textarea[name="description"]');

async function conversation(path, options, name) {
  await visit(path, options, async (page) => {
    await page.locator("[data-pixel-dock]").click();
    await page.locator('[data-pixel-chat="start"]').waitFor();
    if (shots) await page.screenshot({ path: `${shots}/${name}-start.png` });
    await answer(page, "start", 0);
    await page.locator('[data-pixel-chat="kind"]').waitFor();
    assert(await page.evaluate(() => !!document.activeElement?.closest("[data-pixel-chat]")), "Keyboard focus left the conversation");
    if (shots) await page.screenshot({ path: `${shots}/${name}-kind.png` });
    await page.locator("[data-chat-back]").click();
    await answer(page, "start", 0);
    await answer(page, "kind", 1);
    await page.locator('[data-pixel-chat="site"]').waitFor();
    if (shots) await page.screenshot({ path: `${shots}/${name}-site.png` });
    await answer(page, "site", 1);
    // The form loads on demand and is filled right after it appears.
    await field(page).waitFor();
    await page.waitForTimeout(500);
    const text = await field(page).inputValue();
    assert(text.length > 20, "The message was not prepared");
    assert(await page.locator('[data-window="contact"] input[name="topic"]').nth(1).isChecked(), "Wrong topic");
    assert.match(await page.locator('[data-window="contact"] fieldset textarea').first().inputValue(), /SATT/);
    await page.waitForTimeout(400);
    assert((await field(page).boundingBox()).y < options.viewport.height - 100, "The prepared message is off screen");
    if (shots) await page.screenshot({ path: `${shots}/${name}-contact.png` });
    // A second conversation must not erase what the visitor wrote.
    await field(page).fill("My own words");
    await page.goto(page.url().split("#")[0] + "#welcome");
    await page.locator("[data-pixel-dock]").click();
    await answer(page, "start", 0);
    await answer(page, "kind", 3);
    await answer(page, "site", 0);
    assert.match(await field(page).inputValue(), /^My own words\n\n.{10,}/, "The draft was replaced");
  });
}

async function hints() {
  await visit("ar/#project-satt", wide, async (page) => {
    const target = () => page.locator("[data-pixel-pointing]").getAttribute("data-pixel-target");
    await page.locator("[data-pixel-dock]").click();
    await page.locator("#idea-pixel-suggestion [class*=cta]").click();
    assert.equal(await target(), "note");
    await page.waitForTimeout(2400);
    await page.locator('[data-pixel-target="live"]').click();
    await page.locator("[data-pixel-dock]").click();
    await page.locator("#idea-pixel-suggestion [class*=cta]").click();
    assert.equal(await target(), "project-contact", "Pixel had nothing to point at in the live view");
  });
}

// One minute covers the first stroll and shows how long he rests afterwards.
async function movement(hash, options, limit, name) {
  await visit(`ar/${hash}`, options, async (page) => {
    const result = await page.evaluate(() => new Promise((resolve) => {
      const start = performance.now();
      const poses = [];
      let frames = 0, moving = 0, resting = 0, covering = 0;
      requestAnimationFrame(function sample(now) {
        frames++;
        const pixel = document.querySelector("[data-pixel-flight-kind=roam][data-visible] [data-pose]");
        if (pixel) {
          moving++;
          const { pose } = pixel.dataset;
          if (poses.at(-1) !== pose) poses.push(pose);
          if (!["fly", "parachute", "leap", "scramble"].includes(pose)) {
            resting++;
            const box = pixel.getBoundingClientRect();
            const hit = [...document.querySelectorAll('[data-window] :is(h1, h2, h3, p, a, button, img, input, textarea), button[data-current], header button')].some((node) => {
              if (node.closest("[data-pixel-scene], [hidden]")) return false;
              const other = node.getBoundingClientRect();
              return other.width && box.left + box.width * .3 < other.right && box.right - box.width * .3 > other.left && box.top + 5 < other.bottom && box.bottom - 5 > other.top;
            });
            if (hit) covering++;
          }
        }
        if (now - start < 60_000) requestAnimationFrame(sample);
        else resolve({ moving: Math.round(moving / frames * 100), resting, covering, poses: poses.join(" ") });
      });
    }));
    console.log(`  ${name}: moved ${result.moving}% of a minute, covered content in ${result.covering} of ${result.resting} resting frames (${result.poses || "stayed put"})`);
    assert(result.moving <= limit, `${name}: moved ${result.moving}%`);
    assert.equal(result.covering, 0, `${name}: rested on top of the page`);
  });
}

const only = process.argv[4];
const all = {
  "conversation ar": () => conversation("ar/", wide, "ar"),
  "conversation en": () => conversation("", wide, "en"),
  "conversation phone": () => conversation("ar/", phone, "phone"),
  hints,
  "movement home": () => movement("", wide, 15, "home"),
  "movement work": () => movement("#work", wide, 15, "work"),
  "movement large": () => movement("#work", { viewport: { width: 1920, height: 1080 } }, 15, "large screen"),
  "movement contact": () => movement("#contact", wide, 0, "contact"),
  "movement phone": () => movement("#work", phone, 0, "phone"),
};
try {
  const results = await Promise.allSettled(Object.entries(all).map(([name, run]) => !only || name.startsWith(only) ? run() : undefined));
  results.forEach((result, i) => (!only || Object.keys(all)[i].startsWith(only)) && console.log(result.status === "fulfilled" ? "PASS" : "FAIL", Object.keys(all)[i], result.reason?.message ?? ""));
  if (results.some(({ status }) => status === "rejected")) process.exitCode = 1;
} finally {
  await browser.close();
}
