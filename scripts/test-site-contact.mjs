// Start the local static server on port 8410, then run: node scripts/test-site-contact.mjs [URL]
// All WhatsApp navigations are intercepted before any external page can open.
import { chromium } from "playwright-core";

const base = process.argv[2] ?? "http://127.0.0.1:8410";
const phone = "201556766477";
const cases = ["satt", "cancer-center", "caper-egypt"];
const failures = [];
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });

function check(condition, message) { if (!condition) throw new Error(message); }
function pathUrl(path) { return new URL(path, base).href; }

// On the desktop, contact is a phone shortcut that lies under the windows.
async function clearDesktop(page) {
  const minimize = page.locator('[data-window][data-active="true"]').getByRole("button", { name: /^(Minimize window|تصغير النافذة)$/ });
  await minimize.first().waitFor({ state: "visible", timeout: 5000 });
  for (let i = 0; i < 6 && await minimize.count(); i++) await minimize.first().click();
}

async function inspectCta(path, viewport, tap = false) {
  const context = await browser.newContext({ viewport, isMobile: !!viewport.mobile, hasTouch: !!viewport.mobile });
  const page = await context.newPage();
  const outgoing = [];
  let markIntercept;
  const intercepted = new Promise((resolve) => { markIntercept = resolve; });
  await context.route("**/*", async (route) => {
    const url = route.request().url();
    if (/^https:\/\/wa\.me\//i.test(url)) { outgoing.push(url); markIntercept(url); await route.abort(); return; }
    await route.continue();
  });
  await page.goto(pathUrl(path), { waitUntil: "domcontentloaded" });
  const cta = page.locator("[data-site-whatsapp]"), home = path === "/" || path === "/ar/";
  if (home) {
    await clearDesktop(page);
    const tile = page.locator("[data-site-contact-shortcut] summary");
    if (path === "/ar/") check((await tile.innerText()).includes("كلّمني"), `${path}: the phone shortcut is missing كلّمني`);
    check(await tile.locator('[data-icon="phone"]').isVisible(), `${path}: the contact shortcut has no phone icon`);
    await tile.click();
  }
  await cta.waitFor({ state: "visible", timeout: 5000 });
  check(await cta.isVisible(), `${path}: WhatsApp CTA is not visible`);
  const box = await cta.boundingBox();
  const position = await cta.evaluate((node) => getComputedStyle(node.closest("aside") ?? node).position);
  if (!home) check(position === "fixed", `${path}: CTA position is ${position}, expected fixed`);
  check(box && box.width > 0 && box.height > 0 && box.x >= 0 && box.y >= 0 && box.x + box.width <= viewport.width && box.y + box.height <= viewport.height,
    `${path}: CTA is clipped at ${viewport.width}x${viewport.height}`);
  if (viewport.mobile && path.startsWith("/ar")) check((await cta.innerText()).includes("كلّمني"), `${path}: mobile CTA text is missing كلّمني`);
  const href = await cta.getAttribute("href");
  const target = new URL(href, page.url());
  check(target.hostname === "wa.me" && target.pathname.replace(/\D/g, "") === phone, `${path}: unexpected WhatsApp destination ${href}`);
  const message = target.searchParams.get("text")?.trim() ?? "";
  check(message.length > 0, `${path}: WhatsApp message is empty`);
  let heading = "";
  if (path.includes("/case/")) {
    heading = (await page.locator("h1").first().innerText()).trim();
    check(heading && message.toLowerCase().includes(heading.toLowerCase()), `${path}: WhatsApp message does not include case heading`);
  }
  if (tap) {
    const popupEvent = page.waitForEvent("popup", { timeout: 3000 });
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await popupEvent;
    const tappedUrl = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("WhatsApp request was not intercepted")), 3000);
      intercepted.then((url) => { clearTimeout(timer); resolve(url); });
    });
    check(outgoing.includes(tappedUrl), `${path}: trusted tap was not intercepted`);
    check(new URL(tappedUrl).searchParams.get("text")?.trim(), `${path}: tapped URL lost its prefilled message`);
  }
  await context.close();
  return { message, heading };
}

async function run(label, fn) {
  try { const result = await fn(); console.log(`PASS ${label}`); return result; }
  catch (error) { failures.push(`${label}: ${error.message}`); console.error(`FAIL ${label}: ${error.message}`); }
}

