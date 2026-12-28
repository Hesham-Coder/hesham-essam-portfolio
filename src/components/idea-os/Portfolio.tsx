"use client";

import { Fragment, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { Project } from "@/content/types";
import { withBase } from "@/lib/site";
import { careLinkNotes, screenshotNotes, type PreviewDevice } from "./project-notes";
import { animateProjectPreview, captureProjectPreview, type ProjectPreviewOrigin } from "./project-transition";
import { playUi } from "@/lib/ui-sound";
import { TryIt } from "./TryIt";
import styles from "./Portfolio.module.css";

type Language = "ar" | "en";

const copy = {
  en: {
    title: "Project Explorer",
    intro: "Explore shipped platforms and the engineering behind them.",
    count: (total: number) => `${total} ${total === 1 ? "project" : "projects"}`,
    open: "Open project",
    openNamed: (title: string) => `Open ${title}`,
    caseStudy: "Full case study",
    previewView: "Preview view",
    designNotes: "Design notes",
    selectPoint: "Select a numbered point to explore a decision.",
    desktop: "Desktop",
    mobile: "Mobile",
    liveView: "Live",
    livePreview: "Live preview",
    livePreviewNamed: (title: string) => `Open live preview of ${title}`,
    liveTitle: (title: string) => `${title}, live website`,
    liveCaption: "Interact with the live site here or open it in a new tab.",
    walkthrough: "Engineering walkthrough",
    walkthroughView: "Walkthrough view",
    architecture: "Architecture",
    systemArchitecture: "System architecture",
    role: "My role",
    repository: "View repository",
    live: "Visit live site",
    liveNamed: (title: string) => `Visit live site for ${title} (opens in a new tab)`,
    overview: "Project overview",
    problem: "Business problem",
    decision: "Key decision",
    implementation: "Implementation",
    outcome: "Verified outcome",
    technology: "Technology",
    build: "Build something like this for my business",
    context: (title: string) => `Build something like ${title} for my business`,
  },
  ar: {
    title: "مستكشف المشاريع",
    intro: "استكشف المشاريع المنشورة والعمل الهندسي وراءها.",
    count: (total: number) => `عدد المشاريع ${total.toLocaleString("ar-EG")}`,
    open: "فتح المشروع",
    openNamed: (title: string) => `فتح ${title}`,
    caseStudy: "دراسة الحالة الكاملة",
    previewView: "طريقة العرض",
    designNotes: "قرارات التصميم",
    selectPoint: "اختار نقطة مرقّمة عشان تعرف القرار اللي وراها.",
    desktop: "سطح المكتب",
    mobile: "الهاتف",
    liveView: "مباشر",
    livePreview: "معاينة مباشرة",
    livePreviewNamed: (title: string) => `فتح معاينة مباشرة لموقع ${title}`,
    liveTitle: (title: string) => `موقع ${title} مباشر`,
    liveCaption: "تقدر تجرّب الموقع هنا أو تفتحه في تبويب جديد.",
    walkthrough: "جولة هندسية",
    walkthroughView: "أقسام الجولة الهندسية",
    architecture: "البنية",
    systemArchitecture: "بنية النظام",
    role: "دوري في المشروع",
    repository: "عرض المستودع",
    live: "زيارة الموقع",
    liveNamed: (title: string) => `زيارة موقع ${title} (يفتح في تبويب جديد)`,
    overview: "ملخّص المشروع",
    problem: "حاجة المشروع",
    decision: "قرار رئيسي",
    implementation: "التنفيذ",
    outcome: "النتيجة الموثّقة",
    technology: "التقنيات",
    build: "عايز مشروع زي ده لشغلي",
    context: (title: string) => `عايز مشروع زي «${title}» لشغلي`,
  },
};

function CaseLink({ project, lang }: { project: Project; lang: Language }) {
  return (
    <a className={styles.textLink} href={withBase(`${lang === "ar" ? "/ar" : ""}/case/${project.slug}/`)}>
      {copy[lang].caseStudy} <span className={styles.directional} aria-hidden="true">↗</span>
    </a>
  );
}

function LiveSiteLink({ project, lang, className, showDomain = false }: {
  project: Project;
  lang: Language;
  className: string;
  showDomain?: boolean;
}) {
  const t = copy[lang];
  return (
    <a className={className} href={project.url} target="_blank" rel="noreferrer" aria-label={t.liveNamed(project.title)}>
      <span>
        {t.live}
        {showDomain && <bdi className={styles.siteDomain}>{project.urlLabel}</bdi>}
      </span>
      <span className={styles.directional} aria-hidden="true">↗</span>
    </a>
  );
}

export function Work({
  projects,
  onProject,
  lang = "en",
}: {
  projects: Project[];
  onProject: (slug: string, origin?: ProjectPreviewOrigin, live?: boolean) => void;
  lang?: Language;
}) {
  const t = copy[lang];
  const grid = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(0);
  const hover = useRef(0);

  function bring(index: number) {
    window.clearTimeout(hover.current);
    if (index === front) return;
    setFront(index);
    playUi("tap");
  }

  function skipToProjects() {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    grid.current?.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    grid.current?.querySelector<HTMLButtonElement>("article[data-open] > button")?.focus({ preventScroll: true });
  }

  function openPreview(slug: string, button: HTMLButtonElement) {
    const image = button.closest("article")?.querySelector<HTMLImageElement>("[data-project-card-image]");
    onProject(slug, image ? captureProjectPreview(image) : undefined);
  }

  return (
    <section className={styles.app} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className={styles.intro}>
        <div>
          <h2>{t.title}</h2>
          <p>{t.intro}</p>
        </div>
        <span className={styles.label}>{t.count(projects.length)}</span>
      </header>

      <TryIt lang={lang} onSkip={skipToProjects} />

      {/* Three files in a drawer: the one you stand on comes to the front and shows its site. */}
      <div className={styles.drawer} ref={grid}>
        {projects.map((project, index) => {
          const open = index === front;
          return <article className={styles.file} key={project.slug} data-open={open || undefined} data-depth={(index - front + projects.length) % projects.length}
            style={{ "--at": index, "--of": projects.length } as CSSProperties}>
            <button type="button" className={styles.tab} aria-expanded={open} aria-controls={`file-${project.slug}`}
              onClick={() => bring(index)} onFocus={() => bring(index)}
              onPointerEnter={(event) => { if (event.pointerType === "mouse") hover.current = window.setTimeout(() => bring(index), 90); }}
              onPointerLeave={() => window.clearTimeout(hover.current)}>
              <bdi>{project.title.split(" — ")[0]}</bdi>
            </button>
            <div className={styles.sheet} id={`file-${project.slug}`} inert={!open}>
              <button className={styles.peek} type="button" onClick={(event) => openPreview(project.slug, event.currentTarget)}
                aria-label={project.screenshots ? t.openNamed(project.title) : `${t.openNamed(project.title)}. ${project.stack.slice(0, 3).join(", ")}`}>
                {project.screenshots ? <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={withBase(project.screenshots.desktop)} alt="" width={1280} height={800} loading="lazy" data-project-card-image />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className={styles.phoneShot} src={withBase(project.screenshots.mobile)} alt="" width={390} height={844} loading="lazy" />
                </> : <span className={styles.blueprint} aria-hidden="true">
                  {project.stack.slice(0, 3).map((technology) => (
                    <Fragment key={technology}><span><bdi>{technology}</bdi></span>{" "}</Fragment>
                  ))}
                </span>}
              </button>
              <div className={styles.cardContent}>
                {project.sector && <p className={styles.label}>{project.sector}</p>}
                <h3>{project.title}</h3>
                <p>{project.headline}</p>
                <span className={styles.status}>{project.status}</span>
                <div className={styles.cardActions}>
                  <button className={styles.button} type="button" onClick={(event) => openPreview(project.slug, event.currentTarget)}>
                    {t.open} <span className={styles.directional} aria-hidden="true">→</span>
                  </button>
                  {project.embeddable && project.screenshots ? (
                    <button className={`${styles.button} ${styles.cardLiveButton}`} type="button" aria-label={t.livePreviewNamed(project.title)} onClick={() => onProject(project.slug, undefined, true)}>
                      <span className={styles.liveDot} aria-hidden="true" />{t.livePreview}
                    </button>
                  ) : project.url !== project.repoUrl && <LiveSiteLink project={project} lang={lang} className={styles.button} showDomain />}
                  {project.dossier.problem && <CaseLink project={project} lang={lang} />}
                </div>
              </div>
            </div>
          </article>;
        })}
      </div>
    </section>
  );
}

function Screenshot({
  project, shots, lang, origin, initiallyLive,
}: {
  project: Project;
  shots: NonNullable<Project["screenshots"]>;
  lang: Language;
  origin?: ProjectPreviewOrigin;
  initiallyLive: boolean;
}) {
  const [{ view, switched }, setPreview] = useState<{ view: PreviewDevice; switched: boolean }>({ view: "desktop", switched: false });
  const [live, setLive] = useState(initiallyLive && Boolean(project.embeddable));
  const [selected, setSelected] = useState(0);
  const image = useRef<HTMLImageElement>(null);
  const cancelFlight = useRef<(() => void) | undefined>(undefined);
  const notePanel = useRef<HTMLDivElement>(null);
  const noteId = useId();
  const mobile = !live && view === "mobile";
  const t = copy[lang];
  const notes = live ? [] : screenshotNotes[project.slug] ?? [];
  const note = notes[selected]?.[lang];

  useLayoutEffect(() => {
    const target = image.current;
    if (!origin || target?.dataset.device !== "desktop") return;
    const cancel = animateProjectPreview(origin, target);
    cancelFlight.current = cancel;
    return () => {
      cancel?.();
      cancelFlight.current = undefined;
    };
  }, [origin]);

  function switchDevice(next: PreviewDevice) {
    if (view === next && !live) return;
    cancelFlight.current?.();
    setLive(false);
    setPreview({ view: next, switched: true });
  }

  function selectNote(index: number, point: HTMLButtonElement, pointer: boolean) {
    setSelected(index);
    const panel = notePanel.current;
    const body = point.closest("[data-window-body]");
    if (pointer && panel && body && panel.getBoundingClientRect().top >= body.getBoundingClientRect().bottom - 50) {
      panel.scrollIntoView({ block: "nearest" });
    }
  }

  return (
    <figure className={styles.media}>
      <div className={styles.mediaBar}>
        {project.url !== project.repoUrl
          ? <LiveSiteLink project={project} lang={lang} className={`${styles.button} ${styles.previewSiteLink}`} showDomain />
          : <bdi className={styles.label}>{project.urlLabel}</bdi>}
        <div className={styles.switch} role="group" aria-label={t.previewView}>
          {project.embeddable && <button type="button" aria-pressed={live} onClick={() => {
            cancelFlight.current?.();
            setLive(true);
          }}><span className={styles.liveDot} aria-hidden="true" />{t.liveView}</button>}
          <button type="button" aria-pressed={!live && !mobile} onClick={() => switchDevice("desktop")}>{t.desktop}</button>
          <button type="button" aria-pressed={mobile} onClick={() => switchDevice("mobile")}>{t.mobile}</button>
        </div>
      </div>
      <div className={styles.previewLayout} data-has-notes={Boolean(note)}>
        {live ? <iframe
          className={styles.liveFrame}
          src={project.url}
          title={t.liveTitle(project.title)}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          referrerPolicy="strict-origin-when-cross-origin"
        /> : <div className={styles.capture}>
          <div className={styles.previewFrame} data-device={view} data-switched={switched}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={image}
              key={view}
              src={withBase(shots[view])}
              alt={mobile ? shots.altMobile : shots.altDesktop}
              width={mobile ? 780 : 1280}
              height={mobile ? 1688 : 800}
              data-device={view}
              data-project-preview-target
            />
            {notes.map(({ position, [lang]: point }, index) => {
              const [x, y] = position[view];
              const number = (index + 1).toLocaleString(lang);
              return <button
                key={point.title}
                type="button"
                className={styles.previewPoint}
                style={{ "--point-x": `${x}%`, "--point-y": `${y}%` } as CSSProperties}
                aria-label={`${number}. ${point.title}`}
                aria-pressed={selected === index}
                aria-controls={noteId}
                onClick={(event) => selectNote(index, event.currentTarget, event.detail !== 0)}
              >{number}</button>;
            })}
          </div>
        </div>}
        {note && <div className={styles.previewNotes} ref={notePanel}>
          <p className={styles.label}>{t.designNotes}</p>
          <p className={styles.noteInstruction}>{t.selectPoint}</p>
          <div id={noteId} className={styles.previewNote} aria-live="polite">
            <span className={styles.noteNumber} aria-hidden="true">{(selected + 1).toLocaleString(lang)}</span>
            <div><h3>{note.title}</h3><p>{note.body}</p></div>
          </div>
        </div>}
      </div>
      <figcaption className={styles.caption}>{live ? t.liveCaption : shots.caption}</figcaption>
    </figure>
  );
}

function Walkthrough({ project, lang }: { project: Project; lang: Language }) {
  const [view, setView] = useState<"architecture" | "role">("architecture");
  const [selected, setSelected] = useState(0);
  const noteId = useId();
  const t = copy[lang];
  const note = careLinkNotes[selected][lang];

  return (
    <div className={styles.media}>
      <div className={styles.mediaBar}>
        <span className={styles.label}>{t.walkthrough}</span>
        <div className={styles.switch} role="group" aria-label={t.walkthroughView}>
          <button
            type="button"
            aria-pressed={view === "architecture"}
            onClick={() => setView("architecture")}
          >{t.architecture}</button>
          <button type="button" aria-pressed={view === "role"} onClick={() => setView("role")}>{t.role}</button>
        </div>
      </div>
      <div className={styles.walkthrough}>
        <div aria-live="polite">
          <h3>{view === "architecture" ? t.systemArchitecture : t.role}</h3>
          <p>{project.dossier[view] || project.summary}</p>
        </div>
        {view === "architecture" && project.slug === "carelink" && <>
          <div className={styles.diagramPoints} role="group" aria-label={t.designNotes}>
            {careLinkNotes.map((item, index) => <button
              key={item[lang].title}
              type="button"
              aria-pressed={selected === index}
              aria-controls={noteId}
              onClick={() => setSelected(index)}
            >
              <span className={styles.noteNumber} aria-hidden="true">{(index + 1).toLocaleString(lang)}</span>
              {item[lang].title}
            </button>)}
          </div>
          <p id={noteId} className={styles.diagramNote} aria-live="polite">{note.body}</p>
        </>}
      </div>
    </div>
  );
}

export function ProjectDetail({
  project,
  onContact,
  lang = "en",
  origin,
  initiallyLive = false,
  previewRequest,
}: {
  project: Project;
  onContact: (context: string) => void;
  lang?: Language;
  origin?: ProjectPreviewOrigin;
  initiallyLive?: boolean;
  previewRequest?: number;
}) {
  const { dossier, screenshots } = project;
  const t = copy[lang];
  const details: [label: string, text: string | undefined][] = [
    [t.overview, project.summary],
    [t.problem, dossier.problem],
    [t.role, screenshots && dossier.role],
    [t.architecture, screenshots && dossier.architecture],
    [t.decision, dossier.decisions],
    [t.implementation, dossier.solution],
    [t.outcome, dossier.outcome],
    [t.technology, dossier.tech],
  ];

  return (
    <article className={styles.app} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className={styles.detailIntro}>
        <div className={styles.meta}>
          {project.sector && <span className={styles.label}>{project.sector}</span>}
          <span className={styles.status}>{project.status}</span>
          {project.year && <span className={styles.label}>{project.year}</span>}
        </div>
        <h2>{project.title}</h2>
        <p>{project.headline}</p>
      </header>

      {screenshots
        ? <Screenshot key={`${project.slug}:${previewRequest ?? 0}`} project={project} shots={screenshots} lang={lang} origin={origin} initiallyLive={initiallyLive} />
        : (dossier.architecture || dossier.role) && <Walkthrough key={project.slug} project={project} lang={lang} />}

      <div className={`${styles.cardActions} ${styles.projectLinks}`}>
        {project.repoUrl === project.url ? (
          <a className={styles.button} href={project.url} target="_blank" rel="noreferrer">
            {t.repository} <span className={styles.directional} aria-hidden="true">↗</span>
          </a>
        ) : !screenshots && <LiveSiteLink project={project} lang={lang} className={styles.button} />}
        {project.repoUrl && project.repoUrl !== project.url && (
          <a className={styles.textLink} href={project.repoUrl} target="_blank" rel="noreferrer">
            {t.repository} <span className={styles.directional} aria-hidden="true">↗</span>
          </a>
        )}
        {dossier.problem && <CaseLink project={project} lang={lang} />}
      </div>
      <dl className={styles.dossier}>
        {details.map(([label, text]) => text && <div key={label}><dt>{label}</dt><dd dir="auto">{text}</dd></div>)}
      </dl>

      <div className={styles.projectContact}>
        <button className={styles.primaryButton} type="button" onClick={() => onContact(t.context(project.title))}>
          {t.build} <span className={styles.directional} aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  );
}
