import { useEffect, useRef, useState, type Ref } from "react";
import type { Project } from "@/content/types";
import type { Language } from "./copy";
import { Glyph } from "./icons";
import { PixelCharacter } from "./PixelCharacter";
import type { PixelAction } from "./pixel-guide";
import styles from "./Pixel.module.css";

export type Brief = { topic: 0 | 1 | 3; text: string; project?: string };
type Step = "start" | "kind" | "site" | "browse";

// What the visitor needs, how it reads in their message, and the closest project.
const kinds = [
  { slug: "cancer-center", ar: ["شركة أو عيادة", "موقع لشركة أو عيادة"], en: ["Business or clinic", "a website for a business or clinic"] },
  { slug: "satt", ar: ["جمعية أو مؤسسة", "موقع لجمعية أو مؤسسة"], en: ["Non-profit", "a website for a non-profit"] },
  { slug: "carelink", ar: ["حجوزات أو نظام إدارة", "نظام حجوزات أو إدارة"], en: ["Bookings or a dashboard", "a booking or management system"] },
  { slug: "", ar: ["لسه مش محدّد", "موقع، ولسه بحدّد التفاصيل"], en: ["Not sure yet", "a website, and I’m still working out the details"] },
] as const;

const copy = {
  en: {
    want: "I need a website", see: "Show me the work", browse: "Just looking",
    kind: "Great! Who is it for?",
    near: (title: string) => `Hesham has worked on something close: ${title}. Do you have a website now?`,
    site: "No problem, Hesham can help you shape it. Do you have a website now?",
    fresh: "Not yet", improve: "Yes, it needs work",
    freshText: (what: string) => `I need ${what}. I don’t have anything online yet.`,
    improveText: (what: string) => `I already have ${what}. I’d like to improve what I have.`,
    peek: "See that project first",
    free: "Take your time! Here are a few quick things to try.",
    tour: "60-second tour", idea: "Help me find an idea", play: "Play with Pixel", alone: "I’ll explore on my own",
    back: "Back", skip: "Skip to Contact",
  },
  ar: {
    want: "عايز موقع", see: "ورّيني الشغل", browse: "بتفرّج بس",
    kind: "حلو! الموقع لمين؟",
    near: (title: string) => `هشام اشتغل على حاجة قريبة: ${title}. عندك موقع دلوقتي؟`,
    site: "ولا يهمّك، هشام هيساعدك تحدّدها. عندك موقع دلوقتي؟",
    fresh: "لسه معنديش", improve: "عندي وعايز أحسّنه",
    freshText: (what: string) => `عايز ${what}. معنديش حاجة على الإنترنت دلوقتي.`,
    improveText: (what: string) => `عندي ${what}. عايز أحسّن اللي عندي.`,
    peek: "أشوف المشروع ده الأول",
    free: "خد راحتك! لو عايز حاجة سريعة، جرّب دول.",
    tour: "جولة في ٦٠ ثانية", idea: "محتار؟ جرّب آلة الأفكار", play: "العب مع بيكسل", alone: "هستكشف بنفسي",
    back: "رجوع", skip: "كلّم هشام على طول",
  },
};

export function PixelChat({ lang, greeting, costume, projects, playButton, onAction, onBrief, onTour, onPlay, onDismiss, first = "start" }: {
  first?: "start" | "kind";
  lang: Language;
  greeting: string;
  costume: boolean;
  projects: readonly Project[];
  playButton: Ref<HTMLButtonElement>;
  onAction: (action: PixelAction) => void;
  onBrief: (brief: Brief) => void;
  onTour?: () => void;
  onPlay: () => void;
  onDismiss: () => void;
}) {
  const t = copy[lang];
  const [step, setStep] = useState<Step>(first);
  const [kind, setKind] = useState<typeof kinds[number]>();
  const choices = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const match = projects.find(({ slug }) => slug === kind?.slug);
  const message = step === "start" ? greeting : step === "kind" ? t.kind
    : step === "browse" ? t.free : match ? t.near(match.title) : t.site;

  // Each answer replaces the buttons, so keep keyboard visitors in the conversation.
  useEffect(() => {
    if (moved.current) choices.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [step]);

  function go(next: Step) {
    moved.current = true;
    setStep(next);
  }

  function finish(improve: boolean) {
    if (!kind) return;
    onBrief({ topic: improve ? 1 : 0, text: (improve ? t.improveText : t.freshText)(kind[lang][1]), project: match?.title });
  }

  return <div data-pixel-chat={step}>
    <div className={styles.conversation} data-pixel-track>
      <PixelCharacter key={step} pose={step === "start" ? "wave" : step === "site" ? "think" : "talk"} size="guide" costume={costume} />
      <p className={styles.speech} aria-live="polite">{message}</p>
    </div>
    <div className={styles.guideActions}>
      <div className={styles.answers} ref={choices}>
        {step === "start" && <>
          <button type="button" className={styles.cta} onClick={() => go("kind")}>{t.want} <Glyph name="arrow" /></button>
          <button type="button" onClick={() => onAction({ open: "work" })}>{t.see}</button>
          <button type="button" onClick={() => go("browse")}>{t.browse}</button>
        </>}
        {step === "kind" && kinds.map((item) => <button key={item.en[0]} type="button" onClick={() => { setKind(item); go("site"); }}>{item[lang][0]}</button>)}
        {step === "site" && <>
          <button type="button" onClick={() => finish(false)}>{t.fresh}</button>
          <button type="button" onClick={() => finish(true)}>{t.improve}</button>
          {match && <button type="button" data-wide onClick={() => onAction({ open: `project-${match.slug}` })}>{t.peek}</button>}
        </>}
        {step === "browse" && <>
          {onTour && <button type="button" data-start-tour onClick={onTour}>{t.tour}</button>}
          <button type="button" onClick={() => onAction({ open: "pop" })}>{t.idea}</button>
          <button type="button" onClick={onDismiss}>{t.alone}</button>
          <button type="button" data-pixel-play ref={playButton} onClick={onPlay}>{t.play}</button>
        </>}
      </div>
      {step !== "start" && <div className={styles.chatNav}>
        <button type="button" data-chat-back onClick={() => go(step === "site" ? "kind" : "start")}>{t.back}</button>
        <button type="button" data-chat-skip onClick={() => onAction({ open: "contact" })}>{t.skip}</button>
      </div>}
    </div>
  </div>;
}
