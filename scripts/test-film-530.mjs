// Start scripts/serve-film-530.mjs after the static build, then run:
// node scripts/test-film-530.mjs [http://127.0.0.1:8530] [scenes|answers|sound|gates|size]
// Covers the full 108.9-second film at its four requested viewports and the three gates. Without a part, everything runs.
// Positions are written as at(shot, take), so a cut can move; the captions and a few film seconds stay literal on purpose.
import { chromium } from "playwright-core";
import { film530At as at } from "../src/components/idea-os/film530/timeline.ts";

const base = process.argv[2] ?? "http://127.0.0.1:8530";
const part = process.argv[3];
if (part && !["scenes", "answers", "sound", "gates", "size"].includes(part)) throw new Error(`unknown part: ${part}`);
const duration = 108.9;
const filmUrl = new URL("/ar/?film=530", base).href;
const viewports = [
  { name: "desktop", width: 1366, height: 768 },
  { name: "phone", width: 390, height: 780, mobile: true, touch: true },
  { name: "tablet", width: 820, height: 780 },
  { name: "landscape", width: 667, height: 375, mobile: true, touch: true },
];
const captions = [
  [at("01", .9), at("01", 3.6), "الاستقبال", "اسم حضرتك مش في الدفتر."],
  [at("02", 4.4), at("02", 5.9), "المريض", "أنا حاجز من الصبح!"],
  [at("02", 5.95), at("02", 7.45), "الممرضة", "طلب المستلزمات اتمضى؟"],
  [at("02", 7.5), at("02", 8.8), "المدير", "فاضل كام حالة؟"],
  [at("02", 8.9), at("02", 10.9), "بيكسل", "كل ده راح فين؟"],
  [at("03", 9.6), at("03", 11), "بيكسل", "تعالى نعرف."],
  [at("04a", .2), at("04a", 2.3), "بيكسل", "حجز الساعة تسعة، على ورقة."],
  [at("04b", 2.3), at("04b", 4.8), "بيكسل", "ومن ساعتها بيتصل يتأكد."],
  [at("04c", .2), at("04c", 3), "المريض", "مشغول برضه… هروح على ميعادي."],
  [at("05a", 5.4), at("05a", 7.6), "بيكسل", "إنت دلوقتي مكان الاستقبال."],
  [at("05b", 10.1), at("05b", 12), "متصلة", "نتيجة تحليل ابني طلعت؟"],
  [at("05b", 12.1), at("05b", 14.2), "الاستقبال", "ثانية واحدة، بدوّر عليها."],
  [at("06", 25.5), at("06", 27.3), "المدير", "فاضل كام حالة النهارده؟"],
  [at("06", 27.4), at("06", 29.3), "الاستقبال", "هعدّهم وأقول لحضرتك."],
  [at("08a", 14.1), at("08a", 14.8), "بيكسل", "أهي."],
  [at("08b", 16.2), at("08b", 17.7), "بيكسل", "وقعت وإنت بترد.", "وقعت والاستقبال بيرد."],
  [at("08b", 17.7), at("08b", 19.15), "بيكسل", "وأي حد مكانك كان هيرد.", "وأي حد مكانه كان هيرد."],
  [at("08c", .35), at("08c", 2.2), "بيكسل", "والنتيجة في ملف تاني."],
  [at("08d", .4), at("08d", 2.25), "بيكسل", "والطلب مستني إمضا."],
  [at("08b", 19.2), at("08b", 21.7), "بيكسل", "محدش غلط. الورق مابيعرفش ينادي."],
  [at("09", 43.5), at("09", 45.1), "بيكسل", "ومش العيادة دي بس…"],
  [at("09", 45.3), at("09", 47.4), "بيكسل", "كام ورقة واقعة دلوقتي؟"],
  [at("10a", 22.3), at("10a", 23.9), "بيكسل", "لو مسكناها، هتقع غيرها."],
  [at("10b", 24), at("10b", 25.6), "بيكسل", "نرجع للساعة تسعة."],
  [at("11a", 26.3), at("11a", 27.8), "بيكسل", "المرة دي… سجّله هنا."],
  [at("11b", 28.9), at("11b", 31.2), "بيكسل", "الكل عرف في نفس اللحظة."],
  [at("11c", .8), at("11c", 4), "بيكسل", "كل حاجة ليها رقم، وحالة، ومسؤول."],
  [at("12a", 33.2), at("12a", 34.15), "بيكسل", "نفس الزحمة…"],
  [at("12a", 34.2), at("12a", 36.05), "متصلة", "نتيجة تحليل ابني طلعت؟"],
  [at("12a", 36.1), at("12a", 38.05), "الاستقبال", "طلعت، وبعتّها لحضرتك."],
  [at("12a", 38.15), at("12a", 39.5), "بيكسل", "ومفيش حاجة وقعت."],
  [at("12b", 63.7), at("12b", 65.6), "الاستقبال", "اسم حضرتك موجود. اتفضل."],
  [at("12b", 66), at("12b", 67.9), "بيكسل", "كده بيبدأ التحول الرقمي."],
  [at("13", 68.4), at("13", 69.9), "بيكسل", "العيادة دي مثال."],
  [at("13", 70.1), at("13", 73.2), "بيكسل", "إنما دول شغل هشام، وشغالين دلوقتي."],
  [at("14", 75), at("14", 78.4), "بيكسل", "إيه أكتر حاجة بتتوه عندك؟"],
  [at("14", 79.6), at("14", 88), "بيكسل", "المرة دي الورقة هتوصل."],
];
const failures = [];
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
const check = (condition, message) => { if (!condition) failures.push(message); };
const close = (a, b, epsilon = 0.06) => Math.abs(a - b) <= epsilon;

