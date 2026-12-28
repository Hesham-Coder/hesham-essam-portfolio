"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { whatsappLink } from "@/lib/contact";
import { localizeSavedIdea, type IdeaLanguage, type IdeaStatus, type IdeaStep, type SavedIdea } from "./IdeaPop";
import Journey from "./Journey";
import type { Step } from "./journey-steps";
import styles from "./IdeaPop.module.css";

type InboxProps = {
  ideas: SavedIdea[];
  onRemove: (id: string) => void;
  onRestore: (idea: SavedIdea, index: number) => void;
  onSave: (idea: SavedIdea) => void;
  onOpen: (app: string) => void;
  journey: Step[];
  projects: { slug: string; title: string }[];
  watched: boolean;
  onClearJourney: () => void;
  onChange: (id: string, change: Partial<SavedIdea>) => void;
  onSent: () => void;
  onContact: (context: string) => void;
  lang?: IdeaLanguage;
};

const inboxCopy = {
  en: {
    title: "Idea Inbox",
    count: (count: number) => `${count} saved ${count === 1 ? "idea" : "ideas"}`,
    empty: "Write your idea above, or draw one from the machine.",
    sources: { own: "My idea", pop: "Idea machine", lab: "Lab", remix: "Remix" },
    open: "Show details", close: "Hide details", toMachine: "Open the idea machine",
    copy: "Copy", copied: "Copied ✓", copyFailed: "Could not copy",
    removedNote: (title: string) => `Removed “${title}”.`, undo: "Undo",
    keep: "Save remix", kept: "Saved ✓",
    views: { ideas: "Ideas", journey: "My journey" },
    add: "Add", addLabel: "New idea", addPlaceholder: "Write your idea…", untitled: "Untitled idea",
    titleField: "Idea name", detailField: "Details", detailPlaceholder: "Explain it in a few lines", edit_own: "Edit", closeEdit: "Done",
    statuses: { new: "New", thinking: "Thinking", go: "I want to build it" }, statusLabel: "Status", all: "All", none: "No ideas with this status.",
    work: "Steps and note", progress: (done: number, total: number) => `${done} of ${total}`,
    stepPlaceholder: "Add a step…", stepLabel: "New step", removeStep: (text: string) => `Remove step ${text}`, fromFeatures: "Turn the features into steps",
    more: "More",
    note: "My note", notePlaceholder: "What do you want to remember about this idea?",
    send: "Send your ideas, steps and notes in a message", toHesham: "To Hesham on WhatsApp", toAnyone: "To yourself or someone else",
    mine: "My ideas from IDEA OS", hello: "Hi Hesham, these are my ideas from your site:",
    discuss: "Discuss idea", remove: "Remove", removeName: (title: string) => `Remove ${title}`,
    include: "Include in remix", includeName: (title: string) => `Include ${title} in remix`,
    combine: "Remix selected ideas", selected: (count: number) => `${count} / 2 selected`,
    remix: "Your project remix", edit: "Edit in Contact",
  },
  ar: {
    title: "صندوق الأفكار",
    count: (count: number) => `الأفكار المحفوظة · ${count.toLocaleString("ar-EG")}`,
    empty: "اكتب فكرتك فوق، أو خد واحدة من آلة الأفكار.",
    sources: { own: "فكرتي", pop: "آلة الأفكار", lab: "المختبر", remix: "دمج" },
    open: "اعرض التفاصيل", close: "اخفِ التفاصيل", toMachine: "افتح آلة الأفكار",
    copy: "نسخ", copied: "تم النسخ ✓", copyFailed: "تعذّر النسخ",
    removedNote: (title: string) => `حُذفت «${title}».`, undo: "تراجع",
    keep: "احفظ النتيجة", kept: "محفوظة ✓",
    views: { ideas: "الأفكار", journey: "رحلتي" },
    add: "ضيف", addLabel: "فكرة جديدة", addPlaceholder: "اكتب فكرتك…", untitled: "فكرة من غير اسم",
    titleField: "اسم الفكرة", detailField: "التفاصيل", detailPlaceholder: "اشرحها في كام سطر", edit_own: "عدّل", closeEdit: "تمام",
    statuses: { new: "جديدة", thinking: "بفكّر فيها", go: "عايز أنفّذها" }, statusLabel: "الحالة", all: "الكل", none: "مفيش أفكار بالحالة دي.",
    work: "خطواتي ونوتتي", progress: (done: number, total: number) => `${done.toLocaleString("ar-EG")} من ${total.toLocaleString("ar-EG")}`,
    stepPlaceholder: "ضيف خطوة…", stepLabel: "خطوة جديدة", removeStep: (text: string) => `حذف خطوة ${text}`, fromFeatures: "حوّل المزايا لخطوات",
    more: "المزيد",
    note: "نوتتي", notePlaceholder: "عايز تفتكر إيه عن الفكرة دي؟",
    send: "ابعت أفكارك وخطواتك في رسالة", toHesham: "لهشام على واتساب", toAnyone: "لنفسك أو لحد تاني",
    mine: "أفكاري من IDEA OS", hello: "أهلًا هشام، دي أفكاري من موقعك:",
    discuss: "ناقش الفكرة", remove: "حذف", removeName: (title: string) => `حذف فكرة ${title}`,
    include: "أضف إلى الدمج", includeName: (title: string) => `أضف فكرة ${title} إلى الدمج`,
    combine: "ادمج الفكرتين", selected: (count: number) => `تم اختيار ${count.toLocaleString("ar-EG")} من ٢`,
    remix: "نتيجة دمج الفكرتين", edit: "عدّل في نافذة التواصل",
  },
};

