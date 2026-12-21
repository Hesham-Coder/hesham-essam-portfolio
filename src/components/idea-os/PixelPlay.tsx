import { lazy, Suspense, useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { Glyph } from "./icons";
import { PixelCharacter } from "./PixelCharacter";
import styles from "./PixelPlay.module.css";

import type { Prize } from "./usePixel";

const PixelKickups = lazy(() => import("./PixelKickups").then((m) => ({ default: m.PixelKickups })));
const PixelPortrait = lazy(() => import("./PixelPortrait").then((m) => ({ default: m.PixelPortrait })));

const copy = {
  en: {
    title: "Play with Pixel", back: "Back to guide",
    start: "Catch Pixel", replay: "Play again", stop: "End game",
    tap: "Tap Pixel", highFive: "High five",
    ready: "Catch Pixel three times, or give him a high five.",
    rules: "Catch Pixel whenever he pops up.",
    steadyRules: "Select Pixel three times to win.",
    caught: (count: number) => `${count} of 3 caught`,
    won: "You caught Pixel three times! Flat cap unlocked.",
    cap: "Tip your cap", magic: "Magic trick", kickups: "Keepy-uppies", portrait: "Photo with Pixel",
    secret: "Catch Pixel to earn a cap. Win at keepy-uppies for a magic trick.",
    five: "High five!", wink: "Pixel winked.",
    beat: "Pixel’s ready for the next beat.",
    dance: "You found Pixel’s secret dance!",
    hint: "Dance hint", pattern: "Tap Pixel twice, then choose High five.",
    tour: "Take a tour", chase: "Cursor chase",
    costume: "Costume", locked: "Explore two projects to unlock Pixel’s costume.",
    dressed: "Pixel put on his costume.", undressed: "Pixel took off his costume.",
  },
  ar: {
    title: "العب مع بيكسل", back: "رجوع للدليل",
    start: "امسك بيكسل", replay: "العب تاني", stop: "وقّف اللعبة",
    tap: "المس بيكسل", highFive: "كفّك",
    ready: "امسك بيكسل ٣ مرات أو سلّم عليه بإيدك.",
    rules: "امسك بيكسل كل ما يظهر.",
    steadyRules: "اختار بيكسل ٣ مرات عشان تكسب.",
    caught: (count: number) => `مسكت بيكسل ${new Intl.NumberFormat("ar-EG").format(count)} من ٣ مرات`,
    won: "مسكت بيكسل ٣ مرات! فتحت الطاقية.",
    cap: "تحيّة بالطاقية", magic: "خدعة سحرية", kickups: "تنطيط الكورة", portrait: "صورة مع بيكسل",
    secret: "اكسب في امسك بيكسل عشان تفتح الطاقية. تنطيط الكورة هيفتح لك خدعة سحرية.",
    five: "عاش يا بطل!", wink: "بيكسل غمز لك.",
    beat: "بيكسل مستنّي الحركة الجاية.",
    dance: "لقيت رقصة بيكسل السرّية!",
    hint: "تلميح الرقصة", pattern: "المس بيكسل مرتين، وبعدين اختار «كفّك».",
    tour: "خد جولة", chase: "مطاردة المؤشر",
    costume: "لبس بيكسل", locked: "اتفرّج على مشروعين عشان تفتح لبس بيكسل.",
    dressed: "بيكسل لبس لبسه الجديد.", undressed: "بيكسل قلّع لبسه الجديد.",
  },
} as const;

const goal = 3;
const spots = [0, 5, 2, 3, 1, 4];

type Reaction = Prize | "five" | "wink" | "beat" | "dance" | "dressed" | "undressed";

export function PixelPlay({
  lang, unlocked, costume, onCostume, prizes, onPrize, onBack, onTrip, onSound, reduced,
}: {
  lang: keyof typeof copy;
  unlocked: boolean;
  prizes: Record<Prize, boolean>;
  onPrize: (prize: Prize) => void;
  costume: boolean;
  onCostume: () => void;
  onBack: () => void;
  onTrip: (kind: "tour" | "chase") => void;
  onSound: (sound: "cheer" | "step" | "talk" | "drop") => void;
  reduced: boolean;
}) {
  const t = copy[lang];
  const [mode, setMode] = useState<"kickups" | "portrait">();
  const [playing, setPlaying] = useState(false);
  const [caught, setCaught] = useState(0);
  const [spot, setSpot] = useState(0);
  const [steady, setSteady] = useState(false);
  const [reaction, setReaction] = useState<Reaction>();
  const [revision, setRevision] = useState(0);
  const taps = useRef(0);
  const back = useRef<HTMLButtonElement>(null);
  const target = useRef<HTMLButtonElement>(null);
  const title = useId();
  const live = useId();
  const stillTarget = reduced || steady;
  const won = caught === goal;

  useEffect(() => {
    back.current?.focus({ preventScroll: true });
  }, [mode]);

  useEffect(() => {
    if (!playing || stillTarget) return;
    const timer = window.setInterval(() => setSpot((index) => (index + 1) % spots.length), 1050);
    return () => window.clearInterval(timer);
  }, [playing, stillTarget]);

  useEffect(() => {
    if (!reaction) return;
    const timer = window.setTimeout(() => setReaction(undefined), reaction === "dance" ? 2600 : 1600);
    return () => window.clearTimeout(timer);
  }, [reaction, revision]);

  function react(next: Reaction) {
    setReaction(next);
    setRevision((rev) => rev + 1);
  }

  function toggleGame(event: MouseEvent<HTMLButtonElement>) {
    setCaught(0);
    setReaction(undefined);
    taps.current = 0;
    if (playing) {
      setPlaying(false);
      return;
    }
    const keyboard = event.detail === 0;
    setPlaying(true);
    setSteady(keyboard);
    setSpot(0);
    if (keyboard) target.current?.focus({ preventScroll: true });
    onSound("talk");
  }

  function tapPixel() {
    if (playing) {
      const next = caught + 1;
      setCaught(next);
      if (next === goal) {
        onPrize("cap");
        setPlaying(false);
        onSound("cheer");
      } else {
        setSpot((index) => (index + 1) % spots.length);
        onSound("step");
      }
      return;
    }
    taps.current = taps.current === 2 ? 1 : taps.current + 1;
    react(taps.current === 2 ? "beat" : "wink");
    onSound("talk");
  }

  function highFive() {
    const dance = taps.current === 2;
    taps.current = 0;
    setCaught(0);
    setPlaying(false);
    react(dance ? "dance" : "five");
    onSound("cheer");
  }

  function toggleCostume() {
    taps.current = 0;
    setCaught(0);
    setPlaying(false);
    onCostume();
    react(costume ? "undressed" : "dressed");
    onSound("drop");
  }

  function showMode(next?: "kickups" | "portrait") {
    taps.current = 0;
    setCaught(0);
    setReaction(undefined);
    setPlaying(false);
    setMode(next);
  }

  if (mode) return <div data-play-panel>
    <Suspense fallback={<p role="status">{lang === "ar" ? "لحظة واحدة…" : "Getting ready…"}</p>}>
      {mode === "portrait"
        ? <PixelPortrait lang={lang} onBack={() => showMode()} />
        : <PixelKickups lang={lang} reduced={reduced} onBack={() => showMode()}
            onSound={onSound} onWin={() => onPrize("magic")} />}
    </Suspense>
  </div>;

  const pose = playing ? (stillTarget ? "wave" : "walk")
    : reaction === "beat" ? "wink"
    : reaction === "dressed" || reaction === "undressed" ? "cool"
    : reaction ?? (won ? "cheer" : "wave");
  const message = playing
    ? caught > 0 ? t.caught(caught) : stillTarget ? t.steadyRules : t.rules
    : reaction ? t[reaction] : won ? t.won : t.ready;

  return (
    <section data-play-panel className={styles.panel} aria-labelledby={title} dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className={styles.heading}>
        <h2 id={title}>{t.title}</h2>
        <button ref={back} type="button" className={styles.back} onClick={onBack}><Glyph name="arrow" />{t.back}</button>
      </div>

      <div className={styles.console}>
        <div className={styles.arena} data-active={playing} data-celebrate={won || reaction === "dance"}>
          <span className={styles.spark} aria-hidden="true"><Glyph name="spark" /></span>
          <span className={styles.spark} aria-hidden="true"><Glyph name="spark" /></span>
          <button
            ref={target}
            type="button"
            className={styles.target}
            data-spot={playing && !stillTarget ? spots[spot] : "center"}
            aria-label={playing ? t.start : t.tap}
            aria-describedby={live}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) setSteady(true);
            }}
            onKeyDown={() => setSteady(true)}
            onClick={tapPixel}
          >
            <PixelCharacter key={revision} size="roam" pose={pose} costume={costume} />
          </button>
        </div>
        <div className={styles.display}>
          <p id={live} role="status">{message}</p>
          <span className={styles.lights} aria-hidden="true">
            {Array.from({ length: goal }, (_, index) => <i key={index} data-lit={index < caught} />)}
          </span>
        </div>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.primary} onClick={toggleGame}>
          <Glyph name={playing ? "close" : "spark"} />
          {playing ? t.stop : won ? t.replay : t.start}
        </button>
        <button type="button" onClick={highFive}>{t.highFive}</button>
        <button type="button" data-kickups onClick={() => showMode("kickups")}>{t.kickups}</button>
        <button type="button" data-portrait onClick={() => showMode("portrait")}>{t.portrait}</button>
        {!reduced && (
          <>
            <button type="button" onClick={() => onTrip("tour")}>{t.tour}</button>
            <button type="button" className={styles.chase} onClick={() => onTrip("chase")}>{t.chase}</button>
          </>
        )}
        {(["cap", "magic"] as const).map(prize => prizes[prize] && <button key={prize} type="button" data-prize={prize}
          onClick={() => { showMode(); react(prize); onSound("cheer"); }}>{t[prize]}</button>)}
        {unlocked && <button type="button" aria-pressed={costume} onClick={toggleCostume}>{t.costume}</button>}
      </div>

      <details className={styles.hint}>
        <summary>{t.hint}</summary>
        <p>{t.pattern}</p>
        {(!prizes.cap || !prizes.magic) && <p>{t.secret}</p>}
      </details>
      {!unlocked && <p className={styles.locked}>{t.locked}</p>}
    </section>
  );
}
