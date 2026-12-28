"use client";

import { useState } from "react";
import type { Project, SiteContent } from "@/content/types";
import { contactMessage, whatsappLink } from "@/lib/contact";
import { person, withBase } from "@/lib/site";
import { copy, type Language } from "./copy";
import { Glyph } from "./icons";
import OrderDemo from "./OrderDemo";
import styles from "./About.module.css";

export type CvExtras = { certs: SiteContent["craft"]["certs"] };

// Written for someone who runs an organization, not for a developer. The technical
// detail of each project stays one press away, under "how it was built".
const cvCopy = {
  en: {
    name: person.name, role: "websites and platforms for clinics, associations and companies · digital transformation",
    promise: "Work scattered across paper, WhatsApp and Excel? I build a site or platform your own team can run.",
    invite: "Tell me the problem in two lines, in plain words. You don't need to know anything technical.",
    direct: "You talk to the person who builds it, and I’ll get back to you as soon as I can. After handover: training for your team and written notes. Maintenance and follow-up are scoped before we start.",
    whatsapp: "Tell me your problem", cv: "CV (PDF)",
    firstStep: "Start with one step, not a whole system.", firstLabel: "A first message could be:",
    firstMessages: {
      "cancer-center": "Hello Hesham, people can’t find or trust us online. Where do we start?",
      satt: "Hello Hesham, my team can’t update our site on its own. Where do we start?",
      sheets: "Hello Hesham, orders reach us on WhatsApp and we copy them into Excel by hand. Where do we start?",
      "caper-egypt": "Hello Hesham, we handle sensitive data. Where do we start?",
    } as Record<string, string>,
    stats: [["3", "health and science sites, live now"], ["2 languages", "Arabic and English"], ["No developer", "needed for the SATT association to edit its content"]],
    proofTitle: "Don't take my word. Check it.", proofLead: "Pick the problem closest to yours.",
    asks: { "cancer-center": "People can't find or trust us online", satt: "My team can't update content itself", sheets: "Orders and bookings live in WhatsApp and Excel", "caper-egypt": "We handle sensitive data" },
    stories: {
      "cancer-center": ["An oncology center in Alexandria needed a site patients can find and trust, in Arabic and English.", "A live site in both languages, with a protected dashboard for updating it."],
      satt: ["A scientific association needed its non-technical team to manage conferences, research, doctors and messages.", "One live platform in both languages, run from a dashboard."],
      "caper-egypt": ["A health initiative needed separate portals for participants, doctors and patients, without copying patient records.", "A live site in both languages. Patient data stays in its original system."],
    } as Record<string, string[]>,
    sheetsStart: "Send me how one request is recorded today, from start to finish, and we look for the first manual step worth removing.",
    sheetsNote: "You can start with that one step, not a whole system.",
    near: "Closest work I have built: one dashboard for the SATT association (a different kind of work).",
    servicesTitle: "What I can build for you",
    before: "The need", after: "Now", details: "How it was built", role_: "My part", done: "What I built",
    visit: "Open the live site", study: "Read the case study", mine: "I have this problem",
    mineMessage: (ask: string) => `I have this problem: “${ask}”.`,
    services: [
      ["A site that introduces you", "In Arabic and English, readable on a phone, and your team edits it."],
      ["Booking, members, dashboards", "Each person on your team sees and changes only what they should."],
      ["Less copying by hand", "Information is entered once and reaches whoever needs it."],
    ],
    method: "How a project goes",
    steps: [
      ["Understand the problem", "Who will use it, and what stops their work today."],
      ["Set the limits early", "Who can see your data, where it is stored, and the two languages."],
      ["Design", "Who can see and change what."],
      ["Build", "The site and the dashboard your team uses."],
      ["Test", "Before it goes live, not after."],
      ["Hand over and follow up", "Publishing, training and written notes for your team. Maintenance and follow-up, scoped before we start."],
    ],
    certs: "Certificates", tasks: "What I did there",
    growthTitle: "What I am working on next",
    growthLead: "This is a plan, not a list of achievements. Each item counts only once there is something you can check.",
    proof: "How you will know",
    growth: [
      ["Listening before building", "Asking better questions about how your work really runs.", "Each project starts with one written page: the problem, and how we will measure success."],
      ["Measuring the result", "Moving from “it works” to “it saved this much”.", "A before and after number, published only with the client’s permission."],
      ["Protecting your data", "Backups, restoring them, and access for each role.", "A handover document, and a restore tried in front of you."],
      ["Automating daily work", "Connecting orders, bookings and messages so nothing is typed twice.", "A case study of a real order or booking system."],
    ],
  },
  ar: {
    name: person.nameAr, role: "مواقع ومنصات للعيادات والجمعيات والشركات · تحول رقمي",
    promise: "شغلك تايه بين ورق وواتساب وإكسل؟ أبنيلك موقع أو منصة فريقك يديرها بنفسه.",
    invite: "احكيلي المشكلة في سطرين بالعربي العادي. مش محتاج تعرف أي حاجة تقنية.",
    direct: "بتتكلم مع اللي بيبني بنفسه، وهرد عليك في أقرب وقت. وبعد التسليم: تدريب لفريقك وتوثيق مكتوب. والصيانة والمتابعة بنتفق على نطاقها قبل ما نبدأ.",
    whatsapp: "احكيلي مشكلتك", cv: "السيرة (PDF)",
    firstStep: "ابدأ بخطوة واحدة، مش بنظام كامل.", firstLabel: "مثلًا أول رسالة:",
    firstMessages: {
      "cancer-center": "أهلًا هشام، الناس مش لاقيانا ولا واثقة فينا أونلاين. نبدأ منين؟",
      satt: "أهلًا هشام، فريقي مش عارف يحدّث الموقع بنفسه. نبدأ منين؟",
      sheets: "أهلًا هشام، طلبات العملاء بتوصلنا على واتساب وبننقلها لإكسل بإيدينا. نبدأ منين؟",
      "caper-egypt": "أهلًا هشام، عندنا بيانات حساسة. نبدأ منين؟",
    } as Record<string, string>,
    stats: [["٣", "مواقع صحية وعلمية شغالة دلوقتي"], ["لغتين", "عربي وإنجليزي"], ["من غير مبرمج", "جمعية SATT تقدر تحدّث محتواها"]],
    proofTitle: "ما تصدقنيش على كلامي. اتأكد بنفسك.", proofLead: "اختار أقرب مشكلة لمشكلتك.",
    asks: { "cancer-center": "الناس مش لاقيانا ولا واثقة فينا أونلاين", satt: "فريقي مش عارف يحدّث المحتوى بنفسه", sheets: "طلباتنا وحجوزاتنا على واتساب وإكسل", "caper-egypt": "عندنا بيانات حساسة" },
    stories: {
      "cancer-center": ["مركز علاج أورام في إسكندرية احتاج موقع المرضى يلاقوه ويثقوا فيه، بالعربي والإنجليزي.", "موقع شغال باللغتين، وله لوحة محمية لتحديث المحتوى."],
      satt: ["جمعية علمية احتاجت فريقها غير التقني يدير المؤتمرات والأبحاث والأطباء والرسائل.", "منصة واحدة شغالة باللغتين، بتتدار من لوحة تحكم."],
      "caper-egypt": ["مبادرة صحية احتاجت بوابات منفصلة للمشاركين والأطباء والمرضى، من غير نسخ ملفات المرضى.", "موقع شغال باللغتين، وبيانات المرضى فضلت في نظامها الأصلي."],
    } as Record<string, string[]>,
    sheetsStart: "ابعتلي الطلب الواحد بيتسجّل إزاي النهارده من أوله لآخره، ونشوف أول خطوة يدوية تستاهل تتشال.",
    sheetsNote: "تقدر تبدأ بالخطوة دي بس، مش بنظام كامل.",
    near: "أقرب شغل بنيته: لوحة واحدة لجمعية SATT (نوع شغل مختلف).",
    servicesTitle: "أقدر أبنيلك إيه؟",
    before: "الاحتياج", after: "دلوقتي", details: "اتبنى إزاي", role_: "دوري", done: "اللي بنيته",
    visit: "افتح الموقع المباشر", study: "اقرأ دراسة الحالة", mine: "عندي نفس المشكلة",
    mineMessage: (ask: string) => `عندي المشكلة دي: «${ask}».`,
    services: [
      ["موقع يعرّف بيك", "بالعربي والإنجليزي، مقروء على الموبايل، وفريقك يعدّل فيه."],
      ["حجز وأعضاء ولوحات تحكم", "كل واحد في فريقك يشوف ويعدّل اللي يخصه بس."],
      ["نقل بيانات أقل بإيدك", "المعلومة تتكتب مرة واحدة وتوصل للي محتاجها."],
    ],
    method: "المشروع بيمشي إزاي",
    steps: [
      ["أفهم المشكلة", "مين هيستخدم النظام، وإيه اللي بيعطّله النهارده."],
      ["أحدد الحدود بدري", "مين يقدر يشوف بياناتك، ومتخزنة فين، واللغتين."],
      ["أصمم", "مين يشوف إيه ومين يعدّل إيه."],
      ["أبني", "الموقع ولوحة التحكم اللي فريقك هيستخدمها."],
      ["أختبر", "قبل الإطلاق، مش بعده."],
      ["أسلّم وأتابع", "النشر، وتدريب لفريقك وتوثيق مكتوب. والصيانة والمتابعة نحدد نطاقها قبل ما نبدأ."],
    ],
    certs: "الشهادات", tasks: "عملت إيه هناك",
    growthTitle: "بشتغل على إيه في نفسي",
    growthLead: "دي خطة، مش إنجازات. كل بند مش هيتحسب غير لما يبقى فيه حاجة تقدر تتأكد منها.",
    proof: "هتعرف إزاي",
    growth: [
      ["أسمع قبل ما أبني", "أسأل أسئلة أحسن عن شغلك ماشي إزاي فعلًا.", "كل مشروع يبدأ بصفحة مكتوبة: المشكلة، وهنقيس النجاح بإيه."],
      ["أقيس النتيجة", "من «الموقع شغال» لـ«وفّر قد كده».", "رقم قبل وبعد، يتنشر بإذن العميل بس."],
      ["أحمي بياناتك", "النسخ الاحتياطي واسترجاعه، وصلاحيات كل دور.", "ورقة تسليم، وتجربة استرجاع قدامك."],
      ["أأتمت الشغل اليومي", "أربط الطلبات والحجوزات والرسايل عشان مفيش حاجة تتكتب مرتين.", "دراسة حالة لنظام طلبات أو حجز حقيقي."],
    ],
  },
};

