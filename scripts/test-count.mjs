// What GoatCounter is told, as one visitor goes through the site: node scripts/test-count.mjs [URL]
// The real counter is never reached: its script is replaced, so nothing is counted.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { choice530 } from "../src/components/idea-os/film530/timeline.ts";

const base = (process.argv[2] ?? "http://127.0.0.1:8530").replace(/\/$/, "");
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
try {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const sent = [], asked = [];
  await context.exposeFunction("counted", (name) => sent.push(name));
  await context.route("**/*", (route) => {
    const url = route.request().url();
    if (url.startsWith("https://gc.zgo.at/")) { asked.push(url); return route.fulfill({ contentType: "text/javascript", body: "window.goatcounter = { count: (what) => window.counted(what.path) };" }); }
    if (/^https:\/\/wa\.me\//.test(url)) return route.abort();
    return route.continue();
  });
  const page = await context.newPage();
  // WhatsApp opens in a tab of its own, which would leave this one in the background.
  context.on("page", (other) => { void other.close().then(() => page.bringToFront()); });
  await page.goto(`${base}/`);
  await page.waitForFunction(() => window.goatcounter);
  assert.equal(await page.locator("script[data-goatcounter]").getAttribute("data-goatcounter"), "https://hesham.goatcounter.com/count");
  await page.locator("[data-site-contact-shortcut] summary").click();
  await page.locator("[data-site-contact-shortcut] [data-site-whatsapp]").click();
  await page.locator("[data-site-contact-shortcut] details").evaluate((panel) => { panel.open = false; });
  const slip = page.locator("[data-film-slip]");
  await slip.waitFor({ timeout: 8000 });
  await slip.click({ position: { x: 60, y: 20 } });
  await page.locator('[data-film-530][data-530-status="playing"]').waitFor({ timeout: 12000 }).catch(async (error) => { console.log("sent so far:", sent.join(), await page.evaluate(() => location.search + " " + (document.querySelector("[data-film-530]")?.getAttribute("data-530-status") ?? document.querySelector("[data-film-turning]")?.getAttribute("data-film-turning")))); throw error; });
  const seek = (value) => page.locator("[data-530-seek]").evaluate((input, to) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, String(to)); input.dispatchEvent(new Event("input", { bubbles: true })); }, value);
  // Play across the thirtieth second, then skip.
  await seek(29.3); await page.locator("[data-530-play]").click(); await page.waitForTimeout(1600);
  await page.locator("[data-530-skip]").click(); await page.waitForTimeout(400);
  // And play into the last paper.
  await seek(choice530 - .6); await page.locator("[data-530-play]").click(); await page.waitForTimeout(1600);
  assert.deepEqual(sent, ["contact-whatsapp", "slip-press", "film-start", "film-30s", "film-skip", "film-end"]);
  assert.equal(asked.length, 1, "the counter is loaded more than once");
  console.log("PASS", sent.join(" → "));
} finally { await browser.close(); }
