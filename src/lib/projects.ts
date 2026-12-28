import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, parse } from "node:path";
import type { Project } from "@/content/types";

// Projects live in content/projects/*.json so they can be edited from Pages CMS
// (.pages.yml). Everything except slug and url is optional: gaps are filled from
// the other language, then from what scripts/capture-projects.mjs found on the site.

type Lang = "ar" | "en";
type Entry = Record<string, unknown>;

const projectsDir = join(process.cwd(), "content", "projects");
const autoDir = join(process.cwd(), "public", "images", "projects", "auto");

const words = {
  en: {
    status: "Live",
    repo: "GitHub Repository",
    desktop: (title: string) => `Desktop view of ${title}`,
    mobile: (title: string) => `Mobile view of ${title}`,
    caption: (site: string, date: string) => `Automatic capture of ${site} · ${date}`,
  },
  ar: {
    status: "شغال دلوقتي",
    repo: "مستودع GitHub",
    desktop: (title: string) => `لقطة كمبيوتر لموقع ${title}`,
    mobile: (title: string) => `لقطة موبايل لموقع ${title}`,
    caption: (site: string, date: string) => `لقطة تلقائية من ${site} · ${date}`,
  },
};

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const list = (value: unknown) => (Array.isArray(value) ? value.map(text).filter(Boolean) : []);
const entry = (value: unknown): Entry => (value && typeof value === "object" ? (value as Entry) : {});

function readJson(file: string): Entry {
  try {
    return entry(JSON.parse(readFileSync(file, "utf8")));
  } catch (error) {
    // One broken entry must not take the whole site down.
    console.warn(`[projects] skipped ${file}: ${error instanceof Error ? error.message : error}`);
    return {};
  }
}

/** The light copy of an uploaded picture that weighs too much, from scripts/capture-projects.mjs. */
function light(path: string) {
  const copy = `/images/projects/auto/${parse(path).name}-light.jpg`;
  return path && existsSync(join(process.cwd(), "public", copy)) ? copy : path;
}

function parseUrl(value: string) {
  return /^https?:\/\//i.test(value) && URL.canParse(value) ? new URL(value) : undefined;
}

export function getProjects(lang: Lang): Project[] {
  const manifestFile = join(autoDir, "manifest.json");
  const manifest = existsSync(manifestFile) ? readJson(manifestFile) : {};
  const t = words[lang];
  const seen = new Set<string>();

  const entries = readdirSync(projectsDir)
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => ({ file, data: readJson(join(projectsDir, file)) }))
    .filter(({ file, data }) => {
      const slug = text(data.slug);
      if (data.published === false) return false;
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || seen.has(slug) || !parseUrl(text(data.url))) {
        console.warn(`[projects] skipped ${file}: it needs a unique slug and a valid url`);
        return false;
      }
      seen.add(slug);
      return true;
    })
    .sort((a, b) => order(a.data) - order(b.data));

  return entries.map(({ data }, index) => {
    const own = entry(data[lang]);
    const other = entry(data[lang === "ar" ? "en" : "ar"]);
    const found = entry(manifest[text(data.slug)]);
    const site = found.url === data.url ? found : {};
    const pick = (key: string) => text(own[key]) || text(other[key]);

    const slug = text(data.slug);
    const url = text(data.url);
    const link = new URL(url);
    const host = link.hostname.replace(/^www\./, "");
    const repo = parseUrl(text(data.repoUrl));
    const title = pick("title") || text(site.title) || host;
    const headline = pick("headline") || text(site.description);
    const stack = list(data.stack);
    const desktop = light(text(data.desktopImage)) || text(site.desktop);
    const mobile = light(text(data.mobileImage)) || text(site.mobile) || desktop;
    const captured = text(site.capturedAt) && !text(data.desktopImage)
      ? t.caption(host, new Date(text(site.capturedAt)).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", { dateStyle: "medium", timeZone: "UTC" }))
      : host;

    return {
      slug,
      index: String(index + 1).padStart(2, "0"),
      title,
      sector: pick("sector"),
      status: pick("status") || t.status,
      year: pick("facts"),
      headline,
      summary: pick("summary") || headline,
      stack,
      url,
      urlLabel: host === "github.com" ? t.repo : host,
      repoUrl: repo?.href,
      repoLabel: repo?.pathname.replace(/^\/|\/$/g, ""),
      embeddable: data.live !== false && site.embeddable === true,
      screenshots: desktop
        ? {
            desktop,
            mobile,
            altDesktop: text(own.altDesktop) || t.desktop(title),
            altMobile: text(own.altMobile) || t.mobile(title),
            caption: text(own.caption) || captured,
          }
        : undefined,
      dossier: {
        problem: pick("problem"),
        role: pick("role"),
        decisions: pick("decisions"),
        architecture: pick("architecture"),
        challenges: list(own.challenges).length ? list(own.challenges) : list(other.challenges),
        solution: pick("solution"),
        outcome: pick("outcome"),
        tech: text(data.tech) || stack.join(" · "),
      },
    };
  });
}

function order(data: Entry) {
  const value = data.order === null || data.order === "" ? NaN : Number(data.order);
  return Number.isFinite(value) ? value : 999;
}
