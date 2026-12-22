// Checks that Pixel notices the visitor: node scripts/test-pixel-brain.mjs [root] [screenshot folder] [scenario prefix]
import { chromium } from "playwright-core";
const root = process.argv[2] ?? "http://localhost:3000";
const shots = process.argv[3];
const only = process.argv[4] ?? "";
const browser = await chromium.launch({ channel: "chrome" });
const bubble = "[data-pixel-bubble]";
const ask = async (page, question) => {
  await page.locator("[data-pixel-ask] input").fill(question);
  await page.locator("[data-pixel-ask] button").click();
  return page.locator("[data-pixel-reply]").innerText();
};
const need = (ok, message) => { if (!ok) throw new Error(message); };
const wake = async (page) => { await page.mouse.move(500, 300); await page.mouse.move(520, 310); };

const scenarios = {
  "idle visitor gets successive steps": { run: async (page) => {
    const heard = [];
    for (let step = 0; step < 2; step++) {
      const said = page.locator(`${bubble}, [data-pixel-say]:not(:empty, [data-act=scene] *)`).first();
      await said.waitFor({ timeout: 34000 });
      heard.push(await said.innerText());
      await page.waitForFunction((text) => ![...document.querySelectorAll("[data-pixel-bubble], [data-pixel-say]:not(:empty)")].some((node) => node.textContent.includes(text)), heard[step].split("\n")[0], { timeout: 20000 });
    }
    need(heard[0] !== heard[1], "Pixel repeated himself");
    return heard.map((text) => text.split("\n")[0]).join(" | ");
  } },
  "idle on phone": { size: [390, 844], touch: true, run: async (page, shot) => {
    await page.locator(bubble).waitFor({ timeout: 16000 });
    const box = await page.locator(bubble).boundingBox();
    need(box.x >= 0 && box.x + box.width <= 390, "the bubble leaves the screen");
    await shot();
    await page.locator(`${bubble} button`).first().click();
    return "fits, and its button works";
  } },
  "contact form help": { path: "/ar/#contact", run: async (page, shot) => {
    await page.locator(`${bubble} button`).first().waitFor({ timeout: 24000 });
    await shot();
    await page.locator(`${bubble} button`).first().click();
    await page.locator("#idea-pixel-suggestion").waitFor();
    return "offers to write the message";
  } },
  "random clicks": { run: async (page, shot) => {
    await page.waitForTimeout(1000);
    const heading = await page.locator('[data-window="welcome"] h1, [data-window="welcome"] h2').first().boundingBox();
    for (let i = 0; i < 4; i++) { await page.mouse.click(heading.x + heading.width / 2, heading.y + heading.height / 2); await page.waitForTimeout(120); }
    await page.locator(bubble).waitFor({ timeout: 5000 });
    await shot();
    return (await page.locator(`${bubble} p`).innerText());
  } },
  "teases after the show": { mischief: true, run: async (page, shot) => {
    const until = Date.now() + 105000;
    const heard = new Set();
    let sneaked = false;
    while (Date.now() < until && !(heard.size && sneaked)) {
      if (!sneaked) await page.mouse.move(700 + Math.random() * 8, 400 + Math.random() * 8);
      await page.waitForTimeout(1200);
      const tease = page.locator('[data-pixel-bubble="tease"] p');
      if (await tease.count()) heard.add(await tease.innerText());
      if (await page.locator('[data-pixel-flight-kind="sneak"], [data-pixel-resident][data-trip="sneak"]').count()) { sneaked = true; await page.waitForTimeout(900); await shot(); }
    }
    need(heard.size, "he never teased");
    need(sneaked, "he never sneaked up on the cursor");
    return [...heard].join(" | ");
  } },
  "silence is respected": { run: async (page) => {
    for (let i = 0; i < 2; i++) {
      await page.locator('[data-pixel-bubble="tip"] [aria-label="سيبني دلوقتي"]').click({ timeout: 45000 }).catch(() => { throw new Error(`no closable tip number ${i + 1}`); });
    }
    await page.locator('[data-pixel-bubble="react"]').waitFor({ timeout: 3000 });
    await page.locator(bubble).waitFor({ state: "detached", timeout: 12000 });
    const heading = await page.locator('[data-window="welcome"] h1, [data-window="welcome"] h2').first().boundingBox();
    for (let i = 0; i < 4; i++) { await page.mouse.click(heading.x + heading.width / 2, heading.y + heading.height / 2); await page.waitForTimeout(120); }
    await page.waitForTimeout(3000);
    need(!await page.locator(bubble).count(), "he spoke again after promising to be quiet");
    return "hushed after two dismissals, and stays quiet";
  } },
  "questions ar": { run: async (page, shot) => {
    await page.locator("[data-pixel-dock]").click();
    const checks = [["بكام الموقع؟", "السعر"], ["المدة قد ايه", "المدة"], ["إيه خبرتك؟", "Geek-Creation"], ["ورّيني مشروع SATT", "SATT"], ["انت ذكاء اصطناعي؟", "مش ذكاء"], ["عايز متجر", "متجر"], ["رقم الواتساب", "واتساب"], ["هشام ساكن فين", "إسكندرية"], ["بتحب البطيخ؟", "هشام نفسه"]];
    for (const [question, expected] of checks) {
      const got = await ask(page, question);
      need(got.includes(expected), `${question} → ${got}`);
    }
    await shot();
    await page.locator("#idea-pixel-suggestion [class*=cta]").click();
    await page.waitForFunction(() => document.querySelector('textarea[name="description"]')?.value === "بتحب البطيخ؟", undefined, { timeout: 8000 });
    return `${checks.length} answers, unknown question carried to the form`;
  } },
  "questions en": { path: "/", run: async (page) => {
    await page.locator("[data-pixel-dock]").click();
    const checks = [["How much is a website?", "depends on what you need"], ["how long does it take", "size of the job"], ["Which tech stack?", "TypeScript"], ["Are you a robot?", "not an AI"], ["is he available for hire", "available"], ["where is he based", "Alexandria"], ["what is this thing", "one’s for Hesham"], ["do you like the history of tea", "one’s for Hesham"]];
    for (const [question, expected] of checks) { const got = await ask(page, question); need(got.includes(expected), `${question} → ${got}`); }
    return `${checks.length} answers`;
  } },
};
let failed = false;
await Promise.all(Object.entries(scenarios).filter(([name]) => name.startsWith(only)).map(async ([name, { size = [1366, 768], touch = false, path = "/ar/", mischief, run }]) => {
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: touch, isMobile: touch });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text().slice(0, 200)));
  try {
    await page.addInitScript((playful) => {
      sessionStorage.setItem("idea-os:show-started", "yes");
      if (playful) window.__playful = true;
    }, mischief);
    await page.goto(root + path, { waitUntil: "load" });
    await page.locator("[data-pixel-dock]").waitFor();
    if (mischief) {
      const key = "idea-os:pixel-visit";
      await page.evaluate((name) => sessionStorage.setItem(name, JSON.stringify({ ...JSON.parse(sessionStorage.getItem(name) ?? "{}"), seen: [], mischief: true })), key);
      await page.reload({ waitUntil: "load" });
    }
    if (!touch) await wake(page);
    const result = await run(page, async () => { if (shots) await page.screenshot({ path: `${shots}/${name.replaceAll(" ", "-")}.png` }); });
    need(!errors.length, errors.join("; "));
    console.log("PASS", name, "-", result);
  } catch (error) {
    failed = true;
    if (shots) await page.screenshot({ path: `${shots}/FAIL-${name.replaceAll(" ", "-")}.png` }).catch(() => {});
    console.log("FAIL", name, "-", error.message.split("\n")[0]);
  }
  await context.close();
}));
await browser.close();
process.exitCode = failed ? 1 : 0;