async function openPage(viewport, { clock = false, url = filmUrl } = {}) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: Boolean(viewport.mobile), hasTouch: Boolean(viewport.touch),
    ...(clock ? { reducedMotion: "no-preference" } : {}),
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(`console: ${message.text()}`); });
  await page.goto(url, { waitUntil: "load" });
  return { context, page, errors };
}

async function seek(page, seconds) {
  const slider = page.locator("[data-film-530-seek]");
  await slider.evaluate((input, value) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, String(value));
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }, seconds);
  await page.waitForFunction((value) => Math.abs(Number(document.querySelector("[data-film-530]")?.getAttribute("data-film-seconds")) - value) < 0.06, seconds, { timeout: 1800 });
}

async function snapshot(page, seconds) {
  await seek(page, seconds);
  return page.evaluate(() => {
    const attrs = (selector) => [...document.querySelectorAll(selector)].map((node) => ({
      x: node.getAttribute("data-x"), y: node.getAttribute("data-y"),
      screenTime: node.getAttribute("data-screen-time"),
      transform: node.getAttribute("transform"), style: node.getAttribute("style"),
      box: (() => { const r = node.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 10) / 10); })(),
    }));
    const camera = document.querySelector("[data-530-camera]");
    return {
      time: Number(document.querySelector("[data-film-530]")?.getAttribute("data-film-seconds")),
      shot: document.querySelector("[data-film-530]")?.getAttribute("data-530-shot"),
      story: document.querySelector("[data-film-530]")?.getAttribute("data-530-story"),
      cameraKey: document.querySelector("[data-film-530-camera]")?.getAttribute("data-camera-key"),
      camera: camera?.getAttribute("data-530-camera") ?? camera?.getAttribute("transform"),
      paper: attrs("[data-530-paper]"), file: attrs("[data-530-file]"),
      receiver: attrs("[data-530-receiver]"), screen: attrs("[data-530-screen]"),
      panels: [...document.querySelectorAll("[data-530-panel]")].map((node) => ({ status: node.getAttribute("data-status"), clock: node.getAttribute("data-clock"), box: (() => { const r = node.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 10) / 10); })() })),
      caption: document.querySelector("[data-film-530-caption]")?.innerText ?? "",
      status: document.querySelector("[data-film-530]")?.getAttribute("data-530-status"),
      gate: document.querySelector("[data-film-530-gate]")?.getAttribute("data-film-530-gate"),
      captionBox: (() => { const r = document.querySelector("[data-film-530-caption]")?.getBoundingClientRect(); return r ? [r.left, r.top, r.right, r.bottom] : null; })(),
    };
  });
}

// The last paper: choose, watch it fold, read the message, edit it. Nothing is ever sent from here.
async function lastPaper(viewport) {
  const { name } = viewport;
  const { context, page, errors } = await openPage(viewport); // Someone who skips from the first second.
  await page.locator("[data-530-skip]").click();
  await page.locator('[data-530-status="waiting"][data-530-shot="14"]').waitFor({ timeout: 1800 });
  await page.waitForTimeout(600); // The choices slide in.
  const targets = page.locator("[data-530-answer] button, [data-530-answer] a");
  const boxes = await targets.evaluateAll((nodes) => nodes.map((node) => { const r = node.getBoundingClientRect(); return { text: node.textContent, w: r.width, h: r.height, on: document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === node }; }));
  check(boxes.length === 10, `${name}: expected four problems, five facilities and the send button (${boxes.length})`);
  check(boxes.every(({ w, h, on }) => w > 43.9 && h > 43.9 && on), `${name}: a last-paper control is small or covered: ${JSON.stringify(boxes.filter(({ w, h, on }) => w <= 43.9 || h <= 43.9 || !on))}`);
  const sent = async () => new URL(await page.locator("[data-530-send]").getAttribute("href")).searchParams.get("text");
  check(!(await sent()).includes("٥:٣٠"), `${name}: a viewer who skipped is said to have watched the film`);
  await page.locator("[data-530-problem]", { hasText: "المواعيد" }).click();
  await page.locator("[data-530-facility]", { hasText: "مركز طبي" }).click();
  await page.locator("[data-530-message]").waitFor({ timeout: 6000 });
  const expected = "أهلًا هشام، شوفت موقعك.\nمنشأتي: مركز طبي.\nأكتر حاجة بتتوه عندنا: المواعيد.\nممكن أعرف نبدأ منين؟";
  check(await sent() === expected && (await page.locator("[data-530-message] p").allInnerTexts()).join("\n") === expected, `${name}: the message does not match the two choices`);
  check((await page.locator("[data-film-530-caption]").innerText()).trim() === "", `${name}: Pixel promises a delivery to someone who skipped the film`);
  await page.locator("[data-530-edit]").click();
  await page.locator("[data-530-facility]", { hasText: "غيرهم" }).click();
  await page.locator("[data-530-other]").fill("مخزن أدوية");
  check((await sent()).includes("منشأتي: مخزن أدوية."), `${name}: a written facility does not reach the message`);
  await seek(page, at("14", 76)); // Paused on the last paper: an answer still goes through.
  await page.locator("[data-530-problem]", { hasText: "الطلبات والموافقات" }).click();
  await page.locator('[data-530-status="waiting"]').waitFor({ timeout: 1500 }).catch(() => check(false, `${name}: an answer on a paused film does not wake it`));
  check(errors.length === 0, `${name} last paper: browser errors: ${errors.join("; ")}`);
  await context.close();
}

