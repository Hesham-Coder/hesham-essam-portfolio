import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { withBase } from "@/lib/site";
import { playUi, soundOn } from "@/lib/ui-sound";
import type { Language } from "./copy";
import { Glyph } from "./icons";
import styles from "./DeskNote.module.css";

/* A slip of paper left on the desk: one short line about what is open. It is read in front of the visitor,
   then pins itself to the board behind the windows, and stays there until they knock it off. */

type Go = "work" | "contact";
type Note = { ar: [string, string?]; en: [string, string?]; go?: Go };

// The projects have none: the example there speaks for itself.
const notes: Record<string, Note | undefined> = {
  welcome: { ar: ["السيرة الذاتية في «التطبيقات» تحت. من غير «سيرفق لاحقًا».", "الشغل الأول"], en: ["The résumé is under Apps, below. No “will attach later”.", "Work first"], go: "work" },
  desk: { ar: ["الأيقونات بتفتح نوافذ. والصوت له زرار فوق، لو حد نايم جنبك."], en: ["Icons open windows. Sound has a button up top, in case someone is asleep."] },
  project: { ar: ["دوس على الأرقام اللي على الصورة. كل رقم وراه قرار، مش زينة.", "عايز قرارات زي دي"], en: ["Press the numbers on the picture. Each one is a decision, not a sticker.", "I want decisions like these"], go: "contact" },
  about: { ar: ["مش لاقي خدمتك هنا؟ اسأل. أسوأ رد: «ممكن نعملها».", "اسأل"], en: ["Your service isn’t listed? Ask. Worst answer: “that can be done”.", "Ask"], go: "contact" },
  pop: { ar: ["زهقان تفكّر؟ خلّي الآلة تطلّع الفكرة. مابتاخدش إجازات."], en: ["Tired of thinking? Let the machine find the idea. It takes no holidays."] },
  lab: { ar: ["العب براحتك. هنا مفيش «مين اللي مسح الداتا؟»."], en: ["Play freely. Nobody here will ask who deleted the database."] },
  inbox: { ar: ["أفكارك على جهازك بس. حتى أنا مش شايفها، فمتقلقش من «الفكرة المليونية»."], en: ["Your ideas stay on your device. Not even I can see the million-pound one."] },
  keen: { ar: ["فتحت ٤ حاجات. ده مش فضول، ده مشروع.", "نتكلم؟"], en: ["Four things opened. That’s not curiosity, that’s a project.", "Shall we talk?"], go: "contact" },
};

const copy = {
  ar: { board: "لوحة الورق", empty: "الورق هيتدبس هنا", knock: "وقّع الورقة", pin: "دبّس الورقة", more: (n: number) => `+${n} ورا` },
  en: { board: "Note board", empty: "Notes get pinned here", knock: "Knock this note off", pin: "Pin this note", more: (n: number) => `+${n} behind` },
};

const PINNED = "idea-os:pinned", GONE = "idea-os:notes";
const READING = 7000, FLIGHT = 650, FALL = 750;

function saved(key: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value.filter((id) => notes[id as string]) : [];
  } catch { return []; }
}
function save(key: string, ids: string[]) {
  try { localStorage.setItem(key, JSON.stringify(ids)); } catch { /* It is forgotten with the page instead. */ }
}
function paper() {
  if (soundOn()) void new Audio(withBase("/media/slip/pick.mp3")).play().catch(() => undefined);
}

