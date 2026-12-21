import { useEffect, useEffectEvent, useId, useRef, useState, type CSSProperties } from "react";
import { Glyph } from "./icons";
import { PixelCharacter, type Pose } from "./PixelCharacter";
import styles from "./PixelKickups.module.css";

const copy = {
  en: {
    title: "Pixel Keepy-Uppies", back: "Back to guide",
    rules: "Keep the ball up five times. Press Kick or Space when the marker is in the striped zone.",
    steadyRules: "Press Kick or Space five times to keep the ball up.",
    ready: "Ready to juggle?", start: "Start juggling", kick: "Kick", replay: "Play again",
    steady: "Untimed play", go: "Watch the marker.", steadyGo: "Ready for the next kick.",
    early: "Too early! Give it another go.", drop: "The ball dropped. Give it another go.",
    won: "Five in a row! Pixel’s magic show is unlocked.",
    score: (count: number) => `${count} of 5 kicks`,
  },
  ar: {
    title: "تنطيط الكورة مع بيكسل", back: "رجوع للدليل",
    rules: "خلّي الكورة في الهوا ٥ مرات. دوس «اشوط» أو زر المسافة لما المؤشر يدخل المنطقة المخطّطة.",
    steadyRules: "دوس «اشوط» أو زر المسافة ٥ مرات عشان تخلّي الكورة في الهوا.",
    ready: "جاهز تنطّط الكورة؟", start: "ابدأ التنطيط", kick: "اشوط", replay: "العب تاني",
    steady: "لعب من غير توقيت", go: "راقب المؤشر.", steadyGo: "جاهز للشوطة الجاية.",
    early: "شطت بدري! جرّب تاني.", drop: "الكورة وقعت. جرّب تاني.",
    won: "خمسة ورا بعض! عرض بيكسل السحري اتفتح.",
    score: (count: number) => `${new Intl.NumberFormat("ar-EG").format(count)} من ٥ شَوطات`,
  },
} as const;

const poses: readonly Pose[] = ["kick", "knee", "header", "knee", "kick"];
const hitStart = 0.61;
const hitEnd = 0.88;
const timingStyle = {
  "--hit-start": `${hitStart * 100}%`,
  "--hit-width": `${(hitEnd - hitStart) * 100}%`,
} as CSSProperties;

type Round = "ready" | "playing" | "early" | "drop" | "won";

export function PixelKickups({
  lang, onBack, reduced, onWin, onSound,
}: {
  lang: keyof typeof copy;
  onBack: () => void;
  reduced: boolean;
  onWin: () => void;
  onSound: (sound: "step" | "cheer" | "drop") => void;
}) {
  const t = copy[lang];
  const [round, setRound] = useState<Round>("ready");
  const [score, setScore] = useState(0);
  const [untimed, setUntimed] = useState(false);
  const steady = reduced || untimed;
  const title = useId();
  const rules = useId();
  const back = useRef<HTMLButtonElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const progress = useRef(0);
  const duration = 1840 - score * 85;

  const drop = useEffectEvent(() => {
    setRound("drop");
    onSound("drop");
  });

  useEffect(() => {
    back.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const pitch = field.current;
    const needle = marker.current;
    if (round !== "playing" || steady || !pitch || !needle) return;

    const start = performance.now();
    let frame = 0;
    let inZone = false;
    function draw(now: number) {
      const position = Math.max(0, Math.min(1, (now - start) / duration));
      progress.current = position;
      const hit = position >= hitStart && position <= hitEnd;
      if (inZone !== hit) {
        inZone = hit;
        pitch?.toggleAttribute("data-hit", hit);
      }
      needle?.style.setProperty("--progress", `${position * 100}%`);
      const lift = position <= 0.44
        ? 14 + 52 * Math.sin(position / 0.44 * Math.PI / 2)
        : 66 * (1 - ((position - 0.44) / 0.56) ** 2);
      pitch?.style.setProperty("--lift", `${lift}px`);
      if (position === 1) {
        drop();
        return;
      }
      frame = requestAnimationFrame(draw);
    }

    draw(start);
    return () => {
      cancelAnimationFrame(frame);
      pitch.removeAttribute("data-hit");
      pitch.style.removeProperty("--lift");
      needle.style.removeProperty("--progress");
    };
  }, [round, duration, steady]);

  function play() {
    action.current?.focus({ preventScroll: true });
    if (round !== "playing") {
      progress.current = 0;
      setScore(0);
      setRound("playing");
      return;
    }

    if (!steady && (progress.current < hitStart || progress.current > hitEnd)) {
      setRound(progress.current < hitStart ? "early" : "drop");
      onSound("drop");
      return;
    }

    const next = score + 1;
    progress.current = 0;
    setScore(next);
    if (next === poses.length) {
      setRound("won");
      onSound("cheer");
      onWin();
    } else {
      onSound("step");
    }
  }

  const playing = round === "playing";
  const won = round === "won";
  const pose = won ? "dance"
    : round === "drop" || round === "early" ? "save"
    : playing ? (poses[score - 1] ?? "football")
    : "football";
  const message = playing ? (steady ? t.steadyGo : t.go) : t[round];
  const actionText = round === "ready" ? t.start : playing ? t.kick : t.replay;

  return (
    <section className={styles.panel} aria-labelledby={title} dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className={styles.heading}>
        <h2 id={title}>{t.title}</h2>
        <button ref={back} type="button" className={styles.back} onClick={onBack}><Glyph name="arrow" />{t.back}</button>
      </div>

      <div className={styles.console}>
        <div ref={field} className={styles.pitch} aria-hidden="true" data-round={round} data-steady={steady} dir="ltr">
          <span className={styles.pitchMark} />
          <span className={styles.player}><PixelCharacter size="roam" pose={pose} /></span>
          <span className={styles.ball} />
          {won && <>
            <span className={styles.spark}><Glyph name="spark" /></span>
            <span className={styles.spark}><Glyph name="spark" /></span>
          </>}
          {!steady && (
            <div className={styles.rail} style={timingStyle}>
              <span className={styles.zone} />
              <span ref={marker} className={styles.marker} />
            </div>
          )}
        </div>
        <div className={styles.display}>
          <p role="status" aria-atomic="true">{message} <span className={styles.visuallyHidden}>{t.score(score)}</span></p>
          <span className={styles.score} aria-hidden="true">
            {poses.map((_, index) => <span key={index} data-lit={index < score} />)}
          </span>
        </div>
      </div>

      <button ref={action} type="button" className={styles.action} onClick={play} aria-describedby={rules}
        onKeyDown={(event) => {
          if (event.repeat && (event.key === " " || event.key === "Enter")) event.preventDefault();
        }}>
        {actionText}
      </button>
      <p className={styles.instructions} id={rules}>{steady ? t.steadyRules : t.rules}</p>
      {!reduced && (
        <label className={styles.mode}>
          <input type="checkbox" checked={untimed} onChange={(event) => {
            progress.current = 0;
            setUntimed(event.currentTarget.checked);
            if (playing) {
              setRound("ready");
              setScore(0);
            }
          }} />
          {t.steady}
        </label>
      )}
    </section>
  );
}
