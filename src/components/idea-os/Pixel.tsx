"use client";

import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent } from "react";
import type { Project } from "@/content/types";
import { withBase } from "@/lib/site";
import { copy, type Language } from "./copy";
import { Glyph } from "./icons";
import { PixelCharacter, type Pose } from "./PixelCharacter";
import { pixelHints, pixelPaths, type PixelAction, type PixelContext, type PixelHint } from "./pixel-guide";
import type { PixelBuddy } from "./usePixel";
import styles from "./Pixel.module.css";

const PixelPlay = lazy(() => import("./PixelPlay").then((m) => ({ default: m.PixelPlay })));
const PixelFlight = lazy(() => import("./PixelFlight").then((m) => ({ default: m.PixelFlight })));

export function PixelScene({
  lang, open, onAsk, buddy,
}: {
  lang: Language;
  open: boolean;
  onAsk: (event: MouseEvent<HTMLButtonElement>) => void;
  buddy: PixelBuddy;
}) {
  const t = copy[lang];
  const [arriving, setArriving] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setArriving(false), 1750);
    return () => clearTimeout(timer);
  }, []);
  const flyIn = arriving && buddy.social && !buddy.reduced && !open && !buddy.pose;
  const pose = open ? "talk" : buddy.pose ?? (flyIn ? "fly" : buddy.social ? "wave" : "still");
  return (
    <button
      type="button"
      className={styles.scene}
      data-pixel-track
      data-pixel-scene
      aria-expanded={open}
      aria-controls={open ? "idea-pixel-suggestion" : undefined}
      onClick={onAsk}
    >
      <span className={styles.sceneArt} data-away={!!buddy.dragging || buddy.trip?.kind === "drop"} data-pixel-handle={!open && buddy.social && !buddy.reduced ? "" : undefined}>
        <span className={styles.note} aria-hidden="true">{lang === "ar" ? "خرجت أتمشّى!" : "Out for a stroll!"}</span>
        <span className={styles.orbit} aria-hidden="true" />
        <span className={styles.twinkle} aria-hidden="true"><Glyph name="spark" /></span>
        <span className={styles.sceneGlint} aria-hidden="true"><Glyph name="spark" /></span>
        <PixelCharacter pose={pose} size="scene" costume={buddy.costume || flyIn} />
      </span>
      <span data-pixel-label className={styles.sceneLabel}><Glyph name="spark" /> {t.pixel.ask} <Glyph name="arrow" /></span>
    </button>
  );
}

type ContextProps = { buddy: PixelBuddy; context: PixelContext; revision: number };
export function PixelDock({ context, open, revision, buddy }: ContextProps & { open: boolean }) {
  const celebrated = context === "ticket" || context === "saved";
  const pose = open ? "talk" : !buddy.social ? "still" : buddy.pose ?? (celebrated ? "cheer" : context === "welcome" ? "wave" : "watch");
  return <PixelCharacter key={`${context}-${revision}`} pose={pose} size="dock" costume={buddy.costume} />;
}

export function PixelOverlay({ buddy }: { buddy: PixelBuddy }) {
  return <>
    {buddy.line && <span aria-hidden="true" data-quip={buddy.pose} className={styles.quip}>
      <PixelCharacter size="roam" costume={buddy.costume} pose={buddy.pose ?? "wink"} />
      {buddy.line}
    </span>}
    {buddy.dragging && <span data-pixel-drag style={{ transform: `translate3d(${buddy.dragging.x}px,${buddy.dragging.y}px,0) translate(-50%,-12%)` }} className={styles.drag}><PixelCharacter size="roam" pose="hang" costume={buddy.costume} /></span>}
    {buddy.trip && <Suspense fallback={null}><PixelFlight trip={buddy.trip} costume={buddy.costume} onEnd={buddy.finishTrip} onCatch={buddy.catchRunner} /></Suspense>}
  </>;
}

function getHint(lang: Language, context: PixelContext, buddy: PixelBuddy, ideas: number, projects: readonly Project[]): PixelHint {
  const hints = pixelHints[lang];
  const ar = lang === "ar";
  if (context === "welcome" && buddy.welcomeBack) {
    return { ...hints.welcome, message: ar ? "نورت تاني! الشاي جاهز. نكمّل فرجة على شغل هشام؟" : "Welcome back! I’ve got a fresh pot of tea. Shall we look at the projects?" };
  }
  if ((context === "project" || context === "diagram") && buddy.returning) {
    return { ...hints.explored, message: ar ? "رجعت له تاني؟ شكله دخل مزاجك! تقدر ترفقه برسالتك وتقول لهشام إيه اللي عجبك فيه." : "Back for another look? Attach this project to your message and tell Hesham which detail caught your eye." };
  }
  if (context === "work" && buddy.seen.length >= 2) {
    const nextProject = projects.find(({ slug }) => !buddy.seen.includes(slug));
    if (nextProject) {
      return {
        message: ar ? "عينك حلوة! لسه فيه مشروع ما شفتوش. أفتحهولك؟" : "You’ve got a good eye. I saved another project for you. Want a peek?",
        label: ar ? `افتح ${nextProject.title}` : `Open ${nextProject.title}`,
        action: { open: `project-${nextProject.slug}` },
      };
    }
  }
  if (context === "about" && buddy.services) {
    return {
      message: ar ? "بتدوّر على مطوّر؟ أنا أعرف واحد! ابعت لهشام سطرين عن فكرتك." : "Looking for a developer? I happen to know one. Tell Hesham what you’d like to build.",
      label: ar ? "تواصل مع هشام" : "Contact Hesham",
      action: { open: "contact" },
    };
  }
  if (context === "welcome" && buddy.hesitant) {
    return { ...hints.welcome, message: ar ? "ممكن تبدأ بمشروع واحد. أفتح لك قائمة المشاريع وتختار اللي يلفت نظرك؟" : "You can start with one project. I can open Hesham’s work and you can pick whichever preview catches your eye." };
  }
  if (context === "work" && buddy.hesitant) {
    return { ...hints.work, message: ar ? "لو حابب تبدأ بحاجة بسيطة، أقدر أشاور لك على مشروع. افتح صورته عشان تكبّرها." : "If you’d like somewhere to start, I can point out a project. Select its preview to see it up close." };
  }
  if (context === "pop" && buddy.hesitant) {
    return { ...hints.pop, message: ar ? "اختار أي هدف يلفت نظرك واطبع بطاقة. تقدر تغيّر الهدف وتجرّب تاني في أي وقت." : "Pick any goal that catches your eye and print a card. You can change the goal and try again anytime." };
  }
  if (context === "saved" && ideas >= 2) {
    return { ...hints.saved, message: ar ? "فكرتك اتحفظت! نجرّب ندمج فكرتين؟ اختارهم في الصندوق وشوف المشروع اللي هيطلع." : "Saved! Want to mix two ideas? Select both in your inbox to build a single brief." };
  }
  if (context === "saved" && !ideas) return hints.emptyInbox;
  return hints[context];
}

