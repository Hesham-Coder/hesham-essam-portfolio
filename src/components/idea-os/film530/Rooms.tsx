import type { ReactNode } from "react";
import { withBase } from "@/lib/site";
import { doorTurn, speech, looseFrom, looseSlip } from "./acting";
import { clock, limb, p, slip, text } from "./board-kit.mjs";
import { building, buildings, drawer, flood, lastDesk, lastPaper, leaf, lostSlip, office, officeClock, officeDesk, officeDoor, officeHands, officeManager, officePhone, officeScreen, officeTap, officeVoice, roomAt, roomFrame, roomSign, site, stairs, strays, wall, works } from "./board-rooms.mjs";
import { clinicFrame } from "./camera";
import { DeskSide } from "./Desk";
import { tick530 } from "./Reception";
import { BoardArt } from "./SceneArt";
import { between530, choiceTake530, ease530, film530At, take530, unit530, type Film530Format, type Film530Motion } from "./timeline";

type Room = { format: Film530Format; motion: Film530Motion; scope: string };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* Shots 6 and 12: the same minute from the same lens. First he asks for a number, then it is in front of him. */
const upstairs = { room: office(), phone: officePhone(), desk: [officeDesk(false), officeDesk(true)], hands: [officeHands(false), officeHands(true)] };
export function Office({ motion, scope, ready }: Omit<Room, "format"> & { ready: boolean }) {
  const { reduced, idle } = motion, time = ready ? motion.time : motion.time - 25;
  const [x, y, radius] = officeClock;
  const talk = ready ? 0 : speech(motion, "المدير"), answer = ready ? 0 : speech(motion, "الاستقبال");
  const ask = ready ? 0 : reduced ? 1 : ease530((time - .2) / .3), waits = ready || reduced ? 0 : ease530((time - 3.1) / .35);
  const tap = ready ? reduced ? 1 : ease530((time - .5) / .36) * (1 - ease530((time - 1.15) / .4)) : 0, pleased = ready ? reduced ? 1 : ease530((time - 1.05) / .25) : 0;
  const blink = Math.max(0, ...(ready ? [.3, 1.02] : [.22, 2.3, 3.12]).map((at) => 1 - Math.abs(time - at - .07) / .08));
  const breath = reduced ? 0 : Math.sin((time + idle) * 2) * 1.2;
  const looks = ready ? { turn: .5, look: [1, .35], tilt: 2 * pleased, mouth: pleased > .5 ? "smile" : "flat", lids: Math.max(.12, blink) }
    : { turn: mix(.1, -.5, ask), look: [mix(-.2, -1, ask), mix(.7, .6, ask)], tilt: mix(0, -4, ask) + waits * 3, lids: Math.max(.3 * (1 - ask), blink, waits * .22), ...(talk > .16 ? { mouth: "talk", open: .35 + talk * .75 } : { mouth: "flat" }) };
  return (
    <>
      <BoardArt markup={upstairs.room} scope={scope} />
      <BoardArt markup={clock(x, y, radius, 5, 29, { sec: reduced ? 210 : (tick530(time + 35) % 60) * 6, numerals: true })} scope={scope} />
      <g transform={`translate(0 ${breath})`}><BoardArt markup={officeManager({ brow: "up", ...looks })} scope={scope} /></g>
      <BoardArt markup={upstairs.desk[Number(ready)]} scope={scope} />
      {ready && <BoardArt markup={officeScreen(reduced ? 1 : time < .86 ? 0 : time < 1 ? .5 : 1)} scope={scope} />}
      <BoardArt markup={upstairs.hands[Number(ready)] + (ready ? officeTap(tap) : "")} scope={scope} />
      <BoardArt markup={upstairs.phone} scope={scope} />
      {answer > 0 && <BoardArt markup={officeVoice(.5 + answer * .5)} scope={scope} />}
    </>
  );
}