// One press reaches Hesham from any second, and the message says only what this viewer saw. WhatsApp itself is never opened.
async function contact(viewport) {
  const { name } = viewport, start = "ممكن أعرف نبدأ منين؟";
  const { context, page, errors } = await openPage(viewport);
  const asked = [];
  await context.route(/^https:\/\/wa\.me\//, (route) => { asked.push(route.request().url()); return route.fulfill({ status: 200, body: "" }); });
  const dock = page.locator("[data-site-whatsapp]");
  const text = async () => new URL(await dock.getAttribute("href")).searchParams.get("text");
  const press = async (link) => {
    const box = await link.boundingBox(), at = [box.x + box.width / 2, box.y + box.height / 2], popup = page.waitForEvent("popup", { timeout: 4000 });
    await (viewport.touch ? page.touchscreen.tap(...at) : page.mouse.click(...at));
    const opened = await popup;
    await opened.waitForLoadState().catch(() => undefined);
    await opened.close();
    return new URL(asked.at(-1)).searchParams.get("text");
  };
  await page.locator("[data-film-530]").waitFor({ timeout: 5000 });
  check((await dock.innerText()).trim() === "كلّم هشام", `${name}: the dock does not name Hesham (${await dock.innerText()})`);
  // The film has been watched once the truth shot (01, take 13) has been passed.
  for (const [second, first] of [[0, "أهلًا هشام، شوفت موقعك."], [at("07", 31), "أهلًا هشام، شوفت موقعك."], [at("08b", 17.5), "أهلًا هشام، شوفت فيلم «٥:٣٠»."]]) {
    if (second) await seek(page, second);
    check(await text() === `${first}\n${start}`, `${name}: wrong contact message at ${second}s: ${await text()}`);
  }
  check(await press(dock) === `أهلًا هشام، شوفت فيلم «٥:٣٠».\n${start}`, `${name}: one press on the dock does not open the message`);
  check((await page.locator("aside [role=status]").first().innerText()).includes("دوس إرسال"), `${name}: the dock does not say that the message still has to be sent`);

  await page.locator("[data-530-skip]").click();
  await page.locator("[data-530-problem]").nth(1).click();
  await page.locator("[data-530-facility]").first().click();
  await page.locator("[data-530-message]").waitFor({ timeout: 6000 });
  const full = `أهلًا هشام، شوفت فيلم «٥:٣٠».\nمنشأتي: عيادة.\nأكتر حاجة بتتوه عندنا: النتائج والملفات.\n${start}`;
  const ways = page.locator("[data-site-contact-ways]");
  check(await dock.count() === 0 && await ways.locator('a[href^="tel:"]').isVisible(), `${name}: the last paper does not offer the other ways`);
  check(decodeURIComponent((await ways.locator('a[href^="mailto:"]').getAttribute("href")).split("body=")[1]) === full, `${name}: the email does not carry the same message`);
  const boxes = await ways.locator("a, button").evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()));
  check(boxes.length === 3 && boxes.every((box) => box.width >= 44 && box.height >= 44 && box.left >= 0 && box.right <= viewport.width && box.bottom <= viewport.height), `${name}: a contact way is small or cut: ${JSON.stringify(boxes)}`);
  await page.evaluate(() => { window.__copied = []; Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (value) => { window.__copied.push(value); } } }); });
  await ways.locator("button").click();
  await ways.getByText("الرسالة اتنسخت.").waitFor({ timeout: 1500 }).catch(() => check(false, `${name}: copying is not confirmed`));
  check((await page.evaluate(() => window.__copied))[0] === full, `${name}: the copied message differs`);
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("blocked")) } }));
  await ways.locator("button").click();
  const written = ways.locator("textarea");
  await written.waitFor({ timeout: 1500 });
  const place = await written.boundingBox();
  check(await written.inputValue() === full && place.x >= 0 && place.y >= 0 && place.x + place.width <= viewport.width, `${name}: a blocked copy does not leave the message on screen`);
  await page.mouse.click(4, 4); // Pressing anywhere else puts it away.
  await written.waitFor({ state: "detached", timeout: 1500 }).catch(() => check(false, `${name}: the written message cannot be closed`));
  check(await press(page.locator("[data-530-send]")) === full, `${name}: the paper's own button opens a different message`);
  check((await page.locator("[data-530-answer] [role=status]").innerText()).includes("دوس إرسال"), `${name}: the paper does not say that the message still has to be sent`);

  await seek(page, at("03", 10));
  check(await text() === full, `${name}: the viewer's choices are lost when they go back`);
  check(errors.length === 0, `${name} contact: browser errors: ${errors.join("; ")}`);
  await context.close();
  console.log(`DONE ${name} contact: one press, same message everywhere, three other ways`);
}