function remixIdeas(first: SavedIdea, second: SavedIdea, lang: IdeaLanguage) {
  const firstProblem = first.detail.split(/\r?\n\s*\r?\n/)[0] || first.title;
  const secondFeature = second.detail.match(/^\s*[•-]\s+(.+)$/m)?.[1];
  const secondApproach = secondFeature ?? (second.detail.split(/\r?\n\s*\r?\n/)[0] || second.title);

  if (lang === "ar") {
    return `دمج أفكار مشروع: ${first.title} + ${second.title}\n\nالمشكلة التي نريد حلّها\n${firstProblem}\n\nما نستعيره من فكرة «${second.title}»\n${secondApproach}\n\nالخطوة الأولى\nارسم مسار استخدام واحدًا يجمع الفكرتين، ثم اختبره مع شخص يواجه هذه المشكلة.`;
  }
  return `Project remix: ${first.title} + ${second.title}\n\nProblem to solve\n${firstProblem}\n\nIdea to borrow from ${second.title}\n${secondApproach}\n\nFirst step\nSketch one flow that brings both ideas together, then test it with someone who has the problem.`;
}

function sourceOf(id: string) {
  return id.startsWith("own-") ? "own" : id.startsWith("remix-") ? "remix" : id.startsWith("playground-") ? "lab" : "pop";
}

