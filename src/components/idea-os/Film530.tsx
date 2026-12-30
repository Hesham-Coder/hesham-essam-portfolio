"use client";

import { memo, useEffect, useEffectEvent, useRef, useState, type PointerEvent } from "react";
import { ContactDock } from "@/components/ContactDock";
import { filmMessage } from "@/lib/contact";
import { count } from "@/lib/count";
import { withBase } from "@/lib/site";
import { works } from "./film530/board-rooms.mjs";
import { AnswerPanel, WorkLinks } from "./film530/Ending";
import type { Film530Answer } from "./film530/Rooms";
import { usePixelLive } from "./film530/PixelLive";
import { Film530Scene } from "./film530/Scene";
import { choice530, duration530, ending530, film530At, film530Caption, film530Frame, gates530, rewindEnd530, storyClock530, storyMinutes530, truth530, works530 } from "./film530/timeline";
import { useFilmSound } from "./film530/useFilmSound";
import { Glyph } from "./icons";
import styles from "./Film530.module.css";

type Status = "ready" | "playing" | "paused" | "waiting" | "rewinding" | "ended";
type Gate = 0 | 1 | 2;
const noAnswer: Film530Answer = { problemAt: 0, facilityAt: 0 };

// The film redraws every frame; the dock only when its message changes.
const Dock = memo(ContactDock);

// The two real sites are fetched while the film runs, never with the page.
let worksAsked = false;
function fetchWorks() {
  if (worksAsked) return;
  worksAsked = true;
  for (const { image } of works) {
    const picture = new Image();
    picture.src = withBase(image);
    void picture.decode().catch(() => undefined);
  }
}

type Film530Props = {
  /** When the visitor comes from the desktop: the film starts by itself, with the sound that press allowed. */
  audio?: AudioContext;
  onBegin?: () => void;
  onLeave?: () => void;
  /** The last paper has reached someone who saw the first one get lost. */
  onArrive?: () => void;
};

