import { buildings, lastPaper, roomAt } from "./board-rooms.mjs";
import { ease530, unit530, type Film530Format, type Film530Motion, type Film530Shot } from "./timeline";

/** Centre and width of what the lens sees, in the units of the set. */
export type Lens = readonly [x: number, y: number, width: number];

function move(time: number, keys: ReadonlyArray<readonly [time: number, lens: Lens]>): Lens {
  if (time <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [to, lens] = keys[i];
    if (time < to) {
      const [from, start] = keys[i - 1];
      const t = ease530((time - from) / (to - from));
      return [0, 1, 2].map((axis) => start[axis] + (lens[axis] - start[axis]) * t) as unknown as Lens;
    }
  }
  return keys[keys.length - 1][1];
}

// The same place always gets the same lens, so a repeated moment lands on the same frame.
const nine = { d: [628, 360, 1200], p: [360, 480, 690] } satisfies Record<Film530Format, Lens>;
const truthEnd = { d: [1082, 548, 740], p: [1086, 520, 520] } satisfies Record<Film530Format, Lens>;

/** The part of the desk set that fills the clinic's room: left, top, and its size on the building. */
export const clinicFrame = { x: 290, y: -2, k: .29 };

export function lens530(shot: Film530Shot, format: Film530Format, motion: Film530Motion): Lens {
  const d = format === "d";
  const full: Lens = d ? [640, 360, 1280] : [360, 480, 720];
  const front: Lens = d ? [640, 316, 1220] : [786, 392, 880];
  const near: Lens = d ? [742, 282, 990] : [830, 356, 712];
  const time = motion.reduced ? { "04a": 2.3, "04b": 5, "08a": 14.8, "10a": motion.time < 22.2 ? 21.4 : 23.9 }[shot as string] ?? motion.time : motion.time;
  switch (shot) {
    // One lens for the three visits to the counter. Only the second look ever comes closer.
    case "01":
    case "12b": return front;
    // Every question brings the counter one step closer. For his own question the lens stands still.
    case "02": return move(time, d
      ? [[4.42, front], [4.84, [672, 306, 1150]], [5.95, [672, 306, 1150]], [6.35, [708, 294, 1070]], [7.5, [708, 294, 1070]], [7.9, near]]
      : [[4.42, front], [4.84, [792, 386, 856]], [5.95, [792, 386, 856]], [6.35, [810, 372, 784]], [7.5, [810, 372, 784]], [7.9, near]]);
    case "03": return move(time, [[9, near], [9.55, d ? [640, 140, 366] : [640, 142, 178]]]);
    case "04a": return move(time, [[0, d ? [640, 360, 1290] : [360, 480, 740]], [2.3, nine[format]]]);
    case "10b":
    case "11a": return nine[format];
    case "04b": return move(time, [[2.3, d ? [640, 366, 1300] : [360, 440, 740]], [5, d ? [676, 352, 1200] : [370, 470, 670]]]);
    case "04c": return move(time, d ? [[0, [664, 390, 1230]], [3.2, [606, 394, 1310]]] : [[0, [366, 466, 672]], [3.2, [340, 474, 716]]]);
    case "05a":
    case "05b":
    case "12a": {
      // Counted from the hand reaching the phone, in both versions of the minute.
      const elapsed = motion.time - (shot === "12a" ? 33.4 : 9.6);
      if (motion.reduced) return d ? [630, 356, 1240] : [790, 300, 900];
      return move(elapsed, d
        ? [[-4.6, [640, 360, 1290]], [-.2, [628, 356, 1190]], [.72, [628, 356, 1190]], [2.6, [604, 344, 1146]]]
        : [[-4.6, [790, 312, 960]], [-.2, [792, 302, 905]], [.72, [792, 302, 905]], [2.6, [764, 268, 880]]]);
    }
    case "08a": return move(time, d
      ? [[13.86, [640, 372, 1240]], [14.5, [752, 552, 960]], [14.8, [756, 556, 940]]]
      : [[13.86, [800, 450, 760]], [14.5, [770, 566, 640]], [14.8, [772, 570, 628]]]);
    case "08b":
      if (motion.reduced) return time < 15.7 ? d ? [800, 156, 1180] : [872, 256, 820] : truthEnd[format];
      // It holds its breath, falls with the paper, then spends the whole confession coming closer.
      return move(time, d
        ? [[14.8, [812, 150, 1240]], [15.5, [800, 158, 1160]], [15.72, [800, 158, 1160]], [16.24, [1040, 530, 900]], [21, truthEnd.d]]
        : [[14.8, [874, 250, 850]], [15.5, [872, 256, 820]], [15.72, [872, 256, 820]], [16.24, [1068, 492, 630]], [21, truthEnd.p]]);
    // Found close, then the lens leaves, and how much stood in front of it can be seen.
    case "08c": return motion.reduced ? d ? [640, 372, 1290] : [714, 392, 660] : move(time ** .8, d ? [[0, [764, 272, 430]], [1.9, [640, 372, 1290]]] : [[0, [764, 292, 300]], [1.9, [714, 392, 660]]]);
    // Down here it follows the coffee instead.
    case "08d": return motion.reduced ? d ? [640, 392, 1230] : [730, 440, 700] : move(time, d ? [[-.3, [560, 372, 1290]], [2.6, [690, 408, 1090]]] : [[-.3, [520, 402, 830]], [2.1, [740, 446, 680]]]);
    case "10a": return move(time, d
      ? [[21.4, truthEnd.d], [22.6, [972, 262, 1120]], [23.9, [986, 258, 1060]]]
      : [[21.4, truthEnd.p], [22.6, [1000, 262, 660]], [23.9, [1006, 256, 630]]]);
    // Nothing moves up here but the second hand, both times.
    case "06":
    case "12c": return d ? [640, 318, 1180] : [640, 366, 860];
    case "09": {
      const [x, y] = roomAt(format, buildings[format].home), [cx, cy, width] = truthEnd[format];
      const from: Lens = [x + (cx - clinicFrame.x) * clinicFrame.k, y + (cy - clinicFrame.y) * clinicFrame.k, width * clinicFrame.k];
      const to: Lens = d ? [570, 268, 2360] : [380, 390, 1230];
      const away = ease530((time - 43.2) / 2.6) * (1 - ease530((time - 47.1) / .86));
      // The width grows by ratio, so the room leaves us at a constant pace.
      const span = from[2] * (to[2] / from[2]) ** away, t = (span - from[2]) / (to[2] - from[2]);
      return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, span];
    }
    case "13": {
      if (motion.reduced) return full;
      const into = ease530((time - 73.05) / .95);
      // While the bars are closed the lens sits lower, so his feet are seen pushing.
      const low = (d ? 40 : 54) * (1 - openFrame530(shot, motion));
      return [640 - (d ? 0 : 280), (d ? 360 : 480) + low - 20 * into, (d ? 1280 : 720) * (1 - .35 * into)];
    }
    case "14": {
      const [x, y, size] = lastPaper[format];
      return motion.reduced ? full : move(time, [[74.05, [x, y, 128 * size * (d ? 1 : .5)]], [75.35, full]]);
    }
    default: return full;
  }
}

// The picture is narrow while everyone lives in a separate time. Turning time back opens it.
export function openFrame530(shot: Film530Shot, motion: Film530Motion) {
  if (shot === "10a") return motion.reduced ? 1 : ease530((motion.time - 21.4) / 1.1);
  // The door does it again: outside the story there are no bars and no clock.
  if (shot === "13") return motion.reduced ? 1 : ease530((motion.time - 69) / .9);
  return ["10b", "11a", "11b", "11c", "14"].includes(shot) ? 1 : 0;
}

/** 0 is dusk, 1 is morning. The light runs backwards with the clock. */
export const daylight530 = (shot: Film530Shot, minutes: number) => shot === "10a" ? unit530((991 - minutes) / 451) : shot === "03" ? unit530((1041 - minutes) / 501) : 0;