const statuses: IdeaStatus[] = ["new", "thinking", "go"];
const statusOf = (idea: SavedIdea) => idea.status && statuses.includes(idea.status) ? idea.status : "new";
const stepsOf = (idea: SavedIdea) => Array.isArray(idea.steps) ? idea.steps.filter((step) => step && typeof step.text === "string") : [];
const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}`;

/** Reads the one field of a small add form and empties it. */
function takeText(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const form = event.currentTarget;
  const text = String(new FormData(form).get("text") ?? "").trim();
  form.reset();
  return text;
}

export default function Inbox({ ideas, onRemove, onRestore, onSave, onOpen, onContact, journey, projects, watched, onClearJourney, onChange, onSent, lang = "en" }: InboxProps) {
  const [view, setView] = useState<"ideas" | "journey">("ideas");
  const [selection, setSelection] = useState<string[]>([]);
  const [remixed, setRemixed] = useState(false);
  const [removed, setRemoved] = useState<{ idea: SavedIdea; title: string; index: number }>();
  const [copied, setCopied] = useState<{ id: string; ok: boolean }>();
  const [filter, setFilter] = useState<IdeaStatus | "all">("all");
  const result = useRef<HTMLDivElement>(null);
  const copy = inboxCopy[lang];
  const arrow = lang === "ar" ? "↖" : "↗";
  // Newest first: the one just saved is the one looked for.
  const localizedIdeas = ideas.map((idea) => ({ ...idea, ...localizeSavedIdea(idea, lang) })).reverse();
  const selected = selection.flatMap((id) => {
    const idea = localizedIdeas.find((item) => item.id === id);
    return idea ? [idea] : [];
  });
  // A lab setting describes no problem, so a machine idea leads when there is one.
  const [first, second] = selected.length === 2 && sourceOf(selected[0].id) === "lab" ? [selected[1], selected[0]] : selected;
  const remix = remixed && selected.length === 2 ? remixIdeas(first, second, lang) : "";
  const remixId = remix ? `remix-${first.id}+${second.id}` : "";
  const kept = ideas.some((idea) => idea.id === remixId && idea.detail === remix);
  const mixable = localizedIdeas.filter((idea) => sourceOf(idea.id) !== "remix").length >= 2;

  const shown = localizedIdeas.filter((idea) => filter === "all" || statusOf(idea) === filter);

  useEffect(() => {
    if (!remixed) return;
    result.current?.focus({ preventScroll: true });
    result.current?.scrollIntoView({ block: "start" });
  }, [remixed]);

  const stepLines = (idea: SavedIdea) => stepsOf(idea).map((step) => `${step.done ? "☑" : "☐"} ${step.text}`).join("\n");
  const extras = (idea: SavedIdea) => [
    statusOf(idea) !== "new" && `${copy.statusLabel}: ${copy.statuses[statusOf(idea)]}`,
    stepLines(idea),
    idea.note?.trim() && `${copy.note}: ${idea.note.trim()}`,
  ];
  const fullText = (idea: SavedIdea) => [idea.title, idea.detail, ...extras(idea)].filter(Boolean).join("\n\n");
  // A message stays short: each idea's name, its first paragraph and the work done on it.
  const list = localizedIdeas.map((idea, index) => [
    `${(index + 1).toLocaleString(lang === "ar" ? "ar-EG" : "en")}. ${idea.title}`,
    idea.detail.split(/\r?\n\s*\r?\n/)[sourceOf(idea.id) === "remix" ? 1 : 0],
    ...extras(idea),
  ].filter(Boolean).join("\n")).join("\n\n");

  function addIdea(event: FormEvent<HTMLFormElement>) {
    const title = takeText(event);
    if (!title) return;
    setFilter("all");
    onSave({ id: newId("own"), title, detail: "" });
  }

  function addSteps(idea: SavedIdea, texts: string[]) {
    const added: IdeaStep[] = texts.map((text, index) => ({ id: `${newId("step")}-${index}`, text, done: false }));
    onChange(idea.id, { steps: [...stepsOf(idea), ...added] });
  }

  function toggleIdea(id: string) {
    setRemixed(false);
    setSelection((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function removeSaved(id: string, title: string) {
    const index = ideas.findIndex((idea) => idea.id === id);
    if (selection.includes(id)) toggleIdea(id);
    setRemoved({ idea: ideas[index], title, index });
    onRemove(id);
  }

  async function copyText(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied({ id, ok: true });
    } catch {
      setCopied({ id, ok: false });
    }
  }

  const copyLabel = (id: string) => copied?.id !== id ? copy.copy : copied.ok ? copy.copied : copy.copyFailed;

  return (
    <section className={`${styles.view} ${styles.inbox}`} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} aria-label={copy.title}>
      <header className={styles.inboxHeader}>
        <h2>{copy.title}</h2>
        <p>{copy.count(ideas.length)}</p>
      </header>

      <div className={styles.tabs}>
        {(["ideas", "journey"] as const).map((item) => <button key={item} type="button" aria-pressed={view === item} onClick={() => setView(item)}>{copy.views[item]}</button>)}
      </div>

      {view === "journey" ? (
        <Journey steps={journey} ideas={ideas} projects={projects} watched={watched} lang={lang} onOpen={onOpen} onContact={onContact} onClear={onClearJourney} />
      ) : (<>
      {remix && (
        <div className={styles.remix} ref={result} tabIndex={-1}>
          <h3>{copy.remix}</h3>
          <p dir="auto">{remix}</p>
          <div className={styles.actions}>
            <button type="button" className={styles.primary} disabled={kept} onClick={() => onSave({ id: remixId, title: `${first.title} + ${second.title}`, detail: remix })}>{kept ? copy.kept : copy.keep}</button>
            <button type="button" onClick={() => onContact(remix)}>{copy.edit} <span aria-hidden="true">{arrow}</span></button>
            <button type="button" onClick={() => void copyText(remixId, remix)}>{copyLabel(remixId)}</button>
          </div>
        </div>
      )}

      <form className={styles.add} onSubmit={addIdea}>
        <input name="text" dir="auto" maxLength={120} autoComplete="off" aria-label={copy.addLabel} placeholder={copy.addPlaceholder} />
        <button type="submit">{copy.add}</button>
      </form>

      {ideas.length === 0 ? (
        <div className={styles.empty}>
          <span aria-hidden="true">◇</span>
          <p>{copy.empty}</p>
          <div className={styles.actions}>
            <button type="button" className={styles.primary} onClick={() => onOpen("pop")}>{copy.toMachine}</button>
          </div>
        </div>
      ) : (
        <>
        <div className={styles.share}>
          <strong>{copy.send}</strong>
          <div className={styles.actions}>
            <a className={styles.primary} href={whatsappLink(`${copy.hello}\n\n${list}`)} target="_blank" rel="noreferrer" onClick={onSent}>{copy.toHesham} <span aria-hidden="true">{arrow}</span></a>
            <a href={`https://wa.me/?text=${encodeURIComponent(`${copy.mine}\n\n${list}`)}`} target="_blank" rel="noreferrer">{copy.toAnyone} <span aria-hidden="true">{arrow}</span></a>
          </div>
        </div>
        {ideas.length >= 2 && (
          <div className={styles.filters}>
            {(["all", ...statuses] as const).map((item) => (
              <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>
                {item === "all" ? copy.all : copy.statuses[item]} · {(item === "all" ? ideas.length : localizedIdeas.filter((idea) => statusOf(idea) === item).length).toLocaleString(lang === "ar" ? "ar-EG" : "en")}
              </button>
            ))}
          </div>
        )}
        {shown.length === 0 && <p className={styles.none}>{copy.none}</p>}
        <ul className={styles.inboxList}>
          {shown.map((idea) => {
            const checked = selection.includes(idea.id);
            const source = sourceOf(idea.id);
            const steps = stepsOf(idea);
            const features = [...idea.detail.matchAll(/^\s*•\s+(.+)$/gm)].map((match) => match[1].trim());

            return (
              <li key={idea.id} className={styles.inboxItem} data-picked={checked}>
                <div className={styles.cardTop}>
                  <span className={styles.tag} data-source={source}>{copy.sources[source]}</span>
                  <select aria-label={`${copy.statusLabel}: ${idea.title}`} data-status={statusOf(idea)} value={statusOf(idea)} onChange={(event) => onChange(idea.id, { status: event.target.value as IdeaStatus })}>
                    {statuses.map((status) => <option key={status} value={status}>{copy.statuses[status]}</option>)}
                  </select>
                </div>
                <details>
                  <summary>
                    <strong><bdi dir="auto">{idea.title || copy.untitled}</bdi></strong>
                    <span className={styles.preview} dir="auto">{idea.detail.split(/\r?\n\s*\r?\n/)[source === "remix" ? 1 : 0]}</span>
                    <span className={styles.toggle}><span>{source === "own" ? copy.edit_own : copy.open}</span><span>{source === "own" ? copy.closeEdit : copy.close}</span></span>
                  </summary>
                  {source === "own" ? (
                    <div className={styles.note}>
                      <input dir="auto" maxLength={120} aria-label={copy.titleField} value={idea.title} onChange={(event) => onChange(idea.id, { title: event.target.value })} onBlur={() => { if (!idea.title.trim()) onChange(idea.id, { title: copy.untitled }); }} />
                      <textarea dir="auto" rows={3} maxLength={1000} aria-label={copy.detailField} placeholder={copy.detailPlaceholder} value={idea.detail} onChange={(event) => onChange(idea.id, { detail: event.target.value })} />
                    </div>
                  ) : <p dir="auto">{idea.detail}</p>}
                </details>
                <details className={styles.work}>
                  <summary>
                    <span>{copy.work}</span>
                    {steps.length > 0 && <b>{copy.progress(steps.filter((step) => step.done).length, steps.length)}</b>}
                  </summary>
                  {steps.length > 0 && (
                    <ul className={styles.steps}>
                      {steps.map((step) => (
                        <li key={step.id}>
                          <label>
                            <input type="checkbox" checked={step.done} onChange={() => onChange(idea.id, { steps: steps.map((item) => item.id === step.id ? { ...item, done: !item.done } : item) })} />
                            <span dir="auto">{step.text}</span>
                          </label>
                          <button type="button" aria-label={copy.removeStep(step.text)} onClick={() => onChange(idea.id, { steps: steps.filter((item) => item.id !== step.id) })}>×</button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <form className={styles.add} onSubmit={(event) => { const text = takeText(event); if (text) addSteps(idea, [text]); }}>
                    <input name="text" dir="auto" maxLength={140} autoComplete="off" aria-label={copy.stepLabel} placeholder={copy.stepPlaceholder} />
                    <button type="submit">{copy.add}</button>
                  </form>
                  {steps.length === 0 && features.length > 0 && (
                    <div className={styles.actions}><button type="button" onClick={() => addSteps(idea, features)}>{copy.fromFeatures}</button></div>
                  )}
                  <label className={styles.note}>
                    <span>{copy.note}</span>
                    <textarea dir="auto" rows={2} maxLength={500} placeholder={copy.notePlaceholder} value={idea.note ?? ""} onChange={(event) => onChange(idea.id, { note: event.target.value })} />
                  </label>
                </details>
                <div className={styles.actions}>
                  <button type="button" className={styles.primary} onClick={() => onContact(fullText(idea))}>{copy.discuss} <span aria-hidden="true">{arrow}</span></button>
                  <details className={styles.moreMenu}>
                    <summary>{copy.more}</summary>
                    <div className={styles.actions}>
                      <button type="button" onClick={() => void copyText(idea.id, fullText(idea))}>{copyLabel(idea.id)}</button>
                      {mixable && source !== "remix" && (
                        <label className={styles.remixCheck}>
                          <input type="checkbox" aria-label={copy.includeName(idea.title)} checked={checked} disabled={!checked && selected.length === 2} onChange={() => toggleIdea(idea.id)} />
                          <span>{copy.include}</span>
                        </label>
                      )}
                      <button type="button" className={styles.remove} aria-label={copy.removeName(idea.title)} onClick={() => removeSaved(idea.id, idea.title)}>{copy.remove}</button>
                    </div>
                  </details>
                </div>
              </li>
            );
          })}
        </ul>
        </>
      )}

      {(removed || selected.length > 0) && (
        <div className={styles.dock}>
          {removed && (
            <div className={styles.actions} role="status">
              <span>{copy.removedNote(removed.title)}</span>
              <button key={removed.idea.id} type="button" autoFocus onClick={() => {
                onRestore(removed.idea, removed.index);
                setRemoved(undefined);
              }}>{copy.undo}</button>
            </div>
          )}
          {selected.length > 0 && (
            <div className={styles.actions}>
              <button type="button" className={styles.primary} disabled={selected.length !== 2 || Boolean(remix)} onClick={() => setRemixed(true)}>{copy.combine}</button>
              <span>{copy.selected(selected.length)}</span>
            </div>
          )}
        </div>
      )}
      </>)}
    </section>
  );
}
