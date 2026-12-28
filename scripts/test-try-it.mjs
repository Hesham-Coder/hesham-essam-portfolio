// «جرّبها باسمك» in the projects window, played as a visitor would: node scripts/test-try-it.mjs [URL]
// No external page is opened: the WhatsApp address is only read.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = (process.argv[2] ?? "http://127.0.0.1:8530").replace(/\/$/, "");
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });

async function play(label, path, viewport, name, kindIndex, kindName) {
  const phone = viewport.width < 700, context = await browser.newContext({ viewport, isMobile: phone, hasTouch: phone });
  try {
    const page = await context.newPage(), errors = [], sent = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => { if (name && decodeURIComponent(request.url()).includes(name)) sent.push(request.url()); });
    await page.goto(`${base}/${path}#work`);
    const demo = page.locator("[data-try-it]"), step = (value) => page.locator(`[data-try-it="${value}"]`).waitFor({ timeout: 4000 });
    await demo.waitFor();
    const choice = demo.locator('input[type="radio"]').nth(kindIndex);
    await choice.evaluate((node) => node.scrollIntoView({ block: "center" }));
    await choice.check({ force: true });
    if (name) {
      await demo.locator('input[type="text"]').fill(name);
      assert.equal(await demo.getByText(name, { exact: true }).count(), 2, "the name is not on both screens");
      await demo.locator('input[type="text"]').press("Enter");
      await page.waitForTimeout(700);
      if (!phone) assert.ok(await demo.locator("[data-try-book]").evaluate((node) => node.getBoundingClientRect().bottom <= node.closest("[data-window-body]").getBoundingClientRect().bottom), "Enter does not bring the phone into view");
    }
    const small = await demo.locator("button:visible, a:visible").evaluateAll((nodes) => nodes.filter((node) => node.getBoundingClientRect().height < 44).map((node) => node.textContent));
    assert.deepEqual(small, [], "a control is too small for a finger");
    await demo.locator("[data-try-book]").click();
    await step("arrived");
    await page.waitForTimeout(700);
    // Whatever has to be pressed next can really be pressed: nothing lies over it, and it is in view.
    const clear = await demo.locator("[data-try-confirm]").evaluate((node) => {
      const box = node.getBoundingClientRect(), top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return node.contains(top);
    });
    if (viewport.height > 500) assert.ok(clear, "the confirm button is covered or out of view");
    await demo.locator("[data-try-confirm]").click();
    await step("done");
    const message = new URL(await demo.locator("[data-try-want]").getAttribute("href"));
    assert.equal(message.hostname, "wa.me");
    const text = message.searchParams.get("text");
    assert.ok(text.includes(kindName) && (!name || text.includes(name)), `the message is incomplete: ${text}`);
    assert.equal(await demo.evaluate((node) => node.scrollWidth > node.clientWidth), false, "something is cut at the side");
    assert.equal(await page.evaluate(() => JSON.stringify({ ...localStorage })).then((saved) => Boolean(name) && saved.includes(name)), false, "the name is stored");
    assert.deepEqual(sent, [], "the name left the page");
    await demo.locator("button", { hasText: /جرّب تاني|Try again/ }).click();
    await step("pick");
    await demo.locator("button", { hasText: /شوف المشاريع|Go straight/ }).click();
    await page.waitForTimeout(900);
    assert.ok(await page.locator("article button").first().evaluate((node) => { const box = node.getBoundingClientRect(); return box.top < innerHeight && box.bottom > 0 && node === document.activeElement; }), "the projects are not reached");
    assert.deepEqual(errors, []);
    console.log("PASS", label);
  } finally { await context.close(); }
}

const results = await Promise.allSettled([
  play("Arabic desktop", "ar/", { width: 1366, height: 768 }, "عيادة النور", 0, "عيادة"),
  play("English desktop, long name", "", { width: 1366, height: 768 }, "The Very Long Medical Centre", 2, "Medical centre"),
  play("Arabic phone", "ar/", { width: 390, height: 780 }, "معمل الشروق", 1, "معمل"),
  play("narrow phone without a name", "ar/", { width: 320, height: 640 }, "", 3, "شركة"),
  play("phone on its side", "ar/", { width: 667, height: 375 }, "عيادة النور", 0, "عيادة"),
]);
await browser.close();
for (const { reason } of results) if (reason) { console.error("FAIL", String(reason.stack ?? reason).slice(0, 500)); process.exitCode = 1; }
