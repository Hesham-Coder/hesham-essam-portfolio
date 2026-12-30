import { useEffect, useRef, useState, type CSSProperties } from "react";
import { withBase } from "@/lib/site";
import { count } from "@/lib/count";
import { soundOn } from "@/lib/ui-sound";
import styles from "./FilmSlip.module.css";

/* The way into «٥:٣٠». A slip of paper falls on the desktop and nobody mentions it, as in the film.
   Whoever picks it up turns the desktop into 5:30, and the slip grows until the film begins behind it. */

export type SlipSpot = { x: number; y: number };
/** falling: the desktop comes down. cover: the paper hides the film while it loads. open: it lets the film through.
    closing: it covers the film again. returning: everything goes back to its place. */
export type FilmTurnPhase = "falling" | "cover" | "open" | "closing" | "returning";
export const turnTime = { falling: 3100, open: 750, closing: 420, returning: 2100, calm: 420 };

const FIRST_LOOK = 3500, STILL_WAITING = 26000;

/** The paper itself. A browser stays silent until the visitor has pressed something on the page, and that is fine. */
function rustle(name: "fall" | "pick") {
  if (soundOn()) void new Audio(withBase(`/media/slip/${name}.mp3`)).play().catch(() => undefined);
}

export function FilmSlip({ arrived, phase, onPick }: { arrived: boolean; phase?: FilmTurnPhase; onPick: (spot: SlipSpot) => void }) {
  const [seen, setSeen] = useState(false);
  const [picked, setPicked] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const paper = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const fall = window.setTimeout(() => {
      setSeen(true);
      rustle("fall");
    }, FIRST_LOOK);
    const wait = window.setTimeout(() => setWaiting(true), STILL_WAITING);
    return () => { window.clearTimeout(fall); window.clearTimeout(wait); };
  }, []);
  useEffect(() => {
    if (picked && !phase) paper.current?.focus({ preventScroll: true });
  }, [picked, phase]);

  return <div className={styles.floor}>
    {seen && <button ref={paper} type="button" className={styles.slip} data-turn={phase} data-picked={picked || undefined} data-film-slip={arrived ? "arrived" : waiting ? "waiting" : "fallen"}
      aria-label={`${arrived ? "الورقة وصلت" : "ورقة واقعة"}: ميعاد ٥:٣٠. شغّل الفيلم القصير بالصوت`} onClick={(event) => {
        // Where it lies, not where a hovering pointer has lifted it.
        const node = event.currentTarget, floor = node.parentElement!.getBoundingClientRect();
        setPicked(true);
        rustle("pick");
        count("slip-press");
        onPick({ x: floor.x + node.offsetLeft + node.offsetWidth / 2, y: floor.y + node.offsetTop + node.offsetHeight / 2 });
      }}>
      <Face note={arrived ? "وصلت ✓" : waiting ? "لسه مستنية…" : ""} />
      <span className={styles.play} aria-hidden="true">▶</span>
    </button>}
  </div>;
}

function Face({ note }: { note: string }) {
  return <span className={styles.face}><span>ميعاد <b>٥:٣٠</b></span><small>{note}</small></span>;
}

/** Everything that happens over the desktop between the slip and the film, both ways. */
export function FilmTurn({ phase, spot, from, calm, arrived }: { phase: FilmTurnPhase; spot: SlipSpot; /** Minutes since midnight when it was picked up. */ from: number; calm: boolean; arrived: boolean }) {
  // The hands only run forward, at least two hours, and stop at half past five.
  const start = from % 720, run = ((330 - start - 120 + 1440) % 720) + 120;
  const style = {
    "--x": `${spot.x}px`, "--y": `${spot.y}px`,
    "--hour-from": `${start / 2}deg`, "--hour-to": `${(start + run) / 2}deg`,
    "--minute-from": `${start * 6}deg`, "--minute-to": `${(start + run) * 6}deg`,
  } as CSSProperties;
  return <div className={styles.turn} data-film-turning={phase} data-calm={calm || undefined} style={style} dir="rtl" lang="ar" aria-hidden="true">
    <div className={styles.dusk} />
    <svg className={styles.clock} viewBox="-60 -60 120 120">
      <circle r="55" fill="#fffaf0" stroke="#3d2c47" strokeWidth="6" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={i % 3 ? "M0-46v4" : "M0-47v8"} transform={`rotate(${i * 30})`} stroke="#3d2c47" strokeWidth={i % 3 ? 2 : 4} strokeLinecap="round" />)}
      <path className={styles.hour} d="M0 6v-30" stroke="#3d2c47" strokeWidth="6" strokeLinecap="round" />
      <path className={styles.minute} d="M0 8v-46" stroke="#d4572f" strokeWidth="4" strokeLinecap="round" />
      <circle r="4.5" fill="#3d2c47" />
    </svg>
    <div className={styles.sheet}><Face note={arrived && phase === "returning" ? "وصلت ✓" : ""} /></div>
  </div>;
}
