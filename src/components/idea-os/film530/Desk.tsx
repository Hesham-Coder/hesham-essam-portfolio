import { useMemo } from "react";
import { clock, slip } from "./board-kit.mjs";
import { deskCup, emptyPlace, searchArm, sideCoffee, sideDesk, topDesk, wallClock } from "./board-sets.mjs";
import { deskLight } from "./board-shots.mjs";
import { BoardArt, Prop } from "./SceneArt";
import { between530, deskContact530, ease530, paperFall530, sidePaper530, take530, unit530, type Film530Format, type Film530Motion } from "./timeline";

type DeskProps = { format: Film530Format; scope: string; motion: Film530Motion };
const fallStart = paperFall530(0), fallEnd = paperFall530(1);

/** The three things this morning can lose, each with its number, its state and somebody's name on it. */
export const today = [
  { no: "١", what: "ميعاد", state: "مؤكد", owner: "الاستقبال", kind: "ok", at: "٩:٠٠" },
  { no: "٢", what: "تحليل", state: "لسه بيتعمل", owner: "المعمل", kind: "go", at: "٩:٠٥" },
  { no: "٣", what: "مستلزمات", state: "مستني موافقة", owner: "المدير", kind: "wait", at: "٩:١٠" },
];
// Six minutes before the call the lab marked the result as ready: the same 4:25 as the stamp that nobody saw the first time.
const late = today.map((row, i) => i === 1 ? { ...row, state: "طلع ٤:٢٥" } : row);
const onDesk = { d: late.map((row) => ({ ...row, at: undefined })), p: late.map(({ no, what, state, kind }) => ({ no, what, state, kind })) };
const answered = Object.fromEntries((["d", "p"] as const).map((format) => [format, onDesk[format].map((row, i) => i === 1 ? { ...row, state: "طلع واتبعت", kind: "ok" } : row)]));

// While she listens, her free hand looks for the result: in, once to each side, and down to the wrong file.
function searching(format: Film530Format, time: number, reduced: boolean) {
  const [x, y] = format === "d" ? [522, 436] : [524, 632], still = reduced || time > 14.2;
  const enter = reduced ? Number(time >= 11.9) : ease530((time - 11.75) / .55), busy = still ? 0 : ease530((time - 12.2) / .3), dig = Math.sin((time - 12.2) * 5.2);
  return enter <= 0 ? "" : searchArm(format === "p", x - 170 * (1 - enter) + busy * dig * 24, y + 470 * (1 - enter) + busy * Math.abs(Math.sin((time - 12.2) * 10.4)) * 9, -14 + busy * dig * 9);
}

export function Desk({ format, motion, after, scope }: DeskProps & { after: boolean }) {
  const { sleeve, file, paper: progress, cup, spill } = deskContact530(motion);
  const tall = format === "p", { time, reduced } = motion;
  const sent = after ? reduced ? Number(time >= 36.15) : ease530((time - 36.15) / .3) : 0, focus = Math.round(20 * sent * (1 - (reduced ? 0 : ease530((time - 37.7) / .5)))) / 20;
  const fall = after ? 0 : progress;
  const pickup = motion.reduced ? Number(sleeve > 0) : after ? Number(motion.time >= 33.4) : motion.pickup;
  const layer = useMemo(() => {
    const path = paperFall530(fall);
    const paper = {
      x: (path.x - fallStart.x) / (fallEnd.x - fallStart.x),
      y: (path.y - fallStart.y) / (fallEnd.y - fallStart.y),
      angle: path.angle,
    };
    return topDesk({ after, tall, action: { sleeve, file, paper, pickup }, rows: (sent > 0 ? answered : onDesk)[format], focus: [1, focus] });
  }, [after, format, tall, sleeve, file, fall, pickup, sent, focus]);
  // A knocked cup rocks and settles. A tipped one stays down.
  const since = motion.desk.file >= 1 && !reduced ? time - (after ? 34.1 : 10.3) : -1;
  const rock = after && since > 0 ? Math.exp(-since * 2.6) * Math.sin(since * 15) : 0;
  const coffee = useMemo(() => deskCup({ after, tall, tip: cup, grow: spill, knock: file, ripple: Math.round(rock * 60) / 10 }), [after, tall, cup, spill, file, rock]);
  const hunt = after ? "" : searching(format, time, reduced);
  const empty = after ? 0 : reduced ? Number(time >= 10.8) : Math.round(20 * ease530((time - 12.6) / .7)) / 20;
  const ringAge = after ? motion.time - 33 : motion.time - 6.2;
  const ringing = ringAge >= 0 && (after ? motion.time < 33.4 : motion.time <= 9.6) && sleeve === 0;
  // Two short rings and a rest, as a real desk phone does.
  const beat = (ringAge + motion.idle) % 1.5;
  const loud = ringing && (after || beat < 1) ? 1 : 0;
  const phase = loud && !motion.reduced ? Math.sin((ringAge + motion.idle) * Math.PI * 18) : 0;
  const breathing = motion.reduced ? 0 : Math.sin((motion.time + motion.idle) * 2.4) * 2.2;

  return (
    <>
      <BoardArt markup={layer.background} scope={scope} />
      <g transform={`translate(0 ${breathing})`}><BoardArt markup={layer.people} scope={scope} /></g>
      <BoardArt markup={layer.foreground} scope={scope} />
      {coffee.pool && <BoardArt markup={coffee.pool} scope={scope} />}
      {empty > 0 && <BoardArt markup={emptyPlace(tall, empty)} scope={scope} />}
      <BoardArt markup={coffee.cup} scope={scope} />
      <g transform={phase ? `translate(${phase * 1.6} 0)` : undefined}><BoardArt markup={layer.phone} scope={scope} /></g>
      {ringing && <g opacity={loud ? .76 + phase * .24 : 0} transform={`translate(${phase * 2.5} 0)`}><BoardArt markup={layer.ring} scope={scope} /></g>}
      <Prop object="file" part={layer.file} scope={scope} />
      {!after && <Prop object="paper" part={layer.paper} scope={scope} />}
      {after && <Prop object="screen" part={layer.screen} scope={scope} />}
      <BoardArt markup={layer.cast} scope={scope} />
      <BoardArt markup={layer.sleeve} scope={scope} />
      <BoardArt markup={layer.cord} scope={scope} />
      <g transform={phase ? `translate(${phase * 2.5} 0)` : undefined}>
        <Prop object="receiver" part={layer.receiver} scope={scope} />
      </g>
      <BoardArt markup={layer.fingers} scope={scope} />
      {hunt && <BoardArt markup={hunt} scope={scope} />}
      <BoardArt markup={deskLight(format)} scope={scope} />
    </>
  );
}