/* Shot 7: each cut is shorter than the one before it, then all three land on the same second. */
const race = [[29, 0], [30.2, 1], [31.25, 2], [32.05, 0], [32.65, 1], [33.1, 2], [33.45, 3]] as const;
const landed = 34.6;
export function Race({ format, motion, scope }: Room) {
  const { time, reduced } = motion;
  const now = reduced ? landed : Math.min(time, landed);
  const run = now - 29;
  const parts = [
    () => stairs(1 + run * 1.5 + run * run * .12),
    () => drawer(reduced ? 1 : .06 + .94 * ease530(between530(now, 30, landed))),
    () => officeDoor(reduced ? 1 : ease530(between530(now, 31.1, landed))),
  ];
  const cut = reduced ? 3 : race.findLast(([at]) => time >= at)![1];
  const [w, h] = format === "d" ? [1280, 720] : [720, 960];
  if (cut < 3) return <g transform={`translate(${w / 2} ${h / 2}) scale(${format === "d" ? 1.08 : 1})`}><BoardArt markup={parts[cut]()} scope={scope} /></g>;
  const slant = 46, order = format === "d" ? [2, 1, 0] : [0, 1, 2];
  const [cx, cy, radius] = format === "d" ? [640, 516, 88] : [604, 480, 84];
  const shapes = order.map((_, i) => {
    const a = i / 3, b = (i + 1) / 3;
    return (format === "d"
      ? [[i ? w * a + slant : -9, -9], [i < 2 ? w * b + slant : w + 9, -9], [i < 2 ? w * b - slant : w + 9, h + 9], [i ? w * a - slant : -9, h + 9]]
      : [[-9, i ? h * a + slant * .5 : -9], [w + 9, i ? h * a - slant * .5 : -9], [w + 9, i < 2 ? h * b - slant * .5 : h + 9], [-9, i < 2 ? h * b + slant * .5 : h + 9]]).map((point) => point.join(",")).join(" ");
  });
  // The panels arrive one after the other, and the clock stops all of them.
  const second = reduced ? 0 : Math.min(60, tick530(between530(time, 33.6, landed + .001) * 4 + 57)), struck = time >= landed || reduced;
  return (
    <>
      {order.map((part, i) => <g key={part}>
        <clipPath id={`${scope}-race${i}`}><polygon points={shapes[i]} /></clipPath>
        <g clipPath={`url(#${scope}-race${i})`}><g transform={format === "d" ? `translate(${w * (i + .5) / 3} ${h / 2})` : `translate(${w / 2} ${h * (i + .5) / 3})`}><BoardArt markup={parts[part]()} scope={scope} /></g></g>
        <polygon points={shapes[i]} fill="none" stroke="#2f1b33" strokeWidth={12} />
      </g>)}
      <BoardArt markup={clock(cx, cy, radius, 5, struck ? 30 : 29, { sec: second * 6 })} scope={scope} />
    </>
  );
}

