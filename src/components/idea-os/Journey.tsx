"use client";

import { useState } from "react";
import { businessKinds, kindCopy } from "./idea-kinds";
import { localizeSavedIdea, type IdeaLanguage, type SavedIdea } from "./IdeaPop";
import { reached, stages, type Stage, type Step } from "./journey-steps";
import styles from "./IdeaPop.module.css";

const journeyCopy = {
  en: {
    lead: "Every step here brings your idea closer to being built.", private: "These notes stay on your device only.",
    empty: "Your journey starts with your first step. Look at one project.",
    stages: { explore: "Looked", idea: "Imagined", try: "Tried", talk: "Talked" },
    next: {
      explore: ["Every journey starts with a look. See one real project.", "Open the work"],
      idea: ["You have seen the work. Now find your own idea.", "Open the idea machine"],
      try: ["An idea on paper is not an idea that runs. Try it.", "Open the lab"],
      talk: ["You have come far. Don't let it stop here: tell it.", "Send my journey to Hesham"],
    },
    done: "You walked the whole way. Read your notes before you decide.",
    interest: (name: string) => `You seem to be building for: ${name}.`,
    back: (when: string, what: string) => `${when} you stopped at “${what}”.`,
    apps: { work: "Saw the work", about: "Got to know Hesham", pop: "Opened the idea machine", lab: "Entered the lab", contact: "Reached out" },
    why: {
      work: "Where it starts: seeing what can really be made.", about: "Now you know who would build it with you.",
      pop: "You opened the door to an idea.", lab: "You tried with your own hands before deciding.",
      contact: "The step that matters: an idea moves once it is said.", project: "A real example to measure your idea against.",
      draw: "An idea crossed your path. Is this problem yours?", save: "It pulled you enough to keep it.",
      remix: "You joined two ideas: that is where the different ones come from.", film: "You saw the story behind the work.",
    },
    project: (name: string) => `Looked into ${name}`, draw: (name: string) => `Drew “${name}”`, save: (name: string) => `Kept “${name}”`,
    film: "Watched 5:30", times: (count: number) => `${count} times`,
    send: "Send my journey to Hesham", copy: "Copy notes", copied: "Copied ✓", copyFailed: "Could not copy",
    clear: "Clear journey", sure: "Sure? Clear it", brief: "My journey on IDEA OS",
  },
  ar: {
    lead: "كل خطوة هنا بتقرّب فكرتك إنها تتبني.", private: "النوتس دي محفوظة على جهازك بس.",
    empty: "رحلتك بتبدأ بأول خطوة. شوف مشروع واحد.",
    stages: { explore: "شفت", idea: "فكّرت", try: "جرّبت", talk: "اتكلمت" },
    next: {
      explore: ["كل رحلة بتبدأ بنظرة. شوف مشروع حقيقي.", "افتح أعمالي"],
      idea: ["شفت الشغل. دلوقتي دوّر على فكرتك إنت.", "افتح آلة الأفكار"],
      try: ["الفكرة على الورق غير الفكرة وهي شغالة. جرّبها.", "افتح المختبر"],
      talk: ["وصلت بعيد. ما تسيبش الرحلة تقف هنا: احكيها.", "ابعت رحلتي لهشام"],
    },
    done: "مشيت الرحلة كلها. ارجع لنوتسك قبل ما تقرر.",
    interest: (name: string) => `باين إن فكرتك تخص: ${name}.`,
    back: (when: string, what: string) => `${when} وقفت عند «${what}».`,
    apps: { work: "شفت الأعمال", about: "اتعرفت على هشام", pop: "فتحت آلة الأفكار", lab: "دخلت المختبر", contact: "مدّيت إيدك للتواصل" },
    why: {
      work: "دي البداية: تشوف إيه اللي ينفع يتعمل بجد.", about: "عرفت مين هيبني معاك.",
      pop: "فتحت الباب لفكرة.", lab: "جرّبت بإيدك قبل ما تقرر.",
      contact: "أهم خطوة: الفكرة بتتحرك لما تتقال.", project: "مثال حقيقي تقيس عليه فكرتك.",
      draw: "فكرة عدّت عليك. المشكلة دي عندك؟", save: "شدّتك لدرجة إنك احتفظت بيها.",
      remix: "ربطت فكرتين: من هنا بتطلع الحاجة المختلفة.", film: "شفت الحكاية اللي ورا الشغل.",
    },
    project: (name: string) => `بصّيت على ${name}`, draw: (name: string) => `طلعتلك «${name}»`, save: (name: string) => `احتفظت بـ«${name}»`,
    film: "اتفرجت على ٥:٣٠", times: (count: number) => `${count.toLocaleString("ar-EG")} مرات`,
    send: "ابعت رحلتي لهشام", copy: "انسخ النوتس", copied: "تم النسخ ✓", copyFailed: "تعذّر النسخ",
    clear: "امسح الرحلة", sure: "متأكد؟ امسح", brief: "رحلتي على IDEA OS",
  },
};

