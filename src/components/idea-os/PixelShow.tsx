"use client";

import { Fragment, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Project } from "@/content/types";
import { withBase } from "@/lib/site";
import type { Language } from "./copy";
import { actAt, acts, cursorFound, dialogue, prompts, showLength, type Hold, type Prompt } from "./show-script";
import { useShowClock } from "./useShowClock";
import { useShowPrompt } from "./useShowPrompt";
import { useCursorBox } from "./useCursorBox";
import ShowActor from "./ShowActor";
import ShowProof from "./ShowProof";
import { returnCursor, type CursorPoint } from "./stolen-cursor";
import styles from "./PixelShow.module.css";

type Props = {
  lang: Language;
  projects: Project[];
  reduced: boolean;
  sound: boolean;
  slot: HTMLDivElement | null;
  start: number;
  stolen?: CursorPoint;
  onReturn: () => void;
  onScene: (app: string) => void;
  onClose: (contact?: boolean) => void;
};

/** A line that appears word by word as he says it. The full text is there from the start, so nothing moves. */
function Words({ text, said }: { text: string; said?: number }) {
  return text.split(" ").map((word, index) => <Fragment key={`${text}-${index}`}>
    {index > 0 && " "}<span className={styles.word} data-said={said === undefined || index < said}>{word}</span>
  </Fragment>);
}

function Folder({ index, opened = false }: { index: number; opened?: boolean }) {
  return <svg className={styles.folder} viewBox="0 0 168 138" aria-hidden="true" data-open={opened}>
    <path d="M9 121V22Q9 12 20 12H65L82 29H146Q157 29 157 40V121Z" fill="var(--shade)" />
    <g className={styles.paper}>
      <rect x="24" y="33" width="120" height="82" rx="6" fill="#fffcf3"/>
      <path d="M40 50h67M40 62h44" fill="none" />
    </g>
    <path className={styles.flap} d="M10 119 4 59Q3 48 15 48H153Q165 48 164 60L157 119Q156 128 147 128H21Q11 128 10 119Z" fill="var(--cover)"/>
    <circle cx="84" cy="87" r="24" fill="#fffbeb"/>
    {index === 0 ? <path d="M79 72h10v10h10v10H89v10H79V92H69V82H79Z" fill="#599674"/> :
      index === 1 ? <path d="M67 76Q76 73 84 80Q92 73 101 76V97Q92 94 84 101Q76 94 67 97ZM84 80V101" fill="#d5c1ff"/> :
      <path d={opened ? "M72 87l8 9 17-20" : "M76 82a8.2 8.2 0 1 1 12 6q-4 2-4 5m0 7v.1"} fill="none" strokeWidth="5"/>}
  </svg>;
}

function Story({ lang, act, seconds, hidden, held, openFile, consider, proceed, jump }: {
  lang: Language; act: number; seconds: number; hidden: boolean; held?: Hold;
  openFile: (index: number) => void; consider: (index: number) => void; proceed: () => void; jump: (to: number) => void;
}) {
  const ar = lang === "ar";
  const opening = act === 0;
  const reveal = seconds >= 59.9;
  const labels = ar ? ["المركز الطبي", "كابر مصر", "الملف التالت"] : ["Cancer Center", "CAPER Egypt", "Mystery folder"];
  return <div className={styles.story} data-act={act}>
    <div className={styles.halo} aria-hidden="true" />
    <div className={styles.perch} data-show-perch aria-hidden="true" />
    {opening && <span data-show-rim data-landed={seconds >= 5.32} className={styles.rim} aria-hidden="true" />}
    {opening && <div className={styles.cover} data-show-target>
      <div className={styles.kicker} dir="ltr"><i/> HESHAM ESSAM &nbsp; / &nbsp; IDEA OS</div>
      <h2>{ar ? "سرّ الملف" : "The third"}<br/><em>{ar ? "التالت" : "folder"}</em></h2>
      <div className={styles.handNote}>{ar ? "مغامرة مع بيكسل" : "A Pixel adventure"}</div>
      <div className={styles.corner}><Folder index={2}/></div>
    </div>}
    {act === 1 && <div className={styles.desk}>
      <h2>{hidden ? ar ? "فين الماوس؟" : "Where’s your cursor?" : ar ? "تلات ملفات…" : "Three folders…"}</h2>
      <div className={styles.files} data-waiting={held === "files"}>
        {labels.map((label,i) => <button key={i} type="button" data-show-target={i === 2 ? "" : undefined}
          data-file={i} data-ready={seconds >= 13.9 + i * .4} data-rattle={i === 2 && seconds >= 15.6}
          onClick={() => openFile(i)} onPointerEnter={(event) => { if (event.pointerType === "mouse") consider(i); }} onFocus={() => consider(i)}>
          <Folder index={i} /><span>{label}</span>
        </button>)}
      </div>
    </div>}
    {act === 5 && <div className={styles.mystery} data-reveal={reveal}>
      <div className={styles.envelope} data-show-target data-file="2" data-rattle={seconds < 57.85}><Folder index={2} opened={seconds >= 58} />
        {held === "folder" && <button type="button" className={styles.unlock} data-show-hotspot onClick={proceed} aria-label={ar ? "افتح الملف التالت" : "Open the third folder"} />}</div>
      {seconds >= 58 && <div className={styles.letter}>
        {reveal && <><h2>{ar ? "فكرتك إنت." : "Your idea."}</h2><p>{ar ? "كل مشروع كبير بدأ بفكرة صغيرة." : "Every big project started with a small idea."}</p>
          <button type="button" onClick={() => jump(65)}>{ar ? "احكيها لهشام" : "Tell Hesham"} <span>{ar ? "←" : "→"}</span></button></>}
      </div>}
    </div>}
  </div>;
}