// Listens to what the page really plays, next to the second the picture is showing.
async function sound(viewport) {
  const { name } = viewport;
  const { context, page, errors } = await openPage(viewport);
  const asked = [];
  page.on("request", (request) => { if (request.url().includes("/media/film530/")) asked.push(request.url()); });
  await page.evaluate(() => {
    const film = () => Number(document.querySelector("[data-film-530]").dataset.filmSeconds);
    const connect = AudioNode.prototype.connect, start = AudioBufferSourceNode.prototype.start;
    const arrayBuffer = Response.prototype.arrayBuffer, decode = AudioContext.prototype.decodeAudioData;
    const names = new WeakMap(); let ear;
    Response.prototype.arrayBuffer = async function () { const data = await arrayBuffer.call(this); names.set(data, this.url.split("/").at(-1).replace(".mp3", "")); return data; };
    AudioContext.prototype.decodeAudioData = async function (data) { const file = names.get(data), buffer = await decode.call(this, data); names.set(buffer, file); return buffer; };
    AudioNode.prototype.connect = function (target, ...rest) {
      if (target instanceof AudioDestinationNode) { if (!ear) { ear = this.context.createAnalyser(); ear.fftSize = 1024; } connect.call(this, ear); }
      return connect.call(this, target, ...rest);
    };
    window.__starts = [];
    AudioBufferSourceNode.prototype.start = function (when = 0, offset = 0) {
      window.__starts.push({ file: names.get(this.buffer), loop: this.loop, film: film(), wait: Math.max(0, when - this.context.currentTime), offset });
      return start.call(this, when, offset);
    };
    window.__heard = []; const wave = new Float32Array(1024);
    const listen = () => { if (ear) { ear.getFloatTimeDomainData(wave); window.__heard.push([film(), Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length)]); } requestAnimationFrame(listen); };
    listen();
  });
  const loudest = (from, to) => page.evaluate(([a, b]) => Math.max(0, ...window.__heard.filter(([film]) => film >= a && film <= b).map(([, level]) => level)), [from, to]);
  const reach = (seconds) => page.waitForFunction((at) => Number(document.querySelector("[data-film-530]").dataset.filmSeconds) >= at, seconds, { timeout: 9000 });
  const starts = () => page.evaluate(() => window.__starts.splice(0));
  const parts = { 1: 0, 2: at("05a", 9), answered: at("08b", 16), unanswered: at("08b", 16), promise: at("14", 79.5) };
  const inStep = (list, where) => { for (const { file, film, wait, offset, loop } of list) if (!loop && file in parts) check(Math.abs(film + wait - parts[file] - offset) < .12, `${name}: ${where}: ${file}.mp3 is ${(film + wait - parts[file] - offset).toFixed(3)}s away from the picture`); };
  const toggle = page.locator("[data-530-sound]"), play = page.locator("[data-530-play]");
  const box = await toggle.boundingBox();
  check(box && box.width >= 44 && box.height >= 44 && box.x >= 0 && box.x + box.width <= viewport.width, `${name}: the sound button is small or cut`);
  await page.waitForTimeout(300);
  check(asked.length === 0, `${name}: sound is downloaded before the film is asked for`);

  await play.click(); await reach(at("01", 2));
  check(await toggle.getAttribute("aria-pressed") === "true" && await loudest(at("01", 1), at("01", 2)) > .02, `${name}: the first line is not heard`);
  inStep(await starts(), "opening");
  await toggle.click(); await page.waitForTimeout(250);
  const mutedAt = Number(await page.locator("[data-film-530]").getAttribute("data-film-seconds")); await reach(mutedAt + .5);
  check(await toggle.getAttribute("aria-pressed") === "false" && await loudest(mutedAt, mutedAt + .5) < .0005, `${name}: muting leaves sound behind`);
  await starts(); await toggle.click(); await page.waitForTimeout(300);
  const back = await starts();
  check(back.some(({ file }) => file === "1"), `${name}: the sound does not come back`); inStep(back, "after muting");

  await seek(page, at("05a", 8.6)); await page.waitForTimeout(250); await page.evaluate(() => { window.__heard = []; });
  await page.waitForTimeout(200); check(await loudest(0, duration) < .0005, `${name}: a paused film still sounds`);
  await starts(); await play.click(); await page.locator('[data-film-530-gate="1"]').waitFor(); await page.waitForTimeout(300);
  check((await starts()).some(({ loop, file }) => loop && file === "1"), `${name}: the phone stops ringing while it waits to be answered`);
  await page.evaluate(() => { window.__heard = []; }); await page.waitForTimeout(1600);
  const ring = await page.evaluate(() => window.__heard.map(([, level]) => level));
  check(Math.max(...ring) > .008 && Math.min(...ring) < Math.max(...ring) * .5, `${name}: the waiting phone does not ring and rest`);
  await page.locator('[data-film-530-gate="1"]').click(); await reach(at("05a", 9.5));
  const taken = await starts(); inStep(taken, "after answering");
  check(taken.some(({ file }) => file === "answered") && !taken.some(({ file }) => file === "unanswered"), `${name}: the viewer who answered hears the other line`);

  await seek(page, at("07", 34)); await starts(); await play.click(); await reach(at("08a", 14.6));
  const missed = await starts(); inStep(missed, "shot 8");
  check(missed.some(({ file }) => file === "unanswered") && !missed.some(({ file }) => file === "answered"), `${name}: the viewer who did not answer hears the other line`);
  // The strike in 07, then digital silence until «أهي.»; the first coffee drip comes later.
  const strike = await loudest(at("07", 34.2), at("07", 34.9)), hush = await loudest(at("01", 13.1), at("08a", 14)), there = await loudest(at("08a", 14.2), at("08a", 14.55));
  check(strike > .05 && hush < .0005 && there > .02, `${name}: shot 8 does not fall silent (${strike}, ${hush}, ${there})`);
  check(errors.length === 0, `${name} sound: browser errors: ${errors.join("; ")}`);
  await context.close();

  const deaf = await openPage(viewport);
  await deaf.context.route("**/media/film530/**", (route) => route.abort());
  await deaf.page.locator("[data-530-play]").click();
  await deaf.page.waitForFunction(() => Number(document.querySelector("[data-film-530]").dataset.filmSeconds) > .3, null, { timeout: 4000 }).catch(() => check(false, `${name}: the film does not run without its sound`));
  await deaf.context.close();
  console.log(`DONE ${name} sound: in step, rings while waiting, silent in shot 8, mutes, runs without it`);
}