try {
  const homeMessages = {};
  for (const langPath of ["/", "/ar/"]) {
    const home = await run(`${langPath} desktop visible`, () => inspectCta(langPath, { width: 1366, height: 768 }));
    await run(`${langPath} mobile tap`, () => inspectCta(langPath, { width: 390, height: 780, mobile: true }, true));
    if (home) homeMessages[langPath] = home.message;
  }
  for (const slug of cases) for (const prefix of ["", "/ar"]) {
    const path = `${prefix}/case/${slug}/`;
    await run(`${path} desktop + mobile WhatsApp`, async () => {
      const result = await inspectCta(path, { width: 1366, height: 768 });
      check(result.message !== homeMessages[`${prefix || "/"}`], `${path}: WhatsApp message is same as home`);
      await inspectCta(path, { width: 390, height: 780, mobile: true }, true);
      const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
      const page = await context.newPage();
      await page.goto(pathUrl(path), { waitUntil: "domcontentloaded" });
      const footer = page.locator("[data-case-contact]");
      await footer.waitFor({ state: "attached", timeout: 5000 });
      check(await footer.locator('a[href^="https://wa.me/"]').count() > 0, `${path}: case footer lacks WhatsApp`);
      check(await footer.locator('a[href^="tel:"]').count() > 0, `${path}: case footer lacks telephone`);
      check(await footer.locator('a[href^="mailto:"]').count() > 0, `${path}: case footer lacks email`);
      await context.close();
    });
  }
  await run("the old draft film is gone", async () => {
    const page = await browser.newPage();
    for (const path of ["/?film=draft", "/ar/?film=draft"]) {
      await page.goto(pathUrl(path));
      await page.locator('[data-window="welcome"]').waitFor({ state: "visible", timeout: 5000 });
      check(await page.locator("[data-film-draft]").count() === 0, `${path}: the draft still opens`);
    }
    await page.close();
  });

  await run("contact form whitespace, optional email, and email fallback", async () => {
    const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const page = await context.newPage();
    const outgoing = [];
    await context.route("**/*", async (route) => {
      const url = route.request().url();
      if (/^https:\/\/wa\.me\//i.test(url)) { outgoing.push(url); await route.abort(); return; }
      await route.continue();
    });
    await page.addInitScript(() => { window.__opened = []; window.open = (url) => { window.__opened.push(String(url)); return null; }; });
    await page.goto(pathUrl("/#contact"), { waitUntil: "domcontentloaded" });
    const form = page.locator('[data-window="contact"] form');
    await form.waitFor({ state: "attached", timeout: 5000 });
    check(await form.count() === 1, "contact form not found");
    const name = form.locator('input[name="name"]');
    const details = form.locator('textarea[name="description"]');
    const email = form.locator('[name="contact"]');
    const send = form.locator('button[value="whatsapp"]');
    await name.fill("   "); await details.fill("   ");
    check(!(await name.evaluate((el) => el.validity.valid)), "whitespace name passed native validity");
    check(!(await details.evaluate((el) => el.validity.valid)), "whitespace details passed native validity");
    await send.click();
    check(await form.locator("[data-message-ready]").count() === 0, "whitespace form produced a WhatsApp message");
    check(outgoing.length === 0, "invalid form triggered external navigation");
    await name.fill("QA Visitor"); await details.fill("I would like to discuss a project.");
    if (await email.count()) await email.fill("");
    check(await name.evaluate((el) => el.validity.valid), "valid name failed native validity");
    check(await details.evaluate((el) => el.validity.valid), "valid details failed native validity");
    await send.click();
    const ready = form.locator("[data-message-ready]");
    await ready.waitFor({ state: "visible", timeout: 3000 });
    check(await ready.count() > 0, "valid name/details with optional email did not compose WhatsApp message");
    check((await page.evaluate(() => window.__opened)).some((url) => url.startsWith("https://wa.me/")), "window.open did not receive WhatsApp URL");
    const fallback = page.locator("[data-site-contact-fallback]");
    if (await fallback.count()) {
      await clearDesktop(page);
      check((await fallback.innerText()).trim().length > 0, "fallback group has no visible guidance");
      await fallback.locator("summary").click();
      const copy = fallback.getByRole("button").first();
      check(await copy.count() > 0 && await copy.isEnabled(), "fallback copy action is not available");
      await copy.click();
      await page.waitForFunction(() => (document.querySelector('[data-site-contact-fallback] [role="status"]')?.textContent ?? "").trim().length > 0, null, { timeout: 3000 });
      check((await fallback.getByRole("status").innerText()).trim().length > 0, "copy action did not report feedback");
      const mailto = fallback.locator('a[href^="mailto:"]').first();
      check(await mailto.count() > 0 && (await mailto.getAttribute("href")).includes("body="), "email fallback lacks a prefilled mailto link");
    }
    await context.close();
  });
} finally { await browser.close(); }

if (failures.length) { console.error(`\n${failures.length} contact check(s) failed.`); process.exitCode = 1; }
else console.log("\nAll site contact checks passed.");
