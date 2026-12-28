// Pixel, jointed. Head, torso, gloves and shoes are cut from his approved drawings
// (public/images/idea-os/pixel-rig.webp); sleeves and trousers are inked between them,
// so every frame is a new drawing instead of a jump between stills.
// Rig space is one source pixel per unit, facing right, with the origin on the floor between his feet.

type Vec = readonly [number, number];
type PartName = keyof typeof parts;
export type HandKind = "open" | "wave" | "relax" | "reach" | "fist";
export type HeadKind = "head" | "worry" | "gasp";

// x, y, w, h in the sheet, then the joint, the drawing's scale and the way it points.
const parts = {
  head: { x: 0, y: 0, w: 147, h: 142, px: 99, py: 139, s: 1, a: 0, ox: 104, oy: 10 },
  worry: { x: 149, y: 0, w: 108, h: 122, px: 45, py: 118, s: 1.35, a: 0, ox: 93, oy: 6 },
  gasp: { x: 0, y: 144, w: 118, h: 107, px: 87, py: 103, s: 1.35, a: 0, ox: 49, oy: 15 },
  torso: { x: 259, y: 0, w: 115, h: 115, px: 57, py: 104, s: 1, a: 0, ox: 146, oy: 141 },
  open: { x: 215, y: 144, w: 85, h: 89, px: 71, py: 32, s: 1, a: 151, ox: 57, oy: 175 },
  wave: { x: 120, y: 144, w: 93, h: 97, px: 27, py: 79, s: 1, a: -57, ox: 243, oy: 42 },
  relax: { x: 0, y: 253, w: 49, h: 52, px: 28, py: 10, s: 1.3, a: 98, ox: 36, oy: 140 },
  reach: { x: 96, y: 253, w: 61, h: 38, px: 11, py: 20, s: 1.35, a: -6, ox: 159, oy: 154 },
  fist: { x: 51, y: 253, w: 43, h: 46, px: 12, py: 32, s: 1.4, a: -35, ox: 145, oy: 89 },
  shoe: { x: 302, y: 144, w: 97, h: 60, px: 28, py: 13, s: 1, a: 0, ox: 184, oy: 287 },
};
export const rigSheet = { width: 420, height: 305 };

export type RigHand = {
  x: number; y: number; kind: HandKind; a?: number; mirror?: boolean;
  /** Drawn over him. `false` puts his near arm behind his head. */ front?: boolean;
  /** Which way the elbow points. Between 1 and -1 the arm is turning over. */ bend?: number;
  /** Placed from its own shoulder, not from the resting hand of the first drawings. */ swung?: boolean;
};
export type RigFoot = { x: number; y: number; a: number; dir: 1 | -1 };
export type RigPose = {
  /** Floor position, size and facing in the scene. */
  x: number; y: number; s: number; /** Faces right at 1 and left at -1. In between he is turning. */ face: number;
  /** Whole-body turn around the hands or feet, in degrees. */
  spin: number; pivot: Vec;
  hip: Vec; lean: number; stretch: number;
  head: HeadKind; nod: Vec; tilt: number;
  gaze: Vec; lids: number; brow: number; frown: number; talk: number; smile: number;
  near: RigHand; far: RigHand;
  back: RigFoot; front: RigFoot;
  shadow: number;
  /** The blank slip resting on his head, and how far the air lifts it. */
  slip?: number;
};

export const rest: RigPose = {
  x: 0, y: 0, s: 1, face: 1, spin: 0, pivot: [0, 0],
  hip: [0, -9], lean: 0, stretch: 1,
  head: "head", nod: [0, 0], tilt: 0, gaze: [0, 0], lids: 0, brow: 0, frown: 0, talk: 0, smile: 0,
  near: { x: -60, y: -106, kind: "relax" }, far: { x: 56, y: -108, kind: "relax", mirror: true },
  back: { x: -30, y: 0, a: 0, dir: -1 }, front: { x: 26, y: 0, a: 0, dir: 1 },
  shadow: 1,
};

export type RigLayer =
  | { key: string; kind: "part"; part: PartName; transform: string }
  | { key: string; kind: "path"; d: string; fill?: string; stroke?: string; width?: number; opacity?: number; clip?: string }
  | { key: string; kind: "group"; transform: string; children: RigLayer[]; clip?: string; clipPath?: string };

const INK = "#1b0f0b", SUIT = "#382729", RIM = "#7d5750", SKIN = "#f3985a", LID = "#e58a50", CREAM = "#fbeccb";
const r = (value: number) => Math.round(value * 100) / 100;
const rad = Math.PI / 180;
const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]];
function turn([x, y]: Vec, degrees: number): Vec {
  const c = Math.cos(degrees * rad), s = Math.sin(degrees * rad);
  return [x * c - y * s, x * s + y * c];
}
export const partBox = (name: PartName) => parts[name];