async function checkViewport(viewport) {
    const { context, page, errors } = await openPage(viewport);
    const root = page.locator("[data-film-530]");
    await root.waitFor({ state: "attached", timeout: 5000 });
    const length = Number(await root.getAttribute("data-film-duration"));
    check(length === duration, `${viewport.name}: duration is ${length}, expected ${duration}`);
    check((await page.locator("[data-film-530-seek]").getAttribute("max")) === String(duration), `${viewport.name}: seek range is not ${duration} seconds`);
    check(at("14", 74) === 94.9, `${viewport.name}: the last shot starts at ${at("14", 74)}, expected 94.9`);
    check((await root.getAttribute("data-530-status")) === "ready", `${viewport.name}: film did not open at its pre-roll`);
    check((await root.getAttribute("data-530-shot")) === "01" && (await page.locator("[data-film-530-caption]").innerText()).trim() === "", `${viewport.name}: the film does not wait on a silent first shot`);
    check(await page.locator("[data-530-skip]").isEnabled() && await page.locator('a[href^="https://wa.me/"]').first().isVisible(), `${viewport.name}: skip and contact are not available from the first second`);
    await page.locator("[data-530-play]").click();
    for (const [from, to, who, copy, unanswered] of captions) {
      const state = await snapshot(page, from + 0.04);
      const expected = `${who}: «${unanswered ?? copy}»`;
      check(state.caption.includes(expected), `${viewport.name}: caption at ${from}s is incorrect: ${state.caption}`);
      const nearEnd = await snapshot(page, to - 0.04);
      check(nearEnd.caption.includes(expected), `${viewport.name}: caption ends before ${to}s: ${nearEnd.caption}`);
    }
    const sampleTimes = [
      at("01", .4), at("02", 5.2), at("02", 7.6), at("03", 10.4), at("04a", 0), at("04a", 2.29), at("04b", 2.31), at("05a", 5), at("05b", 9.6), at("05b", 10.1), at("05b", 10.2), at("05b", 10.29), at("05b", 10.31), at("05b", 10.85), at("08a", 13.5), at("08b", 14.8), at("08b", 15.5), at("08b", 15.6), at("08b", 15.69), at("08b", 15.71), at("08b", 16.2), at("10a", 21), at("10a", 21.4), at("10a", 22.2), at("10b", 23.9), at("11a", 26), at("11b", 28.2), at("12a", 33), at("12a", 33.4), at("12a", 35.8), at("06", 26), at("07", 30), at("07", 34), at("09", 45.6), at("12b", 64), at("13", 70.5), at("13", 72), at("14", 74), at("14", 76), at("14", 80), at("04c", 1.5), at("08c", 1), at("08d", 1), at("11c", 1), at("12c", 1),
    ];
    for (const second of sampleTimes) await snapshot(page, second);
    for (const second of [at("05b", 10.2), at("05b", 10.85), at("08b", 15.6), at("08b", 16.25), at("12a", 33.4), at("12a", 35.8)]) {
      const state = await snapshot(page, second);
      const sceneItems = [...state.paper, ...state.file, ...state.receiver, ...state.screen];
      check(sceneItems.every((item) => item.box[2] > 0 && item.box[3] > 0), `${viewport.name}: scene contact element missing at ${second}s`);
    }
    const startPaper = await snapshot(page, at("05b", 10.2));
    const paperBeforeContact = await snapshot(page, at("05b", 10.29));
    const paperAfterContact = await snapshot(page, at("05b", 10.31));
    const fileBeforeContact = await snapshot(page, at("05b", 10.1));
    const fileAtContact = await snapshot(page, at("05b", 10.3));
    const afterPaper = await snapshot(page, at("05b", 10.85));
    const secondPaper = await snapshot(page, at("08b", 15.6));
    const secondBeforeContact = await snapshot(page, at("08b", 15.69));
    const secondAfterContact = await snapshot(page, at("08b", 15.71));
    const secondAfter = await snapshot(page, at("08b", 16.25));
    check(JSON.stringify(startPaper.paper) === JSON.stringify(paperBeforeContact.paper), `${viewport.name}: paper starts moving before first file contact`);
    check(JSON.stringify(paperBeforeContact.paper) !== JSON.stringify(paperAfterContact.paper), `${viewport.name}: paper does not move after first file contact`);
    check(JSON.stringify(fileBeforeContact.file) !== JSON.stringify(fileAtContact.file), `${viewport.name}: file does not reach the paper at first contact`);
    check(JSON.stringify(startPaper.paper) !== JSON.stringify(afterPaper.paper), `${viewport.name}: first paper fall is not visible after contact`);
    check(JSON.stringify(secondPaper.paper) === JSON.stringify(secondBeforeContact.paper), `${viewport.name}: paper starts moving before second file contact`);
    check(JSON.stringify(secondBeforeContact.paper) !== JSON.stringify(secondAfterContact.paper), `${viewport.name}: paper does not move after second file contact`);
    check(JSON.stringify(secondPaper.paper) !== JSON.stringify(secondAfter.paper), `${viewport.name}: repeated paper fall is not visible after contact`);
    // The slip leaves the desk before the caller has finished her question.
    const atRest = await snapshot(page, at("05b", 9.6)), stillThere = await snapshot(page, at("05b", 10.25)), gone = await snapshot(page, at("05b", 11));
    check(JSON.stringify(atRest.paper) === JSON.stringify(stillThere.paper) && JSON.stringify(stillThere.paper) !== JSON.stringify(gone.paper), `${viewport.name}: the slip does not leave the desk between takes 10.25 and 11 of 05b`);
    const lastStart = await snapshot(page, at("12a", 33.4));
    const lastEnd = await snapshot(page, at("12a", 35.8));
    const rawScreen = (state) => state.screen.map(({ x, y, transform, style }) => ({ x, y, transform, style }));
    check(JSON.stringify(rawScreen(lastStart)) === JSON.stringify(rawScreen(lastEnd)), `${viewport.name}: screen/paper moves in shot 12`);
    const a = await snapshot(page, at("04a", 1)), b = await snapshot(page, at("10b", 24)), c = await snapshot(page, at("11a", 26.7));
    check(a.cameraKey === "nine" && b.cameraKey === "nine" && c.cameraKey === "nine", `${viewport.name}: 04a/10b/11a camera key mismatch (${a.cameraKey}/${b.cameraKey}/${c.cameraKey})`);
    const fifth = await snapshot(page, at("05b", 10.1)), twelfth = await snapshot(page, at("12a", 33.9));
    check(fifth.cameraKey === "desk" && twelfth.cameraKey === "desk", `${viewport.name}: 05/12 camera key mismatch`);
    check(fifth.camera === twelfth.camera, `${viewport.name}: 05/12 camera transforms differ`);
    check(JSON.stringify(fifth.file) === JSON.stringify(twelfth.file), `${viewport.name}: file position differs between 05 and 12 at equal elapsed time`);
    check(JSON.stringify(fifth.receiver) === JSON.stringify(twelfth.receiver), `${viewport.name}: receiver position differs between 05 and 12 at equal elapsed time`);
    // The lens follows the hand's clock, so 05a is compared with 12a at the same moment before the hand reaches the phone.
    const ringing = await snapshot(page, at("05a", 9.4)), again = await snapshot(page, at("12a", 33.2));
    check(ringing.cameraKey === "desk" && ringing.camera === again.camera, `${viewport.name}: 05a and 12a do not share the desk camera`);
    const office = await snapshot(page, at("06", 26)), after = await snapshot(page, at("12c", 1));
    check(office.cameraKey === "office" && after.cameraKey === "office", `${viewport.name}: 06/12c camera key mismatch (${office.cameraKey}/${after.cameraKey})`);
    check(office.camera === after.camera, `${viewport.name}: 06/12c camera transforms differ`);
    const opening = await snapshot(page, at("01", 1)), reveal = await snapshot(page, at("01", 13.2)), solved = await snapshot(page, at("12b", 64));
    check([opening, reveal, solved].every((state) => state.cameraKey === "reception"), `${viewport.name}: 01/08/12b camera key mismatch`);
    check(opening.camera === reveal.camera && opening.camera === solved.camera, `${viewport.name}: 01/08/12b camera transforms differ`);
    check(opening.story === "٥:٣٠" && (await snapshot(page, at("07", 30))).story === "٥:٢٩" && reveal.story === "٥:٣٠", `${viewport.name}: the three rooms do not meet at 5:30`);
    for (const [shot, take, story] of [
      ["04c", 1.5, "٤:٣٠"], ["05a", 5.5, "٤:٣١"], ["05b", 11, "٤:٣١"], ["08b", 15.5, "٤:٣١"], ["08b", 20, "٤:٣١"], ["08c", 1, "٤:٣١"], ["08d", 1, "٤:٣١"],
      ["09", 45.6, "٤:٣١"], ["12a", 34, "٤:٣١"], ["06", 26, "٥:٢٩"], ["12c", 1, "٥:٢٩"], ["11c", 0, "٩:٠٠"], ["11c", .4, "٩:٠٥"], ["11c", .72, "٩:١٠"],
    ]) {
      const state = await snapshot(page, at(shot, take));
      check(state.shot === shot && state.story === story, `${viewport.name}: ${shot} at take ${take} shows ${state.shot} ${state.story}, expected ${story}`);
    }
    check((await snapshot(page, 94.85)).shot === "13" && (await snapshot(page, 94.9)).shot === "14", `${viewport.name}: the last shot does not start at 94.9s`);
    const sent = async (take) => { await seek(page, at("12a", take)); return (await page.locator("[data-530-stage]").textContent()).includes("طلع واتبعت"); };
    check(!(await sent(35)) && await sent(37), `${viewport.name}: «طلع واتبعت» is not added to the list between takes 35 and 37 of 12a`);
    await seek(page, at("13", 72));
    const sites = await page.locator("[data-530-work]").evaluateAll((links) => links.map((link) => ({ href: link.href, box: link.getBoundingClientRect().toJSON() })));
    check(sites.length === 2 && sites[0].href.startsWith("https://caper-egypt.org") && sites[1].href.startsWith("https://www.waleedarafat.org"), `${viewport.name}: the two real sites are not linked in shot 13`);
    check(sites.every(({ box }) => box.width >= 44 && box.height >= 44 && box.left >= -1 && box.right <= viewport.width + 1), `${viewport.name}: a site link is too small or outside the frame`);
    for (const second of captions.slice(0, -3).map(([from]) => from + .04)) {
      const s = await snapshot(page, second);
      check(s.captionBox && s.captionBox[0] >= -1 && s.captionBox[1] >= -1 && s.captionBox[2] <= viewport.width + 1 && s.captionBox[3] <= viewport.height + 1,
        `${viewport.name}: caption box is clipped at ${second}s`);
    }
    const splitBefore = await snapshot(page, at("11a", 28.19)), splitAfter = await snapshot(page, at("11b", 28.6));
    check(splitAfter.panels.length === 3, `${viewport.name}: split view does not expose three panels (${splitAfter.panels.length})`);
    if (splitAfter.panels.length === 3) {
      const times = splitAfter.panels.map((item) => item.clock);
      check(times.every((value) => value && value === times[0]), `${viewport.name}: split screens did not change in the same frame (${times.join(",")})`);
      check(splitBefore.panels.length !== 3 || splitBefore.panels.some((item) => item.clock !== times[0]), `${viewport.name}: split screen clocks did not change after confirmation`);
    }
    const fallA = await snapshot(page, at("08b", 15.7)), fallB = await snapshot(page, at("08b", 15.95)), fallC = await snapshot(page, at("08b", 16.2));
    const reverseA = await snapshot(page, at("10a", 21.4)), reverseB = await snapshot(page, at("10a", 21.8)), reverseC = await snapshot(page, at("10a", 22.2));
    check(fallA.paper.length > 0 && reverseA.paper.length > 0, `${viewport.name}: paper path markers missing for reversal`);
    if (fallA.paper[0]?.x != null && reverseA.paper[0]?.x != null) {
      check(close(Number(fallA.paper[0].x), Number(reverseC.paper[0].x), 2) && close(Number(fallA.paper[0].y), Number(reverseC.paper[0].y), 2), `${viewport.name}: rewind end does not match fall start`);
      check(close(Number(fallB.paper[0].x), Number(reverseB.paper[0].x), 2) && close(Number(fallB.paper[0].y), Number(reverseB.paper[0].y), 2), `${viewport.name}: paper rewind diverges from fall path midpoint`);
      check(close(Number(fallC.paper[0].x), Number(reverseA.paper[0].x), 2) && close(Number(fallC.paper[0].y), Number(reverseA.paper[0].y), 2), `${viewport.name}: rewind start does not match fall end`);
    }
    check(errors.length === 0, `${viewport.name}: browser errors: ${errors.join("; ")}`);
    console.log(`PASS ${viewport.name} ${viewport.width}x${viewport.height}: ${duration}s, ${captions.length} caption checks, scene snapshots`);
    await context.close();
}

