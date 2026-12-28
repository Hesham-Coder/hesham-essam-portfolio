import { slip } from "./board-kit.mjs";
import { tablet } from "./board-sets.mjs";
import { NINE, morningLight, nine, writing } from "./board-shots.mjs";
import { BoardArt, Prop } from "./SceneArt";
import { ease530, morningSlip530, unit530, type Film530Format, type Film530Motion } from "./timeline";

type Point = readonly [number, number];

// Pen coordinates on the approved printed time. Each section lifts the nib between strokes.
const strokes: ReadonlyArray<readonly Point[]> = [
  [[-43, -2], [-35, 0], [-30, 7], [-30, 16], [-35, 22], [-43, 24], [-52, 22], [-56, 15], [-56, 7], [-51, 0], [-43, -2]],
  [[-15, 3], [-15, 3.1]],
  [[-15, 25], [-15, 25.1]],
  [[1, -9], [2, 0], [4, 15], [5, 29]],
  [[3, 0], [11, 5], [17, 2], [18, -9], [20, 2], [27, 5], [32, 1], [32, -10]],
  [[43, 13], [43, 13.1]],
];

const timing = [.34, .43, .52, .69, .92, 1];

function inkAt(progress: number) {
  const index = timing.findIndex((stop) => progress <= stop);
  const stroke = strokes[index];
  const start = timing[index - 1] ?? 0;
  const step = unit530((progress - start) / (timing[index] - start)) * (stroke.length - 1);
  const previous = stroke.slice(0, Math.floor(step) + 1);
  const from = previous[previous.length - 1], to = stroke[previous.length] ?? from;
  const blend = step % 1;
  const end: Point = [from[0] + (to[0] - from[0]) * blend, from[1] + (to[1] - from[1]) * blend];
  return { end, paths: [...strokes.slice(0, index), [...previous, end]] };
}

function trace(points: readonly Point[]) {
  return points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join(" ");
}

// The booked time, appearing under the nib stroke by stroke.
function Written({ id, progress, reduced, paths }: { id: string; progress: number; reduced: boolean; paths: ReadonlyArray<readonly Point[]> }) {
  if (progress <= 0) return null;
  return <>
    {!reduced && progress < 1 && (
      <mask id={id} x="-70" y="-30" width="140" height="75" maskUnits="userSpaceOnUse">
        <path d={paths.map(trace).join(" ")} stroke="white" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </mask>
    )}
    <text x={-4} y={30} fontSize={62} fontWeight={700} fill="#5a3350" textAnchor="middle" direction="rtl"
      mask={!reduced && progress < 1 ? `url(#${id})` : undefined}>٥:٣٠</text>
  </>;
}

type InkProps = { scope: string; format: Film530Format; motion: Film530Motion };

export function Ink({ scope, format, motion, reverse }: InkProps & { reverse: boolean }) {
  const [x, y, scale] = NINE(format);
  const progress = motion.reduced ? Number(motion.ink >= .8) : unit530(motion.ink);
  const { x: paperX, y: paperY, angle } = morningSlip530(motion, NINE(format), format, reverse);
  const rad = angle * Math.PI / 180;
  const { end: [inkX, inkY], paths } = inkAt(progress);
  const nib = {
    x: paperX + scale * (inkX * Math.cos(rad) - inkY * Math.sin(rad)),
    y: paperY + scale * (inkX * Math.sin(rad) + inkY * Math.cos(rad)),
  };
  const touch = reverse ? motion.time >= 24.2 && motion.time <= 25.4 : motion.time >= .4 && motion.time <= 1.7;
  const parked = { x: x + 66 * scale - 34, y: y + 52 * scale + 10 };
  const lift = reverse ? format === "d" ? 70 : 60 : 0;
  // Once the slip is blank the hand has nothing left to write, and leaves the frame.
  const away = reverse ? ease530((motion.time - 25.42) / .5) : 0;
  const transition = reverse ? 1 - ease530((motion.time - 23.9) / .3)
    : Math.max(1 - ease530(motion.time / .4), ease530((motion.time - 1.7) / .21));
  const pen = { x: nib.x + (parked.x + lift - nib.x) * transition + 620 * away, y: nib.y + (parked.y + lift * .6 - nib.y) * transition + 520 * away };
  const foot = !reverse && motion.time >= 1.7 ? "يتنقل للدفتر" : undefined;
  return (
    <>
      <BoardArt markup={nine(format)} scope={scope} />
      <Prop object="paper" scope={scope} part={{ x: paperX, y: paperY, art: slip(0, 0, scale, angle, { blank: reverse, big: "", foot, lines: false }) }} />
      <g transform={`translate(${paperX} ${paperY}) rotate(${angle}) scale(${scale})`}>
        <Written id={`${scope}-ink`} progress={progress} reduced={motion.reduced} paths={paths} />
      </g>
      <BoardArt markup={writing(format, lift, motion.reduced ? undefined : touch ? nib : pen)} scope={scope} />
      <BoardArt markup={morningLight(format)} scope={scope} />
    </>
  );
}

// Same lens, same hour, same hand. The time is written once, on a screen that keeps it.
export function Booking({ scope, format, motion }: InkProps) {
  const [x, y, scale] = NINE(format);
  const desktop = format === "d", { time, reduced } = motion;
  const swap = reduced ? Number(time >= 26.3) : motion.swap;
  const progress = reduced ? Number(motion.ink >= 1) : unit530(motion.ink);
  const size = desktop ? 1.75 : 1.5, targetX = desktop ? 612 : 360;
  const at = { x: targetX, y: y + (desktop ? 460 : 620) * (1 - swap) };
  // The slip he dragged away stays blank in the corner.
  const paper = desktop ? { x: x - 96 - 430 * swap, y: y + 35 + 150 * swap, s: scale - (scale - 1.5) * swap, r: -7 - 9 * swap }
    : { x: x - 61 - 190 * swap, y: y + 35 + 330 * swap, s: scale - (scale - 1.35) * swap, r: -7 - 9 * swap };
  const { end: [inkX, inkY], paths } = inkAt(progress);
  const unit = 38 / 62, value = [92 + 4 * unit, 1 - 30 * unit];
  const nib = { x: at.x + size * (value[0] + inkX * unit), y: at.y + size * (value[1] + inkY * unit) };
  const away = reduced ? Number(progress >= 1) : Math.max(1 - ease530((time - 26.24) / .34), ease530((time - 27.62) / .34));
  return (
    <>
      <BoardArt markup={nine(format)} scope={scope} />
      <Prop object="paper" scope={scope} part={{ x: paper.x, y: paper.y, art: slip(0, 0, paper.s, paper.r, { blank: true }) }} />
      <Prop object="screen" scope={scope} part={{ x: at.x, y: at.y, art: tablet(0, 0, size, false, { title: "حجز جديد", value: "" }) }} />
      <g transform={`translate(${at.x} ${at.y}) scale(${size}) translate(${value[0]} ${value[1]}) scale(${unit})`}>
        <Written id={`${scope}-ink`} progress={progress} reduced={reduced} paths={paths} />
      </g>
      {away < 1 && <BoardArt markup={writing(format, 0, { x: nib.x + 640 * away, y: nib.y + 560 * away })} scope={scope} />}
      <BoardArt markup={morningLight(format)} scope={scope} />
    </>
  );
}