// The order a visitor meets the problems in. A project added later follows them.
const askOrder = ["cancer-center", "satt", "sheets", "caper-egypt"];

export default function About({
  lang, profile, projects, extras, onContact, onProject,
}: {
  lang: Language;
  profile: SiteContent["origin"];
  projects: Project[];
  extras: CvExtras;
  onContact: (context: string) => void;
  onProject: (slug: string) => void;
}) {
  const t = copy[lang];
  const c = cvCopy[lang];
  const [slug, setSlug] = useState(askOrder[0]);
  const asks: Record<string, string> = c.asks;
  const keys = [...askOrder.filter((key) => key === "sheets" || projects.some((item) => item.slug === key)),
    ...projects.filter((item) => !askOrder.includes(item.slug)).map((item) => item.slug)];
  const chosen = keys.includes(slug) ? slug : keys[0];
  const project = projects.find((item) => item.slug === chosen);
  // The sample message follows the problem picked below.
  const firstMessages: Record<string, string> = c.firstMessages;
  const firstMessage = firstMessages[chosen] ?? firstMessages.sheets;
  const ask = (key: string) => asks[key] ?? projects.find((item) => item.slug === key)?.title ?? key;
  const story = (item: Project) => c.stories[item.slug] ?? [item.dossier.problem, item.dossier.outcome];

  return (
    <article className={styles.cv} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className={styles.hero}>
        {/* The static portfolio already ships this compressed portrait. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={withBase("/portrait.jpg")} alt={profile.portraitAlt} width={180} height={180} />
        <div>
          <p className={styles.role}>{c.name} · {c.role}</p>
          <h2>{c.promise}</h2>
          <p className={styles.invite}>{c.invite}</p>
          <p className={styles.invite}>{c.direct}</p>
          <ul>{[profile.facts[0], profile.facts[2]].map((fact) => fact && <li key={fact.label}>{fact.value}</li>)}</ul>
        </div>
        <nav>
          <a className={styles.primary} href={whatsappLink(contactMessage(lang))} target="_blank" rel="noreferrer"><Glyph name="whatsapp" />{c.whatsapp}</a>
          <a href={withBase(lang === "ar" ? "/resume-ar.pdf" : "/resume.pdf")} target="_blank" rel="noreferrer"><Glyph name="file" />{c.cv}</a>
          <a href={person.linkedin} target="_blank" rel="noreferrer"><Glyph name="linkedin" />LinkedIn</a>
          <a href={person.github} target="_blank" rel="noreferrer"><Glyph name="github" />GitHub</a>
        </nav>
        <p className={styles.first}>
          <strong>{c.firstStep}</strong>
          <a href={whatsappLink(firstMessage)} target="_blank" rel="noreferrer">{c.firstLabel} «{firstMessage}»</a>
        </p>
      </header>

      <ul className={styles.stats}>
        {c.stats.map(([value, label]) => <li key={label}><b>{value}</b><span>{label}</span></li>)}
      </ul>

      <section className={styles.proof} aria-labelledby="cv-proof">
        <h3 id="cv-proof">{c.proofTitle}</h3>
        <p>{c.proofLead}</p>
        <div className={styles.asks}>
          {keys.map((key) => <button key={key} type="button" aria-pressed={key === chosen} onClick={() => setSlug(key)}>{ask(key)}</button>)}
        </div>
        <div className={styles.evidence} aria-live="polite">
          {project ? (<>
            <h4><bdi>{project.title}</bdi></h4>
            <div className={styles.change} key={project.slug}>
              <div><strong>{c.before}</strong><p dir="auto">{story(project)[0]}</p></div>
              <span aria-hidden="true">{lang === "ar" ? "←" : "→"}</span>
              <div data-after><strong>{c.after}</strong><p dir="auto">{story(project)[1]}</p></div>
            </div>
            <div className={styles.links}>
              <a className={styles.primary} href={project.url} target="_blank" rel="noreferrer">{c.visit} <Glyph name="external" /></a>
              <button type="button" onClick={() => onContact(c.mineMessage(ask(chosen)))}>{c.mine}</button>
              <button type="button" onClick={() => onProject(project.slug)}>{c.study}</button>
            </div>
            <details>
              <summary>{c.details}</summary>
              <dl>
                {([[c.done, project.summary], [c.role_, project.dossier.role], [c.after, project.dossier.outcome]] as const)
                  .map(([term, text]) => text && <div key={term}><dt>{term}</dt><dd dir="auto">{text}</dd></div>)}
              </dl>
            </details>
          </>) : (<>
            <p>{c.sheetsStart}</p>
            <p><strong>{c.sheetsNote}</strong></p>
            <OrderDemo lang={lang} />
            <div className={styles.links}>
              <button type="button" className={styles.primary} onClick={() => onContact(c.mineMessage(ask(chosen)))}>{c.mine}</button>
              <button type="button" onClick={() => setSlug("satt")}>{c.near}</button>
            </div>
          </>)}
        </div>
      </section>

      <section aria-labelledby="cv-services">
        <h3 id="cv-services">{c.servicesTitle}</h3>
        <div className={styles.services}>
          {c.services.map(([service, details]) => <div key={service}>
            <h4>{service}</h4>
            <p>{details}</p>
            <button type="button" onClick={() => onContact(t.about.request(service))}>{t.about.discuss} <Glyph name="arrow" /></button>
          </div>)}
        </div>
      </section>

      <section aria-labelledby="cv-method">
        <h3 id="cv-method">{c.method}</h3>
        <ol className={styles.method}>
          {c.steps.map(([title, body], index) => <li key={title}>
            <b>{(index + 1).toLocaleString(lang === "ar" ? "ar-EG" : "en")}</b>
            <div><strong>{title}</strong><p>{body}</p></div>
          </li>)}
        </ol>
      </section>

      <section aria-labelledby="cv-growth">
        <h3 id="cv-growth">{c.growthTitle}</h3>
        <p>{c.growthLead}</p>
        <ul className={styles.method}>
          {c.growth.map(([title, body, proof]) => <li key={title}>
            <div><strong>{title}</strong><p>{body}</p><p><b>{c.proof}:</b> {proof}</p></div>
          </li>)}
        </ul>
      </section>

      <section aria-labelledby="cv-experience">
        <h3 id="cv-experience">{t.about.experience}</h3>
        <ol className={styles.timeline}>
          {profile.items.map((item) => <li key={item.org}>
            <bdi>{item.period}</bdi>
            <strong>{item.role} · <bdi>{item.org}</bdi></strong>
            <details>
              <summary>{c.tasks}</summary>
              <ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
            </details>
          </li>)}
          <li><bdi>{profile.education.period}</bdi><strong>{profile.education.degree}</strong><p>{profile.education.org}</p></li>
        </ol>
      </section>

      <section aria-labelledby="cv-certs">
        <h3 id="cv-certs">{c.certs}</h3>
        <ul className={styles.certs}>
          {extras.certs.filter((cert) => !/AAST|W3Schools/.test(cert.issuer)).map((cert) => <li key={cert.name}><strong>{cert.name}</strong><span>{cert.issuer}</span></li>)}
        </ul>
      </section>
    </article>
  );
}
