import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { whatsappLink } from "@/lib/contact";
import { withBase } from "@/lib/site";
import { playUi, soundOn } from "@/lib/ui-sound";
import type { Language } from "./copy";
import { Glyph } from "./icons";
import styles from "./Games.module.css";
import { paintRoom, paintScene, type Paper, type Scene } from "./toss-art";
import { BIN, FLOOR, STEP, WIDE, launch, newBody, step } from "./toss-physics";

/* «ارمي الورقة»: pull, let go, and a crumpled problem flies to the bin. The fan changes the wind before every
   throw and the bin steps back after every hit. Three misses end the round. The best score stays on the device. */

const LIVES = 3, BITS = 18;
const binAt = (score: number) => Math.min(456, 292 + score * 17);
const gust = (score: number) => score === 0 ? 0 : Math.round((Math.random() < .5 ? -1 : 1) * Math.min(230, 45 + score * 12 + Math.random() * 60));

const copy = {
  ar: {
    title: "ارمي الورقة", how: "اسحب لورا وسيب. المروحة بتغيّر الهوا، فخد بالك.", field: "ملعب الرمي: اسحب وسيب، أو بالأسهم ثم مسافة",
    problems: ["ميعاد ضايع", "ملف تايه", "ورقة عليها قهوة", "مكالمة محدش رد عليها", "إمضا مستنية", "نتيجة في درج غلط", "دفتر خلص ورقه"],
    hit: ["في السلة!", "حلوة!", "ولا أجدعها موظف!", "المشكلة دي خلصت."], miss: ["يا نهار أبيض!", "راحت تحت المكتب.", "دي هتقعد هناك لآخر السنة.", "المروحة ليها رأي تاني."],
    score: "النقط", best: "أحسن رقم", lives: "فاضل", wind: "الهوا", calm: "مفيش",
    swish: "نضيفة!", gold: "ورقة المدير! ×٣", streak: "ورا بعض", record: "رقم جديد!", drag: "اسحب لورا وسيب", total: "نقطتك",
    none: "ولا مشكلة اترمت؟ سيبهالي أنا.", over: (n: number) => `${n === 1 ? "رميت مشكلة واحدة" : n === 2 ? "رميت مشكلتين" : `رميت ${n.toLocaleString("ar-EG")} ${n <= 10 ? "مشاكل" : "مشكلة"}`}. تحب أرمي الباقي عنك؟`,
    again: "العب تاني", talk: "كلّمني", message: (n: number) => `أهلًا هشام، لعبت «ارمي الورقة» ورميت ${n}. عندي مشاكل في الشغل محتاجة تترمي، نتكلم؟`,
  },
  en: {
    title: "Toss the paper", how: "Pull back and let go. The fan changes the wind, so watch it.", field: "Throwing field: drag and let go, or aim with the arrows and press space",
    problems: ["A lost booking", "A missing file", "Coffee on the form", "A call nobody took", "Waiting for a signature", "A result in the wrong drawer", "The notebook is full"],
    hit: ["In the bin!", "Lovely!", "No clerk does it better!", "That problem is gone."], miss: ["Oh dear!", "Under the desk it goes.", "It will stay there till December.", "The fan disagrees."],
    score: "Points", best: "Best", lives: "Left", wind: "Wind", calm: "none",
    swish: "Clean!", gold: "The boss’s paper! ×3", streak: "in a row", record: "New record!", drag: "Pull back and let go", total: "Your score",
    none: "Nothing binned? Leave them to me.", over: (n: number) => `You binned ${n}. Shall I bin the rest for you?`,
    again: "Play again", talk: "Talk to me", message: (n: number) => `Hi Hesham, I played “Toss the paper” and binned ${n}. I have problems at work that need binning. Shall we talk?`,
  },
};

const KEY = "idea-os:toss-points";
type Aim = { vx: number; vy: number };
type Show = Pick<Scene, "papers" | "inside" | "bits" | "trail" | "ghost" | "float" | "shake">;
const emptyShow = (): Show => ({ papers: [], inside: [], bits: [], trail: [], ghost: [], float: null, shake: 0 });
/** After five hits the bin starts to walk from side to side, a little more each time. */
const sway = (hits: number) => Math.min(34, Math.max(0, hits - 4) * 8);
const binHome = (hits: number) => Math.min(binAt(hits), WIDE - 34 - sway(hits));
/** Every fifth paper is the boss's: gold, and worth three. */
const golden = (throws: number) => throws % 5 === 4;

