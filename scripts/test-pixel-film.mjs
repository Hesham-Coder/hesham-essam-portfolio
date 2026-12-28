// Start the app at port 8406, then run: node scripts/test-pixel-film.mjs [URL]
// Deterministically seeks every half-second and checks transformed on-screen footprints.
import { chromium } from "playwright-core";

const url = process.argv[2] ?? "http://127.0.0.1:8406/ar/?film=draft";
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
const viewports = [
  { width: 1366, height: 768, name: "desktop" },
  { width: 1024, height: 768, name: "laptop" },
  { width: 820, height: 780, name: "tablet" },
  { width: 390, height: 780, name: "phone", mobile: true, touch: true },
  { width: 667, height: 375, name: "landscape", mobile: true, touch: true },
];
const failures = [];
const reported = new Set();
const contactMoments = [
  ["catchPaper", 2], ["releasePaper", 5.65], ["ring", 8.4], ["drawerArrival", 20.7],
  ["drawerLook", 21.8], ["liftPaper", 24.9], ["digitize", 29.5], ["send", 34.55],
  ["receive", 38.65], ["confirm", 41.25], ["confirmedOnPhone", 43.35],
  ["appointmentAlert", 46.8], ["appointmentPoint", 48.05], ["managerSeat", 51],
  ["managerOwner", 55.5], ["signClinic", 58.2], ["signCenter", 60], ["signLab", 62],
  ["signCompany", 64], ["centerPoint", 66.2], ["caperHeart", 69.8], ["caperPoint", 72.2], ["farewell", 77.85],
];

function overlap(a, b, pad = 0) {
  return a.left < b.right - pad && a.right > b.left + pad && a.top < b.bottom - pad && a.bottom > b.top + pad;
}