export function PixelGuide({
  lang, context, revision, achievement, onDismiss, onAction, buddy, ideas, projects = [],
}: ContextProps & {
  lang: Language;
  ideas: number;
  achievement?: string;
  projects?: readonly Project[];
  onDismiss: () => void;
  onAction: (action: PixelAction) => void;
}) {
  const t = copy[lang];
  const ar = lang === "ar";
  const hint = getHint(lang, context, buddy, ideas, projects);
  const close = useRef<HTMLButtonElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const [play, setPlay] = useState(false);
  const home = context === "welcome";
  const pose: Pose = buddy.pose === "wink" ? "wink" : context === "ticket" || context === "saved" ? "cheer"
    : context === "contact" || context === "lab" ? "think" : buddy.returning ? "photo" : home ? "wave" : "talk";

  useEffect(() => {
    close.current?.focus({ preventScroll: true });
  }, []);

  return (
    <aside
      id="idea-pixel-suggestion"
      className={styles.guide}
      aria-label={t.pixel.suggestion}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onDismiss();
        }
      }}
    >
      <div className={styles.guideHeader}>
        <strong>{t.pixel.name}</strong>
        <button ref={close} type="button" className={styles.close} aria-label={t.pixel.dismiss} onClick={onDismiss}><Glyph name="close" /></button>
      </div>
      {play ? <Suspense fallback={<p role="status">{ar ? "ثانية واحدة…" : "Getting ready…"}</p>}>
        <PixelPlay lang={lang} prizes={buddy.prizes} onPrize={buddy.award} unlocked={buddy.unlocked} costume={buddy.costume} onCostume={buddy.toggleCostume}
          onBack={() => { setPlay(false); requestAnimationFrame(() => playButton.current?.focus()); }}
          onTrip={(kind) => { onDismiss(); buddy.travel({ kind }); }} onSound={buddy.soundFx} reduced={buddy.reduced} />
        {buddy.unlocked && <a className={styles.sticker} href={withBase("/images/idea-os/pixel-flying.webp")} download="Pixel.webp">
          <span style={{ backgroundImage: `url("${withBase("/images/idea-os/pixel-flying.webp")}")` }} />
          {ar ? "نزّل استيكر بيكسل" : "Download your Pixel sticker"} <Glyph name="external" />
        </a>}
      </Suspense> : <>
        <div className={styles.conversation} data-pixel-track>
          <PixelCharacter key={`${context}-${revision}`} pose={pose} size="guide" costume={buddy.costume} />
          <p className={styles.speech} aria-live="polite">
            {achievement && (context !== "saved" || ideas > 0) && <strong><bdi>{achievement}</bdi></strong>}
            {buddy.pose === "wink" ? (ar ? "بالراحة يا عم، النضارة لسه جديدة!" : "Easy there, I just got these glasses!") : hint.message}
          </p>
        </div>
        <div className={styles.guideActions}>
          <button type="button" className={styles.cta} onClick={() => onAction(hint.action)}>
            {hint.label} <Glyph name="arrow" />
          </button>
          <div className={styles.paths} role="group" aria-label={t.desktop.shortcuts}>
            {pixelPaths.filter(({id}) => !home || id === "contact").map(({ id, icon }) => <button key={id} type="button" onClick={() => onAction({ open: id })}>
              <Glyph name={icon} /> {home && id === "contact" ? (ar ? "عندي فكرة مشروع" : "I have a project") : t.apps[id][0]}
            </button>)}
            {home && <button type="button" onClick={() => onAction({open:"pop"})}>{ar ? "محتار؟ جرّب آلة الأفكار" : "Help me find an idea"}</button>}
            <button type="button" data-pixel-play ref={playButton} onClick={() => { buddy.startPlay(); setPlay(true); }}><Glyph name="spark" />{ar ? "العب مع بيكسل" : "Play with Pixel"}</button>
            {home && <button type="button" onClick={onDismiss}>{ar ? "هستكشف بنفسي" : "I’ll explore on my own"}</button>}
          </div>
        </div>
      </>}
    </aside>
  );
}