function CursorBox({ lang, start, release, exiting }: {
  lang: Language; start: { x: number; y: number }; release: () => void; exiting: boolean;
}) {
  const arrow = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const node = arrow.current;
    if (!node) return;
    const box = node.getBoundingClientRect();
    const x = start.x - box.left, y = start.y - box.top;
    const flight = node.animate([
      { transform: `translate(${x}px,${y}px) rotate(-14deg) scale(.78)` },
      { transform: `translate(${x*.4}px,${y*.5-52}px) rotate(32deg) scale(1.06)`, offset: .5 },
      { transform: "translate(0,0) rotate(-8deg) scale(1)" },
    ], { duration: 560, easing: "ease-in-out" });
    let pointer = { x: start.x, y: start.y };
    const track = (event: PointerEvent) => { pointer = { x: event.clientX, y: event.clientY }; };
    window.addEventListener("pointermove", track, { capture: true, passive: true });
    return () => {
      window.removeEventListener("pointermove", track, true);
      flight.cancel();
      // The visitor can always use the real pointer. Fly the illustrated one
      // back to their latest position when the scene or the truce ends.
      const shell = node.closest("main");
      if (!shell || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const ghost = node.cloneNode(true) as SVGSVGElement;
      ghost.setAttribute("aria-hidden", "true");
      ghost.style.cssText = `position:fixed;z-index:9;pointer-events:none;left:${box.x}px;top:${box.y}px;width:30px;height:39px`;
      shell.append(ghost);
      const dx = pointer.x - box.x, dy = pointer.y - box.y;
      const back = ghost.animate([
        { transform: "scale(.9)" },
        { transform: `translate(${dx * .45}px,${dy * .5 - 44}px) rotate(17deg)`, offset: .5 },
        { transform: `translate(${dx}px,${dy}px) scale(.55)`, opacity: 0 },
      ], { duration: 315, easing: "ease-out" });
      back.onfinish = back.oncancel = () => ghost.remove();
    };
  }, [start]);
  return <button type="button" data-cursor-box data-exit={exiting} className={styles.box} onClick={release}
    aria-label={lang === "ar" ? "افتح العلبة ورجّع الماوس" : "Open the box and release the cursor"}>
    <span className={styles.cube}>
      <svg ref={arrow} viewBox="0 0 36 44" aria-hidden="true"><path d="M4 3 32 24 20 25 27 38 19 41 12 27 4 35Z" fill="#fffbeb" stroke="#272033" strokeWidth="3" strokeLinejoin="round"/></svg>
    </span>
    <span>{lang === "ar" ? "هدنة؟ افتح العلبة" : "Truce? Open the box"}</span>
  </button>;
}

// A choice opens a folder, moves to another scene, or simply carries on.
type Choice = { label: string; file?: number; to?: number };

