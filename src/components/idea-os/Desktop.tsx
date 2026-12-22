"use client";

import { lazy, Suspense, useCallback, useEffect, useReducer, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import type { Project, SiteContent } from "@/content/types";
import { person, withBase } from "@/lib/site";
import { copy, type Language } from "./copy";
import { desktopReducer, initialDesktop } from "./desktop-state";
import { Glyph, TileIcon, type IconName } from "./icons";
import { usePixel, personalities, type Personality } from "./usePixel";
import { PixelDock, PixelGuide, PixelOverlay } from "./Pixel";
import type { Brief } from "./PixelChat";
import type { CursorPoint } from "./stolen-cursor";
import { pixelHints, type PixelAction, type PixelContext } from "./pixel-guide";
import type { ProjectPreviewOrigin } from "./project-transition";
import Welcome from "./Welcome";
import { WindowFrame, type WindowEntry } from "./WindowFrame";
import styles from "./Desktop.module.css";

const Work = lazy(() => import("./Portfolio").then((module) => ({ default: module.Work })));
const ProjectDetail = lazy(() => import("./Portfolio").then((module) => ({ default: module.ProjectDetail })));
const IdeaPop = lazy(() => import("./IdeaPop"));
const Playground = lazy(() => import("./Playground"));
const Inbox = lazy(() => import("./Inbox"));
const Collaborate = lazy(() => import("./Collaborate"));
const PixelShow = lazy(() => import("./PixelShow"));
const PixelHeist = lazy(() => import("./PixelHeist"));
const PixelTour = lazy(() => import("./PixelTour"));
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
const finePointer = "(hover: hover) and (pointer: fine)";

// The automatic show runs once per tab, so a reload never steals the arrow again.
function sessionStarted(mark = false) {
  try {
    if (mark) sessionStorage.setItem("idea-os:show-started", "yes");
    return sessionStorage.getItem("idea-os:show-started") === "yes";
  } catch {
    return mark;
  }
}

function preloadHeist() {
  void import("./PixelHeist");
  void import("./PixelShow");
  for (const sheet of ["motion", "play"]) new Image().src = withBase(`/images/idea-os/pixel-${sheet}.webp`);
}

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
        <p>{lang === "ar" ? "بيكسل ليه مشهد مختلف في كل صفحة. اختار مشاكس عشان يتحرّك ويلعب أكتر، أو هادي عشان يستنى لحد ما تناديه." : "Pixel plays a different scene on every page. Choose Mischievous for more play, or Quiet to keep him still until you ask."}</p>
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
  const [tour, setTour] = useState(false);
  const [showApp, setShowApp] = useState("");
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const [showLayout, setShowLayout] = useState<Pick<WindowEntry, "rect" | "placement">>({});
  const [manualShow, setManualShow] = useState(false);
  const [heist, setHeist] = useState<CursorPoint>();
  const [stolen, setStolen] = useState<CursorPoint>();
  const showProjects = ["cancer-center", "caper-egypt"].map(slug => projects.find(p => p.slug === slug)).filter((p): p is Project => Boolean(p?.screenshots));
  const canShow = showProjects.length === 2;
  const highlights = canShow ? showProjects : projects.filter((p) => p.screenshots && p.url !== p.repoUrl).slice(0, 2);
  const [pixelOpen, setPixelOpen] = useState(false);
  const [pixelChat, setPixelChat] = useState(false);
  const [pixelMoments, setPixelMoments] = useState<Partial<Record<string, PixelMoment>>>({});
  const [announcement, setAnnouncement] = useState("");
  const [contexts, setContexts] = useState<string[]>([]);
  const [brief, setBrief] = useState<Brief>();
  const [experiment, setExperiment] = useState<{ name: Experiment; revision: number }>();
  const [previews, setPreviews] = useState<Record<string, { live: boolean; request: number }>>({});
  const [projectOpening, setProjectOpening] = useState<{ id: string; origin: ProjectPreviewOrigin }>();
  const [focusRequest, queueFocus] = useReducer((revision: number) => revision + 1, 0);
  const stage = useRef<HTMLDivElement>(null);
  const launcherButton = useRef<HTMLButtonElement>(null);
  const launcherPanel = useRef<HTMLDivElement>(null);
  const brandTaps = useRef({ count: 0, at: 0 });
  const pixelButton = useRef<HTMLButtonElement>(null);
  const pixelInvoker = useRef<HTMLButtonElement>(null);
  const pixelCue = useRef<{ target: HTMLElement; timer: number }>(null);
  const savedPrefs = useStoredString("idea-os:preferences", "");
  const prefs = readPreferences(savedPrefs || defaultPrefsJSON);
  const ideas = readIdeas(useStoredString("idea-os:ideas", "[]"));
  const active = showApp || desktop.windows.findLast((entry) => !entry.minimized)?.id;
  const activeProject = projects.find((project) => active === `project-${project.slug}`);
  const pixelMoment = active ? pixelMoments[active] : undefined;
  const pixelContext: PixelContext = pixelMoment?.kind ?? (
    activeProject ? (activeProject.screenshots ? "project" : "diagram")
    : active === "inbox" && ideas.length === 0 ? "emptyInbox"
    : active && active in pixelHints[lang] ? active as PixelContext : "welcome"
  );
  const buddy = usePixel({ lang, launcher, project: activeProject?.slug, active, mode: prefs.pixel ? prefs.personality : "offline",
    essential: prefs.motion === "essential", sound: prefs.sound, context: pixelContext, projects, open: pixelOpen || tour || !!showApp || !!heist });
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
    setShowApp("");
    setLauncher(false);
    if (id === "settings" || id === "contact") setPixelOpen(false);
    setAnnouncement("");
    dispatch({ type: "open", id });
    queueFocus();
  }, [setShowApp, setLauncher, setPixelOpen, setAnnouncement, dispatch, queueFocus]);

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

  function startTour() {
    setShowApp("");
    buddy.stop();
    setLauncher(false);
    setPixelOpen(false);
    setTour(true);
  }

  // Present one real OS window at a time. A show never changes the visitor's
  // saved layout or closes a draft in any of their other apps.
  const frames = showApp ? [
    ...desktop.windows.filter(item => item.id !== showApp),
    { id: showApp, offset: 0, minimized: false, ...showLayout },
  ] : desktop.windows;

  // On a computer, the first real mouse movement of a visit brings Pixel out to
  // steal the arrow. Clicking or typing first means the visitor is already busy.
  useEffect(() => {
    if (!canShow || window.location.hash || sessionStarted()) return;
    const settings = readPreferences(readStorage("idea-os:preferences", defaultPrefsJSON));
    if (!settings.pixel || settings.personality === "quiet" || settings.motion === "essential" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia(finePointer).matches) return;
    preloadHeist();
    const armed = performance.now();
    const listeners = new AbortController();
    const options = { capture: true, passive: true, signal: listeners.signal };
    let travelled = 0;
    let last: CursorPoint | undefined;
    window.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse" || event.buttons || document.hidden) return;
      const point = { x: event.clientX, y: event.clientY };
      if (last) travelled += Math.hypot(point.x - last.x, point.y - last.y);
      last = point;
      if (travelled < 40 || performance.now() - armed < 700) return;
      listeners.abort();
      if (window.location.hash) return;
      sessionStarted(true);
      setHeist(point);
    }, options);
    window.addEventListener("pointerdown", () => listeners.abort(), options);
    window.addEventListener("keydown", () => listeners.abort(), options);
    return () => listeners.abort();
  }, [canShow]);

  // With the arrow gone the search starts at the folders. Touch, keyboard and
  // reduced motion visitors get the same story from its opening scene.
  function present(cursor?: CursorPoint) {
    setHeist(undefined);
    setStolen(cursor);
    setShowLayout({});
    setShowApp(cursor ? "work" : "welcome");
  }

  function startShow(event: { detail: number; clientX: number; clientY: number }) {
    setManualShow(true);
    sessionStarted(true);
    buddy.stop();
    clearPixelCue();
    setLauncher(false);
    setPixelOpen(false);
    if (event.detail && !buddy.reduced && matchMedia(finePointer).matches) setHeist({ x: event.clientX, y: event.clientY });
    else present();
  }

  function leaveShow(contact = false) {
    // From here on Pixel is in a playful mood.
    buddy.afterShow();
    setShowApp("");
    if (contact) open("contact");
    else if (manualShow) requestAnimationFrame(() =>
      stage.current?.querySelector<HTMLButtonElement>("[data-start-show]")?.focus({ preventScroll: true }));
  }

  function showDesktop() {
    setShowApp("");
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
    setShowApp("");
    buddy.tap();
    if (pixelOpen) {
      setPixelOpen(false);
      event.currentTarget.focus({ preventScroll: true });
      return;
    }
    pixelInvoker.current = event.currentTarget;
    setLauncher(false);
    setPixelChat(false);
    buddy.brain.listenAgain();
    setPixelOpen(true);
  }

  function actWithPixel(action: PixelAction) {
    if ("chat" in action) {
      pixelInvoker.current = pixelButton.current;
      setPixelChat(true);
      setPixelOpen(true);
      return;
    }
    if ("help" in action || "trip" in action || "show" in action) {
      setPixelOpen(false);
      if ("help" in action) buddy.brain.help();
      else if ("trip" in action) buddy.travel({ kind: action.trip });
      else startShow({ detail: 1, clientX: window.innerWidth / 2, clientY: window.innerHeight / 2 });
      return;
    }
    if ("open" in action) {
      setPixelOpen(false);
      open(action.open);
      return;
    }

    const windowPanel = stage.current?.querySelector('[data-window][data-active="true"]');
    // The live view hides the numbered notes, so fall back to the next useful step.
    const target = [action.point, "project-contact"].map((name) =>
      windowPanel?.querySelector<HTMLElement>(`[data-pixel-target="${name}"]:not(:disabled)`)).find(Boolean);
    clearPixelCue();
    setPixelOpen(false);
    if (!target) return;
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

  function startBrief(value: Brief) {
    setBrief(value);
    openContact(value.project ? lang === "ar" ? `مشروع قريب من طلبي: ${value.project}` : `Similar project: ${value.project}` : "");
    setPixelOpen(false);
  }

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
      case "welcome": return <Welcome lang={lang} onOpen={open} onShow={canShow && prefs.pixel ? startShow : undefined} pixel={prefs.pixel ? { buddy, open: pixelOpen, onAsk: togglePixel } : undefined} />;
      case "about": return <About onServices={buddy.onServices} lang={lang} profile={profile} onContact={openContact} />;
      case "work": return <Work lang={lang} projects={projects} onProject={openProject} />;
      case "pop": return <IdeaPop lang={lang} onContact={openContact} onSave={saveIdea} onTicket={(title) => markPixel("pop", "ticket", title)} onProject={openProject} onPlayground={openExperiment} essential={prefs.motion === "essential"} />;
      case "lab": return <Playground lang={lang} initialExperiment={experiment?.name} experimentRequest={experiment?.revision} onSave={saveIdea} onContact={openContact} />;
      case "inbox": return <Inbox lang={lang} ideas={ideas} onRemove={removeIdea} onContact={openContact} />;
      case "contact": return <Collaborate lang={lang} brief={brief} onCopied={() => buddy.react("tea")} contexts={contexts} onRemoveContext={(value) => setContexts((items) => items.filter((item) => item !== value))} />;
      case "settings": return <PreferencesApp lang={lang} prefs={prefs} onChange={(value) => {
        if (value.personality !== prefs.personality || value.motion !== prefs.motion) buddy.stop();
        if (value.wallpaper !== prefs.wallpaper && !buddy.resident) buddy.react("cool");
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
          initiallyLive={previews[project.slug]?.live}
          previewRequest={previews[project.slug]?.request}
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
  const languageHash = !showApp && active && active !== "welcome" ? `#${active}` : "";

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
      onClick={() => !showApp && active === app.id ? dismiss("minimize", app.id) : open(app.id)}
    >
      <Glyph name={app.icon} /><span>{app.dock}</span>
    </button>;
  }

  return (
    <main
      className={styles.shell}
      data-show-running={showApp || undefined}
      data-cursor-heist={heist ? "" : undefined}
      data-cursor-stolen={showApp && stolen ? "" : undefined}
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
          {apps.slice(0, -1).map((app) => <button key={app.id} data-app={app.id} onClick={() => open(app.id)} data-current={active === app.id}>
            <TileIcon name={app.icon} /><span>{app.title}</span>
          </button>)}
        </nav>
        <div className={styles.wallpaperMark} aria-hidden="true"><Glyph name="logo" /></div>
        <div className={styles.stage} ref={stage}>
          {[...frames].sort((a, b) => a.id.localeCompare(b.id)).map((entry) => {
            const app = describe(entry.id);
            const presenting = showApp === entry.id;
            return <WindowFrame
              key={entry.id}
              lang={lang}
              entry={showApp && !presenting ? { ...entry, minimized: true } : entry}
              index={frames.indexOf(entry)}
              title={app.title}
              icon={app.icon}
              size={app}
              active={active === entry.id}
              stage={stage}
              onFocus={() => !showApp && dispatch({ type: "focus", id: entry.id })}
              onLayout={(rect, placement) => presenting ? setShowLayout({ rect, placement }) : dispatch({ type: "layout", id: entry.id, rect, placement })}
              onMinimize={() => presenting ? leaveShow() : dismiss("minimize", entry.id)}
              onClose={() => presenting ? leaveShow() : dismiss("close", entry.id)}
            >
              <div className={styles.appContent} onFocusCapture={() => {
                if (presenting && entry.id === "contact") setShowApp("");
              }}>
                <Suspense fallback={<p className={styles.loading} role="status">{d.opening(app.title)}</p>}>{renderApp(entry.id)}</Suspense>
              </div>
              {presenting && <div ref={setSlot} className={styles.showSlot} />}
            </WindowFrame>;
          })}
        </div>
      </div>

      <footer className={styles.taskbar}>
        <button ref={launcherButton} className={styles.launcherButton} aria-expanded={launcher} aria-controls="idea-launcher" onClick={() => {
          setPixelOpen(false);
          setShowApp("");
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

      {prefs.pixel && !tour && !showApp && !heist && <PixelOverlay buddy={buddy} lang={lang} onAction={actWithPixel} open={pixelOpen} calm={active === "contact" || active === "settings"} onAsk={() => pixelButton.current?.click()} />}
      {heist && <Suspense fallback={null}>
        <PixelHeist lang={lang} start={heist} onDone={() => present(heist)} onCancel={() => setHeist(undefined)} />
      </Suspense>}
      {showApp && <Suspense fallback={null}>
        <PixelShow slot={slot} lang={lang} projects={showProjects} reduced={buddy.reduced} start={stolen ? 9 : 0} stolen={stolen} onReturn={() => setStolen(undefined)}
          sound={manualShow || !savedPrefs || prefs.sound} onScene={(app) => {
            setShowApp(app);
            if (app === "contact") dispatch({ type: "open", id: "contact" });
          }} onClose={leaveShow} />
      </Suspense>}
      {tour && <Suspense fallback={<span role="status">{lang === "ar" ? "بنجهّز الجولة…" : "Loading tour…"}</span>}>
        <PixelTour projects={highlights} lang={lang} onClose={() => setTour(false)}
          onContact={() => { setTour(false); open("contact"); }}
          onProject={(slug) => { setTour(false); openProject(slug); }} />
      </Suspense>}
      {prefs.pixel && pixelOpen && <PixelGuide
        projects={projects}
        project={activeProject}
        chat={pixelChat}
        onBrief={startBrief}
        onTour={highlights.length === 2 ? startTour : undefined}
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
