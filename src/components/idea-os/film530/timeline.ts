export type Film530Shot = "01" | "02" | "03" | "04a" | "04b" | "04c" | "05a" | "05b" | "06" | "07" | "08a" | "08b" | "08c" | "08d" | "09"
  | "10a" | "10b" | "11a" | "11b" | "11c" | "12a" | "12b" | "12c" | "13" | "14";
export type Film530Format = "d" | "p";

// Where each shot is cut into the film, and the second of its own take it starts from.
// Everything else in the film, its sound included, is placed by shot and take, so a cut can move without touching them.
export const duration530 = 108.9;
const cuts: ReadonlyArray<readonly [at: number, shot: Film530Shot, take: number]> = [
  [0, "01", 0], [4, "02", 4], [11.2, "03", 9],
  [14.2, "04a", 0], [16.5, "04b", 2.3], [19, "04c", 0],
  [22.2, "05a", 5], [26.8, "05b", 9.6], [31.6, "06", 25], [36.2, "07", 29],
  [42.2, "01", 13], [42.7, "08a", 13.5], [44, "08b", 14.8], [48.35, "08c", 0], [50.65, "08d", 0], [53.05, "08b", 19],
  [55.75, "09", 43], [60.75, "10a", 21], [63.65, "10b", 23.9],
  [65.75, "11a", 26], [67.95, "11b", 28.2], [71.35, "11c", 0],
  [75.55, "12a", 33], [82.1, "12c", 0], [83.9, "12b", 63], [88.9, "13", 68], [94.9, "14", 74],
];
const exact = (value: number) => Math.round(value * 1e6) / 1e6;

/** The film second that shows this second of a shot's own take. */
export function film530At(shot: Film530Shot, take: number) {
  const index = cuts.findIndex(([at, name, from], i) => name === shot && take >= from && take <= exact(from + (cuts[i + 1]?.[0] ?? duration530) - at));
  const [at, , from] = cuts[index];
  return exact(at + take - from);
}

/** The parts of a shot's own take that are in the film. */
export const takes530 = (shot: Film530Shot) => cuts.flatMap(([at, name, from], i) => name === shot ? [[from, exact(from + (cuts[i + 1]?.[0] ?? duration530) - at)] as const] : []);

export const gates530 = [
  { at: film530At("05a", 9), label: "رد على التليفون" },
  { at: film530At("10a", 21.4), label: "اضغط مطوّل ورجّع الوقت" },
  { at: film530At("11a", 28), label: "أكّد الميعاد" },
];
// Turning time back plays until the slip is blank. The last paper waits for the viewer's own answer.
export const rewindEnd530 = film530At("10b", 25.4);
export const truth530 = film530At("01", 13);
export const works530 = film530At("12a", 33);
export const ending530 = film530At("14", 74);
/** The second of the last take at which the paper waits. */
export const choiceTake530 = 78.4;
export const choice530 = film530At("14", choiceTake530);

