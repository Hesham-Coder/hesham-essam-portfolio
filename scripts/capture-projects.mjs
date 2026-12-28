// Visits every published project in content/projects and records, per site:
//   - desktop and mobile screenshots (unless you uploaded your own),
//   - its title and description, used when the project has none,
//   - whether it allows being shown live inside the portfolio.
// A picture that you uploaded and that weighs too much gets a light copy.
// Results go to public/images/projects/auto. A site that is down
// keeps its previous capture, and never fails the build.
//
//   npm run projects:refresh            all projects
//   npm run projects:refresh -- satt    one project

import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { extname, join, parse } from "node:path";
import { chromium } from "playwright-core";

const SITE_ORIGIN = "https://hesham-coder.github.io";
const projectsDir = join(process.cwd(), "content", "projects");
const autoDir = join(process.cwd(), "public", "images", "projects", "auto");
const manifestFile = join(autoDir, "manifest.json");
const only = process.argv.slice(2);

mkdirSync(autoDir, { recursive: true });
const read = (file) => {
  try {
    return JSON.parse(readFileSync(file, "utf8")) ?? {};
  } catch (error) {
    console.warn(`skipped ${file}: ${error.message}`);
    return {};
  }
};
const manifest = existsSync(manifestFile) ? read(manifestFile) : {};

function allowsEmbedding(url, headers) {
  if (!url.startsWith("https://")) return false;
  const policies = (headers["content-security-policy"] ?? "").split(/[,\n]/);
  const ancestors = policies
    .flatMap((policy) => policy.split(";"))
    .map((directive) => directive.trim().toLowerCase().split(/\s+/))
    .filter(([name]) => name === "frame-ancestors");
  // frame-ancestors overrides X-Frame-Options in every current browser.
  if (ancestors.length) {
    return ancestors.every((values) => values.slice(1).some((value) => ["*", "https:", SITE_ORIGIN, "https://*.github.io"].includes(value)));
  }
  return !headers["x-frame-options"];
}

async function launch() {
  for (const channel of ["chrome", "msedge"]) {
    try {
      return await chromium.launch({ channel });
    } catch {
      // Try the next installed browser.
    }
  }
  throw new Error("Chrome or Edge is required to capture projects.");
}

const projects = readdirSync(projectsDir)
  .filter((file) => file.endsWith(".json"))
  .map((file) => read(join(projectsDir, file)))
  .filter(({ slug, url, published }) => /^[a-z0-9-]+$/.test(slug ?? "") && /^https?:\/\//i.test(url ?? "") && published !== false)
  .filter(({ url }) => new URL(url).hostname !== "github.com")
  .filter(({ slug }) => !only.length || only.includes(slug));

const views = {
  desktop: { viewport: { width: 1280, height: 800 } },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

// The pages show only the top of a picture, so that is all the light copy keeps.
// A whole page of 9 MB held everything on the screen still while it was opened.
async function lighten(browser, project) {
  for (const [name, options] of Object.entries(views)) {
    const path = project[`${name}Image`];
    const file = join(process.cwd(), "public", path || ".");
    if (!path?.startsWith("/images/projects/") || !existsSync(file) || statSync(file).size < 400_000) continue;
    const context = await browser.newContext(options);
    try {
      const page = await context.newPage();
      const type = extname(file).slice(1).replace("jpg", "jpeg");
      await page.setContent(`<body style="margin:0"><img style="display:block;width:100%" src="data:image/${type};base64,${readFileSync(file, "base64")}">`);
      await page.locator("img").evaluate((image) => image.decode());
      writeFileSync(join(autoDir, `${parse(file).name}-light.jpg`), await page.screenshot({ type: "jpeg", quality: 80 }));
      console.log(`${project.slug}: light copy of the uploaded ${name} picture`);
    } finally {
      await context.close();
    }
  }
}

async function capture(browser, project) {
  const { slug, url } = project;
  const result = { url };
  const screenshots = [];
  for (const [name, options] of Object.entries(views)) {
    const context = await browser.newContext({ ...options, reducedMotion: "reduce" });
    try {
      const page = await context.newPage();
      const response = await page.goto(url, { waitUntil: "load", timeout: 45_000 });
      if (!response?.ok()) throw new Error(`HTTP ${response?.status()}`);
      await page.waitForTimeout(2_500);
      if (name === "desktop") {
        result.embeddable = allowsEmbedding(page.url(), await response.allHeaders());
        result.title = (await page.title()).trim().slice(0, 90);
        result.description = await page.evaluate(() =>
          document.querySelector('meta[name="description"]')?.getAttribute("content")?.trim().slice(0, 240) ?? "");
      }
      if (!project[`${name}Image`]) {
        const image = await page.screenshot({ type: "jpeg", quality: 80 });
        screenshots.push({ file: join(autoDir, `${slug}-${name}.jpg`), image });
        result[name] = `/images/projects/auto/${slug}-${name}.jpg`;
      }
    } finally {
      await context.close();
    }
  }
  // Keep the previous images if either viewport fails to load or capture.
  for (const { file, image } of screenshots) {
    writeFileSync(`${file}.tmp`, image);
  }
  for (const { file } of screenshots) {
    renameSync(`${file}.tmp`, file);
  }
  return { ...result, capturedAt: new Date().toISOString() };
}

if (projects.length) {
  const browser = await launch();
  await Promise.all(projects.map(async (project) => {
    await lighten(browser, project).catch((error) => console.warn(`${project.slug}: no light copy, ${error.message.split("\n")[0]}`));
    try {
      manifest[project.slug] = await capture(browser, project);
      console.log(`${project.slug}: captured, live view ${manifest[project.slug].embeddable ? "allowed" : "blocked by the site"}`);
    } catch (error) {
      // Never reuse a capture that belongs to a different address.
      if (manifest[project.slug]?.url !== project.url) delete manifest[project.slug];
      console.warn(`${project.slug}: ${error.message.split("\n")[0]}`);
    }
  }));
  await browser.close();
}
writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);