export function DeskNote({ lang, active, explored, onOpen }: {
  lang: Language; active?: string; /** How many windows the visitor has opened. */ explored: number;
  onOpen: (id: string) => void;
}) {
  const t = copy[lang];
  const [lists, setLists] = useState<{ pinned: string[]; gone: string[] }>();
  const [front, setFront] = useState<string>();
  const [flight, setFlight] = useState<CSSProperties>();
  const [falling, setFalling] = useState<string>();
  const [open, setOpen] = useState(false);
  const note = useRef<HTMLDivElement>(null), board = useRef<HTMLDivElement>(null), toggle = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: string; y: number }>(null);

  const here = !active ? "desk" : active.startsWith("project-") ? "project" : active;
  // Whoever has looked around is asked once, wherever they are by then.
  const id = here !== "contact" && explored >= 4 && !lists?.gone.includes("keen") && !lists?.pinned.includes("keen") ? "keen" : here;

  useEffect(() => {
    const timer = window.setTimeout(() => setLists({ pinned: saved(PINNED), gone: saved(GONE) }));
    return () => window.clearTimeout(timer);
  }, []);

  const ready = Boolean(lists);
  useEffect(() => {
    if (!ready) return;
    // The first note waits for the film's slip to fall before it.
    const timer = window.setTimeout(() => {
      const pinned = saved(PINNED), gone = saved(GONE);
      setFlight(undefined);
      if (!notes[id] || pinned.includes(id) || gone.includes(id)) return setFront(undefined);
      // It belongs to the board from the moment it shows, so leaving early does not lose it.
      save(PINNED, [...pinned, id]);
      setLists({ pinned: [...pinned, id], gone });
      setFront(id);
    }, id === "welcome" ? 9000 : 1400);
    return () => window.clearTimeout(timer);
  }, [id, ready]);

  /** The note in front goes to the board, or on a small screen to the board's button. */
  function fly() {
    const from = note.current?.getBoundingClientRect();
    const target = [board.current, toggle.current].find((node) => node?.getClientRects().length && getComputedStyle(node).visibility !== "hidden");
    const to = target?.getBoundingClientRect();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!from || !to || calm) return land();
    setFlight({ "--fly-x": `${to.x + to.width / 2 - (from.x + from.width / 2)}px`, "--fly-y": `${to.y + Math.min(to.height, 120) / 2 - (from.y + from.height / 2)}px` } as CSSProperties);
    paper();
    window.setTimeout(land, FLIGHT);
  }
  function land() {
    setFront(undefined);
    setFlight(undefined);
    playUi("pin");
  }
  const flyNow = useRef(fly);
  useEffect(() => { flyNow.current = fly; });
  useEffect(() => {
    if (!front) return;
    const timer = window.setTimeout(() => flyNow.current(), READING);
    return () => window.clearTimeout(timer);
  }, [front]);

  // The open board on a phone lies over the page, so a press anywhere else puts it away.
  useEffect(() => {
    if (!open) return;
    const leave = (event: Event) => {
      const at = event.target as Node;
      if (!board.current?.contains(at) && !toggle.current?.contains(at)) setOpen(false);
    };
    document.addEventListener("pointerdown", leave);
    return () => document.removeEventListener("pointerdown", leave);
  }, [open]);

  function forget(gone: string) {
    const next = { pinned: saved(PINNED).filter((each) => each !== gone), gone: [...saved(GONE).filter((each) => each !== gone), gone] };
    save(PINNED, next.pinned);
    save(GONE, next.gone);
    setLists(next);
    if (!next.pinned.length) setOpen(false);
  }
  function knock(gone: string) {
    if (falling) return;
    paper();
    setFalling(gone);
    window.setTimeout(() => {
      forget(gone);
      setFalling(undefined);
    }, FALL);
  }
  function follow(go: Go) {
    setOpen(false);
    onOpen(go);
  }

  // A pinned paper can also be pulled down off its pin.
  function grab(event: PointerEvent<HTMLElement>, each: string) {
    if ((event.target as Element).closest("button") || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: each, y: event.clientY };
  }
  function pull(event: PointerEvent<HTMLElement>) {
    if (!drag.current) return;
    event.currentTarget.style.translate = `0 ${Math.max(-6, event.clientY - drag.current.y)}px`;
  }
  function release(event: PointerEvent<HTMLElement>) {
    const held = drag.current;
    drag.current = null;
    if (!held) return;
    if (event.clientY - held.y > 46) knock(held.id);
    else event.currentTarget.style.translate = "";
  }

  if (!lists) return null;
  const onBoard = lists.pinned.filter((each) => each !== front).reverse();
  const showing = front === id || flight ? notes[front ?? ""] : undefined;
  const [text, action] = showing?.[lang] ?? [];

  return <>
    <div className={styles.board} ref={board} data-desk-board data-open={open || undefined} role="region" aria-label={t.board}
      onKeyDown={(event) => { if (event.key === "Escape") { setOpen(false); toggle.current?.focus(); } }}>
      {onBoard.length === 0 ? <p className={styles.empty}>{t.empty}</p> : <ul>
        {onBoard.map((each, place) => {
          const [line, go] = notes[each]![lang];
          return <li key={each} className={styles.pinned} data-pinned={each} data-place={place} data-falling={falling === each || undefined}
            onPointerDown={(event) => grab(event, each)} onPointerMove={pull} onPointerUp={release} onPointerCancel={release}>
            <button type="button" className={styles.tack} aria-label={`${t.knock}: ${line}`} onClick={() => knock(each)}><i /></button>
            <p>{line}</p>
            {go && <button type="button" className={styles.go} onClick={() => follow(notes[each]!.go!)}>{go} <Glyph name="arrow" /></button>}
          </li>;
        })}
      </ul>}
      {onBoard.length > 3 && <span className={styles.more} data-over={onBoard.length > 6 ? "six" : "three"} data-three={t.more(onBoard.length - 3)} data-six={t.more(onBoard.length - 6)} />}
    </div>

    {onBoard.length > 0 && <button type="button" className={styles.toggle} ref={toggle} data-desk-toggle aria-expanded={open} aria-label={`${t.board} (${onBoard.length})`} onClick={() => setOpen(!open)}>
      <Glyph name="file" /><b>{onBoard.length}</b>
    </button>}

    <div role="status" aria-live="polite">
      {showing && <div key={front} ref={note} className={styles.note} data-desk-note={front} data-flying={flight ? true : undefined} style={flight}>
        <p>{text}</p>
        {action && <button type="button" className={styles.go} onClick={() => {
          setFront(undefined);
          follow(showing.go!);
        }}>{action} <Glyph name="arrow" /></button>}
        <button type="button" className={styles.close} aria-label={lang === "ar" ? "شيل الورقة" : "Throw this note away"} onClick={() => {
          paper();
          forget(front!);
          setFront(undefined);
        }}><Glyph name="close" /></button>
      </div>}
    </div>
  </>;
}
