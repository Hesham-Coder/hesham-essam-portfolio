// Plays Pixel's scene on every page: node scripts/test-pixel-scenes.mjs [root] [screenshot folder] [ar|en] [page prefix]
import { chromium } from "playwright-core";
const [,, root = "http://localhost:3000", out, lang = "ar", only = ""] = process.argv;
const browser = await chromium.launch({ channel: "chrome" });
const point = (name) => `[data-window][data-active="true"] [data-pixel-target="${name}"]`;
const saved = [1, 2].map((id) => ({ id: `idea-${id}`, title: `Idea ${id}`, detail: "Detail" }));

/** Opening line count, then what the visitor does and how many lines it earns. */
const pages = {
  welcome: { lines: 2 },
  work: { lines: 4 },
  about: { lines: 2, then: (page) => page.locator(point("services")).first().evaluate((node) => node.scrollIntoView({ block: "center" })), more: 4 },
  pop: { lines: 2, then: (page) => page.locator(point("dispense")).click(), more: 1 },
  lab: { lines: 3, then: (page) => page.locator(point("experiment")).nth(1).click(), more: 2 },
  inbox: { lines: 2, slow: true },
  "inbox-full": { hash: "inbox", lines: 2, ideas: true },
  contact: { lines: 2, then: async (page) => {
    const form = page.locator('[data-window="contact"] form');
    await form.locator('[name="description"]').fill("test"); await form.locator('[name="name"]').fill("test"); await form.locator('[name="contact"]').fill("test@example.com");
    await page.keyboard.press("Tab");
    await page.locator("[data-pixel-resident] [data-pose=five]").waitFor({ timeout: 6000 });
    await form.locator("button").filter({ hasText: /واتساب|WhatsApp/ }).click();
    await page.locator("[data-pixel-resident] [data-pose=fly]").waitFor({ timeout: 5000 });
    if (out) { await page.waitForTimeout(700); await page.screenshot({ path: `${out}/${lang}-contact-fly.png` }); }
  }, more: 0 },
  settings: { lines: 1, then: (page) => page.locator('[data-window="settings"] label:has([value="sage"])').click(), more: 1 },
  "project-satt": { lines: 2, then: (page) => page.locator(point("note")).first().click(), more: 1 },
  "project-cancer-center": { lines: 1 },
  "project-caper-egypt": { lines: 2 },
  "project-carelink": { lines: 1 },
  desktop: { hash: "welcome", lines: 2, slow: true, before: async (page) => {
    await page.waitForTimeout(5500);
    await page.locator('[data-window][data-active="true"] [data-window-heading] button').last().click();
  } },
};

let failed = false;
await Promise.all(Object.entries(pages).filter(([name]) => name.startsWith(only)).map(async ([name, plan]) => {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript((ideas) => {
    sessionStorage.setItem("idea-os:show-started", "yes");
    if (ideas) localStorage.setItem("idea-os:ideas", JSON.stringify(ideas));
    window.open = () => null;
    window.__heard = [];
    const watch = () => {
      const layer = document.querySelector("[data-pixel-resident]");
      const text = layer?.querySelector("[data-pixel-say]")?.textContent;
      if (text && layer.dataset.act === "scene" && window.__heard.at(-1) !== text) window.__heard.push(text);
      else if (text && layer?.dataset.act === "scene") window.__beat = layer.dataset.beat;
      requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  }, plan.ideas && saved);
  const heard = () => page.evaluate(() => window.__heard);
  const listen = async (count, tag) => {
    const from = (await heard()).length;
    for (let line = 1; line <= count; line++) {
      await page.waitForFunction((least) => window.__heard.length >= least, from + line, { timeout: plan.slow ? 34000 : 24000 });
      if (out) { await page.waitForTimeout(260); await page.screenshot({ path: `${out}/${lang}-${name}-${tag}${line}.png` }); }
    }
  };
  try {
    await page.goto(`${root}/${lang === "ar" ? "ar/" : ""}#${plan.hash ?? name}`, { waitUntil: "load" });
    if (plan.before) await plan.before(page);
    await listen(plan.lines, "a");
    if (plan.then) { const wait = listen(plan.more, "b"); await plan.then(page); await wait; }
    if (name === "work") {
      // He is standing on a card: a press through him must reach the page.
      const hit = await page.evaluate(() => { const r = document.querySelector("[data-pixel-resident] [data-part=actor]").getBoundingClientRect(); return !document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest("[data-pixel-resident]"); });
      if (!hit) throw new Error("he blocks the page");
    }
    const box = await page.locator("[data-pixel-resident] [data-part=actor]").boundingBox();
    if (box.x < -60 || box.x + box.width > 1426) throw new Error("he left the screen");
    if (errors.length) throw new Error(errors.join("; "));
    console.log("PASS", name, "-", (await heard()).join(" | "));
  } catch (error) {
    failed = true;
    if (out) await page.screenshot({ path: `${out}/FAIL-${lang}-${name}.png` }).catch(() => {});
    console.log("FAIL", name, "-", error.message.split("\n")[0], "| heard:", (await heard().catch(() => [])).join(" | "));
  }
  await context.close();
}));
await browser.close();
process.exitCode = failed ? 1 : 0;
