"use client";

import { useEffect, useRef, useState } from "react";
import { businessKinds, fittedIdeas, kindCopy, type BusinessKind, type TicketText } from "./idea-kinds";
import { arabicIdeas, ideaCopy } from "./ideas-ar";
import styles from "./IdeaPop.module.css";

export type IdeaStep = { id: string; text: string; done: boolean };
export type IdeaStatus = "new" | "thinking" | "go";
export type SavedIdea = { id: string; title: string; detail: string; note?: string; status?: IdeaStatus; steps?: IdeaStep[] };
export type IdeaLanguage = "en" | "ar";

type Experiment = "design" | "interaction" | "automation" | "comparison";
type Project = "satt" | "cancer-center" | "carelink" | "caper-egypt";
type Concept = {
  id: keyof typeof arabicIdeas;
  title: string;
  problem: string;
  features: string[];
  nextStep: string;
  project: Project;
  experiment: Experiment;
};

const goals = [
  { id: "presence", label: { en: "Web presence", ar: "موقع تعريفي" }, icon: "◎" },
  { id: "product", label: { en: "Digital product", ar: "منتج رقمي" }, icon: "▣" },
  { id: "ecommerce", label: { en: "E-commerce", ar: "متجر إلكتروني" }, icon: "◇" },
  { id: "automation", label: { en: "Automation", ar: "أتمتة" }, icon: "↻" },
  { id: "ai", label: { en: "AI tool", ar: "أداة ذكاء اصطناعي" }, icon: "✳" },
  { id: "improve", label: { en: "Improve a site", ar: "تحسين موقع" }, icon: "↗" },
  { id: "surprise", label: { en: "Surprise me", ar: "فاجئني" }, icon: "✦" },
] as const;

type Goal = (typeof goals)[number]["id"];

const concepts: Record<Exclude<Goal, "surprise">, Concept[]> = {
  presence: [
    {
      id: "good-work", title: "Good Work, On Record",
      problem: "An organization does good work, but prospective partners have to piece together its impact from social posts and old reports.",
      features: ["Bilingual project pages", "Impact figures with source notes", "One clear path to partner"],
      nextStep: "Collect three outcomes you can show and map the shortest path from the home page to a partnership inquiry.",
      project: "satt", experiment: "design",
    },
    {
      id: "first-visit", title: "First Visit Kit",
      problem: "New visitors know where they need to go but rarely know what to bring, who to call, or what happens when they arrive.",
      features: ["Plain-language visit checklist", "Searchable service pages", "Printable directions"],
      nextStep: "Start with the five questions your front desk answers most often, then test the draft with a first-time visitor.",
      project: "cancer-center", experiment: "interaction",
    },
  ],
  product: [
    {
      id: "slot-studio", title: "Slot Studio",
      problem: "A growing team manages bookings across chat and spreadsheets, making availability and cancellations hard to track.",
      features: ["Role-based availability", "Self-serve booking and rescheduling", "Staff view of open and canceled slots"],
      nextStep: "Write down all the ways a single booking can change and prototype the three most common paths.",
      project: "carelink", experiment: "interaction",
    },
    {
      id: "field-desk", title: "Field Desk",
      problem: "A distributed team captures reports in different formats and spends more time reconciling them than acting on them.",
      features: ["Short guided submissions", "Saved drafts", "Review queue with status tracking"],
      nextStep: "Gather a handful of existing reports and build the first form around information reviewers actually use.",
      project: "caper-egypt", experiment: "interaction",
    },
  ],
  ecommerce: [
    {
      id: "small-batch", title: "Small Batch Shop",
      problem: "A maker sells limited runs through DMs and loses track of remaining stock halfway through each drop.",
      features: ["Small browsable catalog", "Live availability", "Hosted checkout with order confirmation"],
      nextStep: "Pick one collection and document how stock is reserved, sold, and released if checkout expires.",
      project: "satt", experiment: "design",
    },
    {
      id: "bundle-counter", title: "Bundle Counter",
      problem: "Customers struggle to assemble compatible products and often contact the seller before placing an order.",
      features: ["Step-by-step bundle selection", "Compatibility rules", "Running price and stock summary"],
      nextStep: "List the most common bundles and sketch how a shopper can build one without consulting a product manual.",
      project: "carelink", experiment: "comparison",
    },
  ],
  automation: [
    {
      id: "handoff-rail", title: "Handoff Rail",
      problem: "Requests go quiet when ownership changes, so people chase status across email threads and chat messages.",
      features: ["One route for new requests", "Rules for assigning an owner", "Visible retries and a manual fallback"],
      nextStep: "Trace one recent request through every handoff and identify exactly where it stalled.",
      project: "carelink", experiment: "automation",
    },
    {
      id: "intake-sorter", title: "Intake Sorter",
      problem: "Staff review the same long intake forms repeatedly to determine which submissions need a response.",
      features: ["Form validation", "Rule-based review queue", "Digest for unassigned submissions"],
      nextStep: "Choose one repetitive routing decision and write down when it must go to a person for review.",
      project: "caper-egypt", experiment: "automation",
    },
  ],
  ai: [
    {
      id: "source-desk", title: "Source Desk",
      problem: "Team knowledge sits in scattered files, so people spend time looking up the same policies and procedures.",
      features: ["Search over approved documents", "Answers with source links", "Escalation when sources are missing"],
      nextStep: "Build a 20-question benchmark with trusted answers before connecting a model.",
      project: "carelink", experiment: "automation",
    },
    {
      id: "brief-editor", title: "Brief Editor",
      problem: "Project teams start work on rough requests with missing constraints and no shared sense of success.",
      features: ["Structured brief from rough notes", "Questions flagged for review", "Editable draft before sharing"],
      nextStep: "Agree on the sections a good brief needs and compare generated drafts against three finished briefs.",
      project: "carelink", experiment: "comparison",
    },
  ],
  improve: [
    {
      id: "friction-audit", title: "Friction Audit",
      problem: "An existing site looks polished, but visitors abandon a key form on small screens.",
      features: ["Mobile journey review", "Keyboard and layout checks", "Before-and-after completion test"],
      nextStep: "Observe someone completing the form on a phone and fix the first point where they hesitate.",
      project: "cancer-center", experiment: "comparison",
    },
    {
      id: "find-it-faster", title: "Find It Faster",
      problem: "Important pages exist on a large site, but unclear labels and old links make them difficult to find.",
      features: ["Task-based navigation", "Redirect map", "Search terms matched to page labels"],
      nextStep: "Give five visitors the same task and compare their first click with where the content actually lives.",
      project: "caper-egypt", experiment: "comparison",
    },
  ],
};

