import type { Pose } from "./PixelCharacter";
import type { MouthFrame, MouthShape } from "./pixel-mouth";

export const FILM_DURATION = 80;

type FilmBeat = { at: number; dialogue: string; pose: Pose; stillAt?: number };

export const filmDraftBeats: readonly FilmBeat[] = [
  { at: 0, pose: "leap", dialogue: "استنّى! دي ورقة حجز… وفيه حد مستنّي رد." },
  { at: 5, pose: "balance", dialogue: "محدش شافني… تعالى نمشي وراها." },
  { at: 8, pose: "watch", dialogue: "تليفون بيرنّ، ورسايل ورا بعض. مين استلم الطلب ده؟" },
  { at: 15, pose: "climb", dialogue: "من الاستقبال للمكتب… ومن المكتب للدرج." },
  { at: 21, pose: "think", dialogue: "طب ولو ضاعت؟" },
  { at: 24, pose: "talk", dialogue: "أنا بيكسل. وهشام بيعمل تحول رقمي… يعني ولا طلب يتوه." },
  { at: 29, pose: "magic", stillAt: 35.4, dialogue: "بعد التغيير، المريض يحجز من موبايله، والطلب ليه حالة واضحة." },
  { at: 36, pose: "walk", dialogue: "أول ما يوصل، نعرف مين يستلمه." },
  { at: 39, pose: "watch", stillAt: 43.9, dialogue: "الاستقبال يشوف الطلب ويأكد الميعاد، وصاحبه يشوف التأكيد على موبايله." },
  { at: 46, pose: "watch", stillAt: 47.75, dialogue: "ولو اتغيّر الميعاد، التحديث يوصل للي يخصّه." },
  { at: 50, pose: "sit", stillAt: 55.6, dialogue: "ومن موبايلك تعرف إيه خلص، وإيه مستنّي، وعند مين." },
  { at: 57, pose: "ladder", stillAt: 64.3, dialogue: "ومش للعيادات بس. مركز، معمل، شركة… على مقاس شغلك." },
  { at: 65, pose: "wave", dialogue: "في المركز الطبي، الحجز والتواصل ظاهرين من الموبايل." },
  { at: 69, pose: "oneEye", dialogue: "وفي كابر مصر، توعية صحية، وكل واحد يدخل على اللي يخصه." },
  { at: 74, pose: "talk", stillAt: 75.95, dialogue: "قولّي إيه أكتر حاجة بتتوه عندك… ونبدأ بيها." },
];

const mouthPhrases = [
  [8.2, 10.5], [11.05, 13.65],
  [21.25, 22.6], [24.2, 25.05], [25.4, 28.35],
  [39.3, 41.05], [41.4, 43.85], [44.15, 45.65],
  [46.15, 47.05], [47.55, 49.45],
  [50.2, 52.65], [53, 54.2], [54.45, 56.4],
  [65.2, 67.85], [70.85, 73.75],
  [74.25, 76.2], [76.45, 77.78],
] as const;

const mouthShapes: readonly MouthShape[] = ["closed", "half", "open", "bilabial", "spread", "half", "round", "closed"];

// Temporary visual rhythm for the silent draft. Every mouth shape is sampled
// from film time so a pause or seek also pauses or seeks the expression.
export function filmMouthAt(seconds: number): MouthFrame | undefined {
  const phrase = mouthPhrases.find(([start, end]) => seconds >= start && seconds < end);
  if (!phrase) return;
  const step = (seconds - phrase[0]) * 9;
  const index = Math.floor(step) % (mouthShapes.length - 1);
  const progress = step % 1;
  return { shape: mouthShapes[index], to: mouthShapes[index + 1], blend: progress * progress * (3 - 2 * progress) };
}

type Actor = readonly [centerX: number, centerY: number, width: number];
type Card = readonly [centerX: number, centerY: number, scale: number, rotation: number];

type FilmKeyframe = {
  at: number;
  pixel: Actor;
  card: Card;
};

// Travel between contacts. While carried, the card's position comes from Pixel's hand.
export const filmDraftKeyframes: readonly FilmKeyframe[] = [
  { at: 0, pixel: [880, 415, 245], card: [950, 560, .57, -12] },
  { at: 2, pixel: [965, 413, 240], card: [1027, 540, .6, 12] },
  { at: 4, pixel: [943, 452, 229], card: [1013, 566, .56, -7] },
  { at: 6, pixel: [930, 435, 207], card: [880, 538, .49, -20] },
  { at: 8, pixel: [891, 411, 185], card: [802, 517, .45, -9] },
  { at: 11, pixel: [805, 388, 200], card: [748, 490, .46, 8] },
  { at: 15, pixel: [748, 420, 211], card: [710, 535, .56, -14] },
  { at: 17, pixel: [755, 499, 212], card: [742, 566, .55, -2] },
  { at: 18.5, pixel: [682, 478, 213], card: [713, 519, .52, -9] },
  { at: 19.85, pixel: [667, 440, 225], card: [715, 553, .52, 0] },
  { at: 20.7, pixel: [690, 491, 243], card: [726, 625, .51, 3] },
  { at: 24, pixel: [689, 462, 258], card: [726, 625, .51, 3] },
  { at: 26.6, pixel: [687, 369, 255], card: [723, 544, .81, -9] },
  { at: 29, pixel: [685, 291, 227], card: [701, 484, 1.16, -7] },
  { at: 31, pixel: [670, 221, 215], card: [700, 456, 1.75, -3] },
  { at: 32.15, pixel: [685, 195, 207], card: [700, 443, 2.03, 0] },
  { at: 33.45, pixel: [692, 230, 205], card: [670, 465, .2, 0] },
  { at: 35.2, pixel: [654, 287, 212], card: [670, 465, .2, 0] },
  { at: 36, pixel: [607, 320, 206], card: [632, 481, .39, -5] },
  { at: 39, pixel: [515, 445, 212], card: [419, 641, .43, 1] },
  { at: 42, pixel: [484, 421, 223], card: [360, 660, .43, 0] },
  { at: 44, pixel: [528, 484, 215], card: [530, 652, .51, 7] },
  { at: 46, pixel: [532, 461, 213], card: [489, 585, .51, -11] },
  { at: 48, pixel: [536, 364, 221], card: [447, 479, .48, 6] },
  { at: 50, pixel: [580, 229, 238], card: [434, 368, .54, -5] },
  { at: 53, pixel: [664, 240, 218], card: [407, 370, .56, 0] },
  { at: 57, pixel: [629, 241, 205], card: [492, 382, .48, 3] },
  { at: 60, pixel: [692, 290, 188], card: [554, 347, .4, -6] },
  { at: 63, pixel: [774, 308, 192], card: [643, 352, .46, 5] },
  { at: 65, pixel: [912, 424, 212], card: [795, 385, .47, -3] },
  { at: 67, pixel: [945, 423, 224], card: [810, 402, .42, 5] },
  { at: 69, pixel: [1007, 410, 224], card: [896, 411, .46, -5] },
  { at: 72, pixel: [1090, 437, 228], card: [1225, 421, .49, 6] },
  { at: 74, pixel: [1002, 374, 240], card: [1160, 458, .62, -6] },
  { at: 76.8, pixel: [785, 317, 266], card: [927, 499, .74, -3] },
  { at: 79.2, pixel: [705, 320, 275], card: [864, 408, .66, 0] },
  { at: 80, pixel: [705, 320, 275], card: [864, 408, .66, 0] },
];
