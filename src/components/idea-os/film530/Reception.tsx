import type { ReactNode } from "react";
import { speech } from "./acting";
import { bench, browHand, manager, missing, nurse, patient, receptionBook, receptionClock, receptionCounter, receptionFiles, receptionist, receptionNotes, receptionPhone, receptionRoom, receptionScreen, sleeve, waiter } from "./board-sets.mjs";
import { BoardArt } from "./SceneArt";
import { between530, ease530, storyMinutes530, strike530, type Film530Motion, type Film530Shot } from "./timeline";

const fixed = { room: receptionRoom(), bench: bench(), counter: receptionCounter(), notes: receptionNotes(), quiet: receptionPhone(false), ringing: receptionPhone(true), screen: receptionScreen(), files: receptionFiles() };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const blink = (time: number, moments: readonly number[]) => Math.max(0, ...moments.map((at) => 1 - Math.abs(time - at - .07) / .08));
/** A wall clock steps once a second, with the small jump of a real hand. */
export const tick530 = (seconds: number) => Math.floor(seconds) - 1 + ease530((seconds % 1) / .12);
// Mouths are drawn open or shut, so a voice only decides how far.
const mouth = (open: number, shut: string) => open > .16 ? { mouth: "talk", open: .35 + open * .75 } : { mouth: shut };

const cuff = [[-78, 210, 180], [158, 62, 40]] as const;

type Glance = readonly [at: number, turn: number, x: number, y: number];
/** Eyes and head go from one thing to the next, and stay there until something else happens. */
function glance(time: number, moves: readonly Glance[]) {
  let [, turn, x, y] = moves[0];
  for (const [at, ...next] of moves.slice(1)) {
    const t = ease530((time - at) / .26);
    turn = mix(turn, next[0], t); x = mix(x, next[1], t); y = mix(y, next[2], t);
  }
  return { turn, look: [x, y] };
}
// Three people ask her at once. When the fourth question comes, her eyes go to the place where the answer should be.
const asked: readonly Glance[] = [[4, -.4, -1, .05], [6.02, -.2, -.7, -.25], [7.58, -.42, -1, -.2], [8.95, .16, .5, .75]];

/** Shots 1, 2, 3, 8 and 12: one room, one lens position, and one thing that changes.
    `depth` picks what to draw: a is the wall and the bench, b the counter and who is at it, c the files and the patient. */
