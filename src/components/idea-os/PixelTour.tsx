"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Project } from "@/content/types";
import { withBase } from "@/lib/site";
import type { Language } from "./copy";
import { Glyph } from "./icons";
import { PixelCharacter, type Pose } from "./PixelCharacter";
import styles from "./PixelTour.module.css";

const starts = [0, 18, 36, 50];
const poses: Pose[] = ["wave", "point", "cap", "heart"];

function introduction(project: Project, ar: boolean) {
  switch (project.slug) {
    case "caper-egypt":
      return ar
        ? "كابر مصر موقع توعية عن الوقاية من السرطان والكشف المبكر. جرّب تتصفّح الدليل من الموبايل وشوف إزاي توصل للمعلومة."
        : "CAPER Egypt shares information about cancer prevention and early detection. Try the mobile view and explore the guides.";
    case "satt":
      return ar
        ? "جرّب تبدّل اللغة. هشام بنى الموقع بالعربي والإنجليزي، وخلّى فريق المؤسسة يقدر ينشر أبحاثه وفعالياته بنفسه."
        : "Try switching languages. Hesham built both layouts and gave the foundation a way to publish research and events on its own.";
    case "cancer-center":
      return ar
        ? "هنا الزائر بيدوّر على دكتور أو خدمة. هشام جمع الاتنين في موقع واحد، والفريق يقدر يحدّث البيانات من لوحة الإدارة."
        : "Visitors come here to find a doctor or a service. Hesham brought both into one site and gave the team a dashboard to keep the details current.";
    default:
      return project.headline;
  }
}

