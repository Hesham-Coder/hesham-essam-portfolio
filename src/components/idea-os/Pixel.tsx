"use client";

import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent } from "react";
import type { Project } from "@/content/types";
import { withBase } from "@/lib/site";
import { copy, type Language } from "./copy";
import { Glyph } from "./icons";
import { PixelCharacter, type Pose } from "./PixelCharacter";
import { pixelHints, pixelPaths, type PixelAction, type PixelContext, type PixelHint } from "./pixel-guide";
import { answer, type Answer } from "./pixel-answers";
import { isNoted } from "./pixel-brain";
import { PixelResident } from "./PixelResident";
import { PixelBubble } from "./PixelBubble";
import { PixelChat, type Brief } from "./PixelChat";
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
  const pose = open ? "talk" : buddy.pose ?? buddy.brain.thought?.pose ?? buddy.brain.noticed ?? (flyIn ? "fly" : buddy.social ? "wave" : "still");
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
        <span className={styles.note} aria-hidden="true">{buddy.resident ? lang === "ar" ? "أنا تحت! نادي عليّا" : "I’m down below! Call me" : lang === "ar" ? "خرجت أتمشّى!" : "Out for a stroll!"}</span>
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

export function PixelOverlay({ buddy, lang, onAction, open, calm, onAsk }: { buddy: PixelBuddy; lang: Language; onAction: (action: PixelAction) => void; open: boolean; calm: boolean; onAsk: () => void }) {
  const { thought, reply, dismiss, hold } = buddy.brain;
  return <>
    {buddy.resident && <PixelResident buddy={buddy} lang={lang} open={open} calm={calm} onAsk={onAsk} />}
    {thought && !buddy.line && <PixelBubble key={thought.text} thought={thought} lang={lang} costume={buddy.costume} onDismiss={dismiss} onHold={hold}
      onReply={(value) => { const action = reply(value); if (action) onAction(action); }} />}
    {buddy.trip?.say && <span className={styles.heard} role="status">{buddy.trip.say[0]}</span>}
    {buddy.line && !buddy.resident && <span aria-hidden="true" data-quip={buddy.pose} className={styles.quip}>
      <PixelCharacter size="roam" costume={buddy.costume} pose={buddy.pose ?? "wink"} />
      {buddy.line}
    </span>}
    {buddy.dragging && <span data-pixel-drag style={{ transform: `translate3d(${buddy.dragging.x}px,${buddy.dragging.y}px,0) translate(-50%,-12%)` }} className={styles.drag}><PixelCharacter size="roam" pose="hang" costume={buddy.costume} /></span>}
    {buddy.trip && !buddy.resident && <Suspense fallback={null}><PixelFlight trip={buddy.trip} costume={buddy.costume} onEnd={buddy.finishTrip} onCatch={buddy.catchRunner} /></Suspense>}
  </>;
}