// What Pixel asks at each stop, and the moves the visitor can make.
function turn(id: Hold, ar: boolean, stolen: boolean, seen: number[]): { ask: Prompt; choices: Choice[] } {
  const third = { label: ar ? "الملف التالت" : "Third folder", to: acts[5].at };
  const files = ar ? ["افتح المركز الطبي", "افتح كابر مصر"] : ["Open Cancer Center", "Open CAPER Egypt"];
  switch (id) {
    case "files": return { ask: stolen ? "files-lost" : "files", choices: [] };
    case "clinic": return { ask: "clinic", choices: [{ label: ar ? "الخدمات" : "Services" }] };
    case "book": return { ask: "book", choices: [{ label: ar ? "افتح الكتاب" : "Open the book" }] };
    case "center":
    case "caper": {
      const next = [0, 1].find((index) => !seen.includes(index));
      return next === undefined
        ? { ask: "next-behind", choices: [{ label: ar ? "ورا الكواليس" : "Behind the scenes", to: acts[4].at }, third] }
        : { ask: next ? "next-caper" : "next-center", choices: [{ label: files[next], file: next }, third] };
    }
    case "curtain": return { ask: "curtain", choices: [{ label: ar ? "شيل الستارة" : "Lift the curtain" }] };
    case "folder": return { ask: stolen ? "folder-lost" : "folder", choices: [{ label: ar ? "افتح الملف" : "Open the folder" }] };
    case "idea": return { ask: "idea", choices: [{ label: ar ? "احكيها لهشام" : "Tell Hesham", to: acts[6].at }] };
  }
}

// A word from Pixel about the folder the visitor is considering.
const aboutFiles = [
  ["اختيار حلو! هنا الحجز من الموبايل.", "Good pick! This one’s about booking by phone."],
  ["هنا هتلاقي معلومة تفيد أي حد.", "This one has something useful for everyone."],
  ["ده بتاعك إنت… بس نشوف دول الأول.", "That one’s yours… after we see these two."],
];