// Every gate, its automatic release, both branches of shot 8, and the press-and-hold rewind.
async function gates() {
  // Every gate is checked with its visible, keyboard accessible button and a six second automatic release.
  const timeoutChecks = [
    { gate: 1, second: at("05a", 9), fixed: 26.2, label: "رد على التليفون" },
    { gate: 2, second: at("10a", 21.4), fixed: 61.15, label: "اضغط مطوّل ورجّع الوقت" },
    { gate: 3, second: at("11a", 28), fixed: 67.75, label: "أكّد الميعاد" },
  ];
  await Promise.all(timeoutChecks.map(async ({ gate, second, fixed, label }) => {
    const { context, page, errors } = await openPage(viewports[1]);
    await page.locator("[data-530-play]").click();
    await seek(page, second);
    const button = page.locator(`[data-film-530-gate="${gate}"]`);
    await button.waitFor({ state: "visible", timeout: 1800 });
    const box = await button.boundingBox();
    check(second === fixed && Number(await button.getAttribute("data-gate-time")) === fixed, `gate ${gate}: it is not at ${fixed}s`);
    check((await button.innerText()).includes(label), `gate ${gate}: label mismatch`);
    check(box && box.height >= 44, `gate ${gate}: button height below 44px`);
    check(await button.getAttribute("type") === "button", `gate ${gate}: control is not a button`);
    await page.locator("[data-530-play]").click();
    await page.waitForFunction(() => document.querySelector("[data-film-530]")?.getAttribute("data-530-status") === "waiting", null, { timeout: 1000 });
    await page.waitForFunction(() => !document.querySelector("[data-film-530-gate]"), null, { timeout: 7200 });
    if (gate === 1) {
      await seek(page, at("08b", 16.34));
      const fallback = await page.locator("[data-film-530-caption]").innerText();
      check(fallback.includes("وقعت والاستقبال بيرد"), "gate 1 timeout: first unanswered caption is incorrect");
      await seek(page, at("08b", 17.8));
      check((await page.locator("[data-film-530-caption]").innerText()).includes("وأي حد مكانه كان هيرد"), "gate 1 timeout: second unanswered caption is incorrect");
    }
    check(errors.length === 0, `gate ${gate} timeout: browser errors: ${errors.join("; ")}`);
    await context.close();
  }));

  // The answered branch keeps the original two captions in shot 8.
  {
    const { context, page, errors } = await openPage(viewports[1]);
    await page.locator("[data-530-play]").click(); await seek(page, at("05a", 9));
    await page.locator('[data-film-530-gate="1"]').click();
    await page.waitForFunction((second) => Number(document.querySelector("[data-film-530]")?.getAttribute("data-film-seconds")) >= second, at("08b", 16.34), { timeout: (at("08b", 16.34) - at("05a", 9)) * 1000 + 2200 });
    const answeredCaption = await page.locator("[data-film-530-caption]").innerText();
    check(answeredCaption.includes("وقعت وإنت بترد"), `gate 1 answered: first original caption is incorrect (${answeredCaption})`);
    await page.waitForFunction((second) => Number(document.querySelector("[data-film-530]")?.getAttribute("data-film-seconds")) >= second, at("08b", 17.8), { timeout: 1800 });
    const secondAnsweredCaption = await page.locator("[data-film-530-caption]").innerText();
    check(secondAnsweredCaption.includes("وأي حد مكانك كان هيرد"), `gate 1 answered: second original caption is incorrect (${secondAnsweredCaption})`);
    check(errors.length === 0, `gate 1 answered: browser errors: ${errors.join("; ")}`);
    await context.close();
  }

  // Mouse, touch, and Enter activation; gate 2 also exercises the press-and-hold rewind.
  // One gate at a time: every open film gets its own painter ready, and nine at once starve each other as no visitor's page would.
  for (const { gate, second } of timeoutChecks) await Promise.all([
    ["mouse", viewports[0], "click"], ["touch", viewports[1], "tap"], ["Enter", viewports[2], "enter"],
  ].map(async ([name, viewport, method]) => {
    const { context, page, errors } = await openPage(viewport);
    await page.locator("[data-530-play]").click(); await seek(page, second);
    const button = page.locator(`[data-film-530-gate="${gate}"]`); await button.waitFor({ state: "visible", timeout: 1600 });
    if (gate === 3 && method === "click") {
      await page.evaluate(([from, to, end]) => {
        window.__film530PanelFrames = [];
        const sample = () => {
          const root = document.querySelector("[data-film-530]");
          const second = Number(root?.getAttribute("data-film-seconds"));
          const nodes = [...document.querySelectorAll("[data-530-panel]")];
          if (second >= from && second <= to && nodes.length) window.__film530PanelFrames.push({
            second,
            clocks: nodes.map((node) => node.getAttribute("data-clock")),
            statuses: nodes.map((node) => node.getAttribute("data-status")),
          });
          if (second < end) requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      }, [at("11a", 28.15), at("11b", 28.75), at("11b", 28.8)]);
    }
    if (method === "tap") { const box = await button.boundingBox(); await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); }
    else if (method === "enter") { await button.focus(); await page.keyboard.press("Enter"); }
    else await button.click();
    await page.waitForFunction(() => document.querySelector("[data-film-530]")?.getAttribute("data-530-status") === "playing", null, { timeout: 1200 });
    if (gate === 3 && method === "click") {
      await page.waitForFunction((second) => Number(document.querySelector("[data-film-530]")?.getAttribute("data-film-seconds")) >= second, at("11b", 28.7), { timeout: 1200 });
      const frames = await page.evaluate(() => window.__film530PanelFrames ?? []);
      check(frames.length > 0 && frames.every(({ clocks }) => clocks.length === 3 && clocks.every(Boolean)), "gate 3: three split clocks did not appear together in rendered frames");
      check(frames.length > 0 && frames.every(({ statuses }) => statuses.length === 3 && statuses.every(Boolean)), "gate 3: all three status updates did not appear together in rendered frames");
      const firstSplit = frames[0]?.statuses ?? [];
      check(firstSplit.length === 3 && new Set(firstSplit).size === 3, `gate 3: expected three distinct statuses in the first split frame (${firstSplit.join(",")})`);
      check(frames.some(({ clocks }) => clocks.every((clock) => clock === "٩:٠٠")), "gate 3: split clocks did not converge to 9:00 together");
    }
    check(errors.length === 0, `gate ${gate} ${name}: browser errors: ${errors.join("; ")}`);
    await context.close();
  }));

  const hold = await openPage(viewports[0]);
  await hold.page.locator("[data-530-play]").click(); await seek(hold.page, at("10a", 21.4));
  const rewind = hold.page.locator('[data-film-530-gate="2"]'); await rewind.waitFor({ state: "visible", timeout: 1600 });
  const rewindBox = await rewind.boundingBox();
  await hold.page.mouse.move(rewindBox.x + rewindBox.width / 2, rewindBox.y + rewindBox.height / 2);
  await hold.page.mouse.down();
  await hold.page.waitForFunction((second) => Number(document.querySelector("[data-film-530]")?.getAttribute("data-film-seconds")) > second, at("10a", 21.65), { timeout: 1200 });
  await hold.page.mouse.up();
  await hold.page.waitForFunction(() => document.querySelector("[data-film-530]")?.getAttribute("data-530-status") === "paused", null, { timeout: 1000 });
  const midRelease = Number(await hold.page.locator("[data-film-530]").getAttribute("data-film-seconds"));
  check(midRelease > at("10a", 21.5) && midRelease < at("10a", 22.2), `gate 2: release did not pause mid-rewind (${midRelease})`);
  await hold.context.close();

}