async function inspectAt(page, seconds) {
  const soughtSeconds = Math.round(seconds * 100) / 100;
  await page.locator("[data-film-seek]").evaluate((input, value) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, String(value));
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }, soughtSeconds);
  await page.waitForFunction((value) => Number(document.querySelector("[data-film-draft]")?.getAttribute("data-film-seconds")) === value, soughtSeconds);
  return page.evaluate(async ({ seconds }) => {
    const rect = (node) => {
      const r = node.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
    };
    const visible = (node) => {
      if (!node || node.getClientRects().length === 0) return false;
      for (let current = node; current instanceof HTMLElement || current instanceof SVGElement; current = current.parentElement) {
        const style = getComputedStyle(current);
        if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) < .08) return false;
      }
      return true;
    };
    const actorNode = document.querySelector("[data-film-pixel]");
    const actor = rect(actorNode);
    const viewportBox = rect(document.querySelector("[data-film-viewport]"));
    const camera = document.querySelector("[data-film-camera]");
    const scale = Number(camera.dataset.filmScale);
    const world = document.querySelector("[data-film-world]");
    const cardNode = document.querySelector('[data-world-part="heroCard"]');
    const cardOpacity = Number(getComputedStyle(cardNode).opacity);
    const card = cardOpacity > .08 ? rect(cardNode) : null;
    const texts = [];
    const walker = document.createTreeWalker(world, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const textNode = walker.currentNode;
      if (!textNode.textContent.trim() || !visible(textNode.parentElement) || textNode.parentElement.closest('[data-world-part="heroCard"]')) continue;
      const range = document.createRange();
      range.selectNodeContents(textNode);
      for (const r of range.getClientRects()) if (r.width > 0 && r.height > 0) texts.push({ text: textNode.textContent.trim().slice(0, 36), left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    }
    const sprite = actorNode.querySelector("[data-sheet][data-frame]");
    const spriteStyle = getComputedStyle(sprite);
    const imageUrl = spriteStyle.backgroundImage.match(/^url\([\"']?(.*?)[\"']?\)$/)?.[1];
    let spriteTextHit = null;
    if (imageUrl && sprite) {
      window.__filmSpriteAlphaCache ??= new Map();
      let cached = window.__filmSpriteAlphaCache.get(imageUrl);
      if (!cached) {
        const image = new Image();
        image.src = imageUrl;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        context.drawImage(image, 0, 0);
        cached = { width: canvas.width, height: canvas.height, alpha: context.getImageData(0, 0, canvas.width, canvas.height).data };
        window.__filmSpriteAlphaCache.set(imageUrl, cached);
      }
      const sr = rect(sprite);
      const parseSize = (value, basis, natural) => value.endsWith("%") ? basis * Number.parseFloat(value) / 100 : value === "auto" ? natural : Number.parseFloat(value);
      const parseOffset = (value, room) => value.endsWith("%") ? room * Number.parseFloat(value) / 100 : Number.parseFloat(value) || 0;
      const size = spriteStyle.backgroundSize.split(" ");
      const pos = spriteStyle.backgroundPosition.split(" ");
      const bw = parseSize(size[0], sr.width, cached.width), bh = parseSize(size[1] ?? size[0], sr.height, cached.height);
      const ox = parseOffset(pos[0] ?? "0%", sr.width - bw), oy = parseOffset(pos[1] ?? "0%", sr.height - bh);
      const facing = actorNode.getAttribute("data-film-facing") === "-1";
      const hits = texts.map((t) => {
        const left = Math.max(t.left, sr.left), right = Math.min(t.right, sr.right);
        const top = Math.max(t.top, sr.top), bottom = Math.min(t.bottom, sr.bottom);
        if (right <= left || bottom <= top) return { text: t.text, coverage: 0, opaque: 0, samples: 0 };
        let opaque = 0, samples = 0;
        for (let y = top + 1.5; y < bottom; y += 3) for (let x = left + 1.5; x < right; x += 3) {
          const localX = facing ? sr.right - x : x - sr.left;
          const ix = Math.floor((localX - ox) * cached.width / bw);
          const iy = Math.floor(((y - sr.top) - oy) * cached.height / bh);
          samples++;
          if (ix >= 0 && iy >= 0 && ix < cached.width && iy < cached.height && cached.alpha[(iy * cached.width + ix) * 4 + 3] >= 96) opaque++;
        }
        return { text: t.text, coverage: samples ? opaque / samples : 0, opaque, samples };
      });
      spriteTextHit = hits.find((h) => h.coverage >= .18 && h.opaque >= 8 && h.samples >= 24) ?? null;
    }
    const proof = ["cancer-center", "caper-egypt"].flatMap((name) => {
      const node = world.querySelector(`[data-world-part="${name}"]`);
      return node && Number(getComputedStyle(node).opacity) > .08 ? [{ name, rect: rect(node) }] : [];
    });
    const managerNode = world.querySelector('[data-world-part="managerPhone"]');
    const manager = Number(getComputedStyle(managerNode).opacity) > .08 ? rect(managerNode) : null;
    const worldOpacities = Object.fromEntries(["clutter", "tidyDesk", "patientBooking", "patientSent", "receptionWaiting", "receptionConfirmed", "signClinic", "signCenter", "signLab", "signCompany"].map((name) => {
      const node = world.querySelector(`[data-world-part="${name}"]`);
      return [name, node ? Number(getComputedStyle(node).opacity) : null];
    }));
    const contacts = [...world.querySelectorAll("[data-film-contact]")].map((node) => ({
      name: node.getAttribute("data-film-contact"),
      time: Number(node.getAttribute("data-film-contact-time")),
      x: Number(node.getAttribute("data-film-contact-x")),
      y: Number(node.getAttribute("data-film-contact-y")),
      rect: rect(node),
    }));
    const clippedByOverflow = (node, bounds) => {
      for (let p = node.parentElement; p; p = p.parentElement) {
        const style = getComputedStyle(p);
        if (!/(hidden|clip|scroll|auto)/.test(`${style.overflow} ${style.overflowX} ${style.overflowY}`)) continue;
        const r = rect(p);
        if (bounds.left < r.left - 1 || bounds.right > r.right + 1 || bounds.top < r.top - 1 || bounds.bottom > r.bottom + 1) return true;
      }
      return false;
    };
    return {
      seconds, scale, actor, card, manager, viewportBox, texts, proof, contacts, spriteTextHit, worldOpacities,
      actorOpacity: Number(getComputedStyle(actorNode).opacity),
      actorClipped: clippedByOverflow(actorNode, actor),
      actorAboveSafeArea: actor.top < viewportBox.top + 11,
      actorOutsideViewport: actor.left < viewportBox.left - 1 || actor.right > viewportBox.right + 1 || actor.top < viewportBox.top - 1 || actor.bottom > viewportBox.bottom + 1,
      cardOpacity,
      cardOutsideViewport: card && (card.left < viewportBox.left - 1 || card.right > viewportBox.right + 1 || card.top < viewportBox.top - 1 || card.bottom > viewportBox.bottom + 1),
      cardGone: cardOpacity < .02,
      captionVisible: visible(document.querySelector("[data-film-caption]")),
      duration: Number(document.querySelector("[data-film-seek]").max),
    };
  }, { seconds });
}

try {
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, isMobile: Boolean(viewport.mobile), hasTouch: Boolean(viewport.touch) });
    const page = await context.newPage();
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.goto(url, { waitUntil: "load" });
    await page.locator("[data-film-pixel]").waitFor();
    const liveCaption = page.locator('[aria-live="polite"][aria-atomic="true"]');
    if ((await liveCaption.textContent()) !== "") failures.push(`${viewport.name}: live caption starts before playback`);
    const duration = Number(await page.locator("[data-film-seek]").getAttribute("max"));
    const samples = [];
    const zoomSummary = { ratio: 0, at: "" };
    const minimumActor = { width: Infinity, height: Infinity, at: "" };
    for (let i = 0; i <= Math.ceil(duration * 2); i++) {
      const seconds = Math.min(i / 2, duration);
      const s = await inspectAt(page, seconds);
      samples.push(s);
      if (s.actor.width < minimumActor.width) {
        minimumActor.width = s.actor.width;
        minimumActor.height = s.actor.height;
        minimumActor.at = seconds.toFixed(1);
      }
      const report = (condition, message) => {
        const key = `${viewport.name}:${message}`;
        if (condition && !reported.has(key)) {
          reported.add(key);
          failures.push(`${viewport.name} ${seconds.toFixed(1)}s: ${message}`);
        }
      };
      report(!Number.isFinite(s.scale), `camera scale is invalid (${s.scale})`);
      report(s.actorOpacity < .98, `actor opacity ${s.actorOpacity}`);
      report(s.actor.width <= 0 || s.actor.height <= 0, "actor has no visible footprint");
      report(s.actorAboveSafeArea, "actor enters top safe area");
      report(s.actorOutsideViewport || s.actorClipped, "actor footprint clips at viewport/overflow boundary");
      if (s.spriteTextHit) report(true, `opaque Pixel sprite covers readable text “${s.spriteTextHit.text}” (${s.spriteTextHit.opaque}/${s.spriteTextHit.samples} opaque samples, ${(s.spriteTextHit.coverage * 100).toFixed(0)}%)`);
      // Actors may touch scene objects. Visible copy remains protected below.
      if (s.card && s.cardOpacity > .08) {
        report(s.cardOutsideViewport, "visible booking card is clipped by viewport");
        for (const text of s.texts) report(overlap(s.card, text, 1), `card overlaps visible text “${text.text}”`);
      }
      if (seconds >= 50 && seconds <= 56.5) {
        report(!s.manager, "manager phone missing during 50–56.5s scene");
        if (s.manager) {
          report(s.manager.left < s.viewportBox.left || s.manager.right > s.viewportBox.right || s.manager.top < s.viewportBox.top || s.manager.bottom > s.viewportBox.bottom, "manager phone is not fully visible");
        }
      }
      if (seconds >= 65 && seconds < 69) report(!s.proof.some(({ name }) => name === "cancer-center"), "cancer-center proof is not visible during its section");
      if (seconds >= 69 && seconds < 74) report(!s.proof.some(({ name }) => name === "caper-egypt"), "CAPER Egypt proof is not visible during its section");
      if (seconds < 77.85) report(!s.captionVisible, "caption is not visible before farewell");
      if (seconds >= 44) report(!s.cardGone, "booking card remains visible after confirmation");
    }
    for (const [name, seconds] of contactMoments) {
      const contact = await inspectAt(page, seconds);
      const marker = await page.evaluate(() => {
        const root = document.querySelector("[data-film-draft]");
        return root ? {
          name: root.getAttribute("data-film-contact"),
          time: Number(root.getAttribute("data-film-contact-time")),
          x: Number(root.getAttribute("data-film-contact-x")),
          y: Number(root.getAttribute("data-film-contact-y")),
          handX: Number(root.getAttribute("data-film-hand-x")),
          handY: Number(root.getAttribute("data-film-hand-y")),
        } : null;
      });
      if (marker?.name !== name || marker.time !== seconds) failures.push(`${viewport.name} ${seconds}s: expected ${name} contact marker, got ${marker?.name ?? "none"} at ${marker?.time}`);
      if (!Number.isFinite(marker?.x) || !Number.isFinite(marker?.y)) failures.push(`${viewport.name} ${seconds}s: ${name} contact point is missing`);
      const handTargets = new Map([["send", 3], ["confirm", 3], ["signClinic", 3], ["signCenter", 3], ["signLab", 3], ["signCompany", 3], ["centerPoint", 3], ["caperHeart", 3], ["caperPoint", 3]]);
      if (handTargets.has(name)) {
        const distance = Math.hypot(marker.handX - marker.x, marker.handY - marker.y);
        if (!Number.isFinite(distance) || distance > handTargets.get(name)) failures.push(`${viewport.name} ${seconds}s: ${name} hand is ${distance.toFixed(1)}px from its contact point (limit ${handTargets.get(name)}px)`);
      }
      if (contact.actorOutsideViewport || contact.actorClipped) failures.push(`${viewport.name} ${seconds}s: ${name} contact clips actor`);
    }
    const opacityTransitions = [
      { name: "digitize", at: 29.5, before: ["clutter", 1], after: ["clutter", 0], also: ["tidyDesk", 1], delta: 1.35 },
      { name: "send", at: 34.55, before: ["patientBooking", 1], after: ["patientBooking", 0], also: ["patientSent", 1], delta: .55 },
      { name: "confirm", at: 41.25, before: ["receptionWaiting", 1], after: ["receptionWaiting", 0], also: ["receptionConfirmed", 1], delta: .55 },
      ...[["signClinic",58.2],["signCenter",60],["signLab",62],["signCompany",64]].map(([name, at]) => ({ name, at, before: [name, 0], after: [name, 1], delta: .1 })),
    ];
    for (const transition of opacityTransitions) {
      const before = await inspectAt(page, Math.max(0, transition.at - .15));
      const after = await inspectAt(page, transition.at + transition.delta);
      const [beforeName, beforeValue] = transition.before;
      const [afterName, afterValue] = transition.after;
      if (Math.abs(before.worldOpacities[beforeName] - beforeValue) > .12) failures.push(`${viewport.name} ${transition.at}s: ${transition.name} ${beforeName} opacity before contact is ${before.worldOpacities[beforeName]}`);
      if (Math.abs(after.worldOpacities[afterName] - afterValue) > .12) failures.push(`${viewport.name} ${transition.at}s: ${transition.name} ${afterName} opacity after contact is ${after.worldOpacities[afterName]}`);
      if (transition.also && Math.abs(after.worldOpacities[transition.also[0]] - transition.also[1]) > .12) failures.push(`${viewport.name} ${transition.at}s: ${transition.name} result ${transition.also[0]} opacity is ${after.worldOpacities[transition.also[0]]}`);
    }
    console.log(`CONTACTS ${viewport.name}: ${contactMoments.length} named contact moments checked`);
    // Check the specified rolling two-second zoom window using every consecutive deterministic sample.
    for (let i = 4; i < samples.length; i++) {
      const window = samples.slice(i - 4, i + 1);
      reportZoom(window, viewport.name, failures, zoomSummary);
    }
    console.log(`ZOOM ${viewport.name}: max rolling ratio ${zoomSummary.ratio.toFixed(3)} at ${zoomSummary.at}s (limit 2)`);
    console.log(`MIN ACTOR ${viewport.name}: ${minimumActor.width.toFixed(1)}×${minimumActor.height.toFixed(1)} CSS px at ${minimumActor.at}s`);
    const minimumWidth = viewport.name === "landscape" ? 35 : 60;
    if (minimumActor.width < minimumWidth) failures.push(`${viewport.name}: minimum visible actor width ${minimumActor.width.toFixed(1)} CSS px at ${minimumActor.at}s is below ${minimumWidth}px`);
    await page.locator("[data-film-seek]").evaluate((input) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, input.max);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await page.locator("[data-film-actions], .actions").waitFor({ timeout: 2000 }).catch(() => {});
    const actionCount = await page.locator("[data-film-actions] a[href]").count();
    if (actionCount < 2) failures.push(`${viewport.name}: final CTA links missing after seek to end`);
    const play = page.locator("[data-film-play]");
    if (await play.count()) {
      await play.click();
      if (await page.locator("[data-film-playing='true']").count() !== 1) failures.push(`${viewport.name}: play/replay control did not start playback`);
      const firstCaption = await page.locator("[data-film-caption]").textContent();
      await liveCaption.filter({ hasText: firstCaption }).waitFor({ state: "attached", timeout: 2000 });
      await play.click();
      if (await page.locator("[data-film-playing='false']").count() !== 1) failures.push(`${viewport.name}: pause control did not pause playback`);
    }
    if (await page.locator("[data-film-skip]").count()) {
      await page.locator("[data-film-skip]").click();
      if (await page.locator("[data-film-playing='false']").count() !== 1) failures.push(`${viewport.name}: skip did not land on paused end state`);
    }
    if (pageErrors.length) failures.push(`${viewport.name}: page errors: ${pageErrors.join("; ")}`);
    console.log(`SAMPLED ${viewport.name}: ${samples.length} half-second states; ${duration}s`);
    await context.close();
  }

  const reducedContext = await browser.newContext({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  const reducedPage = await reducedContext.newPage();
  const reducedErrors = [];
  reducedPage.on("pageerror", (error) => reducedErrors.push(error.message));
  await reducedPage.goto(url, { waitUntil: "load" });
  await reducedPage.locator("[data-film-pixel]").waitFor();
  const reducedFlag = await reducedPage.locator("[data-film-draft]").getAttribute("data-film-reduced");
  if (reducedFlag !== "true") failures.push("reduced-motion phone: reduced mode was not detected");
  const reducedSeek = async (value) => {
    await reducedPage.locator("[data-film-seek]").evaluate((input, seconds) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, String(seconds));
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }, value);
    await reducedPage.waitForFunction((seconds) => Number(document.querySelector("[data-film-draft]")?.getAttribute("data-film-seconds")) === seconds, value);
  };
  const reducedFrame = () => reducedPage.evaluate(() => ({
    actor: document.querySelector("[data-film-pixel]")?.style.transform,
    svg: document.querySelector("[data-film-pixel]")?.querySelector("svg")?.outerHTML,
    camera: document.querySelector("[data-film-camera]")?.style.transform,
  }));
  await reducedSeek(30);
  const reducedBefore = await reducedFrame();
  await reducedSeek(30.5);
  const reducedAfter = await reducedFrame();
  if (JSON.stringify(reducedBefore) !== JSON.stringify(reducedAfter)) failures.push("reduced-motion phone: actor or camera animated between still frames");
  await reducedPage.locator("[data-film-play]").click();
  await reducedPage.locator("[data-film-pixel]").click();
  if (await reducedPage.locator("[data-film-playing='true']").count() !== 1) failures.push("reduced-motion phone: tapping Pixel paused playback");
  const mute = reducedPage.locator("[data-film-mute]");
  await mute.click();
  if (await reducedPage.locator("[data-film-muted='true']").count() !== 1 || await mute.getAttribute("aria-pressed") !== "true") failures.push("reduced-motion phone: mute control did not enter muted state");
  if (await reducedPage.locator("[data-film-playing='true']").count() !== 1) failures.push("reduced-motion phone: mute control paused playback");
  await mute.click();
  if (await reducedPage.locator("[data-film-muted='false']").count() !== 1 || await mute.getAttribute("aria-pressed") !== "false") failures.push("reduced-motion phone: mute control did not restore unmuted state");
  if (reducedErrors.length) failures.push(`reduced-motion phone: page errors: ${reducedErrors.join("; ")}`);
  console.log(`INTERACTIONS reduced-motion: ${reducedFlag === "true" ? "detected" : "missing"}; static frame, tap, mute checked`);
  await reducedContext.close();
} finally {
  await browser.close();
}

function reportZoom(window, name, failures, summary) {
  const zooms = window.map((s) => s.scale).filter(Number.isFinite);
  const ratio = zooms.length ? Math.max(...zooms) / Math.min(...zooms) : Infinity;
  if (ratio > summary.ratio) {
    summary.ratio = ratio;
    summary.at = `${window[0].seconds.toFixed(1)}–${window.at(-1).seconds.toFixed(1)}`;
  }
  if (ratio > 2.001) failures.push(`${name} ${window[0].seconds.toFixed(1)}–${window.at(-1).seconds.toFixed(1)}s: rolling camera scale ratio ${ratio.toFixed(3)} exceeds 2`);
}

if (failures.length) {
  console.error(`FAIL: ${failures.length} film blocker(s)`);
  for (const failure of failures.slice(0, 40)) console.error(`- ${failure}`);
  if (failures.length > 40) console.error(`... ${failures.length - 40} more`);
  process.exitCode = 1;
} else console.log("PASS: pixel film spatial and interaction blockers");
