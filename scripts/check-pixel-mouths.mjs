// Usage: node scripts/check-pixel-mouths.mjs <output-directory> [poses]
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const animatedPoses = {
  climb: { name: "climb", columns: [100, 0], rows: [100, 100] },
  walk: { name: "stride", columns: [0, 50, 100, 0, 50, 100], rows: [0, 0, 0, 50, 50, 50] },
  leap: { name: "strip", columns: [0, 100 / 3, 200 / 3, 100], rows: Array(4).fill(100 / 3) },
  balance: { name: "strip", columns: [0, 100 / 3, 200 / 3, 100], rows: Array(4).fill(100) },
  push: { name: "strip", columns: [0, 100 / 3, 200 / 3, 100], rows: Array(4).fill(0) },
};
const stationaryCels = {
  talk: [0, 0],
  wave: [0, 0],
  watch: [50, 0],
  wink: [100, 0],
  peek: [100, 0],
  fly: [0, 50],
  think: [50, 50],
  sit: [100, 50],
  cheer: [0, 100],
  point: [0, 100],
  tea: [0, 50],
  cool: [50, 0],
  net: [0, 0],
  startled: [200 / 3, 100 / 3],
  suspicious: [100 / 3, 100 / 3],
  sneak: [0, 100 / 3],
  surrender: [100, 100 / 3],
};
const sequences = {
  ...animatedPoses,
  ...Object.fromEntries(Object.entries(stationaryCels).map(([pose, [column, row]]) => [
    pose, { name: null, columns: [column], rows: [row] },
  ])),
};
const shapes = [
  { name: "closed", voice: 0 },
  { name: "round", voice: 0.42 },
  { name: "open", voice: 1 },
];
const [, , output, poseOption = "climb"] = process.argv;
assert(output, "Usage: node scripts/check-pixel-mouths.mjs <output-directory> [poses]");
const poses = poseOption.split(",").map((pose) => pose.trim());
assert(poses.every((pose) => Object.hasOwn(sequences, pose)), `Unknown pose in "${poseOption}"`);
const outDir = path.resolve(output);
mkdirSync(outDir, { recursive: true });

const componentDir = fileURLToPath(new URL("../src/components/idea-os/", import.meta.url));
const css = readFileSync(path.join(componentDir, "PixelCharacter.module.css"), "utf8")
  .replace(/:global\(([^)]+)\)/g, "$1");