export default function PixelShow({ lang, projects, slot, start, stolen, reduced, sound, onScene, onReturn, onClose }: Props) {
  const ar = lang === "ar";
  const [hidden, setHidden] = useState(false);
  const [exploring, setExploring] = useState(false);
  const [held, setHeld] = useState<Hold>();
  const [seen, setSeen] = useState<number[]>([]);
  const [refused, setRefused] = useState(false);
  const [quip, setQuip] = useState("");
  const [guarding, setGuarding] = useState(false);
  const quipTimer = useRef<number>(0);
  const pointer = useRef<CursorPoint | undefined>(stolen);
  const stopped = hidden || exploring;
  const { audio, time, seconds, seek, audible, toggleSound, buffering } = useShowClock(
    sound, stopped || !!held, index => onScene(acts[index].app), setHeld, () => onClose(true), start,
  );
  const still = stopped || buffering;
  const act = actAt(seconds);
  const project = projects[act === 3 ? 1 : 0];
  const { caught, release } = useCursorBox(time, act, !still && !held && !reduced && !stolen);
  const line = dialogue(seconds, lang);
  const move = held && !exploring ? turn(held, ar, !!stolen, seen) : undefined;
  const { spoken, resting, level, heard } = useShowPrompt({ ask: move?.ask, guarding, audible, stopped, lang });
  const native = exploring || act === 6;
  const exit = useEffectEvent(() => {
    if (caught) release();
    else if (exploring) setExploring(false);
    else onClose();
  });

  useEffect(() => {
    const track = (event: PointerEvent) => { pointer.current = { x: event.clientX, y: event.clientY }; };
    window.addEventListener("pointermove", track, { capture: true, passive: true });
    return () => {
      window.removeEventListener("pointermove", track, true);
      clearTimeout(quipTimer.current);
    };
  }, []);

  // The missing arrow was in the third folder all along.
  const found = !!stolen && seconds >= cursorFound;
  const giveBack = useEffectEvent(onReturn);
  useEffect(() => {
    if (!found) return;
    const box = document.querySelector('[data-show-stage] [data-file="2"]')?.getBoundingClientRect();
    const from = box?.width ? { x: box.left + box.width / 2, y: box.top + box.height / 2 }
      : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    return returnCursor(from, () => pointer.current ?? from, () => giveBack());
  }, [found]);

  useEffect(() => {
    function visibility() { setHidden(document.hidden); }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("[data-window] details[open]")) exit();
    }
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("keydown", escape);
    visibility();
    return () => {
      window.removeEventListener("keydown", escape);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  function say(text: string) {
    clearTimeout(quipTimer.current);
    setQuip(text);
    quipTimer.current = window.setTimeout(() => setQuip(""), 2600);
  }

  function proceed() {
    setQuip("");
    setGuarding(false);
    setHeld(undefined);
  }

  function jump(to: number) {
    release();
    proceed();
    setExploring(false);
    seek(to);
    onScene(acts[actAt(to)].app);
  }

  function openFile(index: number) {
    if (index === 2) {
      // Pixel guards it once. A visitor who insists gets their way.
      if (!seen.length && !refused) {
        setRefused(true);
        setGuarding(true);
        return;
      }
      return jump(acts[5].at);
    }
    setSeen((items) => [...new Set([...items, index])]);
    jump(acts[index + 2].at);
  }

  function choose({ file, to }: Choice) {
    if (file !== undefined) openFile(file);
    else if (to !== undefined) jump(to);
    else proceed();
  }

  function tap() {
    if (caught) return release();
    if (stopped || quip) return;
    say(stolen ? ar ? "الماوس؟ ماوس إيه؟" : "Cursor? What cursor?" : ar ? "أنا معاك! كمّل، وهدلّك." : "I’m with you! Keep going, I’ll guide you.");
  }

  const next = acts[act+1]?.at ?? showLength;
  const mutedLabel = ar ? "اسمع بيكسل" : "Hear Pixel";
  const showActor = !exploring;
  return <>
    <audio ref={audio} src={withBase("/media/show/" + lang + ".mp3")} preload="none" />
    {showActor && <ShowActor lang={lang} paused={still} reduced={reduced} time={time} boxed={!!caught}
      onTap={tap} speaking={!still && !held && line.speaking} hold={exploring ? undefined : held} prompt={level} resting={resting}/>}
    {slot && createPortal(<>
      <div className={styles.stage} data-show-scene={act} data-show-time={seconds} data-show-hold={held} data-show-stage data-show-native={native} data-finale={act === 6}
        data-still={reduced} data-paused={still} data-boxed={!!caught} data-resting={resting}>
        {!native && (act >= 2 && act <= 4
          ? <ShowProof key={act} lang={lang} project={project} seconds={seconds} paused={still} reduced={reduced}
              onExplore={() => { release(); setExploring(true); }}
              onTouch={held === "clinic" || held === "book" || held === "curtain" ? proceed : undefined}/>
          : <Story key={act} lang={lang} act={act} seconds={seconds} jump={jump}
              hidden={!!stolen} held={held} openFile={openFile} consider={(index) => { if (held) say(aboutFiles[index][ar ? 0 : 1]); }} proceed={proceed} />)}
        {act === 6 && <div className={styles.sitting} data-show-perch />}
        {caught && <CursorBox start={caught} lang={lang} release={release} exiting={next - seconds < .36} />}
        {!native && !caught && quip && <span className={styles.quip} role="status">{quip}</span>}
      </div>
      <div className={styles.panel} data-show-controls data-inviting={!!move} data-finale={act === 6}>
        <div className={styles.caption}>
          <strong>{ar ? "بيكسل" : "Pixel"}</strong>
          <span aria-live="polite">{exploring ? (ar ? "جرّب براحتك، أنا مستنّيك." : "Take your time. I’ll wait here.") : spoken ? <Words text={prompts[spoken][ar ? 0 : 1]} said={reduced ? undefined : heard} />
            : line.text ? <Words text={line.text} said={reduced ? undefined : line.said} /> : acts[act][lang]}</span>
        </div>
        <div className={styles.controls}>
          {move?.choices.map((choice, i) => <button key={choice.label} type="button" className={styles.choice}
            data-show-choice={i} onClick={() => choose(choice)}>{choice.label}</button>)}
          {exploring && <button type="button" className={styles.choice} data-show-resume onClick={() => setExploring(false)}>
            {ar ? "رجوع لبيكسل" : "Back to Pixel"}
          </button>}
          <button className={styles.sound} type="button" data-show-sound aria-pressed={audible}
            aria-label={audible ? (ar ? "اكتم الصوت" : "Mute") : mutedLabel}
            onClick={toggleSound}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path d={audible ? "M16 8q4 4 0 8M19 4q8 8 0 16" : "m16 9 6 6m0-6-6 6"}/></svg>
            {buffering && !stopped ? (ar ? "جارٍ التحميل…" : "Loading…") : audible ? (ar ? "اكتم الصوت" : "Mute") : mutedLabel}
          </button>
          <button type="button" data-show-skip className={styles.skip} onClick={() => onClose()}>{stolen ? ar ? "رجّع الماوس واخرج" : "Give it back and exit" : ar ? "خروج" : "Exit"}</button>
        </div>
      </div>
    </>, slot)}
  </>;
}