/* Shot 9: the room we have been standing in all along, one of many. */
const block = { d: building("d"), p: building("p") };
const clear = take530("08b", 21.7);
export function Building({ format, motion, scope }: Room) {
  const { time, reduced } = motion;
  const [x, y] = roomAt(format, buildings[format].home), [lateX, lateY] = roomAt(format, buildings[format].late);
  // While he asks how many, one more goes.
  const fall = reduced ? 1 : between530(time, 45.75, 46.7), drift = Math.sin(fall * Math.PI * 2.2) * 26 * (1 - fall);
  return (
    <>
      <BoardArt markup={block[format]} scope={scope} />
      {strays[format].map(([left, top], i) => {
        // They have been falling since before we looked, and nobody is holding a button for them.
        const age = ((reduced ? 46 : time + motion.idle) * .16 + i * .37) % 1, wave = Math.sin(age * 15 + i * 2) * 24;
        return <g key={left} opacity={Math.min(1, age * 6, (1 - age) * 6)} transform={`translate(${left + wave} ${top + age * 330}) rotate(${wave * 1.5}) scale(${.5 + (i % 3) * .1})`}><path d="M-46-30H34L46-18V30H-46Z" fill="#fff1cd" stroke="#4f3b56" strokeWidth={4} /><path d="M-30-6H26M-30 10H8" stroke="#c9a77e" strokeWidth={5} strokeLinecap="round" /></g>;
      })}
      {fall > 0 && <g transform={`translate(${lateX + mix(150, 78, fall) + drift} ${lateY + mix(118, 204, fall * fall * .4 + fall * .6)}) rotate(${-10 + drift * .9})`}>
        <BoardArt markup={lostSlip(buildings[format].rooms[buildings[format].late][1])} scope={scope} /></g>}
      <clipPath id={`${scope}-clinic`}><rect x={x} y={y} width={380} height={236} /></clipPath>
      <g clipPath={`url(#${scope}-clinic)`}><g transform={clinicPlace(format)}>
        <DeskSide motion={reduced ? { ...clear, reduced } : clear} reversing={false} minutes={991} daylight={0} scope={scope} hung />
      </g></g>
      <g transform={`translate(${x} ${y})`}><BoardArt markup={roomFrame() + roomSign("عيادة")} scope={scope} /></g>
    </>
  );
}
/** Where the clinic of shot 8 sits in the building, and how small it is there. */
export function clinicAt(format: Film530Format) {
  const [x, y] = roomAt(format, buildings[format].home), { k } = clinicFrame;
  return [x - clinicFrame.x * k, y - clinicFrame.y * k, k] as const;
}
export function clinicPlace(format: Film530Format) {
  const [x, y, k] = clinicAt(format);
  return `translate(${x} ${y}) scale(${k})`;
}

/* Shot 13 */
const walls = { d: wall("d"), p: wall("p") };
const sites = Object.fromEntries((["d", "p"] as const).map((format) => [format, works.map((work) => site(work, work.at[format][2], withBase(work.image)))])) as Record<Film530Format, string[]>;
export const workTimes = [69.95, 71.05];
/** `depth`: b is the door and the work behind it, c the slip in front of him. */
export function Doorway({ format, motion, scope, actor, depth = "bc" }: Room & { actor?: ReactNode; depth?: string }) {
  const { time, reduced } = motion, d = format === "d";
  const turn = doorTurn(time), light = Math.min(1, Math.sin(Math.min(turn, Math.PI / 2)) * 1.05);
  const origin = d ? [640, 330] : [360, 470], loose = <LooseSlip format={format} time={reduced ? 70.6 : time} scope={scope} />;
  if (depth === "c") return loose;
  return (
    <>
      <BoardArt markup={walls[format]} scope={scope} />
      <BoardArt markup={leaf(format, -1, turn) + leaf(format, 1, turn)} scope={scope} />
      <BoardArt markup={flood(format, light)} scope={scope} />
      {works.map((work, i) => {
        const [x, y] = work.at[format];
        const out = reduced ? 1 : between530(time, workTimes[i], workTimes[i] + .62), t = 1 - (1 - out) ** 3;
        return out > 0 && <g key={work.host} transform={`translate(${mix(origin[0], x, t)} ${mix(origin[1], y, t) - Math.sin(t * Math.PI) * 26}) rotate(${(1 - t) * (i ? -9 : 9)}) scale(${mix(.08, 1, t)})`}>
          <BoardArt markup={sites[format][i]} scope={scope} /></g>;
      })}
      {actor}
      {depth.includes("c") && loose}
    </>
  );
}

// The draught takes the blank slip off his head and into the light. Then it comes for the lens.
function LooseSlip({ format, time, scope }: { format: Film530Format; time: number; scope: string }) {
  if (time < looseFrom) return null;
  const { x, y, angle, size } = looseSlip(format, time);
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}><BoardArt markup={slip(0, 0, 1, 0, { blank: true })} scope={scope} /></g>;
}