type JourneyProps = {
  steps: Step[];
  ideas: SavedIdea[];
  projects: { slug: string; title: string }[];
  watched: boolean;
  lang: IdeaLanguage;
  onOpen: (app: string) => void;
  onContact: (context: string) => void;
  onClear: () => void;
};

export default function Journey({ steps, ideas, projects, watched, lang, onOpen, onContact, onClear }: JourneyProps) {
  const copy = journeyCopy[lang];
  const locale = lang === "ar" ? "ar-EG" : "en";
  const [opened] = useState(() => Date.now());
  const [sure, setSure] = useState(false);
  const [copied, setCopied] = useState<boolean>();

  function note(step: Step) {
    const [type, ref] = step.key.split(":");
    if (type === "app" && ref in copy.apps) {
      const app = ref as keyof typeof copy.apps;
      return { title: copy.apps[app], why: copy.why[app] };
    }
    if (type === "project") {
      const project = projects.find((item) => item.slug === ref);
      return project && { title: copy.project(project.title), why: copy.why.project };
    }
    if (type !== "draw" && type !== "save") return undefined;
    const title = ideas.find((idea) => idea.id === ref)?.title ?? step.title ?? ref;
    const name = localizeSavedIdea({ id: ref, title, detail: "" }, lang).title;
    return { title: copy[type](name), why: ref.startsWith("remix-") ? copy.why.remix : copy.why[type] };
  }

  const notes = steps.flatMap((step) => {
    const text = note(step);
    return text ? [{ ...step, ...text }] : [];
  });
  if (watched) notes.push({ key: "film", at: 0, last: 0, times: 1, title: copy.film, why: copy.why.film });

  const done = reached(steps, ideas.map((idea) => idea.id));
  const next: Stage | undefined = stages.find((stage) => !done[stage]);

  // What their ideas are about, taken from the business kinds they picked.
  const picked = [...steps.map((step) => step.key), ...ideas.map((idea) => idea.id)].map((value) => value.split("@")[1]?.split("+")[0]);
  const [interest] = businessKinds.filter((kind) => picked.includes(kind))
    .sort((a, b) => picked.filter((value) => value === b).length - picked.filter((value) => value === a).length);

  const latest = [...notes].sort((a, b) => b.last - a.last)[0];
  const days = latest?.last ? Math.floor((opened - latest.last) / 86_400_000) : 0;

  const brief = [
    copy.brief,
    ...notes.map((item) => `• ${item.title}`),
    ...(interest ? [copy.interest(kindCopy[lang].names[interest])] : []),
  ].join("\n");

  function go(stage: Stage) {
    if (stage === "talk") onContact(brief);
    else onOpen(stage === "explore" ? "work" : stage === "idea" ? "pop" : "lab");
  }

  return (
    <>
      <div className={styles.journeyHead}>
        <p><strong>{copy.lead}</strong> <span>{copy.private}</span></p>
        <ol className={styles.path}>
          {stages.map((stage) => <li key={stage} data-done={done[stage]}><span aria-hidden="true">{done[stage] ? "✓" : "○"}</span> {copy.stages[stage]}</li>)}
        </ol>
        {days > 0 && <p>{copy.back(new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(-days, "day"), latest.title)}</p>}
        {interest && <p>{copy.interest(kindCopy[lang].names[interest])}</p>}
        <p>{next ? copy.next[next][0] : copy.done}</p>
        {next && <div className={styles.actions}><button type="button" className={styles.primary} onClick={() => go(next)}>{copy.next[next][1]}</button></div>}
      </div>

      {notes.length === 0 ? <p className={styles.empty}>{copy.empty}</p> : (
        <ol className={styles.notes}>
          {notes.map((item) => (
            <li key={item.key}>
              <strong><bdi dir="auto">{item.title}</bdi></strong>
              <span>{item.why}</span>
              {item.at > 0 && <small>{new Date(item.at).toLocaleDateString(locale, { day: "numeric", month: "long" })}{item.times > 1 && ` · ${copy.times(item.times)}`}</small>}
            </li>
          ))}
        </ol>
      )}

      {notes.length > 0 && (
        <div className={styles.actions}>
          {next !== "talk" && <button type="button" onClick={() => onContact(brief)}>{copy.send}</button>}
          <button type="button" onClick={() => void navigator.clipboard.writeText(brief).then(() => setCopied(true), () => setCopied(false))}>
            {copied === undefined ? copy.copy : copied ? copy.copied : copy.copyFailed}
          </button>
          {steps.length > 0 && <button type="button" className={styles.remove} onBlur={() => setSure(false)} onClick={() => {
            if (sure) onClear();
            setSure(!sure);
          }}>{sure ? copy.sure : copy.clear}</button>}
        </div>
      )}
    </>
  );
}
