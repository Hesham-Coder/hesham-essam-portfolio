// Writes public/resume.pdf and public/resume-ar.pdf from the same data the site shows.
// Run it after changing content/, copy.ts or a project: node scripts/make-resume.mjs
import { readFileSync, readdirSync } from "node:fs";
import { chromium } from "playwright-core";
import { ar } from "../src/content/ar.ts";
import { en } from "../src/content/en.ts";
import { copy } from "../src/components/idea-os/copy.ts";
import { person, SITE_URL } from "../src/lib/site.ts";

const words = {
  en: { role: "Full-Stack Developer · Digital Transformation", summary: "Profile", services: "What I can build for your organization", projects: "Live projects", experience: "Experience", skills: "Skills", education: "Education", certs: "Certificates", languages: "Languages", portfolio: "Portfolio", problem: "Problem", built: "Built", mine: "My part", outcome: "Outcome" },
  ar: { role: "مطوّر Full-Stack · تحول رقمي", summary: "نبذة", services: "اللي أقدر أبنيه لمنشأتك", projects: "مشاريع شغالة دلوقتي", experience: "الخبرة", skills: "المهارات", education: "التعليم", certs: "الشهادات", languages: "اللغات", portfolio: "معرض الأعمال", problem: "المشكلة", built: "اللي بنيته", mine: "دوري", outcome: "النتيجة" },
};

const projects = readdirSync("content/projects")
  .filter((file) => file.endsWith(".json"))
  .map((file) => JSON.parse(readFileSync(`content/projects/${file}`, "utf8")))
  .filter((project) => project.published !== false)
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

const esc = (value) => String(value ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const link = (href, text) => `<a href="${esc(href)}"><bdi dir="ltr">${esc(text)}</bdi></a>`;
const bare = (url) => url.replace(/^https:\/\/(www\.)?|\/(ar|en)?\/?$/g, "");
const portrait = `data:image/jpeg;base64,${readFileSync("public/portrait.jpg").toString("base64")}`;

function page(lang) {
  const site = lang === "ar" ? ar : en;
  const w = words[lang];
  const about = copy[lang].about;
  const { origin, craft } = site;
  return `<!doctype html><html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"><meta charset="utf-8">
<title>${esc(lang === "ar" ? person.nameAr : person.name)}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font: 10pt/1.55 "Segoe UI", Tahoma, Arial, sans-serif; color: #1f2a33; }
  a { color: #17594a; text-decoration: none; }
  header { display: flex; align-items: center; gap: 14px; padding-bottom: 10px; border-bottom: 3px solid #17594a; }
  header img { width: 76px; height: 76px; object-fit: cover; object-position: center 35%; border-radius: 8px; }
  h1 { font-size: 21pt; line-height: 1.3; }
  .role { color: #17594a; font-size: 11.5pt; font-weight: 700; }
  .contact { color: #5a6670; font-size: 9pt; }
  h2 { margin: 12px 0 5px; padding-bottom: 2px; border-bottom: 1px solid #dcd6cc; color: #17594a; font-size: 12pt; break-after: avoid; }
  h3 { font-size: 10.5pt; break-after: avoid; }
  article { margin-bottom: 7px; break-inside: avoid; }
  ul { padding-inline-start: 16px; }
  .muted { color: #5a6670; }
  b { font-weight: 700; }
</style>
<header>
  <img src="${portrait}" alt="">
  <div>
    <h1>${esc(lang === "ar" ? person.nameAr : person.name)}</h1>
    <p class="role">${esc(w.role)}</p>
    <p class="contact">${esc(origin.facts[0]?.value)}</p>
    <p class="contact">${link(`mailto:${person.email}`, person.email)} · ${link(`tel:${person.telephone}`, person.telephone.replace(/^(\+20)(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3 $4"))}</p>
    <p class="contact">${link(person.linkedin, bare(person.linkedin))} · ${link(person.github, bare(person.github))} · ${link(lang === "ar" ? SITE_URL : `${SITE_URL}/en/`, w.portfolio)}</p>
  </div>
</header>
<h2>${w.summary}</h2><p>${esc(about.bio)}</p>
<h2>${w.services}</h2><ul>${about.offers.map(([name, details]) => `<li><b>${esc(name)}:</b> ${esc(details)}</li>`).join("")}</ul>
<h2>${w.projects}</h2>${projects.map((project) => {
    const t = project[lang];
    return `<article><h3><bdi>${esc(t.title)}</bdi> · ${link(project.url, bare(project.url))}</h3>
${[[w.problem, t.problem], [w.built, t.summary], [w.mine, t.role], [w.outcome, t.outcome]].filter(([, text]) => text).map(([term, text]) => `<p><b>${term}:</b> ${esc(text)}</p>`).join("")}</article>`;
  }).join("")}
<h2>${w.experience}</h2>${origin.items.map((item) => `<article><h3>${esc(item.role)} · <bdi>${esc(item.org)}</bdi> <span class="muted">· <bdi>${esc(item.period)}</bdi></span></h3><ul>${item.bullets.map((bullet) => `<li>${esc(bullet)}</li>`).join("")}</ul></article>`).join("")}
<h2>${w.skills}</h2>${craft.groups.map((group) => `<p><b>${esc(group.title)}:</b> <bdi>${group.items.map(esc).join(lang === "ar" ? "، " : ", ")}</bdi></p>`).join("")}
<article><h2>${w.education}</h2><p><b>${esc(origin.education.degree)}</b> · ${esc(origin.education.org)}</p></article>
<article><h2>${w.certs}</h2><ul>${craft.certs.filter((cert) => !cert.issuer.includes("AAST")).map((cert) => `<li>${esc(cert.name)} <span class="muted">· ${esc(cert.issuer)}</span></li>`).join("")}</ul></article>
<article><h2>${w.languages}</h2><p>${esc(craft.languages)}</p></article>
</html>`;
}

const browser = await chromium.launch({ channel: "chrome" });
try {
  const tab = await browser.newPage();
  for (const [lang, file] of [["en", "resume.pdf"], ["ar", "resume-ar.pdf"]]) {
    await tab.setContent(page(lang), { waitUntil: "load" });
    await tab.pdf({ path: `public/${file}`, format: "A4", margin: { top: "12mm", bottom: "12mm", left: "13mm", right: "13mm" } });
    console.log(`public/${file}`);
  }
} finally {
  await browser.close();
}