export default function Film530({ audio, onBegin, onLeave, onArrive }: Film530Props) {
  const [seconds, setSeconds] = useState(0);
  const [status, setStatus] = useState<Status>("ready");
  const pixel = usePixelLive(status !== "ready");
  const [gate, setGate] = useState<Gate>();
  const [answered, setAnswered] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [idle, setIdle] = useState(0);
  const [answer, setAnswer] = useState<Film530Answer>(noAnswer);
  const [watched, setWatched] = useState(false);
  const [muted, setMuted] = useState(false);
  const sound = useFilmSound({
    seconds, muted, answered, watched, moving: status === "playing" || status === "rewinding", ringing: status === "waiting" && gate === 0, given: audio,
  });
  const clock = useRef(0);
  const passed = useRef(0);
  const holdStart = useRef(0);
  const heldPointer = useRef<number>(null);
  const waited = useRef(0);
  const breathing = useRef(0);

  function paint(value: number) {
    clock.current = value;
    setSeconds(value);
  }

  useEffect(() => {
    const orientation = window.matchMedia("(orientation: portrait)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setPortrait(orientation.matches);
      setReduced(motion.matches);
    };
    sync();
    orientation.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    return () => {
      orientation.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (status === "ready" || status === "paused" || (status === "ended" && reduced)) return;
    let last = performance.now();
    let paintedFrame = -1;
    let frame = 0;
    function tick(now: number) {
      // After an interruption the film goes on from the same moment instead of jumping ahead.
      const passedTime = Math.max(0, Math.min(.1, (now - last) / 1000));
      last = now;
      if (status === "waiting" || status === "ended") {
        waited.current += passedTime;
        if (waited.current >= 6 && gate !== undefined) {
          if (gate === 0) setAnswered(false);
          passed.current = Math.max(passed.current, gate + 1);
          setGate(undefined);
          setStatus("playing");
          return;
        }
        if (!reduced) {
          breathing.current += passedTime;
          setIdle(breathing.current);
        }
      } else {
        const next = clock.current + passedTime;
        if (next >= 30) fetchWorks();
        if (clock.current < 30 && next >= 30) count("film-30s");
        if (next >= truth530 && next < ending530) setWatched(true);
        const index = passed.current;
        const cue = gates530[index];
        if (status === "playing" && cue && next >= cue.at) {
          paint(cue.at);
          waited.current = 0;
          setGate(index as Gate);
          setStatus("waiting");
          return;
        }
        // The last paper has no deadline: it waits for a choice, or for the button under it.
        if (status === "playing" && clock.current < choice530 && next >= choice530) {
          count("film-end");
          paint(choice530);
          setStatus("waiting");
          return;
        }
        if (status === "rewinding" && next >= rewindEnd530) {
          paint(rewindEnd530);
          setGate(undefined);
          setStatus("playing");
          return;
        }
        if (next >= duration530) {
          paint(duration530);
          setStatus("ended");
          return;
        }
        clock.current = next;
        const sample = Math.floor(next * 60);
        if (sample !== paintedFrame) {
          paintedFrame = sample;
          setSeconds(next);
        }
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [gate, reduced, status]);

  function still() {
    breathing.current = 0;
    setIdle(0);
  }

  function startOver() {
    paint(0);
    passed.current = 0;
    heldPointer.current = null;
    setAnswered(false);
    setAnswer(noAnswer);
    setWatched(false);
    still();
    setGate(undefined);
    setStatus("playing");
  }

  // The first line comes within a second, so the film waits a moment for its sound, and for Pixel to be ready.
  async function start() {
    count("film-start");
    await Promise.all([pixel.warm(), muted ? undefined : sound.load()]);
    setStatus((now) => now === "ready" ? "playing" : now);
  }

  const begin = useEffectEvent(async () => {
    if (!onBegin) return;
    await start();
    onBegin();
    document.querySelector<HTMLElement>("[data-530-play]")?.focus({ preventScroll: true });
  });
  useEffect(() => {
    const timer = window.setTimeout(begin);
    return () => window.clearTimeout(timer);
  }, []);

  const reached = watched && seconds >= choice530;
  const arrive = useEffectEvent(() => onArrive?.());
  useEffect(() => { if (reached) arrive(); }, [reached]);

  // Skipping lands on the paper itself, ready for an answer.
  function toLastPaper() {
    seek(choice530);
    setStatus("waiting");
  }

  function choose(next: Pick<Film530Answer, "problem" | "facility">) {
    // An answer given while the film is paused sets it going again.
    if (status === "paused") {
      paint(choice530);
      setStatus("waiting");
    }
    sound.write();
    const at = clock.current + breathing.current;
    setAnswer((last) => ({
      problem: next.problem, problemAt: next.problem === last.problem ? last.problemAt : at,
      facility: next.facility, facilityAt: next.facility === last.facility ? last.facilityAt : at,
    }));
  }

  function seek(value: number) {
    if (value >= truth530 && value < ending530) setWatched(true);
    if (value >= works530 && value < ending530) fetchWorks();
    paint(value);
    setAnswered(false);
    still();
    heldPointer.current = null;
    passed.current = gates530.filter(({ at }) => at < value).length;
    const exact = gates530.findIndex(({ at }) => at === value);
    setGate(exact < 0 ? undefined : exact as Gate);
    setStatus(value >= duration530 ? "ended" : "paused");
  }

  function activate() {
    if (gate === undefined) return;
    if (gate === 0) setAnswered(true);
    passed.current = Math.max(passed.current, gate + 1);
    setGate(undefined);
    setStatus("playing");
  }

  function beginHold(event: PointerEvent<HTMLButtonElement>) {
    if (gate !== 1 || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus();
    event.currentTarget.setPointerCapture(event.pointerId);
    heldPointer.current = event.pointerId;
    holdStart.current = performance.now();
    passed.current = 2;
    setStatus("rewinding");
  }

  function endHold(event: PointerEvent<HTMLButtonElement>, cancelled = false) {
    if (heldPointer.current !== event.pointerId) return;
    heldPointer.current = null;
    if (clock.current >= rewindEnd530) return;
    if (!cancelled && performance.now() - holdStart.current < 180) activate();
    else setStatus("paused");
  }

  const ready = status === "ready";
  const playing = status === "playing" || status === "waiting" || status === "rewinding";
  const { shot, motion } = film530Frame(seconds);
  const line = ready ? undefined : film530Caption(seconds, answered);
  // Pixel only promises the paper will arrive to someone who saw the first one get lost.
  const caption = shot === "14" && seconds > choice530 + 1 && !watched ? undefined : line;
  const showGate = gate !== undefined;
  const message = filmMessage({ watched, ...answer }).join("\n");
  const lastPaper = shot === "14" && (seconds >= film530At("14", 75.2) || reduced);

  return <><main lang="ar" dir="rtl" className={styles.shell} data-film-530 data-film-duration={duration530}
    data-film-seconds={seconds.toFixed(3)} data-530-shot={shot} data-530-story={storyClock530(storyMinutes530(shot, motion.time, reduced))}
    data-530-progress={motion.progress.toFixed(3)} data-530-status={status}>
    <div className={styles.heading}><h1>٥:٣٠</h1><span>فيلم تفاعلي بالصوت · أقل من دقيقتين</span></div>
    {onLeave && <button type="button" className={styles.leave} data-530-leave aria-label="ارجع للموقع" onClick={onLeave}><span>ارجع للموقع</span><Glyph name="close" /></button>}
    <div className={styles.space} data-portrait={portrait}>
      <div className={styles.stage} data-530-stage data-film-530-camera data-camera-key={["01", "12b"].includes(shot) ? "reception" : ["04a", "10b", "11a"].includes(shot) ? "nine" : ["05a", "05b", "12a"].includes(shot) ? "desk" : ["06", "12c"].includes(shot) ? "office" : shot}>
        <Film530Scene shot={shot} format={portrait ? "p" : "d"} motion={{ ...motion, idle, reduced, answered, watched }} answer={answer} begun={!ready} pixel={pixel} />
        {showGate && <button type="button" className={styles.gate} data-film-530-gate={gate + 1}
          data-gate-time={gates530[gate].at} onClick={(event) => {
            if (gate !== 1 || event.detail === 0) activate();
          }} onPointerDown={beginHold} onPointerUp={(event) => endHold(event)}
          onPointerCancel={(event) => endHold(event, true)} onLostPointerCapture={(event) => endHold(event, true)}>
          {gates530[gate].label}
        </button>}
        {shot === "13" && <WorkLinks format={portrait ? "p" : "d"} time={reduced ? 72 : motion.time} />}
        {lastPaper && <AnswerPanel answer={answer} message={message} folded={seconds > choice530 + (reduced ? 0 : 1.12)}
          folding={seconds > choice530} waiting={status === "waiting"} portrait={portrait} onChoose={choose}
          onFold={() => setStatus("playing")} onEdit={toLastPaper} />}
      </div>
    </div>
    <div className={styles.caption} data-film-530-caption aria-live="polite" aria-atomic="true">
      {caption && <p><span>{caption.who}:</span> «{caption.text}»</p>}
    </div>
    <div className={styles.controls} aria-label="التحكم في الفيلم">
      <button type="button" data-530-play onClick={() => {
        if (ready) return void start();
        if (!muted) void sound.load();
        if (status === "ended") startOver();
        else if (playing) {
          paint(clock.current);
          setStatus("paused");
        }
        else if (gate !== undefined && clock.current === gates530[gate].at) {
          waited.current = 0;
          setStatus("waiting");
        } else if (gate !== undefined) activate();
        else setStatus("playing");
      }}>{ready ? "شغّل الفيلم" : status === "ended" ? "شغّل تاني" : playing ? "إيقاف" : "كمّل الفيلم"}</button>
      <button type="button" data-530-replay onClick={startOver} disabled={ready}>من الأول</button>
      <button type="button" data-530-skip onClick={() => { count("film-skip"); toLastPaper(); }} disabled={shot === "14"}>تخطّي</button>
      <button type="button" className={styles.sound} data-530-sound aria-label="الصوت" aria-pressed={!muted} title={muted ? "شغّل الصوت" : "اكتم الصوت"} onClick={() => {
        if (muted) void sound.load();
        setMuted(!muted);
      }}><Glyph name={muted ? "mute" : "sound"} /></button>
      <input type="range" min={0} max={duration530} step={.01} value={seconds} dir="ltr"
        data-530-seek data-film-530-seek aria-label="موضع التشغيل بالثواني" onChange={(event) => seek(event.currentTarget.valueAsNumber)} />
    </div>
  </main>
  <Dock lang="ar" filmLines={message} sendAbove={lastPaper} /></>;
}
