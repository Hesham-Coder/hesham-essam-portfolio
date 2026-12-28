import { useId, useMemo, useState, type RefObject } from "react";
import { leap530, pixelPose } from "./acting";
import { defs, superTime } from "./board-kit.mjs";
import { moment, patientPhone, shots } from "./board-shots.mjs";
import { daylight530, lens530, openFrame530 } from "./camera";
import { Desk, DeskSide } from "./Desk";
import { Evening, Hills, OneList, Wreck } from "./Heroes";
import { Booking, Ink } from "./Ink";
import { pixelFrame } from "./mood";
import { PixelLive, type Painter } from "./PixelLive";
import { PixelRig, PixelSheet } from "./PixelRig";
import { Reception } from "./Reception";
import { Building, clinicAt, clinicPlace, Doorway, LastPaper, Office, Race, type Film530Answer } from "./Rooms";
import { BoardArt } from "./SceneArt";
import { storyClock530, storyMinutes530, take530, takes530, type Film530Format, type Film530Motion, type Film530Shot } from "./timeline";
import styles from "../Film530.module.css";

type Props = {
  shot: Film530Shot;
  format: Film530Format;
  motion: Film530Motion;
  answer: Film530Answer;
  /** The viewer has started it, so what the later shots need can be fetched. */
  begun: boolean;
  pixel: { canvas: RefObject<HTMLCanvasElement | null>; live: Painter | null };
};

type Board = { world?: string; ui: string };
// With reduced motion every new shot is one drawing, taken at the second that tells its story.
const stills: Partial<Record<Film530Shot, number>> = { "01": 2.4, "02": 9.7, "03": 11.9, "04c": 1.2, "06": 26.2, "07": 34.8, "08c": 1.6, "08d": 2.2, "09": 46.8, "11c": 4, "12b": 66.6, "12c": 1.4, "13": 72.4 };
const boards = Object.fromEntries(["d", "p"].map((format) => [format,
  Object.fromEntries(shots.map(({ id, draw }) => [id, draw(format)])),
])) as Record<Film530Format, Record<Film530Shot, Board>>;

// One place, one light. A repeated moment is graded exactly like the first time.
const looks: Record<Film530Shot, string> = {
  "01": "reception", "02": "reception", "03": "reception", "06": "office", "07": "race", "09": "side", "12b": "reception", "13": "door", "14": "paper", "04a": "morning", "04b": "patient", "04c": "evening", "05a": "desk", "05b": "desk", "08a": "under",
  "08b": "side", "08c": "found", "08d": "found", "10a": "side", "10b": "morning", "11a": "morning", "11b": "together", "11c": "together", "12a": "desk", "12c": "office",
};
// What the second light adds as the day passes: dusk on the patient, morning on the way back.
const turning: Partial<Record<Film530Shot, string>> = { "03": "dawn", "04b": "dusk", "10a": "dawn" };

function dust(shot: Film530Shot, motion: Film530Motion) {
  if (motion.reduced || !["08a", "08b", "08c", "08d", "10a"].includes(shot)) return null;
  // The air runs backwards too while the viewer holds the button.
  const age = (shot === "10a" ? 21.4 - (motion.time - 21.4) * 4 : motion.time) + motion.idle;
  return Array.from({ length: 18 }, (_, i) => {
    const seed = Math.sin(i * 91.7) * 43758.5, a = seed - Math.floor(seed), b = (a * 7.31 + i * .137) % 1;
    const x = (shot === "08b" || shot === "10a" ? 800 : 340) + a * 640 + Math.sin(age * .7 + i) * 16;
    const y = 120 + ((b * 560 + age * (7 + a * 9)) % 560);
    return <circle key={i} cx={x} cy={y} r={1.6 + b * 2.4} fill="#fff1cd" opacity={.16 + a * .34} />;
  });
}

// How big one of his own units gets in a shot, so that his picture is made once at that size.
const biggest = new Map<string, number>();
function detail530(shot: Film530Shot, format: Film530Format) {
  const key = shot + format, known = biggest.get(key);
  if (known) return known;
  let most = 0;
  for (const [from, to] of takes530(shot)) for (let i = 0; i <= 8; i++) {
    const motion = take530(shot, from + (to - from) * i / 8), pose = pixelPose(shot, format, motion);
    if (pose) most = Math.max(most, pose.s * (shot === "09" ? clinicAt(format)[2] : 1) * (format === "d" ? 1280 : 720) / lens530(shot, format, motion)[2]);
  }
  biggest.set(key, most);
  return most;
}