export default function Games({ lang }: { lang: Language }) {
  const t = copy[lang];
  const [round, setRound] = useState({ score: 0, misses: 0, wind: 0, throws: 0, points: 0, streak: 0 });
  const [record, setRecord] = useState(false);
  const show = useRef<Show>(emptyShow());
  const binX = useRef(binHome(0)), room = useRef<HTMLCanvasElement>(null);
  const [word, setWord] = useState("");
  const [best, setBest] = useState(0);
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const flying = useRef<Paper>(null), aim = useRef<Aim>(null), pull = useRef<{ x: number; y: number }>(null), keys = useRef({ angle: 45, power: 95 });
  const frame = useRef(0);
  const count = (n: number) => n.toLocaleString(lang === "ar" ? "ar-EG" : "en");
  const bin = binHome(round.score), over = round.misses >= LIVES, problem = t.problems[round.throws % t.problems.length];

  const draw = useCallback(() => {
    const node = canvas.current, ink = node?.getContext("2d");
    if (!node || !ink || !node.clientWidth) return;
    const size = Math.round(node.clientWidth * window.devicePixelRatio);
    if (node.width !== size || room.current?.width !== size) {
      room.current = paintRoom(size);
      node.width = size;
      node.height = room.current.height;
    }
    paintScene(ink, room.current, {
      ...show.current, time: performance.now() / 1000, bin: binX.current, wind: round.wind, rtl: lang === "ar",
      ready: flying.current || over ? undefined : { gold: golden(round.throws) }, aim: aim.current,
      hint: !round.throws && !aim.current && !flying.current,
    });
  }, [lang, over, round.wind, round.throws]);

  // One clock for everything that moves. It stops with the round, and the browser stops it in a hidden tab.
  const tickRef = useRef<(now: number, dt: number) => void>(() => undefined);
  useEffect(() => {
    let last = performance.now();
    const loop = (now: number) => {
      tickRef.current(now, Math.min(.05, (now - last) / 1000));
      last = now;
      frame.current = requestAnimationFrame(loop);
    };
    frame.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame.current);
  }, []);
  useEffect(() => {
    draw();
    const watch = new ResizeObserver(() => draw());
    watch.observe(canvas.current!);
    return () => watch.disconnect();
  }, [draw]);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try { setBest(Number(localStorage.getItem(KEY)) || 0); } catch { /* No saved best. */ }
    });
    return () => window.clearTimeout(timer);
  }, []);

  const owed = useRef(0), sounded = useRef(0);

  function burst(x: number, gold: boolean) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    show.current.shake = 1;
    show.current.bits = Array.from({ length: gold ? BITS * 2 : BITS }, (_, i) => ({
      x, y: FLOOR - BIN.height, vx: (Math.random() - .5) * 300, vy: -140 - Math.random() * 240, angle: Math.random() * 6, life: 1,
      tone: gold ? ["#ffc93c", "#d4572f", "#fff6df"][i % 3] : ["#fffaf0", "#7a5296", "#2f7a55", "#d4572f"][i % 4],
    }));
  }

  /** The throw is decided the moment it goes in or touches the floor. The paper itself goes on until it rests. */
  function finish(thrown: Paper) {
    flying.current = null;
    setBusy(false);
    const hit = thrown.result === "hit", gold = thrown.gold, swish = hit && !thrown.rim;
    const score = round.score + (hit ? 1 : 0), streak = hit ? round.streak + 1 : 0;
    const gain = hit ? (swish ? 2 : 1) * (gold ? 3 : 1) * (streak >= 3 ? 2 : 1) : 0;
    const points = round.points + gain;
    show.current.ghost = show.current.trail;
    show.current.trail = [];
    if (hit) {
      playUi(swish || gold ? "cheer" : "call");
      burst(binX.current, gold);
      show.current.float = { text: `+${count(gain)}${gold ? ` ${t.gold}` : swish ? ` ${t.swish}` : ""}${streak >= 3 ? ` · ${count(streak)} ${t.streak}` : ""}`, x: binX.current, life: 1, gold };
    } else playUi("close");
    const lines = t[thrown.result!];
    setWord(lines[Math.floor(Math.random() * lines.length)]);
    if (points > best) {
      if (best > 0) setRecord(true);
      setBest(points);
      try { localStorage.setItem(KEY, String(points)); } catch { /* It is forgotten with the page instead. */ }
    }
    setRound({ score, points, streak, misses: round.misses + (hit ? 0 : 1), wind: gust(score), throws: round.throws + 1 });
  }

  function throwIt(shot: Aim) {
    if (flying.current || over) return;
    aim.current = null;
    owed.current = 0;
    flying.current = { ...newBody(shot.vx, shot.vy), gold: golden(round.throws) };
    show.current.papers.push(flying.current);
    show.current.trail = [];
    setBusy(true);
    setWord("");
    if (soundOn()) void new Audio(withBase("/media/slip/pick.mp3")).play().catch(() => undefined);
  }

  useEffect(() => {
    tickRef.current = (now, dt) => {
      const scene = show.current, thrown = flying.current;
      const home = binHome(round.score) + Math.sin(now / 900) * sway(round.score);
      // The bin slides to its new place instead of jumping there.
      binX.current += (home - binX.current) * Math.min(1, dt * 9);
      for (const bit of scene.bits) { bit.vy += 640 * dt; bit.vx *= 1 - dt; bit.x += bit.vx * dt; bit.y += bit.vy * dt; bit.angle += dt * 9; bit.life -= dt * .9; }
      scene.bits = scene.bits.filter((bit) => bit.life > 0);
      scene.shake = Math.max(0, scene.shake - dt * 2.4);
      if (scene.float && (scene.float.life -= dt * .7) <= 0) scene.float = null;

      owed.current += dt;
      while (owed.current >= STEP) {
        owed.current -= STEP;
        for (const paper of scene.papers) {
          step(paper, paper.result ? 0 : round.wind, binX.current);
          if (paper.knock > 90 && now - sounded.current > 90) { sounded.current = now; playUi(paper.on === "bin" ? "tink" : "tap"); }
        }
      }
      // A paper that came to rest in the bin stays there and moves with it; on the floor it stays where it stopped.
      scene.papers = scene.papers.filter((paper) => {
        if (!paper.still || paper.result !== "hit" || paper === flying.current) return true;
        scene.inside = [...scene.inside.slice(-7), { dx: paper.x - binX.current, dy: paper.y - FLOOR, angle: paper.angle, gold: paper.gold }];
        return false;
      }).slice(-10);
      if (thrown) {
        scene.trail.push([thrown.x, thrown.y]);
        if (scene.trail.length > 90) scene.trail.shift();
        if (thrown.result || thrown.still) { thrown.result ??= "miss"; finish(thrown); }
      }
      draw();
    };
  });

  const unit = () => WIDE / canvas.current!.clientWidth;
  function grab(event: PointerEvent<HTMLCanvasElement>) {
    if (busy || over || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pull.current = { x: event.clientX, y: event.clientY };
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (!pull.current) return;
    aim.current = launch((event.clientX - pull.current.x) * unit(), (event.clientY - pull.current.y) * unit());
    draw();
  }
  function release(event: PointerEvent<HTMLCanvasElement>) {
    if (!pull.current) return;
    const dx = (event.clientX - pull.current.x) * unit(), dy = (event.clientY - pull.current.y) * unit();
    pull.current = null;
    // A tap is not a throw.
    if (Math.hypot(dx, dy) > 18 && event.type === "pointerup") throwIt(launch(dx, dy));
    else { aim.current = null; draw(); }
  }
  function key(event: KeyboardEvent<HTMLCanvasElement>) {
    const to: Record<string, [number, number]> = { ArrowUp: [3, 0], ArrowDown: [-3, 0], ArrowRight: [0, 3], ArrowLeft: [0, -3], " ": [0, 0], Enter: [0, 0] };
    const change = to[event.key];
    if (!change || busy || over) return;
    event.preventDefault();
    const now = keys.current;
    now.angle = Math.max(10, Math.min(80, now.angle + change[0]));
    now.power = Math.max(30, Math.min(150, now.power + change[1]));
    const rad = now.angle * Math.PI / 180, shot = launch(-Math.cos(rad) * now.power, Math.sin(rad) * now.power);
    if (event.key === " " || event.key === "Enter") return throwIt(shot);
    aim.current = shot;
    draw();
  }

  function again() {
    setRound({ score: 0, misses: 0, wind: 0, throws: 0, points: 0, streak: 0 });
    show.current = emptyShow();
    flying.current = null;
    setRecord(false);
    setWord("");
  }

  return <section className={styles.game} data-toss data-score={round.score} data-misses={round.misses} data-wind={round.wind} data-bin={bin} data-points={round.points}>
    <header><h2>{t.title}</h2><p>{t.how}</p></header>
    <dl className={styles.board}>
      <div><dt>{t.score}</dt><dd>{count(round.points)}</dd></div>
      <div><dt>{t.best}</dt><dd>{count(best)}</dd></div>
      <div><dt>{t.lives}</dt><dd className={styles.lives} aria-label={count(LIVES - round.misses)}>{Array.from({ length: LIVES }, (_, i) => <i key={i} data-lost={i >= LIVES - round.misses || undefined} />)}</dd></div>
      <div><dt>{t.wind}</dt><dd>{round.wind ? `${round.wind > 0 ? "→" : "←"} ${count(Math.ceil(Math.abs(round.wind) / 50))}` : t.calm}</dd></div>
    </dl>
    <div className={styles.field} dir="ltr">
      <canvas ref={canvas} tabIndex={0} role="application" aria-label={t.field} onPointerDown={grab} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onKeyDown={key} />
      {!over && !round.throws && <p className={styles.hint} dir={lang === "ar" ? "rtl" : "ltr"}>{t.drag}</p>}
      {!over && <p className={styles.tag} dir={lang === "ar" ? "rtl" : "ltr"}>{problem}</p>}
      {over && <div className={styles.end} data-toss-over dir={lang === "ar" ? "rtl" : "ltr"}>
        {record && <strong>{t.record}</strong>}
        <b>{t.total}: {count(round.points)}</b>
        <p>{round.score ? t.over(round.score) : t.none}</p>
        <a href={whatsappLink(t.message(round.score))} target="_blank" rel="noopener noreferrer"><Glyph name="whatsapp" />{t.talk}</a>
        <button type="button" onClick={again}>{t.again}</button>
      </div>}
    </div>
    <p className={styles.word} role="status">{word}</p>
  </section>;
}