function joint(from: Vec, to: Vec, upper: number, lower: number, bend: number): Vec {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const reach = Math.max(1, Math.hypot(dx, dy));
  const span = Math.min(reach, upper + lower - .5);
  const along = (upper * upper - lower * lower + span * span) / (2 * span);
  const out = Math.sqrt(Math.max(0, upper * upper - along * along));
  const k = along / span;
  return [from[0] + dx * k - dy / reach * out * bend, from[1] + dy * k + dx / reach * out * bend];
}

// A tapered sleeve or trouser leg that bends as one curve through its joint.
function tube(key: string, from: Vec, mid: Vec, to: Vec, start: number, end: number, lit: 1 | -1): RigLayer[] {
  const control: Vec = [2 * mid[0] - (from[0] + to[0]) / 2, 2 * mid[1] - (from[1] + to[1]) / 2];
  const left: string[] = [], right: string[] = [], rim: string[] = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, u = 1 - t;
    const x = u * u * from[0] + 2 * u * t * control[0] + t * t * to[0];
    const y = u * u * from[1] + 2 * u * t * control[1] + t * t * to[1];
    const dx = 2 * u * (control[0] - from[0]) + 2 * t * (to[0] - control[0]);
    const dy = 2 * u * (control[1] - from[1]) + 2 * t * (to[1] - control[1]);
    const length = Math.max(.01, Math.hypot(dx, dy)), nx = -dy / length, ny = dx / length;
    const half = (start + (end - start) * t) / 2;
    left.push(`${r(x + nx * half)} ${r(y + ny * half)}`);
    right.unshift(`${r(x - nx * half)} ${r(y - ny * half)}`);
    if (i > 1 && i < steps) rim.push(`${r(x + nx * (half - 4.6) * lit)} ${r(y + ny * (half - 4.6) * lit)}`);
  }
  const cap = r(start / 2);
  return [
    { key: `${key}-body`, kind: "path", d: `M${left.join("L")}L${right.join("L")}A${cap} ${cap} 0 0 0 ${left[0]}Z`, fill: SUIT, stroke: INK, width: 4 },
    { key: `${key}-rim`, kind: "path", d: `M${rim.join("L")}`, stroke: RIM, width: 2.3 },
  ];
}

function place(name: PartName, at: Vec, angle: number, mirror = false, scale = 1) {
  const part = parts[name];
  const s = part.s * scale;
  return `translate(${r(at[0])} ${r(at[1])}) rotate(${r(angle)}) scale(${r(mirror ? -s : s)} ${r(s)}) translate(${-part.px} ${-part.py})`;
}

function arm(key: string, shoulder: Vec, hand: RigHand, defaultBend: 1 | -1): RigLayer[] {
  const wrist: Vec = [hand.x, hand.y];
  const elbow = joint(shoulder, wrist, 37, 35, hand.bend ?? defaultBend);
  const angle = hand.a ?? Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]) / rad;
  const native = parts[hand.kind].a;
  const mirror = hand.mirror ?? Math.cos(angle * rad) * Math.cos(native * rad) < 0;
  // A stretched sleeve gets thinner, as it does in his own hanging drawing.
  const thin = Math.max(.8, Math.min(1, 80 / Math.hypot(wrist[0] - shoulder[0], wrist[1] - shoulder[1])));
  return [
    ...tube(key, shoulder, elbow, wrist, 34 * thin, 29 * thin, key === "near" ? 1 : -1),
    { key: `${key}-hand`, kind: "part", part: hand.kind, transform: place(hand.kind, wrist, mirror ? angle - (180 - native) : angle - native, mirror) },
  ];
}

const ankle = 42;
function leg(key: string, hip: Vec, foot: RigFoot): RigLayer[] {
  // The shoe turns around the ankle, and the ankle rises with the heel.
  const top: Vec = [foot.x, foot.y - ankle];
  const knee = joint(hip, top, 37, 37, foot.dir === 1 ? -1 : 1);
  return [
    { key: `${key}-shoe`, kind: "part", part: "shoe", transform: place("shoe", top, foot.a, foot.dir === -1) },
    ...tube(key, hip, knee, add(top, turn([0, 3], foot.a * .5)), 39, 31, foot.dir === 1 ? -1 : 1),
  ];
}

