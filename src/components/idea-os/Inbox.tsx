"use client";

import { useState } from "react";
import { localizeSavedIdea, type IdeaLanguage, type SavedIdea } from "./IdeaPop";
import styles from "./IdeaPop.module.css";

type InboxProps = {
  ideas: SavedIdea[];
  onRemove: (id: string) => void;
  onContact: (context: string) => void;
  lang?: IdeaLanguage;
};

const inboxCopy = {
  en: {
    title: "Idea Inbox",
    count: (count: number) => `${count} saved ${count === 1 ? "idea" : "ideas"}`,
    empty: "Save a concept from Idea Pop to find it here.",
    hint: "Choose two saved ideas to remix them.",
    discuss: "Discuss idea", remove: "Remove", removeName: (title: string) => `Remove ${title}`,
    include: "Include in remix", includeName: (title: string) => `Include ${title} in remix`,
    combine: "Remix selected ideas", selected: (count: number) => `${count} / 2 selected`,
    remix: "Your project remix", edit: "Edit in Contact",
  },
  ar: {
    title: "صندوق الأفكار",
    count: (count: number) => `الأفكار المحفوظة · ${count.toLocaleString("ar-EG")}`,
    empty: "احفظ فكرة من آلة الأفكار لتجدها هنا.",
    hint: "اختر فكرتين محفوظتين لدمجهما.",
    discuss: "ناقش الفكرة", remove: "حذف", removeName: (title: string) => `حذف فكرة ${title}`,
    include: "أضف إلى الدمج", includeName: (title: string) => `أضف فكرة ${title} إلى الدمج`,
    combine: "ادمج الفكرتين", selected: (count: number) => `تم اختيار ${count.toLocaleString("ar-EG")} من ٢`,
    remix: "نتيجة دمج الفكرتين", edit: "عدّل في نافذة التواصل",
  },
};

function remixIdeas(first: SavedIdea, second: SavedIdea, lang: IdeaLanguage) {
  const firstProblem = first.detail.split(/\r?\n\s*\r?\n/)[0];
  const secondFeature = second.detail.match(/^\s*[•-]\s+(.+)$/m)?.[1];
  const secondApproach = secondFeature ?? second.detail.split(/\r?\n\s*\r?\n/)[0];

  if (lang === "ar") {
    return `دمج أفكار مشروع: ${first.title} + ${second.title}\n\nالمشكلة التي نريد حلّها\n${firstProblem}\n\nما نستعيره من فكرة «${second.title}»\n${secondApproach}\n\nالخطوة الأولى\nارسم مسار استخدام واحدًا يجمع الفكرتين، ثم اختبره مع شخص يواجه هذه المشكلة.`;
  }
  return `Project remix: ${first.title} + ${second.title}\n\nProblem to solve\n${firstProblem}\n\nIdea to borrow from ${second.title}\n${secondApproach}\n\nFirst step\nSketch one flow that brings both ideas together, then test it with someone who has the problem.`;
}

export default function Inbox({ ideas, onRemove, onContact, lang = "en" }: InboxProps) {
  const [selection, setSelection] = useState<string[]>([]);
  const [remixed, setRemixed] = useState(false);
  const copy = inboxCopy[lang];
  const arrow = lang === "ar" ? "↖" : "↗";
  const localizedIdeas = ideas.map((idea) => localizeSavedIdea(idea, lang));
  const selected = selection.flatMap((id) => {
    const idea = localizedIdeas.find((item) => item.id === id);
    return idea ? [idea] : [];
  });
  const remix = remixed && selected.length === 2 ? remixIdeas(selected[0], selected[1], lang) : "";

  function toggleIdea(id: string) {
    setRemixed(false);
    setSelection((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  return (
    <section className={`${styles.view} ${styles.inbox}`} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} aria-label={copy.title}>
      <header className={styles.inboxHeader}>
        <h2>{copy.title}</h2>
        <p>{copy.count(ideas.length)}</p>
      </header>

      {ideas.length === 0 ? (
        <div className={styles.empty}>
          <span aria-hidden="true">◇</span>
          <p>{copy.empty}</p>
        </div>
      ) : (
        <>
          {ideas.length >= 2 && <p className={styles.inboxHint}>{copy.hint}</p>}
          <ul className={styles.inboxList}>
            {localizedIdeas.map((idea) => {
              const checked = selected.some((item) => item.id === idea.id);

              return (
                <li key={idea.id} className={styles.inboxItem}>
                  <details>
                    <summary data-pixel-target="idea"><bdi dir="auto">{idea.title}</bdi></summary>
                    <p dir="auto">{idea.detail}</p>
                  </details>
                  <div className={styles.actions}>
                    <button type="button" onClick={() => onContact(`${idea.title}\n\n${idea.detail}`)}>{copy.discuss} <span aria-hidden="true">{arrow}</span></button>
                    <button type="button" aria-label={copy.removeName(idea.title)} onClick={() => {
                      if (checked) toggleIdea(idea.id);
                      onRemove(idea.id);
                    }}>{copy.remove}</button>
                    {ideas.length >= 2 && (
                      <label className={styles.remixCheck}>
                        <input type="checkbox" aria-label={copy.includeName(idea.title)} checked={checked} disabled={!checked && selected.length === 2} onChange={() => toggleIdea(idea.id)} />
                        <span>{copy.include}</span>
                      </label>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {ideas.length >= 2 && (
        <div className={styles.remix}>
          <div className={styles.actions}>
            <button type="button" className={styles.primary} disabled={selected.length !== 2 || Boolean(remix)} onClick={() => setRemixed(true)}>{copy.combine}</button>
            <span>{copy.selected(selected.length)}</span>
          </div>
          {remix && (
            <>
              <h3>{copy.remix}</h3>
              <p dir="auto">{remix}</p>
              <div className={styles.actions}>
                <button type="button" onClick={() => onContact(remix)}>{copy.edit} <span aria-hidden="true">{arrow}</span></button>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