const require = createRequire(import.meta.url);
function loadComponentModule(filename, requireDependency) {
  const source = readFileSync(path.join(componentDir, filename), "utf8");
  const compiled = ts.transpileModule(source, {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const componentModule = { exports: {} };
  new Function("require", "module", "exports", compiled)(
    requireDependency, componentModule, componentModule.exports,
  );
  return componentModule.exports;
}
const speechMarks = loadComponentModule("speech-marks.ts", require);
function requireComponentDependency(id) {
  if (id === "./PixelCharacter.module.css") {
    return { default: new Proxy({}, { get: (_, key) => String(key) }) };
  }
  if (id === "@/lib/site") return { withBase: (value) => value };
  if (id === "./speech-marks") return speechMarks;
  return require(id);
}
const { PixelCharacter } = loadComponentModule("PixelCharacter.tsx", requireComponentDependency);

function renderSheet(pose, count) {
  const rows = Array.from({ length: count }, (_, frame) => `
    <div class="fixture-row" data-frame-index="${frame}">${shapes.map(({ name, voice }) => `
      <figure data-shape="${name}" data-show-actor style="--voice:${voice}">
        <figcaption>${pose} · frame ${frame + 1} · ${name}</figcaption>
        <div class="fixture-crop">${renderToStaticMarkup(
          React.createElement(PixelCharacter, { pose, size: "show" }),
          { identifierPrefix: `${pose}-${frame}-${name}-` },
        )}</div>
      </figure>`).join("")}
    </div>`).join("");
  return `<!doctype html><html lang="en"><meta charset="utf-8">
    <title>${pose} mouth frames</title>
    <style>${css}
      body { margin: 0; background: #161923; color: #fff; font: 14px Arial, sans-serif; }
      .fixture-sheet { display: grid; width: max-content; gap: 10px; padding: 12px; }
      .fixture-row { display: grid; grid-template-columns: repeat(3, 270px); gap: 10px; }
      figure { margin: 0; }
      figcaption { padding: 6px 8px; background: #272c3a; }
      .fixture-crop { position: relative; width: 270px; height: 220px; overflow: hidden; background: #f2f1ec; }
      .fixture-crop .character { position: absolute; inset: 0; height: 100%; }
    </style>
    <main class="fixture-sheet" data-motion="full">${rows}</main>
  </html>`;
}

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 880, height: 1500 },
    deviceScaleFactor: 1,
    reducedMotion: "no-preference",
  });
  for (const pose of poses) {
    const sequence = sequences[pose];
    const count = sequence.columns.length;
    const fixtureUrl = `http://localhost:8397/__pixel-mouths/${pose}`;
    await page.route(fixtureUrl, (route) => route.fulfill({
      contentType: "text/html",
      body: renderSheet(pose, count),
    }));
    await page.goto(fixtureUrl, { waitUntil: "domcontentloaded" });
    const samples = await page.evaluate(async ({ name, count }) => {
      const animations = document.getAnimations();
      for (const animation of animations) {
        animation.pause();
        animation.currentTime = 0;
      }
      const samples = [...document.querySelectorAll("figure")].map((figure) => {
        const index = Number(figure.parentElement.dataset.frameIndex);
        const cel = figure.querySelector(".cel");
        if (name) {
          const animation = animations.find((candidate) =>
            candidate instanceof CSSAnimation &&
            candidate.animationName === name && candidate.effect.target === cel,
          );
          if (!animation) throw new Error(`Missing CSS animation "${name}" for frame ${index + 1}`);
          const { duration } = animation.effect.getTiming();
          if (!Number.isFinite(duration) || duration <= 0) throw new Error(`Invalid duration for "${name}"`);
          animation.currentTime = duration * (index + 0.5) / count;
        }
        return { cel, index, shape: figure.dataset.shape };
      });
      await Promise.all(animations.map((animation) => animation.ready));

      const spriteUrls = new Set(samples.map(({ cel }) => {
        const background = getComputedStyle(cel).backgroundImage;
        const url = /^url\("([^"]+)"\)$/.exec(background)?.[1];
        if (!url) throw new Error(`Expected a sprite image, got "${background}"`);
        return url;
      }));
      await Promise.all([...spriteUrls].map(async (url) => {
        const image = new Image();
        image.src = url;
        await image.decode();
        if (!image.naturalWidth || !image.naturalHeight) throw new Error(`Empty sprite image "${url}"`);
      }));

      return samples.map(({ cel, index, shape }) => {
        const css = getComputedStyle(cel);
        const marks = [...cel.querySelectorAll("g[data-lip-index]")];
        const activeMarks = marks.filter((mark) => getComputedStyle(mark).opacity === "1");
        const mark = activeMarks[0];
        if (!mark) throw new Error(`No active lip mark for frame ${index + 1} (${shape})`);
        const x = Number(mark.dataset.lipX);
        const y = Number(mark.dataset.lipY);
        if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error("Invalid lip coordinates");
        cel.style.width = "720px";
        cel.style.height = "720px";
        const speech = mark.ownerSVGElement;
        const { left, top, width, height } = cel.closest(".fixture-crop").getBoundingClientRect();
        const centerX = left + width / 2;
        const centerY = top + height / 2;
        const lip = new DOMPoint(x, y);
        const startLeft = width / 2 - x * 2;
        const startTop = height / 2 - y * 2;
        cel.style.left = `${startLeft}px`;
        cel.style.top = `${startTop}px`;
        const start = lip.matrixTransform(speech.getScreenCTM());
        cel.style.left = `${startLeft + centerX - start.x}px`;
        cel.style.top = `${startTop + centerY - start.y}px`;
        const centered = lip.matrixTransform(speech.getScreenCTM());
        if (Math.hypot(centered.x - centerX, centered.y - centerY) > 2) {
          throw new Error(`Lip mark for frame ${index + 1} (${shape}) missed crop center`);
        }
        return {
          index,
          shape,
          activeIndices: activeMarks.map((active) => Number(active.dataset.lipIndex)),
          lipFrame: css.getPropertyValue("--lip-frame").trim(),
          column: css.backgroundPositionX,
          row: css.backgroundPositionY,
          opacity: Object.fromEntries(["closed", "round", "open"].map((name) => [
            name, getComputedStyle(mark.querySelector(`.${name}`)).opacity,
          ])),
        };
      });
    }, { name: sequence.name, count });

    assert.equal(samples.length, count * shapes.length, `${pose}: sample count`);
    for (const { index, shape, activeIndices, lipFrame, column, row, opacity } of samples) {
      const label = `${pose} frame ${index + 1} (${shape})`;
      const frame = !sequence.name && lipFrame === "" ? "0" : lipFrame;
      assert.equal(frame, String(index), `${label}: --lip-frame`);
      assert.deepEqual(activeIndices, [index], `${label}: active lip marks`);
      for (const [actual, expected] of [[column, sequence.columns[index]], [row, sequence.rows[index]]]) {
        const matches = actual === "0px" && expected === 0
          || actual.endsWith("%") && Math.abs(Number.parseFloat(actual) - expected) < 0.001;
        assert(matches, `${label}: expected background position ${expected}%, got ${actual}`);
      }
      for (const { name } of shapes) {
        const expected = Number(name === shape);
        assert(Math.abs(Number(opacity[name]) - expected) < 1e-6,
          `${label}: expected ${name} opacity ${expected}, got ${opacity[name]}`);
      }
    }

    const outputPath = path.join(outDir, `${pose}.png`);
    await page.locator(".fixture-sheet").screenshot({ path: outputPath });
    console.log(`${pose}: verified ${samples.length} samples → ${outputPath}`);
  }
} finally {
  await browser.close();
}