export type Film530Voice = "الاستقبال" | "المريض" | "المدير" | "الممرضة" | "متصلة" | "بيكسل";
const lines: ReadonlyArray<readonly [shot: Film530Shot, from: number, to: number, who: Film530Voice, line: string, unanswered?: string]> = [
  ["01", .9, 3.6, "الاستقبال", "اسم حضرتك مش في الدفتر."],
  ["02", 4.4, 5.9, "المريض", "أنا حاجز من الصبح!"],
  ["02", 5.95, 7.45, "الممرضة", "طلب المستلزمات اتمضى؟"],
  ["02", 7.5, 8.8, "المدير", "فاضل كام حالة؟"],
  ["02", 8.9, 10.9, "بيكسل", "كل ده راح فين؟"],
  ["03", 9.6, 11, "بيكسل", "تعالى نعرف."],
  ["04a", .2, 2.3, "بيكسل", "حجز الساعة تسعة، على ورقة."],
  ["04b", 2.3, 4.8, "بيكسل", "ومن ساعتها بيتصل يتأكد."],
  ["04c", .2, 3, "المريض", "مشغول برضه… هروح على ميعادي."],
  ["05a", 5.4, 7.6, "بيكسل", "إنت دلوقتي مكان الاستقبال."],
  ["05b", 10.1, 12, "متصلة", "نتيجة تحليل ابني طلعت؟"],
  ["05b", 12.1, 14.2, "الاستقبال", "ثانية واحدة، بدوّر عليها."],
  ["06", 25.5, 27.3, "المدير", "فاضل كام حالة النهارده؟"],
  ["06", 27.4, 29.3, "الاستقبال", "هعدّهم وأقول لحضرتك."],
  ["08a", 14.1, 14.8, "بيكسل", "أهي."],
  ["08b", 16.2, 17.7, "بيكسل", "وقعت وإنت بترد.", "وقعت والاستقبال بيرد."],
  ["08b", 17.7, 19.15, "بيكسل", "وأي حد مكانك كان هيرد.", "وأي حد مكانه كان هيرد."],
  ["08c", .35, 2.2, "بيكسل", "والنتيجة في ملف تاني."],
  ["08d", .4, 2.25, "بيكسل", "والطلب مستني إمضا."],
  ["08b", 19.2, 21.7, "بيكسل", "محدش غلط. الورق مابيعرفش ينادي."],
  ["09", 43.5, 45.1, "بيكسل", "ومش العيادة دي بس…"],
  ["09", 45.3, 47.4, "بيكسل", "كام ورقة واقعة دلوقتي؟"],
  ["10a", 22.3, 23.9, "بيكسل", "لو مسكناها، هتقع غيرها."],
  ["10b", 24, 25.6, "بيكسل", "نرجع للساعة تسعة."],
  ["11a", 26.3, 27.8, "بيكسل", "المرة دي… سجّله هنا."],
  ["11b", 28.9, 31.2, "بيكسل", "الكل عرف في نفس اللحظة."],
  ["11c", .8, 4, "بيكسل", "كل حاجة ليها رقم، وحالة، ومسؤول."],
  ["12a", 33.2, 34.15, "بيكسل", "نفس الزحمة…"],
  ["12a", 34.2, 36.05, "متصلة", "نتيجة تحليل ابني طلعت؟"],
  ["12a", 36.1, 38.05, "الاستقبال", "طلعت، وبعتّها لحضرتك."],
  ["12a", 38.15, 39.5, "بيكسل", "ومفيش حاجة وقعت."],
  ["12b", 63.7, 65.6, "الاستقبال", "اسم حضرتك موجود. اتفضل."],
  ["12b", 66, 67.9, "بيكسل", "كده بيبدأ التحول الرقمي."],
  ["13", 68.4, 69.9, "بيكسل", "العيادة دي مثال."],
  ["13", 70.1, 73.2, "بيكسل", "إنما دول شغل هشام، وشغالين دلوقتي."],
  ["14", 75, choiceTake530, "بيكسل", "إيه أكتر حاجة بتتوه عندك؟"],
  ["14", 79.6, 88, "بيكسل", "المرة دي الورقة هتوصل."],
];
export const captions530: ReadonlyArray<readonly [from: number, to: number, who: Film530Voice, line: string, unanswered?: string]> =
  lines.map(([shot, from, to, ...line]) => [film530At(shot, from), film530At(shot, to), ...line]);

export const unit530 = (value: number) => Math.max(0, Math.min(1, value));
export function ease530(value: number) {
  const t = unit530(value);
  return t * t * (3 - 2 * t);
}
export const between530 = (seconds: number, from: number, to: number) => unit530((seconds - from) / (to - from));

export function film530Caption(time: number, answered: boolean) {
  const line = captions530.find(([from, to]) => time >= from && time <= to);
  return line && { who: line[2], text: (!answered && line[4]) || line[3] };
}

// Shared contact clock: one sleeve moves one file, and the file takes the slip and the cup with it.
export function deskAction530(elapsed: number) {
  return {
    sleeve: ease530(elapsed / .5),
    file: ease530((elapsed - .5) / .2),
    paper: ease530((elapsed - .7) / .5),
    cup: ease530((elapsed - .62) / .3),
    spill: 1 - (1 - unit530((elapsed - .84) / 2.2)) ** 3,
  };
}

export function paperFall530(progress: number) {
  const p = unit530(progress);
  return { x: 855 + 103 * Math.sin(p * 2.27) + p * 72, y: 242 + p * (121 + p * 245), angle: -5 + 23 * Math.sin(p * Math.PI) - 3 * p };
}

export const strike530 = .6;
/** When each line lands on the one list, in shot 11. */
export const rows530 = [0, .4, .72] as const;
/** When he names each column of it: the number, the state, the owner. */
export const columns530 = [1.6, 2.12, 2.78] as const;