const surpriseIdeas = Object.values(concepts).flat();
const wildcard: Concept = {
  id: "project-passport", title: "Project Passport",
  problem: "Visitors discover an organization through one project and leave before seeing any work that might be relevant to them.",
  features: ["Short tours for different interests", "Stamps for visited projects", "Shareable summary with links"],
  nextStep: "Make one three-stop tour around a real visitor question and see whether people complete it.",
  project: "satt", experiment: "interaction",
};

type Kind = BusinessKind | "other";
const kinds: Kind[] = [...businessKinds, "other"];

function conceptText(concept: Concept, lang: IdeaLanguage, kind: Kind): TicketText {
  const general = lang === "ar" ? arabicIdeas[concept.id] : concept;
  return kind === "other" ? general : { ...general, ...fittedIdeas[concept.id][kind][lang] };
}

function saveConcept(concept: Concept, lang: IdeaLanguage, kind: Kind): SavedIdea {
  const copy = ideaCopy[lang];
  const { title, problem, features, nextStep } = conceptText(concept, lang, kind);
  const kindLine = kind === "other" ? "" : `\n\n${kindCopy[lang].line}: ${kindCopy[lang].names[kind]}`;
  const detail = `${problem}\n\n${copy.features}\n${features.map((feature) => `• ${feature}`).join("\n")}\n\n${copy.next}\n${nextStep}${kindLine}`;
  // The kind travels in the id, so a saved ticket can be written again in the other language.
  return { id: kind === "other" ? concept.id : `${concept.id}@${kind}`, title, detail };
}

export function localizeSavedIdea(idea: SavedIdea, lang: IdeaLanguage): SavedIdea {
  const [id, saved] = idea.id.split("@");
  const concept = id === wildcard.id ? wildcard : surpriseIdeas.find((item) => item.id === id);
  return concept ? saveConcept(concept, lang, businessKinds.find((kind) => kind === saved) ?? "other") : idea;
}

type IdeaPopProps = {
  onContact: (context: string) => void;
  onSave: (idea: SavedIdea) => void;
  onDraw?: (id: string) => void;
  onProject: (slug: string) => void;
  onPlayground: (experiment: Experiment) => void;
  essential?: boolean;
  lang?: IdeaLanguage;
};

