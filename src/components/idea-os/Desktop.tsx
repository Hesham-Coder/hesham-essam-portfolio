"use client";

import { lazy, Suspense, useCallback, useEffect, useReducer, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import type { Project, SiteContent } from "@/content/types";
import { person, withBase } from "@/lib/site";
import { copy, type Language } from "./copy";
import { desktopReducer, initialDesktop } from "./desktop-state";
import { Glyph, TileIcon, type IconName } from "./icons";
import { usePixel, personalities, type Personality } from "./usePixel";
import { PixelDock, PixelGuide, PixelOverlay } from "./Pixel";
import { pixelHints, type PixelAction, type PixelContext } from "./pixel-guide";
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
const About = lazy(() => import("./About"));

type Experiment = "design" | "interaction" | "automation" | "comparison";
type SavedIdea = { id: string; title: string; detail: string };
type Preferences = { motion: "essential" | "balanced" | "enhanced"; wallpaper: "lavender" | "sage" | "ivory"; pixel: boolean; personality: Personality; sound: boolean };
type App = { id: string; title: string; dock: string; icon: IconName; description: string; width: number; height: number };
type AppId = keyof typeof copy.en.apps;
type PixelMoment = { kind: "ticket" | "saved" | "explored"; revision: number; title?: string };

const defaultPrefs: Preferences = { motion: "balanced", wallpaper: "lavender", pixel: true, personality: "friendly", sound: false };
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

function readPreferences(raw: string): Preferences {
  try {
    const saved = JSON.parse(raw) as Partial<Preferences>;
    return {
      motion: saved.motion === "essential" || saved.motion === "enhanced" ? saved.motion : "balanced",
      wallpaper: saved.wallpaper === "sage" || saved.wallpaper === "ivory" ? saved.wallpaper : "lavender",
      pixel: saved.pixel !== false && saved.personality !== "offline",
      personality: saved.pixel === false ? "offline" : personalities.find((mode) => mode === saved.personality) ?? "friendly",
      sound: saved.sound === true,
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
  { id: "welcome", icon: "welcome", width: 1110, height: 657 },
  { id: "work", icon: "work", width: 1000, height: 675 },
  { id: "about", icon: "profile", width: 940, height: 695 },
  { id: "pop", icon: "pop", width: 970, height: 710 },
  { id: "lab", icon: "lab", width: 1010, height: 680 },
  { id: "inbox", icon: "inbox", width: 720, height: 575 },
  { id: "contact", icon: "contact", width: 920, height: 695 },
  { id: "settings", icon: "settings", width: 600, height: 670 },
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
            <input type="radio" name="idea-wallpaper" value={wallpaper} data-pixel-target={prefs.wallpaper === wallpaper ? "wallpaper" : undefined} checked={prefs.wallpaper === wallpaper} onChange={() => onChange({ ...prefs, wallpaper })} />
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
      <fieldset>
        <legend>{lang === "ar" ? "شخصية بيكسل" : "Pixel’s personality"}</legend>
        <div className={styles.pixelOptions}>
          <select data-pixel-mode aria-label={lang === "ar" ? "شخصية بيكسل" : "Pixel’s personality"} value={prefs.personality}
            onChange={(event) => {
              const personality = event.target.value as Personality;
              onChange({ ...prefs, personality, pixel: personality !== "offline" });
            }}>
            {personalities.map((mode, index) => <option key={mode} value={mode}>
              {(lang === "ar" ? ["ودود", "مشاكس", "هادي", "مخفي"] : ["Friendly", "Mischievous", "Quiet", "Offline"])[index]}
            </option>)}
          </select>
          <label className={styles.pixelSetting}><input type="checkbox" checked={prefs.pixel}
            onChange={(event) => onChange({ ...prefs, pixel: event.target.checked, personality: event.target.checked ? "friendly" : "offline" })} /> {t.pixel}</label>
          <label className={styles.pixelSetting}><input type="checkbox" checked={prefs.sound} disabled={!prefs.pixel}
            onChange={(event) => onChange({ ...prefs, sound: event.target.checked })} /> {lang === "ar" ? "صوت بيكسل" : "Pixel sounds"}</label>
        </div>
        <p>{lang === "ar" ? "بيكسل بيتمشّى لوحده. اختار مشاكس عشان يلعب أكتر أو هادي عشان يستنى لحد ما تناديه." : "Pixel wanders on his own. Choose Mischievous for more play or Quiet to keep him still until you ask."}</p>
      </fieldset>
    </div>
  );
}

export default function Desktop({ lang, projects, profile }: { lang: Language; projects: Project[]; profile: SiteContent["origin"] }) {
  const t = copy[lang];
  const d = t.desktop;
  const apps = appLayout.map((app) => {
    const [title, dock, description] = t.apps[app.id];
    return { ...app, title, dock, description };
  });
  const [desktop, dispatch] = useReducer(desktopReducer, initialDesktop);
  const [launcher, setLauncher] = useState(false);
  const [pixelOpen, setPixelOpen] = useState(false);
  const [pixelMoments, setPixelMoments] = useState<Partial<Record<string, PixelMoment>>>({});
  const [announcement, setAnnouncement] = useState("");
  const [contexts, setContexts] = useState<string[]>([]);
  const [experiment, setExperiment] = useState<{ name: Experiment; revision: number }>();
  const [projectOpening, setProjectOpening] = useState<{ id: string; origin: ProjectPreviewOrigin }>();
  const [focusRequest, queueFocus] = useReducer((revision: number) => revision + 1, 0);
  const stage = useRef<HTMLDivElement>(null);
  const launcherButton = useRef<HTMLButtonElement>(null);
  const launcherPanel = useRef<HTMLDivElement>(null);
  const brandTaps = useRef({ count: 0, at: 0 });
  const pixelButton = useRef<HTMLButtonElement>(null);
  const pixelInvoker = useRef<HTMLButtonElement>(null);
  const pixelCue = useRef<{ target: HTMLElement; timer: number }>(null);
  const prefs = readPreferences(useStoredString("idea-os:preferences", defaultPrefsJSON));
  const ideas = readIdeas(useStoredString("idea-os:ideas", "[]"));
  const active = desktop.windows.findLast((entry) => !entry.minimized)?.id;
  const activeProject = projects.find((project) => active === `project-${project.slug}`);
  const pixelMoment = active ? pixelMoments[active] : undefined;
  const pixelContext: PixelContext = pixelMoment?.kind ?? (
    activeProject ? (activeProject.screenshots ? "project" : "diagram")
    : active === "inbox" && ideas.length === 0 ? "emptyInbox"
    : active && active in pixelHints[lang] ? active as PixelContext : "welcome"
  );
  const buddy = usePixel({ lang, launcher, project: activeProject?.slug, active, mode: prefs.personality,
    essential: prefs.motion === "essential", sound: prefs.sound, open: pixelOpen });
  const latestFocus = useRef(0);

  const clearPixelCue = useCallback(() => {
    const cue = pixelCue.current;
    if (!cue) return;
    window.clearTimeout(cue.timer);
    cue.target.removeAttribute("data-pixel-pointing");
    pixelCue.current = null;
  }, []);

  useEffect(() => clearPixelCue, [clearPixelCue]);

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
    setLauncher(false);
    if (id === "settings" || id === "contact") setPixelOpen(false);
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
    if (projectOpening?.id === id) setProjectOpening(undefined);
    if (kind === "close" && pixelMoments[id]) {
      setPixelMoments((moments) => {
        const next = { ...moments };
        delete next[id];
        return next;
      });
    }
    dispatch({ type: kind, id });
    queueFocus();
  }

  function showDesktop() {
    setLauncher(false);
    setProjectOpening(undefined);
    dispatch({ type: "desktop" });
    queueFocus();
  }

  function dismissPixel() {
    setPixelOpen(false);
    const trigger = pixelInvoker.current;
    const available = trigger?.isConnected && trigger.getClientRects().length && !trigger.closest('[data-window][data-active="false"]');
    (available ? trigger : pixelButton.current)?.focus({ preventScroll: true });
  }

  function togglePixel(event: MouseEvent<HTMLButtonElement>) {
    buddy.tap();
    if (pixelOpen) {
      setPixelOpen(false);
      event.currentTarget.focus({ preventScroll: true });
      return;
    }
    pixelInvoker.current = event.currentTarget;
    setLauncher(false);
    setPixelOpen(true);
  }

  function actWithPixel(action: PixelAction) {
    if ("open" in action) {
      setPixelOpen(false);
      open(action.open);
      return;
    }

    const windowPanel = stage.current?.querySelector('[data-window][data-active="true"]');
    const target = windowPanel?.querySelector<HTMLElement>(`[data-pixel-target="${action.point}"]:not(:disabled)`);
    if (!target) return;
    clearPixelCue();
    setPixelOpen(false);
    target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    target.focus({ preventScroll: true });
    target.setAttribute("data-pixel-pointing", "");
    buddy.travel({ kind: "point", target });
    pixelCue.current = { target, timer: window.setTimeout(clearPixelCue, 2200) };
  }

  function markPixel(id: string, kind: PixelMoment["kind"], title?: string) {
    if (buddy.social && kind !== "explored") buddy.soundFx("cheer");
    setPixelMoments((moments) => {
      const previous = moments[id];
      if (kind === "explored" && previous?.kind === kind) return moments;
      return { ...moments, [id]: { kind, title, revision: (previous?.revision ?? 0) + 1 } };
    });
  }

  const openProject = useCallback((slug: string, origin?: ProjectPreviewOrigin) => {
    if (!projects.some((project) => project.slug === slug)) return;
    const id = `project-${slug}`;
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
      ? latest.map((item) => item.id === idea.id ? idea : item)
      : [...latest, idea];
    writeStorage("idea-os:ideas", JSON.stringify(updated));
    setAnnouncement(d.saved(idea.title));
    markPixel(idea.id.startsWith("playground-") ? "lab" : "pop", "saved", idea.title);
  }

  function removeIdea(id: string) {
    writeStorage("idea-os:ideas", JSON.stringify(readIdeas(readStorage("idea-os:ideas", "[]")).filter((idea) => idea.id !== id)));
    setAnnouncement(d.removed);
  }

  function describe(id: string): App {
    const app = apps.find((item) => item.id === id);
    if (app) return app;
    const project = projects.find((item) => id === `project-${item.slug}`);
    return { id, title: project?.title ?? d.project, dock: project?.title.split(" ")[0] ?? d.project, description: "", icon: "file", width: 915, height: 690 };
  }

  function renderApp(id: string) {
    switch (id) {
      case "welcome": return <Welcome lang={lang} onOpen={open} pixel={prefs.pixel ? { buddy, open: pixelOpen, onAsk: togglePixel } : undefined} />;
      case "about": return <About onServices={buddy.onServices} lang={lang} profile={profile} onContact={openContact} />;
      case "work": return <Work lang={lang} projects={projects} onProject={openProject} />;
      case "pop": return <IdeaPop lang={lang} onContact={openContact} onSave={saveIdea} onTicket={(title) => markPixel("pop", "ticket", title)} onProject={openProject} onPlayground={openExperiment} essential={prefs.motion === "essential"} />;
      case "lab": return <Playground lang={lang} initialExperiment={experiment?.name} experimentRequest={experiment?.revision} onSave={saveIdea} onContact={openContact} />;
      case "inbox": return <Inbox lang={lang} ideas={ideas} onRemove={removeIdea} onContact={openContact} />;
      case "contact": return <Collaborate lang={lang} onCopied={() => buddy.react("tea")} contexts={contexts} onRemoveContext={(value) => setContexts((items) => items.filter((item) => item !== value))} />;
      case "settings": return <PreferencesApp lang={lang} prefs={prefs} onChange={(value) => {
        if (value.personality !== prefs.personality || value.motion !== prefs.motion) buddy.stop();
        if (value.wallpaper !== prefs.wallpaper) buddy.react("cool");
        writeStorage("idea-os:preferences", JSON.stringify(value));
        if (!value.pixel) {
          setPixelOpen(false);
          clearPixelCue();
        }
      }} />;
      default: {
        const project = projects.find((item) => id === `project-${item.slug}`);
        return project && <ProjectDetail
          lang={lang}
          project={project}
          onContact={openContact}
          onExplore={() => markPixel(id, "explored")}
          origin={projectOpening?.id === id ? projectOpening.origin : undefined}
        />;
      }
    }
  }

  const pinned = apps.filter((app) => ["welcome", "work", "pop", "lab", "contact"].includes(app.id));
  const extra = desktop.windows.filter((entry) => !pinned.some((app) => app.id === entry.id) && entry.id !== "settings").map((entry) => describe(entry.id));
  const home = lang === "ar" ? "/ar/" : "/";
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
      data-pixel-personality={prefs.personality}
      data-app-visible={Boolean(active)}
      onKeyDown={(event) => {
        if (event.key === "Escape" && launcher) {
          setLauncher(false);
          launcherButton.current?.focus();
        }
      }}
      onPointerDown={(event) => {
        const target = event.target as Element;
        if (pixelOpen && !target.closest("#idea-pixel-suggestion, [data-pixel-scene], [data-pixel-dock]") &&
          (matchMedia("(max-width: 820px)").matches || document.querySelector("#idea-pixel-suggestion [data-play-panel]"))) {
          setPixelOpen(false);
        }
        if (launcher && !launcherPanel.current?.contains(target) && !launcherButton.current?.contains(target)) setLauncher(false);
      }}
      onFocus={(event) => {
        if (launcher && !launcherPanel.current?.contains(event.target) && !launcherButton.current?.contains(event.target)) setLauncher(false);
      }}
    >
      <header className={styles.topBar}>
        <button className={styles.brand} onClick={(event) => {
          open("welcome");
          if (!buddy.social || buddy.reduced) return;
          const taps = brandTaps.current;
          taps.count = event.timeStamp - taps.at < 750 ? taps.count + 1 : 1;
          taps.at = event.timeStamp;
          if (taps.count === 3) {
            taps.count = 0;
            buddy.award("magic");
            buddy.react("magic");
          }
        }} aria-label={d.brand}>
          <span className={styles.brandMark}><Glyph name="logo" /></span><strong lang="en" dir="ltr">IDEA<span> OS</span></strong>
        </button>
        <div className={styles.topIdentity}>{t.welcome.name} <span /> {d.subtitle}</div>
        <div className={styles.topActions}>
          <nav className={styles.languages} aria-label={lang === "ar" ? "اللغة" : "Language"} dir="ltr">
            {([["en", "English", "/"], ["ar", "العربية", "/ar/"]] as const).map(([code, label, path]) => code === lang
              ? <span key={code} lang={code} aria-current="page">{label}</span>
              : <a key={code} href={withBase(`${path}${languageHash}`)} lang={code} hrefLang={code}>{label}</a>)}
          </nav>
          <button className={styles.topControl} aria-label={d.openPreferences} title={t.apps.settings[0]} onClick={() => open("settings")}><Glyph name="settings" /></button>
        </div>
      </header>

      <div className={styles.workspace}>
        <nav className={styles.shortcuts} aria-label={d.shortcuts}>
          {apps.slice(0, -1).map((app) => <button key={app.id} onClick={() => open(app.id)} data-current={active === app.id}>
            <TileIcon name={app.icon} /><span>{app.title}</span>
          </button>)}
        </nav>
        <div className={styles.wallpaperMark} aria-hidden="true"><Glyph name="logo" /></div>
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

      <footer className={styles.taskbar}>
        <button ref={launcherButton} className={styles.launcherButton} aria-expanded={launcher} aria-controls="idea-launcher" onClick={() => {
          setPixelOpen(false);
          setLauncher((shown) => !shown);
        }}>
          <Glyph name="logo" /><span>{d.launcher}</span><Glyph name="chevron" />
        </button>
        <nav className={styles.tasks} aria-label={d.taskbar}>{[...pinned, ...extra].map(task)}</nav>
        <div className={styles.tray}>
          <span className={styles.available}><i /> {d.available}</span>
          {prefs.pixel && <button data-pixel-dock data-pixel-handle={buddy.social && !buddy.reduced ? "" : undefined} ref={pixelButton} className={styles.pixelButton} data-reaction={buddy.social && (pixelContext === "ticket" || pixelContext === "saved")} aria-label={t.pixel.ask} aria-expanded={pixelOpen} aria-controls={pixelOpen ? "idea-pixel-suggestion" : undefined} onClick={togglePixel} title={t.pixel.ask}>
            <PixelDock buddy={buddy} context={pixelContext} open={pixelOpen} revision={pixelMoment?.revision ?? 0} />
          </button>}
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
        <a href={withBase("/resume.pdf")} target="_blank" rel="noreferrer">{d.resume} <Glyph name="external" /></a>
      </div>}

      {prefs.pixel && <PixelOverlay buddy={buddy} />}
      {prefs.pixel && pixelOpen && <PixelGuide
        projects={projects}
        buddy={buddy}
        ideas={ideas.length}
        lang={lang}
        context={pixelContext}
        revision={pixelMoment?.revision ?? 0}
        achievement={pixelMoment?.title}
        onDismiss={dismissPixel}
        onAction={actWithPixel}
      />}
      <div className={styles.srOnly} role="status" aria-live="polite">{announcement}</div>
      <noscript><div className={styles.noScript}>
        <h2>{d.selectedWork}</h2>
        <ul>{projects.map((project) => <li key={project.slug}><a href={withBase(`${home}case/${project.slug}/`)}>{project.title}</a></li>)}</ul>
        <a href={`mailto:${person.email}`}>{d.email}</a>
      </div></noscript>
    </main>
  );
}