export function Film530Scene({ shot, format, motion: live, answer, begun, pixel }: Props) {
  const motion = live.reduced && stills[shot] ? { ...live, time: stills[shot] } : live;
  const scope = `film530-${useId().replace(/[^a-z0-9_-]/gi, "")}`;
  const width = format === "d" ? 1280 : 720;
  const height = format === "d" ? 720 : 960;
  const board = boards[format][shot];
  const [x, y, span] = lens530(shot, format, motion);
  const [frontX, frontY, frontSpan] = lens530("01", format, motion);
  const through = (cx: number, cy: number, w: number) => `translate(${width / 2} ${height / 2}) scale(${width / w}) translate(${-cx} ${-cy})`;
  const transform = through(x, y, span);
  const pan = shot === "08a" && !motion.reduced ? motion.down : 1;
  const arrival = pan < 1;
  const splitVisible = shot === "11b";
  const sync = motion.reduced ? 1 : motion.sync;
  const split = useMemo(() => splitVisible ? moment(format, sync) as Board : undefined, [format, splitVisible, sync]);
  const minutes = storyMinutes530(shot, motion.time, motion.reduced);
  const daylight = daylight530(shot, minutes);
  // What he looks up at, and nods to, in the last shot.
  const heard = Math.max(...[answer.problemAt, answer.facilityAt].filter((at) => at > 0), 0) || Infinity;
  const pose = pixelPose(shot, format, motion, heard);
  // He is painted live once the engine is ready. It never takes over while he is on the screen, only at a cut.
  const engine = pixel.live, [painter, setPainter] = useState({ shot, engine });
  if (painter.shot !== shot || (painter.engine !== engine && (!pose || !engine))) setPainter({ shot, engine });
  const frame = pose && painter.engine ? pixelFrame(shot, format, motion, pose, heard) : null;
  const [roomX, roomY, roomK] = shot === "09" ? clinicAt(format) : [0, 0, 1], zoom = width / span;
  const stand = pose && { x: (roomX + pose.x * roomK - x) * zoom + width / 2, y: (roomY + pose.y * roomK - y) * zoom + height / 2, k: pose.s * roomK * zoom, face: pose.face };
  const full = format === "d" ? 92 : 76;
  const bar = full * (1 - openFrame530(shot, motion));
  const second = shot === "04b" ? motion.sun : daylight;
  const actor = pose && !frame && <PixelRig pose={pose} scope={scope} />, leaping = shot === "03" && motion.time < leap530;
  // Where somebody or something passes in front of him, the set comes in two parts.
  const [behind, before] = !frame ? [] : shot === "02" ? ["ab", "c"] : leaping ? ["a", "bc"] : shot === "13" ? ["b", "c"] : [];
  const set = (depth?: string) => {
    switch (shot) {
      case "01":
      case "02":
      case "03":
      case "12b": return <Reception shot={shot} motion={motion} scope={scope} actor={shot === "02" && actor} behind={leaping && actor} depth={depth} />;
      case "06":
      case "12c": return <Office motion={motion} scope={scope} ready={shot === "12c"} />;
      case "07": return <Race format={format} motion={motion} scope={scope} />;
      case "09": return <Building format={format} motion={motion} scope={scope} />;
      case "13": return <Doorway format={format} motion={motion} scope={scope} actor={actor} depth={depth} />;
      case "14": return <LastPaper format={format} motion={motion} scope={scope} answer={answer} />;
      case "04a":
      case "10b": return <Ink format={format} scope={scope} motion={motion} reverse={shot === "10b"} />;
      case "04b": return <BoardArt markup={patientPhone(format, motion.reduced ? Math.floor(motion.sun * 4) / 4 : motion.sun)} scope={scope} />;
      case "04c": return <Evening format={format} motion={motion} scope={scope} />;
      case "08c": return <Hills motion={motion} scope={scope} />;
      case "08d": return <Wreck motion={motion} scope={scope} />;
      case "11c": return <OneList format={format} motion={motion} scope={scope} />;
      case "05a":
      case "05b":
      case "12a": return <Desk format={format} scope={scope} motion={motion} after={shot === "12a"} />;
      case "08b":
      case "10a": return <DeskSide scope={scope} motion={motion} reversing={shot === "10a"} minutes={minutes} daylight={daylight} />;
      case "11a": return <Booking scope={scope} format={format} motion={motion} />;
      default: return <BoardArt markup={board.world ?? ""} scope={scope} />;
    }
  };
  const air = dust(shot, motion);
  const drawing = { width: "100%", height: "100%", viewBox: `0 0 ${width} ${height}`, focusable: false, "aria-hidden": true };

  return (
    <>
      <svg {...drawing} className={`film530-scene ${styles.layer}`} data-530-shot={shot}>
        <BoardArt markup={defs} scope={scope} />
        {begun && !painter.engine && (pose || motion.film > 4) && <PixelSheet scope={scope} />}
        {arrival && <clipPath id={`${scope}-drop`}><rect width={width} height={height} /></clipPath>}
        {arrival && <g transform={`translate(0 ${-pan * height})`} clipPath={`url(#${scope}-drop)`}>
          <g transform={through(frontX, frontY, frontSpan)}><Reception shot="01" motion={take530("01", 13.5)} scope={scope} /></g>
        </g>}
        {split && <g transform={through(width / 2, height / 2, motion.reduced ? width : width / (1 + .03 * motion.progress))}>
          <BoardArt markup={split.ui} scope={scope} />
        </g>}
        {/* Each floor keeps to its own frame, so the lens sinks through the counter instead of cutting to wood. */}
        <g transform={arrival ? `translate(0 ${(1 - pan) * height})` : undefined} clipPath={arrival ? `url(#${scope}-drop)` : undefined}>
          <g transform={transform} data-530-camera={transform}>
            {set(behind)}
            {shot === "09" ? <g transform={clinicPlace(format)}>{actor}</g> : shot !== "02" && shot !== "13" && !leaping && actor}
            {!frame && air}
          </g>
        </g>
      </svg>
      <PixelLive canvas={pixel.canvas} live={painter.engine} frame={frame} stand={stand} width={width} height={height} detail={pose ? detail530(shot, format) : 1}
        style={arrival ? { transform: `translateY(${(1 - pan) * 100}%)` } : undefined} />
      {frame && (before || air) && <svg {...drawing} className={styles.layer}>
        <g transform={arrival ? `translate(0 ${(1 - pan) * height})` : undefined} clipPath={arrival ? `url(#${scope}-drop)` : undefined}>
          <g transform={transform}>{before && set(before)}{air}</g>
        </g>
      </svg>}
      {arrival && <div className={`${styles.layer} ${styles.light}`} data-look="reception" style={{ transform: `translateY(${-pan * 100}%)` }} />}
      <div className={`${styles.layer} ${styles.light}`} data-look={looks[shot]} style={arrival ? { transform: `translateY(${(1 - pan) * 100}%)` } : undefined} />
      {turning[shot] && <div className={`${styles.layer} ${styles.light}`} data-look={turning[shot]} style={{ opacity: second }} />}
      <div className={`${styles.layer} ${styles.grain}`}><i /></div>
      <svg {...drawing} className={styles.layer}>
        <defs><linearGradient id={`${scope}-supers`} x2="0" y2="1"><stop stopColor="#0b080d" stopOpacity=".72" /><stop offset="1" stopColor="#0b080d" stopOpacity="0" /></linearGradient></defs>
        {!split && shot !== "13" && shot !== "14" && bar < full && <rect width={width} height={150} fill={`url(#${scope}-supers)`} opacity={1 - bar / full} />}
        {bar > 0 && <path d={`M0 0H${width}V${bar}H0ZM0 ${height - bar}H${width}V${height}H0Z`} fill="#0b080d" />}
        <BoardArt markup={board.ui} scope={scope} />
        {!split && shot !== "13" && shot !== "14" && <BoardArt markup={superTime(format === "d" ? 640 : 74, format === "d" ? 60 : 50, storyClock530(minutes))} scope={scope} />}
      </svg>
    </>
  );
}