// Story minutes since midnight. Time visibly runs back twice: into the truth, then to nine.
export function storyMinutes530(shot: Film530Shot, seconds: number, reduced = false) {
  if (shot === "08b") return 1050 - 59 * (reduced ? 1 : ease530(between530(seconds, 14.8, 15.3)));
  if (shot === "04b") {
    const day = between530(seconds, 2.3, 4.8);
    return 540 + 450 * (reduced ? Math.floor(day * 4) / 4 : day);
  }
  if (shot === "04c") return 990;
  // Each line is entered at its own minute: nine, five past, ten past.
  if (shot === "11c") return 540 + 5 * (reduced ? 2 : rows530.filter((at) => seconds >= at).length - 1);
  if (shot === "10a") return 991 - 451 * (reduced ? Number(seconds >= 23) : ease530(between530(seconds, 21.4, 23.8)));
  // Half past five strikes on screen three times: it opens the story, closes the race, and comes back right.
  const strike = { "01": strike530, "07": 34.6, "12b": 63 + strike530 }[shot as string];
  if (strike) return reduced || seconds >= strike ? 1050 : 1049;
  if (shot === "03") {
    if (reduced) return 540;
    const u = between530(seconds, 10.4, 11.75);
    return 1050 - 9 * ease530(between530(seconds, 9.75, 10.4)) - 501 * u ** 2.2;
  }
  if (shot === "06" || shot === "12c") return 1049;
  if (shot === "02" || shot === "08a") return 1050;
  return ["05a", "05b", "08c", "08d", "09", "12a"].includes(shot) ? 991 : 540;
}

export function storyClock530(minutes: number) {
  const whole = Math.round(minutes), hour = Math.floor(whole / 60) % 12 || 12;
  return `${hour}:${String(whole % 60).padStart(2, "0")}`.replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}

/** Everything a drawing needs to know about one moment of a take. */
export function take530(shot: Film530Shot, time: number, film = time, progress = 0) {
  return {
    time,
    film,
    progress,
    ink: shot === "10b" ? 1 - between530(time, 24.2, 25.4)
      : shot === "11a" ? between530(time, 26.6, 27.6) : between530(time, .4, 1.7),
    desk: deskAction530(time - (shot === "08b" ? 15 : shot === "12a" ? 33.4 : 9.6)),
    rewind: 1 - between530(time, 21.4, 22.2),
    pickup: ease530(between530(time, 9, 9.6)),
    sun: shot === "04c" ? 1 : between530(time, 2.3, 4.8),
    down: ease530(between530(time, 13.5, 14.1)),
    swap: ease530(between530(time, 26, 26.4)),
    sync: ease530(between530(time, 28.2, 28.6)),
    idle: 0,
    reduced: false,
    answered: true,
    watched: true,
  };
}

export function film530Frame(seconds: number) {
  let index = 0;
  while (cuts[index + 1] && seconds >= cuts[index + 1][0]) index++;
  const [at, shot, take] = cuts[index];
  const time = Math.round((seconds - at + take) * 1e6) / 1e6;
  return { shot, motion: take530(shot, time, seconds, between530(seconds, at, cuts[index + 1]?.[0] ?? duration530)) };
}

export type Film530Motion = ReturnType<typeof take530>;

// With reduced motion each contact is a single step, never a slide.
export function deskContact530(motion: Film530Motion) {
  return motion.reduced ? {
    sleeve: Number(motion.desk.sleeve >= 1),
    file: Number(motion.desk.file >= 1),
    paper: Number(motion.desk.paper >= 1),
    cup: Number(motion.desk.cup >= 1),
    spill: Number(motion.desk.cup >= 1),
  } : motion.desk;
}

const fallStart = paperFall530(0);
export function sidePaper530(motion: Film530Motion, reversing: boolean) {
  const hold = reversing ? ease530(motion.rewind) : deskContact530(motion).paper;
  const progress = motion.reduced && reversing ? Number(motion.time < 22.2) : hold; // One still leaves the floor with him.
  const path = paperFall530(progress);
  const catchUp = reversing ? motion.reduced ? Number(motion.time >= 22.7) : ease530((motion.time - 22.2) / .5) : 0;
  return {
    x: path.x + (960 - fallStart.x) * catchUp,
    y: path.y + (250 - fallStart.y) * catchUp,
    angle: path.angle - 5 * catchUp,
    size: .78 + .3 * progress + .34 * catchUp,
  };
}

// The slip at nine o'clock, and the way Pixel drags it out of the frame once it is blank.
export function morningSlip530(motion: Film530Motion, nine: readonly number[], format: Film530Format, reverse: boolean) {
  const carry = reverse ? motion.reduced ? Number(motion.time >= 25.8) : ease530((motion.time - 25.4) / .6) : 0;
  return { x: nine[0] - (format === "d" ? 96 : 61) * carry, y: nine[1] + 35 * carry, angle: -4 - carry * 3, scale: nine[2], carry };
}