export default function PixelTour({ lang, projects, onClose, onProject, onContact }: {
  lang: Language;
  projects: Project[];
  onClose: () => void;
  onProject: (slug: string) => void;
  onContact: () => void;
}) {
  const ar = lang === "ar";
  const panel = useRef<HTMLDialogElement>(null);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const current = useRef(0);
  const epoch = useRef<number | null>(null);
  const index = starts.findLastIndex((time) => elapsed >= time);
  const project = index < 2 ? projects[index] : undefined;
  const finish = useEffectEvent(onContact);
  const pdf = withBase("/resume.pdf");
  const labels = ar ? ["مشروع ١", "مشروع ٢", "السيرة الذاتية", "التواصل"] : ["Project 1", "Project 2", "CV", "Contact"];

  useEffect(() => {
    const dialog = panel.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  // Measure elapsed foreground time rather than counting interval callbacks.
  useEffect(() => {
    if (paused) return;
    let timer = 0;
    function tick() {
      const now = performance.now();
      if (epoch.current === null) epoch.current = now - current.current * 1000;
      const seconds = (now - epoch.current) / 1000;
      current.current = seconds;
      if (seconds >= 60) {
        clearInterval(timer);
        finish();
      } else setElapsed(Math.floor(seconds));
    }
    function resume() {
      clearInterval(timer);
      if (document.hidden) return;
      epoch.current = performance.now() - current.current * 1000;
      timer = window.setInterval(tick, 200);
    }
    resume();
    document.addEventListener("visibilitychange", resume);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [paused]);

  function jump(step: number) {
    if (step >= starts.length) return onContact();
    current.current = starts[step];
    epoch.current = null;
    setLive(false);
    setElapsed(current.current);
    panel.current?.scrollTo(0, 0);
  }

  const title = project?.title ?? (index === 2
    ? ar ? "هشام عصام" : "Hesham Essam"
    : ar ? "نبدأ بفكرتك؟" : "What would you like to build?");
  const story = project ? introduction(project, ar) : index === 2
    ? ar ? "من دعم المستخدمين لبناء مواقع كاملة. هتلاقي خبرة هشام في React وAngular وتطوير واجهات البرمجة في السيرة الذاتية."
      : "From helping users to building entire sites. Hesham’s CV covers his work in React, Angular and API development."
    : ar ? "احكي لهشام مين هيستخدم مشروعك وإيه اللي عايز تسهّله عليهم. هفتح لك نافذة التواصل في آخر الجولة."
      : "Tell Hesham who the project is for and what you want to make easier. I’ll open Contact when our minute is up.";

  return (
    <dialog ref={panel} className={styles.tour} data-pixel-tour data-step={index} aria-labelledby="tour-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <header className={styles.top}>
        <strong id="tour-title">{ar ? "جولة في ٦٠ ثانية مع بيكسل" : "60 seconds with Pixel"}</strong>
        <time dir="ltr" role="timer">{String(Math.floor((60 - elapsed) / 60)).padStart(2, "0")}:{String((60 - elapsed) % 60).padStart(2, "0")}</time>
        <button type="button" onClick={onClose} aria-label={ar ? "إنهاء الجولة" : "End tour"}><Glyph name="close" /></button>
      </header>
      <nav className={styles.rail} aria-label={ar ? "محطات الجولة" : "Tour stops"}>
        {labels.map((label, step) => <button key={label} type="button" aria-current={step === index ? "step" : undefined}
          onClick={() => jump(step)}>{label}
          <span><i style={{ width: Math.min(100, Math.max(0, (elapsed - starts[step]) / ((starts[step + 1] ?? 60) - starts[step]) * 100)) + "%" }} /></span>
        </button>)}
      </nav>
      <div className={styles.inside}>
        {live && project?.embeddable ? (
          <div className={styles.frame}>
            <iframe src={project.url} title={project.title} sandbox="allow-scripts allow-same-origin allow-forms allow-popups" referrerPolicy="strict-origin-when-cross-origin" />
            <a href={project.url} target="_blank" rel="noreferrer">{project.urlLabel} ↗</a>
          </div>
        ) : project?.screenshots ? (
          <button className={styles.shot} type="button" onClick={() => onProject(project.slug)}
            aria-label={project.urlLabel + (ar ? " — افتح تفاصيل المشروع" : " — Open project details")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={withBase(project.screenshots.desktop)} alt={project.screenshots.altDesktop} width={1280} height={800} />
            <span dir="ltr">{project.urlLabel} ↗</span>
          </button>
        ) : index === 2 ? (
          <a className={styles.cv} href={pdf} target="_blank" rel="noreferrer" onClick={() => setPaused(true)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={withBase("/portrait.jpg")} width={120} height={120} alt="" />
            <strong>{ar ? "مطوّر ويب متكامل" : "Full-stack developer"}</strong>
            <span dir="ltr">React · Angular · TypeScript</span>
            <b>{ar ? "عرض السيرة الذاتية" : "View CV"} ↗</b>
          </a>
        ) : (
          <div className={styles.finale}><PixelCharacter size="roam" pose="cheer" /><span>{ar ? "الشاي عليّا!" : "Tea’s on me!"}</span></div>
        )}
        <div className={styles.talk} aria-live="polite" aria-atomic="true">
          <div className={styles.host}><PixelCharacter key={index} size="roam" pose={poses[index]} /></div>
          <h2>{title}</h2>
          <p>{story}</p>
          {project ? (
            <div className={styles.actions}>
              {project.embeddable
                ? <button type="button" data-tour-live onClick={() => { setPaused(true); setLive(!live); }}>
                    {live ? ar ? "اعرض اللقطة" : "Show screenshot" : ar ? "جرّب الموقع هنا" : "Try it here"}
                  </button>
                : <a href={project.url} target="_blank" rel="noreferrer" onClick={() => setPaused(true)}>{ar ? "زيارة الموقع" : "Visit live site"} ↗</a>}
              <button type="button" onClick={() => onProject(project.slug)}>{ar ? "تفاصيل المشروع" : "Project details"}</button>
            </div>
          ) : index === 2 ? (
            <div className={styles.actions}><a href={pdf} download onClick={() => setPaused(true)}>{ar ? "نزّل السيرة الذاتية" : "Download CV"} · PDF</a></div>
          ) : null}
        </div>
      </div>
      <footer className={styles.transport}>
        <button type="button" disabled={!index} onClick={() => jump(index - 1)}>{ar ? "السابق" : "Previous"}</button>
        <button type="button" data-pause onClick={() => { setLive(false); setPaused(!paused); }}>
          <b aria-hidden="true">{paused ? "▶" : "Ⅱ"}</b>
          {paused ? ar ? "كمّل" : "Resume" : ar ? "إيقاف مؤقت" : "Pause"}
        </button>
        <button type="button" data-next onClick={() => jump(index + 1)}>
          {index === 3 ? ar ? "افتح التواصل" : "Open Contact" : ar ? "التالي" : "Next"} <Glyph name="arrow" />
        </button>
      </footer>
    </dialog>
  );
}