function getHint(lang: Language, context: PixelContext, buddy: PixelBuddy, ideas: number, projects: readonly Project[], project?: Project): PixelHint {
  const hints = pixelHints[lang];
  const ar = lang === "ar";
  if (context === "welcome" && buddy.welcomeBack) {
    return { ...hints.welcome, message: ar ? "نورت تاني! الشاي جاهز. أساعدك في إيه النهارده؟" : "Welcome back! The tea’s ready. What can I help you with today?" };
  }
  if ((context === "project" || context === "diagram") && buddy.returning) {
    return { ...hints.explored, message: ar ? "رجعت له تاني؟ شكله دخل مزاجك! تقدر ترفقه برسالتك وتقول لهشام إيه اللي عجبك فيه." : "Back for another look? Attach this project to your message and tell Hesham which detail caught your eye." };
  }
  if (project && (context === "project" || context === "diagram")) {
    // Projects added from just a link have no design notes to point at.
    const noted = isNoted(project);
    if (!noted && project.embeddable) return {
      message: ar ? "ده موقع شغال فعلًا. دوس «مباشر» وجرّبه بنفسك من هنا." : "This one’s a real, working site. Press Live and try it right here.",
      label: ar ? "فين زرار المباشر؟" : "Where’s the Live button?",
      action: { point: "live" },
    };
    if (!noted) return {
      ...hints.explored,
      message: ar ? "اتفرّج على المشروع براحتك. لو عايز حاجة شبهه، ارفقه برسالتك لهشام." : "Take a look around. If you’d like something similar, attach it to your message for Hesham.",
    };
  }
  if (context === "work" && buddy.seen.length >= 2) {
    const nextProject = projects.find(({ slug }) => !buddy.seen.includes(slug));
    if (nextProject) {
      return {
        message: ar ? "لسه فيه مشروع ما شفتوش. أفتحهولك؟" : "There’s one more project you haven’t seen. Shall I open it?",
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
    return { ...hints.welcome, message: ar ? "محتار تبدأ منين؟ قولي جاي ليه وأنا أوصّلك." : "Not sure where to start? Tell me why you’re here and I’ll take you there." };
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
  lang, context, revision, achievement, onDismiss, onAction, buddy, ideas, projects = [], project, chat = false, onTour, onBrief,
}: ContextProps & {
  lang: Language;
  ideas: number;
  achievement?: string;
  projects?: readonly Project[];
  project?: Project;
  chat?: boolean;
  onBrief: (brief: Brief) => void;
  onTour?: () => void;
  onDismiss: () => void;
  onAction: (action: PixelAction) => void;
}) {
  const t = copy[lang];
  const ar = lang === "ar";
  const hint = getHint(lang, context, buddy, ideas, projects, project);
  const close = useRef<HTMLButtonElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const [play, setPlay] = useState(false);
  const [asked, setAsked] = useState<{ question: string; reply: Answer }>();
  const [writing, setWriting] = useState(chat);
  function act(action: PixelAction) {
    setAsked(undefined);
    if ("chat" in action) setWriting(true);
    else onAction(action);
  }
  const home = context === "welcome";
  const glasses = ar ? "بالراحة يا عم، النضارة لسه جديدة!" : "Easy there, I just got these glasses!";
  const pose: Pose = buddy.pose === "wink" ? "wink" : context === "ticket" || context === "saved" ? "cheer"
    : context === "contact" || context === "lab" ? "think" : buddy.returning ? "photo" : "talk";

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
      </Suspense> : asked ? <>
        <div className={styles.conversation} data-pixel-track data-pixel-reply>
          <PixelCharacter key={asked.question} pose="talk" size="guide" costume={buddy.costume} />
          <div className={styles.speech} aria-live="polite"><p className={styles.asked}><bdi>{asked.question}</bdi></p>{asked.reply.text}</div>
        </div>
        <div className={styles.guideActions}>
          {asked.reply.label && <button type="button" className={styles.cta} onClick={() => {
            const { action, forward } = asked.reply;
            if (forward) onBrief({ topic: 3, text: forward });
            else if (action) act(action);
          }}>{asked.reply.label} <Glyph name="arrow" /></button>}
          <div className={styles.chatNav}><button type="button" onClick={() => setAsked(undefined)}>{ar ? "رجوع" : "Back"}</button></div>
        </div>
      </> : home || writing ? <PixelChat first={writing ? "kind" : "start"} key={String(writing)} lang={lang} projects={projects} costume={buddy.costume} playButton={playButton}
        greeting={buddy.pose === "wink" ? glasses : hint.message}
        onAction={act} onBrief={onBrief} onTour={onTour} onDismiss={onDismiss}
        onPlay={() => { buddy.startPlay(); setPlay(true); }} /> : <>
        <div className={styles.conversation} data-pixel-track>
          <PixelCharacter key={`${context}-${revision}`} pose={pose} size="guide" costume={buddy.costume} />
          <p className={styles.speech} aria-live="polite">
            {achievement && (context !== "saved" || ideas > 0) && <strong><bdi>{achievement}</bdi></strong>}
            {buddy.pose === "wink" ? glasses : hint.message}
          </p>
        </div>
        <div className={styles.guideActions}>
          <button type="button" className={styles.cta} onClick={() => onAction(hint.action)}>
            {hint.label} <Glyph name="arrow" />
          </button>
          <div className={styles.paths} role="group" aria-label={t.desktop.shortcuts}>
            {onTour && <button type="button" data-start-tour onClick={onTour}><Glyph name="spark" />{ar ? "جولة في ٦٠ ثانية" : "60-second tour"}</button>}
            {pixelPaths.map(({ id, icon }) => <button key={id} type="button" onClick={() => onAction({ open: id })}>
              <Glyph name={icon} /> {t.apps[id][0]}
            </button>)}
            <button type="button" data-pixel-play ref={playButton} onClick={() => { buddy.startPlay(); setPlay(true); }}><Glyph name="spark" />{ar ? "العب مع بيكسل" : "Play with Pixel"}</button>
          </div>
        </div>
      </>}
      {!play && <form className={styles.ask} data-pixel-ask onSubmit={(event) => {
        event.preventDefault();
        const field = event.currentTarget.elements.namedItem("question") as HTMLInputElement;
        const question = field.value.trim();
        if (!question) return;
        field.value = "";
        buddy.soundFx("talk");
        setAsked({ question, reply: answer(question, lang, projects) });
      }}>
        <input name="question" dir="auto" maxLength={160} autoComplete="off" enterKeyHint="send"
          aria-label={ar ? "اسأل بيكسل" : "Ask Pixel"} placeholder={ar ? "اسألني: السعر؟ الخبرة؟" : "Ask me: pricing? experience?"} />
        <button type="submit">{ar ? "اسأل" : "Ask"}</button>
      </form>}
    </aside>
  );
}