async function size() {
  // Verify lazy loading: the new film's code must not ship on the normal page.
  const normal = await openPage(viewports[0], { url: new URL("/ar/", base).href });
  check(await normal.page.locator("[data-film-530]").count() === 0, "film UI loaded without ?film=530");
  const normalScripts = await normal.page.evaluate(() => performance.getEntriesByType("resource").filter((entry) => entry.initiatorType === "script").map((entry) => entry.name));
  await normal.context.close();

  const full = await openPage(viewports[0]);
  await full.page.locator("[data-film-530]").waitFor(); await full.page.waitForTimeout(1500); // Let the pictures finish.
  const loaded = await full.page.evaluate(() => {
    const resources = performance.getEntriesByType("resource").filter((entry) => !entry.name.startsWith("data:"));
    const entries = resources.filter((entry) => entry.initiatorType === "script" || /\.js(?:\?|$)/.test(entry.name));
    return {
      scripts: entries.map((entry) => entry.name), names: resources.map((entry) => entry.name),
      bytes: resources.reduce((sum, entry) => sum + (entry.transferSize || entry.encodedBodySize || entry.decodedBodySize || 0), 0),
    };
  });
  const filmOnlyScripts = loaded.scripts.filter((name) => !normalScripts.includes(name));
  check(filmOnlyScripts.length > 0, "film route did not load any lazy film module chunks");
  check(filmOnlyScripts.every((name) => !normalScripts.includes(name)), "film-only script chunk loaded on the normal page");
  check(!loaded.names.some((name) => /pixel-(?:classic|motion|play)/.test(name)), "the film page downloads artwork that belongs to the desktop");
  const filmBytes = loaded.bytes;
  check(filmBytes < 1_500_000, `first film-page resource load is ${(filmBytes / 1_000_000).toFixed(3)} MB (target <1.500 MB)`);
  console.log(`ASSETS first film page: ${filmBytes} transferred bytes (${(filmBytes / 1_000_000).toFixed(3)} MB); limit 1500000 bytes`);
  await full.context.close();
}

const parts = {
  scenes: async () => {
    await Promise.all(viewports.slice(0, 2).map(checkViewport));
    await Promise.all(viewports.slice(2).map(checkViewport));
  },
  answers: async () => {
    await Promise.all(viewports.map(lastPaper));
    await Promise.all(viewports.map(contact));
  },
  sound: () => Promise.all(viewports.slice(0, 2).map(sound)),
  gates,
  size,
};

try {
  for (const run of part ? [parts[part]] : Object.values(parts)) await run();
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(`FAIL ${failures.length} film-530 blocker(s)`);
  for (const failure of failures.slice(0, 45)) console.error(`- ${failure}`);
  if (failures.length > 45) console.error(`… ${failures.length - 45} more`);
  process.exitCode = 1;
} else console.log("PASS film-530 interaction and viewport checks");