const eyes = {
  head: [
    { shape: "M165 75c7-7 18-2 24 7 6 8 7 18 0 23-6 4-16 3-23-3-8-6-11-21-1-27Z", at: [178, 90], pupil: [7.8, 11.2], move: [7, 7], top: 70, height: 38 },
    { shape: "M206 66c5-6 12-1 17 7 5 9 6 17-1 21-1-5-6-6-15-5-4-5-5-17-1-23Z", at: [214, 80], pupil: [6.4, 10], move: [5, 6], top: 61, height: 34 },
  ],
  worry: [
    { shape: "M117 59.6C123 60 126.4 66 126.2 73C126 80 122.4 86 117 86.2C111 86 107 80 107 73C107 66 111 60 117 59.6Z", at: [116.6, 72.6], pupil: [4, 7.4], move: [6, 6], top: 58, height: 29 },
    { shape: "M146 65.4C153 65.8 157.4 72 157.2 79.4C157 87 152.6 93 146 93.4C139 93 134 87 133.8 79.4C133.8 72 139 65.8 146 65.4Z", at: [145.4, 79.4], pupil: [4.6, 7.8], move: [7.6, 6.4], top: 64, height: 31 },
  ],
} as const;
const brows = [
  "M151 76c-3-8 1-17 6-21 6-4 11-2 18 5-7-3-12-2-16 2-4 4-6 9-8 14Z",
  "M201 57c1-8 4-14 8-14 3 0 6 4 8 10-4-4-7-5-9-4-3 2-5 4-7 8Z",
] as const;

function face(pose: RigPose): RigLayer[] {
  if (pose.head === "gasp") return [];
  const out: RigLayer[] = [];
  for (const [index, eye] of eyes[pose.head].entries()) {
    const forward = pose.head === "worry" ? -1 : 1;
    const [ex, ey] = [eye.at[0] + pose.gaze[0] * eye.move[0] * forward, eye.at[1] + pose.gaze[1] * eye.move[1]];
    const [px, py] = eye.pupil;
    const lid = eye.top + eye.height * pose.lids;
    const children: RigLayer[] = [
      { key: "white", kind: "path", d: eye.shape, fill: CREAM },
      { key: "pupil", kind: "path", d: `M${r(ex - px)} ${r(ey)}a${px} ${py} -12 1 0 ${px * 2} 0a${px} ${py} -12 1 0 ${-px * 2} 0Z`, fill: "#25140c" },
      { key: "light", kind: "path", d: `M${r(ex + px * .1)} ${r(ey - py * .5)}a${r(px * .42)} ${r(py * .3)} 0 1 0 ${r(px * .84)} 0a${r(px * .42)} ${r(py * .3)} 0 1 0 ${r(-px * .84)} 0Z`, fill: "#fffaf0" },
    ];
    if (pose.lids > .02) children.push({ key: "lid", kind: "path", d: `M${eye.at[0] - 24} ${eye.top - 8}H${eye.at[0] + 24}V${r(lid - 2)}Q${eye.at[0]} ${r(lid + 5)} ${eye.at[0] - 24} ${r(lid)}Z`, fill: LID, stroke: INK, width: 2.4 });
    out.push({ key: `eye-${index}`, kind: "group", transform: "", clip: `${pose.head}-${index}`, clipPath: eye.shape, children });
  }
  if (pose.head === "head") {
    const turnBrow = [-pose.frown * 16, pose.frown * 14], pivots = [[163, 62], [209, 50]];
    if (pose.brow || pose.frown) brows.forEach((d, index) => {
      out.push({ key: `brow-skin-${index}`, kind: "path", d, fill: SKIN, stroke: SKIN, width: 4.5 });
      out.push({ key: `brow-${index}`, kind: "group", transform: `translate(0 ${r(-pose.brow * 5 + pose.frown * 3)}) rotate(${r(-turnBrow[index])} ${pivots[index][0]} ${pivots[index][1]})`,
        children: [{ key: "ink", kind: "path", d, fill: "#26130a" }] });
    });
    if (pose.smile < 1) {
      out.push({ key: "mouth-skin", kind: "path", d: "M179 115Q203 113 229 105Q232 104 230 110Q225 121 214 125Q199 130 186 123Q181 120 179 117Z", fill: "#ee9155", stroke: "#ee9155", width: 2.4 });
      const open = pose.talk * 15;
      out.push(open > .6
        ? { key: "mouth", kind: "path", d: `M190 117.5Q205 118 220 112.5Q${r(219)} ${r(114 + open)} ${r(206)} ${r(117 + open)}Q194 ${r(118 + open)} 190 117.5Z`, fill: "#42180f", stroke: INK, width: 2.4 }
        : { key: "mouth", kind: "path", d: `M189 118Q206 ${r(119 + pose.smile * 4 - pose.frown * 5)} 222 ${r(112.5 + pose.frown * 1.5)}`, stroke: INK, width: 3 });
      if (open > 5) out.push({ key: "teeth", kind: "path", d: "M193 118.6Q206 119 217.5 114.6Q214 119.5 206 120.6Q197 121.5 193 118.6Z", fill: "#fff3ce" });
    }
  } else {
    // The small worried mouth: closed between words, a short oval on them.
    out.push({ key: "mouth-skin", kind: "path", d: "M113 104a6.4 6.6 0 1 0 12.8 0a6.4 6.6 0 1 0-12.8 0Z", fill: "#f0945a" });
    const open = pose.talk;
    out.push(open > .08
      ? { key: "mouth", kind: "path", d: `M${r(119.4 - 4 - open)} 104a${r(4 + open)} ${r(1.2 + open * 4.4)} 0 1 0 ${r(8 + open * 2)} 0a${r(4 + open)} ${r(1.2 + open * 4.4)} 0 1 0 ${r(-8 - open * 2)} 0Z`, fill: "#42180f", stroke: INK, width: 1.7 }
      : { key: "mouth", kind: "path", d: "M114.6 104.4Q119.6 102.4 124.6 105.2", stroke: INK, width: 2.3 });
  }
  return out;
}

