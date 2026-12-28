"use client";

import { lazy, Suspense, useCallback, useEffect, useReducer, useRef, useState, type ReactNode, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import type { Project, SiteContent } from "@/content/types";
import { ContactDock } from "@/components/ContactDock";
import { filmMessage } from "@/lib/contact";
import { person, withBase } from "@/lib/site";
import { playUi, SOUND_KEY } from "@/lib/ui-sound";
import { copy, type Language } from "./copy";
import { DeskNote } from "./DeskNote";
import type { CvExtras } from "./About";
import { addStep, JOURNEY_KEY, readJourney } from "./journey-steps";
import type { SavedIdea } from "./IdeaPop";
import { desktopReducer, initialDesktop } from "./desktop-state";
import { Glyph, TileIcon, type IconName } from "./icons";
import { FilmSlip, FilmTurn, turnTime, type FilmTurnPhase, type SlipSpot } from "./FilmSlip";
import type { ProjectPreviewOrigin } from "./project-transition";
import Welcome from "./Welcome";
import { WindowFrame } from "./WindowFrame";
import styles from "./Desktop.module.css";

const Work = lazy(() => import("./Portfolio").then((module) => ({ default: module.Work })));
const ProjectDetail = lazy(() => import("./Portfolio").then((module) => ({ default: module.ProjectDetail })));
const IdeaPop = lazy(() => import("./IdeaPop"));
const Playground = lazy(() => import("./Playground"));
const Inbox = lazy(() => import("./Inbox"));
const Collaborate = lazy(() => import("./Collaborate"));
const Film530 = lazy(() => import("./Film530"));
const About = lazy(() => import("./About"));
const Games = lazy(() => import("./Games"));

type Experiment = "design" | "interaction" | "automation" | "comparison";
type Preferences = { motion: "essential" | "balanced" | "enhanced"; wallpaper: "lavender" | "sage" | "ivory" };
type App = { id: string; title: string; dock: string; icon: IconName; description: string; width: number; height: number };
type AppId = keyof typeof copy.en.apps;

const defaultPrefs: Preferences = { motion: "balanced", wallpaper: "lavender" };
const defaultPrefsJSON = JSON.stringify(defaultPrefs);
const memory = new Map<string, string>();

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener("idea-os-storage", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("idea-os-storage", listener);
  };
}

function readStorage(key: string, fallback: string) {
  try {
    return memory.get(key) ?? localStorage.getItem(key) ?? fallback;
  } catch {
    return memory.get(key) ?? fallback;
  }
}

function useStoredString(key: string, fallback: string) {
  return useSyncExternalStore(subscribe, () => readStorage(key, fallback), () => fallback);
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
  window.dispatchEvent(new Event("idea-os-storage"));
}

function recordStep(key: string, title?: string) {
  writeStorage(JOURNEY_KEY, JSON.stringify(addStep(readJourney(readStorage(JOURNEY_KEY, "[]")), key, Date.now(), title)));
}

function readPreferences(raw: string): Preferences {
  try {
    const saved = JSON.parse(raw) as Partial<Preferences>;
    return {
      motion: saved.motion === "essential" || saved.motion === "enhanced" ? saved.motion : "balanced",
      wallpaper: saved.wallpaper === "sage" || saved.wallpaper === "ivory" ? saved.wallpaper : "lavender",
    };
  } catch {
    return defaultPrefs;
  }
}

function readIdeas(raw: string): SavedIdea[] {
  try {
    const value: unknown = JSON.parse(raw);
    if (Array.isArray(value)) return value.filter((idea) =>
      idea && typeof idea.id === "string" && typeof idea.title === "string" && typeof idea.detail === "string");
  } catch { /* An invalid local draft can be replaced on the next save. */ }
  return [];
}

const appLayout: { id: AppId; icon: IconName; width: number; height: number }[] = [
  { id: "welcome", icon: "welcome", width: 960, height: 657 },
  { id: "work", icon: "work", width: 1000, height: 675 },
  { id: "about", icon: "profile", width: 940, height: 695 },
  { id: "pop", icon: "pop", width: 970, height: 710 },
  { id: "lab", icon: "lab", width: 1010, height: 680 },
  { id: "inbox", icon: "inbox", width: 720, height: 575 },
  { id: "games", icon: "games", width: 660, height: 660 },
  { id: "contact", icon: "contact", width: 920, height: 695 },
  { id: "settings", icon: "settings", width: 600, height: 460 },
];

