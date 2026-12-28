import { speech } from "./acting";
import { list } from "./board-details.mjs";
import { evening, eveningRoom, hills, leaver, oneRoom, wreck } from "./board-heroes.mjs";
import { today } from "./Desk";
import { BoardArt } from "./SceneArt";
import { between530, columns530, ease530, rows530, type Film530Format, type Film530Motion } from "./timeline";

type Frame = { format: Film530Format; motion: Film530Motion; scope: string };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* Shot 4: he gives up on the phone, puts it away, and goes. The low sun is behind him all the way. */
const rooms = { d: eveningRoom("d"), p: eveningRoom("p") };
export function Evening({ format, motion, scope }: Frame) {
  const { time, reduced } = motion, { from, to, s } = evening[format];
  // A short push off, then an even pace, so the feet never slide.
  const pace = reduced ? 0 : Math.max(0, time - 2.05), run = pace < .3 ? pace * pace / .6 : pace - .15;
  const x = mix(from, to, run), away = reduced ? 0 : ease530((time - 1.72) / .3);
  const blink = Math.max(0, ...[.62, 1.74, 2.6].map((at) => 1 - Math.abs(time - at - .07) / .08));
  return (
    <>
      <BoardArt markup={rooms[format]} scope={scope} />
      <BoardArt markup={leaver(format, {
        x, steps: Math.abs(x - from) / (138 * s), go: ease530(pace / .24), pocket: reduced ? 0 : ease530((time - 1.42) / .5),
        look: [mix(-.75, -1, away), mix(.85, 0, away)], lids: reduced ? .2 : Math.max(.3 * (1 - away), blink), tilt: mix(-7, 2, away), open: speech(motion, "المريض"),
      })} scope={scope} />
    </>
  );
}

/* Shot 8: the other two papers, each in a place far too big for whoever has to look for it. */
export function Hills({ motion, scope }: Omit<Frame, "format">) {
  // The sheet stirs, as if the air had just been let in.
  const { time, idle, reduced } = motion, sway = reduced ? 0 : Math.sin((time + idle) * 3.4) * 1.5 * Math.exp(-time * .7);
  return (
    <>
      <BoardArt markup={hills.behind} scope={scope} />
      <g transform={`translate(764 316) rotate(${7 + sway})`}><BoardArt markup={hills.sheet} scope={scope} /></g>
      <BoardArt markup={hills.front} scope={scope} />
    </>
  );
}
export function Wreck({ motion, scope }: Omit<Frame, "format">) {
  const { time, idle, reduced } = motion, grow = reduced ? 1 : 1 - (1 - between530(time, -.5, 2.4)) ** 2.4;
  return (
    <>
      <BoardArt markup={wreck.desk} scope={scope} />
      <g transform={`translate(404 442) scale(${.34 + .66 * grow})`}><BoardArt markup={wreck.flood} scope={scope} /></g>
      {grow > .5 && <BoardArt markup={wreck.splashes} scope={scope} />}
      <BoardArt markup={wreck.cup} scope={scope} />
      {!reduced && <BoardArt markup={wreck.pour(6 + Math.sin((time + idle) * 9) * 2.5)} scope={scope} />}
    </>
  );
}

/* Shot 11: not three programs, one list. A line lands for each thing that was lost, then he counts what every line has. */
const oneList = { d: [742, 350, 1.34], p: [360, 392, 1.06] } as const;
const empty = { d: oneRoom("d"), p: oneRoom("p") };
export function OneList({ format, motion, scope }: Frame) {
  const { time, reduced } = motion, [x, y, size] = oneList[format];
  const lit = columns530.map((at, i) => {
    const on = reduced ? 1 : ease530((time - at) / .14), next = columns530[i + 1];
    return on * (next && !reduced ? 1 - .72 * ease530((time - next) / .14) * (1 - ease530((time - 3.45) / .2)) : 1);
  });
  return (
    <>
      <BoardArt markup={empty[format]} scope={scope} />
      <BoardArt markup={list(x, y, size, today.map((row, i) => ({ ...row, in: reduced ? 1 : ease530((time - rows530[i]) / .24) })), { lit })} scope={scope} />
    </>
  );
}