export default function IdeaPop({ onContact, onSave, onDraw, onProject, onPlayground, essential = false, lang = "en" }: IdeaPopProps) {
  const [goal, setGoal] = useState<Goal>("presence");
  const [kind, setKind] = useState<Kind>("other");
  const [ticket, setTicket] = useState<Concept | null>(null);
  const [dispensing, setDispensing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [issue, setIssue] = useState(0);
  const draws = useRef<Partial<Record<Goal, number>>>({});
  const timer = useRef<number | undefined>(undefined);
  const ticketHeading = useRef<HTMLHeadingElement>(null);
  const ticketPaper = useRef<HTMLElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // The printed ticket is what the press was for, so it is brought up from under the machine.
  useEffect(() => {
    if (issue === 0) return;
    const calm = essential || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ticketHeading.current?.focus({ preventScroll: true });
    ticketPaper.current?.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
  }, [issue, essential]);

  function dispense() {
    if (dispensing) return;

    const draw = draws.current[goal] ?? 0;
    const options = goal === "surprise" ? surpriseIdeas : concepts[goal];
    const concept = issue % 9 === 8 ? wildcard : options[draw % options.length];
    if (concept !== wildcard) draws.current[goal] = draw + 1;

    function release() {
      setTicket(concept);
      setSaved(false);
      setDispensing(false);
      setIssue(issue + 1);
      onDraw?.(kind === "other" ? concept.id : `${concept.id}@${kind}`);
    }

    if (essential || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      release();
      return;
    }

    setDispensing(true);
    setTicket(null);
    timer.current = window.setTimeout(release, 570);
  }

  const copy = ideaCopy[lang];
  const text = ticket && conceptText(ticket, lang, kind);
  const fit = kindCopy[lang];
  const arrow = lang === "ar" ? "↖" : "↗";
  const step = (number: number) => number.toLocaleString(lang === "ar" ? "ar-EG" : "en");

  return (
    <section className={styles.view} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} aria-label={copy.name}>
      <div className={styles.machine}>
        <div className={styles.machineHeader}>
          <div>
            <h2 aria-label={copy.name}>{copy.brand}<span>{copy.brandEnd}</span><b aria-hidden="true">✱</b></h2>
            <p>{copy.subtitle}</p>
          </div>
          <span className={styles.indicator} aria-hidden="true" />
        </div>

        <fieldset className={styles.selector} disabled={dispensing}>
          <legend><i aria-hidden="true">{step(1)}</i>{fit.prompt}</legend>
          <div className={styles.goals}>
            {kinds.map((item) => (
              <label className={styles.goal} key={item}>
                <input name="idea-pop-kind" type="radio" value={item} checked={item === kind} onChange={() => {
                  setKind(item);
                  setSaved(false);
                }} />
                <span>{fit.names[item]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.selector} disabled={dispensing}>
          <legend><i aria-hidden="true">{step(2)}</i>{copy.goalPrompt}</legend>
          <div className={styles.goals}>
            {goals.map((item) => (
              <label className={styles.goal} key={item.id}>
                <input name="idea-pop-goal" type="radio" value={item.id} checked={item.id === goal} onChange={() => setGoal(item.id)} />
                <span><b aria-hidden="true">{item.id === "improve" ? arrow : item.icon}</b>{item.label[lang]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={styles.machineControls}>
          <div className={styles.slot} aria-hidden="true">
            <span className={styles.slotLabel}>{copy.slot}</span>
            <div className={styles.slotOpening}>{dispensing && <span className={styles.printing} />}</div>
          </div>
          <button type="button" className={styles.dispense} disabled={dispensing} onClick={dispense}>
            <span>{dispensing ? copy.dispensing : ticket ? copy.again : copy.dispense}</span><b aria-hidden="true">↓</b>
          </button>
        </div>
      </div>

      <p role="status" className={styles.srOnly}>{dispensing ? copy.printing : saved ? copy.savedStatus : ""}</p>

      {ticket && text && (
        <article className={styles.ticket} key={issue} ref={ticketPaper}>
          <div className={styles.ticketMeta}>
            <span>{ticket === wildcard ? copy.wildcard : copy.ticket}{kind !== "other" && ` · ${fit.names[kind]}`}</span>
            <bdi>#{issue.toLocaleString(lang === "ar" ? "ar-EG" : "en", { minimumIntegerDigits: 3, useGrouping: false })}</bdi>
          </div>
          <h3 tabIndex={-1} ref={ticketHeading}>{text.title}</h3>
          <dl className={styles.ticketDetails}>
            <div><dt>{copy.problem}</dt><dd>{text.problem}</dd></div>
            <div><dt>{copy.features}</dt><dd><ul>{text.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></dd></div>
            <div><dt>{copy.next}</dt><dd>{text.nextStep}</dd></div>
          </dl>
          <div className={styles.actions}>
            <button type="button" className={styles.primary} onClick={() => {
              const { title, detail } = saveConcept(ticket, lang, kind);
              onContact(`${title}\n\n${detail}`);
            }}>{copy.discuss} <span aria-hidden="true">{arrow}</span></button>
            <button type="button" disabled={saved} onClick={() => {
              onSave(saveConcept(ticket, lang, kind));
              setSaved(true);
            }}>{saved ? copy.saved : copy.save}</button>
          </div>
          <div className={styles.more}>
            <button type="button" onClick={dispense}>{copy.again} <span aria-hidden="true">↻</span></button>
            <button type="button" onClick={() => onProject(ticket.project)}>{copy.projects[ticket.project]} <span aria-hidden="true">{arrow}</span></button>
            <button type="button" onClick={() => onPlayground(ticket.experiment)}>{copy.demo} <span aria-hidden="true">{arrow}</span></button>
          </div>
        </article>
      )}
    </section>
  );
}