/* Shot 14 */
const table = lastDesk();
export type Film530Answer = { problem?: string; facility?: string; problemAt: number; facilityAt: number };
export function LastPaper({ format, motion, scope, answer }: Room & { answer: Film530Answer }) {
  const { time, film, idle, reduced } = motion;
  const [x, y, size] = lastPaper[format], half = 64, third = half * 2 / 3;
  const folded = reduced ? Number(time > choiceTake530) : 0;
  const up = reduced ? folded : ease530(between530(time, choiceTake530 + .12, choiceTake530 + .6)), over = reduced ? folded : ease530(between530(time, choiceTake530 + .5, choiceTake530 + .98));
  // The viewer answers on the film clock.
  const now = film + idle;
  const written = (at: number) => reduced || now < at ? 1 : unit530((now - at) / .55);
  if (time > choiceTake530 + 1.12) return <BoardArt markup={table} scope={scope} />;
  // It arrives blank. The question is written while he asks it.
  const asked = film530At("14", 75), ruled = reduced ? 1 : ease530(between530(time, 75.4, 75.9));
  // Written from the right, with the nib on the last letter.
  const line = (id: string, words: string | undefined, at: number, baseline: number, font: number, fill: string) => {
    if (!words) return null;
    const progress = written(at), wide = Math.min(168, words.length * font * .5 + 12);
    const edge = 82 - (82 + wide / 2 - 4) * progress;
    return <g key={id}>
      <clipPath id={`${scope}-${id}`}><rect x={edge} y={baseline - font * 1.3} width={200} height={font * 2} /></clipPath>
      <g clipPath={`url(#${scope}-${id})`}><BoardArt markup={text(-4, baseline, words, { size: words.length > 20 ? font * .72 : font, w: 700, fill })} scope={scope} /></g>
      {progress < 1 && <BoardArt markup={limb(`M${edge} ${baseline - 4}L${edge + 26} ${baseline - 40}`, 5, "#ee6c3b", 2) + p(`M${edge - 6} ${baseline + 2}L${edge - 3} ${baseline - 7}L${edge + 3} ${baseline - 3}Z`, "#fff0d0", 2)} scope={scope} />}
    </g>;
  };
  const band = (id: string, top: number, height: number, content: ReactNode, fold: number, hinge: number) => {
    const squash = Math.cos(fold * Math.PI);
    return Math.abs(squash) < .01 ? null : <g transform={`translate(0 ${hinge}) scale(1 ${squash}) translate(0 ${-hinge})`}>
      <clipPath id={`${scope}-${id}`}><rect x={-120} y={top} width={240} height={height} /></clipPath>
      <g clipPath={`url(#${scope}-${id})`}>{content}{squash < 0 && <path d="M-97.8-61.8H71.2L97.8-35.2V61.8H-97.8Z" fill="#f0dcae" />}</g>
      {fold > 0 && <path d={`M-100 ${hinge}H100`} stroke="#4f3b56" strokeWidth={2.4} />}
    </g>;
  };
  const sheet = <>
    <BoardArt markup={slip(0, 0, 1, 0, { blank: true }) + (ruled > 0 ? `<path d="M78 39H${78 - 160 * ruled}" stroke="#e2582c" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1 6"/>` : "")} scope={scope} />
    {now >= asked && line("question", "إيه أكتر حاجة بتتوه عندك؟", asked, -31, 12.6, "#8a6a5a")}
    {line("facility", answer.facility && `منشأتي: ${answer.facility}`, answer.facilityAt, -8, 12.6, "#4f3b56")}
    {line("problem", answer.problem, answer.problemAt, 19, answer.problem && answer.problem.length > 10 ? 19 : 23, "#5a3350")}
  </>;
  return (
    <>
      <BoardArt markup={table} scope={scope} />
      <g transform={`translate(${x} ${y}) rotate(-1.5) scale(${size})`}>
        {up > 0 || over > 0 ? <>
          {band("middle", -third / 2 - .4, third + .8, sheet, 0, 0)}
          {band("bottom", third / 2, half - third / 2 + 4, sheet, up, third / 2)}
          {band("top", -half - 4, half - third / 2 + 4, sheet, over, -third / 2)}
        </> : sheet}
      </g>
    </>
  );
}