// The sheet lies over the crown of his head; only its loose corner moves.
function slipOnHead(lift: number): RigLayer[] {
  const x = 74 + lift * 6, y = -146 - lift * 30;
  return [
    { key: "slip-shade", kind: "path", d: "M-92-84Q-26-116 46-98L44-86Q-26-100-88-72Z", fill: "#6d3a22", opacity: .32 },
    { key: "slip", kind: "path", d: `M-104-92Q-96-140-66-166Q0-190 ${r(x - 24)} ${r(y - 20)}L${r(x)} ${r(y + 6)}Q${r(x - 14)} ${r(y + 24 + lift * 8)} 54-96Q-20-122-104-92Z`, fill: "#fff6da", stroke: INK, width: 4 },
    { key: "slip-fold", kind: "path", d: `M${r(x - 24)} ${r(y - 20)}L${r(x - 25)} ${r(y + 5)}L${r(x)} ${r(y + 6)}Z`, fill: "#eccd97", stroke: INK, width: 3.4 },
  ];
}

export function rigTransform(pose: RigPose) {
  return `translate(${r(pose.x)} ${r(pose.y)}) scale(${r(pose.s * pose.face)} ${r(pose.s)})`;
}

/** Turns a point in the scene into rig space, so a hand can land on a real object. */
export function toRig(pose: Pick<RigPose, "x" | "y" | "s" | "face">, x: number, y: number): Vec {
  return [(x - pose.x) / (pose.s * pose.face), (y - pose.y) / pose.s];
}

export function rigLayers(pose: RigPose): RigLayer[] {
  const pelvis: Vec = [pose.hip[0], -98 + pose.hip[1]];
  const onTorso = (at: Vec): Vec => add(pelvis, turn([at[0], at[1] * pose.stretch], pose.lean));
  const neck = add(onTorso([-3, -80]), pose.nod);
  const tilt = pose.lean * .35 + pose.tilt;
  // The worried drawing looks the other way, so it is mirrored to keep his body facing.
  const size = parts[pose.head].s;
  const headAt = `translate(${r(neck[0])} ${r(neck[1])}) rotate(${r(tilt)}) scale(${pose.head === "worry" ? -size : size} ${size})`;
  const box = parts[pose.head];
  const head: RigLayer = { key: `head-${pose.head}`, kind: "group", transform: headAt, children: [
    { key: "drawing", kind: "part", part: pose.head, transform: `translate(${-box.px} ${-box.py})` },
    { key: "face", kind: "group", transform: `translate(${-box.px - box.ox} ${-box.py - box.oy})`, children: face(pose) },
    ...(pose.slip === undefined ? [] : slipOnHead(pose.slip)),
  ] };
  const near = arm("near", onTorso([-40, -62]), pose.near, 1);
  const far = arm("far", onTorso([30, -68]), pose.far, -1);
  const body: RigLayer[] = [
    ...(pose.far.front ? [] : far),
    ...leg("front", add(pelvis, turn([21, 2], pose.lean * .4)), pose.front),
    ...leg("back", add(pelvis, turn([-20, 2], pose.lean * .4)), pose.back),
    { key: "torso", kind: "part", part: "torso", transform: `translate(${r(pelvis[0])} ${r(pelvis[1])}) rotate(${r(pose.lean)}) scale(${r(2 - pose.stretch)} ${r(pose.stretch)}) translate(${-parts.torso.px} ${-parts.torso.py})` },
    ...(pose.far.front ? far : []),
    head,
    ...near,
  ];
  return [
    ...(pose.shadow > 0 ? [{ key: "shadow", kind: "path", d: "M-86 2a86 11 0 1 0 172 0a86 11 0 1 0-172 0Z", fill: "#1d0f24", opacity: r(.34 * pose.shadow) } satisfies RigLayer] : []),
    { key: "body", kind: "group", transform: pose.spin ? `rotate(${r(pose.spin)} ${r(pose.pivot[0])} ${r(pose.pivot[1])})` : "", children: body },
  ];
}