function PreferencesApp({ lang, prefs, onChange }: { lang: Language; prefs: Preferences; onChange: (prefs: Preferences) => void }) {
  const t = copy[lang].settings;
  return (
    <div className={styles.preferences}>
      <h2>{t.heading}</h2>
      <fieldset>
        <legend>{t.wallpaper}</legend>
        <div className={styles.swatches}>
          {(["lavender", "sage", "ivory"] as const).map((wallpaper) => <label key={wallpaper}>
            <input type="radio" name="idea-wallpaper" value={wallpaper} checked={prefs.wallpaper === wallpaper} onChange={() => onChange({ ...prefs, wallpaper })} />
            <span data-wallpaper={wallpaper} />
            {t.wallpapers[wallpaper]}
          </label>)}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t.motion}</legend>
        <div className={styles.modeOptions}>
          {(["essential", "balanced", "enhanced"] as const).map((motion) => <label key={motion}>
            <input type="radio" name="idea-motion" value={motion} checked={prefs.motion === motion} onChange={() => onChange({ ...prefs, motion })} />
            <span><strong>{t.modes[motion][0]}</strong><small>{t.modes[motion][1]}</small></span>
          </label>)}
        </div>
        <p>{t.reduced}</p>
      </fieldset>
    </div>
  );
}

type DesktopProps = { lang: Language; projects: Project[]; profile: SiteContent["origin"]; cv: CvExtras };

function subscribeToLocation(change: () => void) {
  window.addEventListener("popstate", change);
  window.addEventListener("idea-os-film", change);
  return () => {
    window.removeEventListener("popstate", change);
    window.removeEventListener("idea-os-film", change);
  };
}

function getFilmQuery() {
  const values = new URLSearchParams(window.location.search).getAll("film");
  return values.length === 1 && values[0] === "530" ? values[0] : null;
}

const staticFilmQuery = () => null;

export default function Desktop(props: DesktopProps) {
  const film = useSyncExternalStore(subscribeToLocation, getFilmQuery, staticFilmQuery);
  const is530 = film === "530" && props.lang === "ar";
  // From the slip, the desktop stays as it was left, out of sight, until the film is over.
  const [picked, setPicked] = useState<{ spot: SlipSpot; from: number; calm: boolean; audio?: AudioContext }>();
  const [turn, setTurn] = useState<FilmTurnPhase>();
  const [behind, setBehind] = useState(false);
  const arrived = useStoredString("idea-os:film-530", "") === "arrived";
  const phase = behind && !is530 ? "returning" : turn;
  const calm = Boolean(picked?.calm);
  useEffect(() => {
    if (film) return () => { delete document.documentElement.dataset.film; };
  }, [film]);
  useEffect(() => {
    if (phase !== "returning" && phase !== "open") return;
    const timer = window.setTimeout(() => {
      setTurn(undefined);
      if (phase === "returning") setBehind(false);
    }, calm ? turnTime.calm : turnTime[phase]);
    return () => window.clearTimeout(timer);
  }, [phase, calm]);

  async function pick(spot: SlipSpot, still: boolean) {
    const less = still || window.matchMedia("(prefers-reduced-motion: reduce)").matches, now = new Date();
    // Sound has to be asked for inside the press itself.
    const audio = window.AudioContext && new AudioContext();
    void audio?.resume().catch(() => undefined);
    setPicked({ spot, from: now.getHours() * 60 + now.getMinutes(), calm: less, audio });
    setTurn("falling");
    // What the film needs first comes while the desktop falls.
    void import("./film530/pixel-live.mjs").catch(() => undefined);
    void fetch(withBase("/media/film530/1.mp3")).catch(() => undefined);
    try {
      await Promise.all([import("./Film530"), new Promise((done) => window.setTimeout(done, less ? turnTime.calm : turnTime.falling))]);
    } catch {
      setTurn(undefined);
      void audio?.close().catch(() => undefined);
      return;
    }
    document.documentElement.dataset.film = "530";
    window.history.pushState(null, "", "?film=530");
    flushSync(() => { setBehind(true); setTurn("cover"); });
    window.dispatchEvent(new Event("idea-os-film"));
  }

  function leave() {
    setTurn("closing");
    window.setTimeout(() => window.history.back(), turnTime.closing);
  }

  return <>
    {/* A film address never paints the desktop underneath, or downloads its artwork. */}
    {props.lang === "ar" && <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{
      __html: `(function(q){if(q.length===1&&q[0]==="530")document.documentElement.dataset.film=q[0]})(new URLSearchParams(location.search).getAll("film"))`,
    }} />}
    {is530 ? <Suspense fallback={<ContactDock lang="ar" filmLines={filmMessage({ watched: false }).join("\n")} />}>
      <Film530 audio={behind ? picked?.audio : undefined} onBegin={behind ? () => setTurn("open") : undefined} onLeave={behind ? leave : undefined}
        onArrive={() => writeStorage("idea-os:film-530", "arrived")} />
    </Suspense> : null}
    {(behind || !is530) && <PortfolioDesktop key="desktop" {...props} turn={calm ? undefined : phase} busy={Boolean(phase)}
      slip={props.lang === "ar" && ((still) => <FilmSlip arrived={arrived} phase={phase} onPick={(spot) => void pick(spot, still)} />)} />}
    {phase && picked && <FilmTurn phase={phase} {...picked} arrived={arrived} />}
  </>;
}