/** `hung` is the same desk after the call, seen from too far away for the arm and the wall clock to matter. */
export function DeskSide({ motion, reversing, minutes, daylight, scope, hung = false }: Omit<DeskProps, "format"> & { reversing: boolean; minutes: number; daylight: number; hung?: boolean }) {
  const { sleeve, file, cup, spill } = deskContact530(motion);
  const { time, reduced } = motion;
  // On the way back the hand returns the receiver and leaves, exactly as it came.
  const undo = reversing ? reduced ? Number(time >= 22.7) : ease530((time - 22.2) / .55) : 0;
  const lift = hung ? 0 : reversing ? 1 - undo : sleeve;
  const fileProgress = reversing ? 1 - undo : file;
  const enter = hung ? 0 : reversing ? reduced ? 1 - undo : 1 - ease530((time - 22.75) / .55) : reduced ? 1 : ease530((time - 14.82) / .2);
  const { x, y, size, angle } = sidePaper530(motion, reversing);
  // The coffee goes back up before the slip does, and the cup stands up last. Until the viewer turns time back, it drips.
  const rising = reversing && time > 21.4;
  const back = rising ? reduced ? Number(time >= 22.2) : ease530((time - 21.4) / .6) : 0;
  const stands = reduced ? back : ease530((time - 21.95) / .3);
  const tip = reversing ? rising ? 1 - stands : 1 : cup, full = reversing ? 1 - back : spill, drip = !hung && !rising && !reduced;
  const since = reduced || hung ? 9 * Number(tip > 0) : rising ? (1 - between530(time, 21.4, 21.95)) * .42 : time - 15.92 + motion.idle;
  const coffee = useMemo(() => sideCoffee({ tip, full, since, drip }), [tip, full, since, drip]);
  const layer = useMemo(() => sideDesk({ lifted: lift > 0, lift, file: fileProgress, enter, sun: daylight }), [lift, fileProgress, enter, daylight]);
  const running = reversing ? time > 21.4 && time < 23.7 : time < 15.26;
  const [cx, cy, radius] = wallClock;
  const wall = clock(cx, cy, radius, Math.floor(minutes / 60) % 12, minutes % 60,
    { numerals: true, ghosts: running && !reduced ? 4 : 0, sec: running ? -1 : (30 + Math.floor(time)) * 6 });
  // A fast sheet smears on film. These are its last two positions.
  const moving = !reduced && (reversing ? time > 21.42 && time < 22.2 : time > 15.71 && time < 16.18);
  return (
    <>
      <BoardArt markup={layer.background} scope={scope} />
      {!hung && <BoardArt markup={wall} scope={scope} />}
      <BoardArt markup={coffee.cup + coffee.flow} scope={scope} />
      <Prop object="file" part={layer.file} scope={scope} />
      {layer.hand && (
        <g data-530-receiver="" data-x={500} data-y={6 + 146 * (1 - lift)}>
          <BoardArt markup={layer.hand} scope={scope} />
        </g>
      )}
      {moving && [.034, .017].map((delay) => {
        const trail = sidePaper530({ ...motion, ...pastDesk(time - delay, reversing) }, reversing);
        return <g key={delay} opacity={delay > .02 ? .16 : .3}><BoardArt markup={slip(trail.x, trail.y, trail.size, trail.angle)} scope={scope} /></g>;
      })}
      <Prop object="paper" part={{ x, y, art: slip(0, 0, size, angle) }} scope={scope} />
    </>
  );
}

function pastDesk(time: number, reversing: boolean) {
  const motion = take530(reversing ? "10a" : "08b", time);
  return { time, rewind: motion.rewind, desk: reversing ? motion.desk : { ...motion.desk, paper: ease530(unit530((time - 15.7) / .5)) } };
}