export function Reception({ shot, motion, scope, actor, behind, depth = "abc" }: { shot: Film530Shot; motion: Film530Motion; scope: string; actor?: ReactNode; behind?: ReactNode; depth?: string }) {
  const { film, reduced, idle } = motion;
  const after = shot === "12b", alarm = shot === "02";
  // The room of shot 8 is the last frame of shot 1, held in silence.
  const time = after ? motion.time - 63 : Math.min(motion.time, shot === "01" ? 3.98 : 20);
  const still = reduced || (shot === "01" && motion.time > 12);
  const life = still ? 0 : film + idle;
  const breath = (rate: number, offset: number) => still ? 0 : Math.sin(life * rate + offset) * 1.3;

  // Time.
  const minutes = storyMinutes530(shot, motion.time, reduced);
  const running = shot === "03";
  const since = alarm ? motion.time - strike530 : time - strike530;
  const kick = reduced || running || since < 0 ? 0 : Math.exp(-since * 11) * Math.sin(since * 46) * .5;
  const seconds = running ? -1 : still ? 0 : (tick530(60 + since) % 60) * 6;
  const hands = receptionClock(Math.floor(minutes / 60) % 12, minutes % 60 + kick, seconds, running && !reduced && minutes > 541 ? Math.min(4, Math.floor((1050 - minutes) / 2.9)) : 0);

  // The bench: nobody looks until it goes wrong.
  const notice = (i: number) => alarm ? reduced ? 1 : ease530((time - 4.45 - i * .16) / .3) : shot === "03" ? 1 : 0;
  const crowd = [0, 1, 2].map((i) => waiter(i, notice(i), still ? 0 : blink((life + i * 1.3) % 3.7, [2.1])));

  // Behind the counter.
  const found = reduced ? 1 : ease530((time - (after ? .32 : .72)) / .22);
  const herVoice = speech(motion, "الاستقبال"), hisVoice = speech(motion, "المريض"), nurseVoice = speech(motion, "الممرضة"), bossVoice = speech(motion, "المدير");
  const page = shot === "01" && !still ? between530(time, .06, .5) : 0;
  const her = after ? receptionist({ turn: mix(-.1, -.45, found), look: [mix(-.1, -1, found), mix(.75, 0, found)], lids: Math.max(.35 * (1 - found), blink(time, [1.7, 3.3])), brow: "up", ...mouth(herVoice, found > .5 ? "smile" : "soft") })
    : shot === "01" ? receptionist({ turn: mix(mix(.12, -.12, page), -.4, found), look: [mix(mix(.5, -.5, page), -1, found), mix(1, .05, found)], lids: Math.max(.55 * (1 - found), blink(time, [.68, 2.5])), brow: found > .4 ? "worry" : "flat", ...mouth(herVoice, "sad") })
      : receptionist({ ...glance(running || reduced ? 12 : time, asked), brow: "worry", mouth: "sad", lids: blink(time, [4.4, 6.02, 7.58, 8.95, 10.1]) });

  // The page goes over with her hand, and the hand comes back alone.
  const turning = Math.sin(page * Math.PI), side = -Math.cos(page * Math.PI);
  const landed = page >= 1 ? 1 - ease530((time - .5) / .3) : 0;
  const onPage = [905 + 101 * side, 396 - 57 * turning];
  const lead = page > 0 && page < 1 ? Math.min(1, page * 5) : landed;
  const left = page > 0 && page < 1 ? [mix(846, onPage[0], lead), mix(414, onPage[1], lead)] : [mix(846, 1000, landed), mix(414, 402, landed)];
  // "Come in": the only new gesture in the room.
  const welcome = reduced ? 1 : ease530((time - 1.5) / .4) * (1 - ease530((time - 3.1) / .5));
  const wrist = [mix(822, 772, welcome), mix(424, 356, welcome)];

  // In front of it.
  const slap = alarm && !reduced ? Math.sin(between530(time, 4.5, 4.86) * Math.PI) * 26 : 0;
  const nod = after && !reduced ? Math.sin(between530(time, 2.45, 2.95) * Math.PI) * 7 : 0;
  const glad = after && time > 1;
  const his = after
    ? patient({ ...mouth(0, glad ? "smile" : "flat"), brow: "up", tilt: nod, lids: blink(time, [1.05, 3.6]), arms: ["M-78 50C-92 120-84 160-78 196", "M78 50C96 120 92 160 88 196"], hands: [[-78, 210, 180], [88, 210, 180]] })
    : patient({ ...mouth(hisVoice, alarm || running ? "sad" : "flat"), brow: alarm || (shot === "01" && time > 3) || running ? "worry" : "up", tilt: alarm ? -4 * ease530((time - 4.45) / .2) * (1 - ease530((time - 6.4) / .3)) : 0, lids: blink(time, [1.9, 4.42, 7.3]),
      arms: ["M-78 50C-92 120-84 160-78 196", `M78 50C100 ${100 - slap * .4} 120 ${110 - slap} 150 ${74 - slap}`], hands: [[...cuff[0]], [cuff[1][0], cuff[1][1] - slap, cuff[1][2]]] });

  // Two more questions arrive from the back, one after the other: a nurse with an empty box, then the manager.
  const arrive = (from: number, to: number) => !alarm ? Number(running) : reduced ? 1 : ease530((time - from) / (to - from));
  const pace = (walk: number, steps: number, height: number) => walk > 0 && walk < 1 ? Math.abs(Math.sin(walk * Math.PI * steps)) * height : 0;
  const come = arrive(4.6, 5.9), walk = arrive(5.6, 7.45), here = ease530((come - .88) / .12), stops = ease530((walk - .9) / .1);
  const helper = come > 0 ? nurse(mix(1360, 752, come), 326 - pace(come, 6, 6), .64, { ...glance(running || reduced ? 12 : time, [[0, mix(-.6, .4, here), mix(-1, 1, here), 0], [7.6, -.3, -1, -.1], [8.5, .4, 1, 0]]), brow: "worry", ...mouth(nurseVoice, "sad"), lids: blink(time, [5.98, 7.62, 9.6]), tilt: come < 1 ? -4 : 0 },
    alarm && !reduced ? ease530((time - 5.95) / .22) * (1 - ease530((time - 7.3) / .4)) : 0) : "";
  const boss = walk > 0 ? manager(mix(1360, 590, walk), 331 - pace(walk, 7, 5), .64, { turn: mix(-.6, .4, stops), look: [mix(-1, 1, stops), .1], brow: "up", ...mouth(bossVoice, "flat"), lids: blink(time, [7.5, 9.3]), tilt: walk < 1 ? -3 : 0 }) : "";

  const ringAge = time - 4.3, beat = (ringAge + idle) % 1.5;
  // The phone stops with everybody else, so his question is asked in silence.
  const loud = alarm && !still && ringAge > 0 && time < 8.85 && beat < 1;
  const shake = loud ? Math.sin((ringAge + idle) * Math.PI * 18) * 1.6 : 0;
  const drawn = alarm ? reduced ? 1 : between530(time, 8.6, 9.3) : Number(running);

  return (
    <>
      {depth.includes("a") && <>
        <BoardArt markup={fixed.room} scope={scope} />
        <BoardArt markup={hands} scope={scope} />
        <g transform={`translate(0 ${breath(1.9, 0)})`}><BoardArt markup={crowd.join("")} scope={scope} /></g>
        <BoardArt markup={fixed.bench} scope={scope} />
      </>}
      {behind}
      {depth.includes("b") && <>
        {boss && <BoardArt markup={boss} scope={scope} />}
        {helper && <BoardArt markup={helper} scope={scope} />}
        <g transform={`translate(0 ${breath(2.1, 2)})`}><BoardArt markup={her} scope={scope} /></g>
        <BoardArt markup={fixed.counter} scope={scope} />
        {!after && <BoardArt markup={fixed.notes} scope={scope} />}
        <g transform={shake ? `translate(${shake} 0)` : undefined}><BoardArt markup={loud ? fixed.ringing : fixed.quiet} scope={scope} /></g>
        <BoardArt markup={after ? fixed.screen : receptionBook(page)} scope={scope} />
        {after ? welcome > 0 && <BoardArt markup={sleeve(`M838 420C${mix(830, 800, welcome)} ${mix(426, 400, welcome)} ${mix(826, 780, welcome)} ${mix(426, 382, welcome)} ${wrist[0]} ${wrist[1]}`) + browHand(wrist[0] - 4, wrist[1] - 18, -30, 1.05)} scope={scope} />
          : <BoardArt markup={browHand(left[0], left[1], mix(40, 20, lead)) + browHand(966, 414, -40)} scope={scope} />}
        {drawn > 0 && <BoardArt markup={missing(drawn)} scope={scope} />}
      </>}
      {actor}
      {depth.includes("c") && <>
        <BoardArt markup={fixed.files} scope={scope} />
        <g transform={`translate(0 ${breath(2.3, 4)})`}><BoardArt markup={his} scope={scope} /></g>
      </>}
    </>
  );
}