type TurningProps = { turn?: FilmTurnPhase; busy: boolean; slip: false | ((still: boolean) => ReactNode) };

function PortfolioDesktop({ lang, projects, profile, cv, turn, busy, slip }: DesktopProps & TurningProps) {
  const t = copy[lang];
  const d = t.desktop;
  const apps = appLayout.map((app) => {
    const [title, dock, description] = t.apps[app.id];
    return { ...app, title, dock, description };
  });
  const [desktop, dispatch] = useReducer(desktopReducer, initialDesktop);
  const [launcher, setLauncher] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [contexts, setContexts] = useState<string[]>([]);
  const [experiment, setExperiment] = useState<{ name: Experiment; revision: number }>();
  const [previews, setPreviews] = useState<Record<string, { live: boolean; request: number }>>({});
  const [projectOpening, setProjectOpening] = useState<{ id: string; origin: ProjectPreviewOrigin }>();
  const [focusRequest, queueFocus] = useReducer((revision: number) => revision + 1, 0);
  const stage = useRef<HTMLDivElement>(null);
  const launcherButton = useRef<HTMLButtonElement>(null);
  const launcherPanel = useRef<HTMLDivElement>(null);
  const prefs = readPreferences(useStoredString("idea-os:preferences", defaultPrefsJSON));
  const ideas = readIdeas(useStoredString("idea-os:ideas", "[]"));
  const arrivedAtFilm = useStoredString("idea-os:film-530", "") === "arrived";
  const journey = readJourney(useStoredString(JOURNEY_KEY, "[]"));
  const sound = useStoredString(SOUND_KEY, "on") !== "off";
  const active = desktop.windows.findLast((entry) => !entry.minimized)?.id;
  const latestFocus = useRef(0);

  useEffect(() => {
    if (!focusRequest || focusRequest === latestFocus.current) return;
    latestFocus.current = focusRequest;
    const node = stage.current?.querySelector<HTMLElement>(`[data-window][data-active="true"] [data-window-heading]`);
    (node ?? launcherButton.current)?.focus({ preventScroll: true });
  }, [focusRequest]);

  useEffect(() => {
    if (launcher) launcherPanel.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [launcher]);

  const open = useCallback((id: string) => {
    playUi("open");
    if (id.startsWith("project-")) recordStep(`project:${id.slice("project-".length)}`);
    else if (["work", "about", "pop", "lab", "contact"].includes(id)) recordStep(`app:${id}`);
    setLauncher(false);
    setAnnouncement("");
    dispatch({ type: "open", id });
    queueFocus();
  }, []);

  useEffect(() => {
    function openLinkedApp() {
      const hash = window.location.hash.slice(1);
      if (hash === "next" || hash === "contact") open("contact");
      else if (appLayout.some((app) => app.id === hash) || projects.some((project) => `project-${project.slug}` === hash)) open(hash);
    }
    window.addEventListener("hashchange", openLinkedApp);
    openLinkedApp();
    return () => window.removeEventListener("hashchange", openLinkedApp);
  }, [open, projects]);

  function dismiss(kind: "close" | "minimize", id: string) {
    playUi(kind);
    if (projectOpening?.id === id) setProjectOpening(undefined);
    dispatch({ type: kind, id });
    queueFocus();
  }

  function showDesktop() {
    playUi("minimize");
    setLauncher(false);
    setProjectOpening(undefined);
    dispatch({ type: "desktop" });
    queueFocus();
  }

  const openProject = useCallback((slug: string, origin?: ProjectPreviewOrigin, live = false) => {
    if (!projects.some((project) => project.slug === slug)) return;
    const id = `project-${slug}`;
    setPreviews((last) => ({ ...last, [slug]: { live, request: (last[slug]?.request ?? 0) + 1 } }));
    const existing = desktop.windows.some((entry) => entry.id === id);
    setProjectOpening(origin && !existing ? { id, origin } : undefined);
    open(id);
  }, [desktop.windows, open, projects]);

  const openContact = useCallback((context: string) => {
    const value = context.trim();
    if (value) setContexts((items) => Array.from(new Set([...items, value])));
    open("contact");
  }, [open]);

  const openExperiment = useCallback((name: Experiment) => {
    setExperiment((previous) => ({ name, revision: (previous?.revision ?? 0) + 1 }));
    open("lab");
  }, [open]);

  function saveIdea(idea: SavedIdea) {
    const latest = readIdeas(readStorage("idea-os:ideas", "[]"));
    const updated = latest.some((item) => item.id === idea.id)
      ? latest.map((item) => item.id === idea.id ? { ...item, ...idea } : item)
      : [...latest, idea];
    writeStorage("idea-os:ideas", JSON.stringify(updated));
    recordStep(`save:${idea.id}`, idea.title);
    setAnnouncement(d.saved(idea.title));
  }

  function removeIdea(id: string) {
    writeStorage("idea-os:ideas", JSON.stringify(readIdeas(readStorage("idea-os:ideas", "[]")).filter((idea) => idea.id !== id)));
    setAnnouncement(d.removed);
  }

  // An undone removal goes back where it was.
  function restoreIdea(idea: SavedIdea, index: number) {
    const latest = readIdeas(readStorage("idea-os:ideas", "[]")).filter((item) => item.id !== idea.id);
    latest.splice(index, 0, idea);
    writeStorage("idea-os:ideas", JSON.stringify(latest));
    setAnnouncement(d.saved(idea.title));
  }

  function changeIdea(id: string, change: Partial<SavedIdea>) {
    writeStorage("idea-os:ideas", JSON.stringify(readIdeas(readStorage("idea-os:ideas", "[]")).map((idea) => idea.id === id ? { ...idea, ...change } : idea)));
  }

  function describe(id: string): App {
    const app = apps.find((item) => item.id === id);
    if (app) return app;
    const project = projects.find((item) => id === `project-${item.slug}`);
    return { id, title: project?.title ?? d.project, dock: project?.title.split(" ")[0] ?? d.project, description: "", icon: "file", width: 915, height: 690 };
  }

  function renderApp(id: string) {
    switch (id) {
      case "welcome": return <Welcome lang={lang} onOpen={open} />;
      case "about": return <About lang={lang} profile={profile} projects={projects} extras={cv} onContact={openContact} onProject={openProject} />;
      case "work": return <Work lang={lang} projects={projects} onProject={openProject} />;
      case "pop": return <IdeaPop lang={lang} onContact={openContact} onSave={saveIdea} onDraw={(id) => recordStep(`draw:${id}`)} onProject={openProject} onPlayground={openExperiment} essential={prefs.motion === "essential"} />;
      case "lab": return <Playground lang={lang} initialExperiment={experiment?.name} experimentRequest={experiment?.revision} onSave={saveIdea} onContact={openContact} />;
      case "games": return <Games lang={lang} />;
      case "inbox": return <Inbox lang={lang} ideas={ideas} onRemove={removeIdea} onRestore={restoreIdea} onSave={saveIdea} onOpen={open} onContact={openContact} journey={journey} projects={projects} watched={arrivedAtFilm} onClearJourney={() => writeStorage(JOURNEY_KEY, "[]")} onChange={changeIdea} onSent={() => recordStep("app:contact")} />;
      case "contact": return <Collaborate lang={lang} contexts={contexts} onRemoveContext={(value) => setContexts((items) => items.filter((item) => item !== value))} />;
      case "settings": return <PreferencesApp lang={lang} prefs={prefs} onChange={(value) => {
        playUi("tap");
        writeStorage("idea-os:preferences", JSON.stringify(value));
      }} />;
      default: {
        const project = projects.find((item) => id === `project-${item.slug}`);
        return project && <ProjectDetail
          lang={lang}
          project={project}
          initiallyLive={previews[project.slug]?.live}
          previewRequest={previews[project.slug]?.request}
          onContact={openContact}
          origin={projectOpening?.id === id ? projectOpening.origin : undefined}
        />;
      }
    }
  }

  const pinned = apps.filter((app) => ["welcome", "work", "pop", "lab", "contact"].includes(app.id));
  const extra = desktop.windows.filter((entry) => !pinned.some((app) => app.id === entry.id) && entry.id !== "settings").map((entry) => describe(entry.id));
  const home = lang === "ar" ? "/" : "/en/";
  const languageHash = active && active !== "welcome" ? `#${active}` : "";

  function task(app: App) {
    const running = desktop.windows.find((entry) => entry.id === app.id);
    return <button
      key={app.id}
      className={styles.task}
      data-running={Boolean(running)}
      data-focused={active === app.id}
      title={running?.minimized ? d.restore(app.title) : app.title}
      aria-label={running?.minimized ? d.restore(app.dock) : app.dock}
      aria-pressed={active === app.id}
      onClick={() => active === app.id ? dismiss("minimize", app.id) : open(app.id)}
    >
      <Glyph name={app.icon} /><span>{app.dock}</span>
    </button>;
  }

  return (
    <main
      className={styles.shell}
      dir={lang === "ar" ? "rtl" : "ltr"}
      lang={lang}
      data-wallpaper={prefs.wallpaper}
      data-motion={prefs.motion}
      data-app-visible={Boolean(active)}
      data-film-turn={turn}
      inert={busy}
      onKeyDown={(event) => {
        if (event.key === "Escape" && launcher) {
          setLauncher(false);
          launcherButton.current?.focus();
        }
      }}
      onPointerDown={(event) => {
        const target = event.target as Element;
        if (launcher && !launcherPanel.current?.contains(target) && !launcherButton.current?.contains(target)) setLauncher(false);
      }}
      onFocus={(event) => {
        if (launcher && !launcherPanel.current?.contains(event.target) && !launcherButton.current?.contains(event.target)) setLauncher(false);
      }}
    >
      <header className={styles.topBar}>
        <button className={styles.brand} onClick={() => open("welcome")} aria-label={d.brand}>
          <span className={styles.brandMark}><Glyph name="logo" /></span><strong lang="en" dir="ltr">IDEA<span> OS</span></strong>
        </button>
        <div className={styles.topIdentity}>{t.welcome.name} <span /> {d.subtitle}</div>
        <div className={styles.topActions}>
          <nav className={styles.languages} aria-label={lang === "ar" ? "اللغة" : "Language"} dir="ltr">
            {([["en", "English", "/en/"], ["ar", "العربية", "/"]] as const).map(([code, label, path]) => code === lang
              ? <span key={code} lang={code} aria-current="page">{label}</span>
              : <a key={code} href={withBase(`${path}${languageHash}`)} lang={code} hrefLang={code}>{label}</a>)}
          </nav>
          <button className={styles.topControl} aria-label={lang === "ar" ? "أصوات الموقع" : "Site sounds"} aria-pressed={sound} title={sound ? (lang === "ar" ? "اكتم الصوت" : "Mute") : (lang === "ar" ? "شغّل الصوت" : "Unmute")}
            data-site-sound onClick={() => {
              writeStorage(SOUND_KEY, sound ? "off" : "on");
              playUi("tap");
            }}><Glyph name={sound ? "sound" : "mute"} /></button>
          <button className={styles.topControl} aria-label={d.openPreferences} title={t.apps.settings[0]} onClick={() => open("settings")}><Glyph name="settings" /></button>
        </div>
      </header>

      <div className={styles.workspace}>
        <nav className={styles.shortcuts} aria-label={d.shortcuts}>
          {apps.slice(0, -1).map((app) => <button key={app.id} data-app={app.id} onClick={() => open(app.id)} data-current={active === app.id}>
            <TileIcon name={app.icon} /><span>{app.title}</span>
          </button>)}
        </nav>
        <DeskNote lang={lang} active={active} explored={desktop.windows.length + Object.keys(desktop.closed).length} onOpen={open} />
        <div className={styles.stage} ref={stage}>
          {[...desktop.windows].sort((a, b) => a.id.localeCompare(b.id)).map((entry) => {
            const app = describe(entry.id);
            return <WindowFrame
              key={entry.id}
              lang={lang}
              entry={entry}
              index={desktop.windows.indexOf(entry)}
              title={app.title}
              icon={app.icon}
              size={app}
              active={active === entry.id}
              stage={stage}
              onFocus={() => dispatch({ type: "focus", id: entry.id })}
              onLayout={(rect, placement) => dispatch({ type: "layout", id: entry.id, rect, placement })}
              onMinimize={() => dismiss("minimize", entry.id)}
              onClose={() => dismiss("close", entry.id)}
            >
              <Suspense fallback={<p className={styles.loading} role="status">{d.opening(app.title)}</p>}>{renderApp(entry.id)}</Suspense>
            </WindowFrame>;
          })}
        </div>
      </div>

      {slip && slip(prefs.motion === "essential")}

      <ContactDock lang={lang} shortcut />

      <footer className={styles.taskbar}>
        <button ref={launcherButton} className={styles.launcherButton} aria-expanded={launcher} aria-controls="idea-launcher" onClick={() => {
          playUi("menu");
          setLauncher((shown) => !shown);
        }}>
          <Glyph name="logo" /><span>{d.launcher}</span><Glyph name="chevron" />
        </button>
        <nav className={styles.tasks} aria-label={d.taskbar}>{[...pinned, ...extra].map(task)}</nav>
        <div className={styles.tray}>
          <span className={styles.available}><i /> {d.available}</span>
          <button className={styles.showDesktop} title={d.showDesktop} aria-label={d.showDesktop} onClick={showDesktop}><Glyph name="desktop" /></button>
        </div>
      </footer>

      {launcher && <div className={styles.launcherPanel} id="idea-launcher" ref={launcherPanel}>
        <h2>{d.applications}</h2>
        {apps.map((app) => <button key={app.id} onClick={() => open(app.id)}>
          <TileIcon name={app.icon} />
          <span><strong>{app.title}</strong><small>{app.description}</small></span>
          {desktop.windows.some((entry) => entry.id === app.id) && <i aria-label={d.running} />}
        </button>)}
        <a href={withBase(lang === "ar" ? "/resume-ar.pdf" : "/resume.pdf")} target="_blank" rel="noreferrer">{d.resume} <Glyph name="external" /></a>
      </div>}

      <div className={styles.srOnly} role="status" aria-live="polite">{announcement}</div>
      <noscript><div className={styles.noScript}>
        <h2>{d.selectedWork}</h2>
        <ul>{projects.map((project) => <li key={project.slug}><a href={withBase(`${home}case/${project.slug}/`)}>{project.title}</a></li>)}</ul>
        <a href={`mailto:${person.email}`}>{d.email}</a>
      </div></noscript>
    </main>
  );
}
