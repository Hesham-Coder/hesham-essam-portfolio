// From a pose to a body. The pose says where he wants to be. This says how something with weight gets there:
// a joint never snaps straight, a shoulder goes with a long reach, a sole stays on the floor,
// and the head, the tie and the jacket arrive after him.
import type { RigFoot, RigHand, RigPose } from "./rig";

export type Vec = [x: number, y: number];
const R = Math.PI / 180;
export const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
export const smoother = (from: number, to: number, at: number) => {
  const t = clamp((at - from) / (to - from), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export function rot(x: number, y: number, degrees: number): Vec {
  const c = Math.cos(degrees * R), s = Math.sin(degrees * R);
  return [x * c - y * s, x * s + y * c];
}

/** One face: the mouth's width, corners, place and wave, the two brows, the lids, the eyes. */
export type Face = {
  w: number; c: number; v: number; wave: number; raise0: number; raise1: number; turn0: number; turn1: number;
  slant: number; pupil: number; round: number; open: number; lids: number;
};
const plain: Face = { w: 15, c: 2.2, v: 1.6, wave: 0, raise0: 0, raise1: 0, turn0: 0, turn1: 0, slant: 0, pupil: 1, round: 0, open: 9, lids: 0 };
const face = (change: Partial<Face>): Face => ({ ...plain, ...change });
export const faces = {
  plain,
  seek: face({ c: -.4, w: 13, raise0: -1.6, raise1: -1.4, turn0: 9, turn1: -8, slant: -.1 }),
  found: face({ c: 3.6, w: 15.5, raise0: 4.2, raise1: 3.6, turn0: -5, turn1: 6 }),
  fond: face({ c: 4.6, w: 17, raise0: 3, raise1: 2.6, turn0: -5, turn1: 6, slant: .1 }),
  watch: face({ c: .4, w: 13, raise0: 2, raise1: 2, turn0: -5, turn1: 5 }),
  gasp: face({ turn0: -9, turn1: 10, raise0: 7, raise1: 6.4, lids: -.12, w: 9.6, c: -.6, v: 5.4, pupil: .74, round: 1, open: 0 }),
  worry: face({ turn0: -15, turn1: 17, raise0: 3.4, raise1: 3.2, slant: .26, w: 10.5, c: -3.2, v: 3, wave: -.6, open: 7.5 }),
  hurt: face({ turn0: -11, turn1: 12, raise0: .6, raise1: .8, slant: .24, lids: .1, w: 11, c: -2.6, v: 2.6, open: 7 }),
  kind: face({ turn0: -13, turn1: 14, raise0: 3.4, raise1: 3.2, slant: .2, w: 11.5, c: -.5, v: 2.4, open: 8 }),
  read: face({ turn0: 5, turn1: -3, raise0: -.4, raise1: 1.6, w: 12, c: -1, v: 2.2, open: 7 }),
  rueful: face({ turn0: -13, turn1: 9, raise0: 2.6, raise1: .4, slant: .18, w: 12.5, c: -1.8, v: 2.2, wave: .7, open: 7.5 }),
  warm: face({ turn0: -11, turn1: 12, raise0: 2.2, raise1: 2, slant: .18, w: 12.5, c: .9, v: 2.1, open: 7.5 }),
  sad: face({ turn0: -13, turn1: 14, raise0: 1.6, raise1: 1.6, slant: .2, w: 12.5, c: .2, v: 2.2, open: 8 }),
  strain: face({ turn0: 17, turn1: -14, raise0: -3, raise1: -2.4, slant: -.26, w: 13.5, c: -1.8, wave: .8, open: 8 }),
  dazzled: face({ turn0: -4, turn1: 5, raise0: 5.5, raise1: 5, w: 13, c: 1.2, open: 8, pupil: .86 }),
  joy: face({ turn0: -5, turn1: 6, raise0: 4.6, raise1: 4.2, w: 18.5, c: 6.2, v: -.4, open: 15 }),
  proud: face({ turn0: -3, turn1: 4, raise0: 2.6, raise1: 2.4, w: 19, c: 6.6, v: .9, open: 10.5 }),
} satisfies Record<string, Face>;
export type FaceName = keyof typeof faces;
export function mixFace(a: Face, b: Face, t: number): Face {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const out = { ...a };
  for (const key of Object.keys(out) as (keyof Face)[]) out[key] = a[key] + (b[key] - a[key]) * t;
  return out;
}

/** What follows him late, worked out from where he was a moment ago. */
export type Loose = { late: Vec; speed: Vec; head: Vec; tilt: number; lean: number; /** the chest's own rise */ up: number; /** the pelvis giving under weight */ fall: number };
export const tight: Loose = { late: [0, 0], speed: [0, 0], head: [0, 0], tilt: 0, lean: 0, up: 0, fall: 0 };

export type Limb = { hip: Vec; knee: Vec; ankle: Vec; a: number; toe: number; m: boolean; low: number };
export type Arm = { s: Vec; e: Vec; w: Vec; k: RigHand["kind"]; a?: number; m?: boolean; /** In front of him, or behind his head. */ f: boolean; b: boolean; t: number };
export type Room = {
  kind?: number; wall?: readonly number[]; floor?: readonly number[]; open?: number; through?: number;
  /** The shadow his far hand throws on what it rests on. */ touch?: readonly number[];
  /** How much he stands on the ground at all. */ stand?: number;
};
export type Drawn = {
  face: 1 | -1; hip: Vec; lean: number; sq: number; near: Limb; far: Limb; na: Arm; fa: Arm;
  tie: number; hem: number; flap: number; yaw: number;
  head: { tilt: number; at: Vec; yaw: number; pitch: number };
  m: Face & { o: number; gx: number; gy: number };
  grin: number; slip: number | null; fn: readonly number[] | null; stain?: boolean; room: Room;
};

// Two bones of one length. As the limb comes straight its joint eases in instead of snapping.
function joint(from: Vec, to: Vec, length: number, side: number): Vec {
  const dx = to[0] - from[0], dy = to[1] - from[1], reach = Math.max(1, Math.hypot(dx, dy));
  const q = length * length - reach * reach / 4, out = Math.sqrt((q + Math.hypot(q, 60)) / 2) * side;
  return [(from[0] + to[0]) / 2 + dy / reach * out, (from[1] + to[1]) / 2 - dx / reach * out];
}

const heel: Vec = [-17.4, 38.3], ball: Vec = [29.6, 38.3];
const home = { near: { film: [-58, -106], own: [-19.5, 60] }, far: { film: [56, -108], own: [20, 60] } } as const;

function sleeve(name: "near" | "far", hand: RigHand, from: Vec): Arm {
  const { film, own } = home[name];
  let s = from, w: Vec = [hand.x, hand.y];
  // The film's resting hand is a wide one. A relaxed arm hangs from its own shoulder.
  const away = hand.swung ? 99 : Math.hypot(w[0] - film[0], w[1] - film[1]), hang = hand.swung ? 0 : Math.exp(-((away / 40) ** 2));
  w = [0, 1].map((i) => w[i] * (1 - hang) + (s[i] + own[i] + (w[i] - film[i]) * .9) * hang) as Vec;
  const reach = 66 + 18 * smoother(18, 60, away);
  let v: Vec = [w[0] - s[0], w[1] - s[1]], far = Math.hypot(...v);
  if (hand.kind !== "relax") {
    const roll = Math.min(7, Math.max(0, far - 58) * .45) / Math.max(1, far);
    s = [s[0] + v[0] * roll, s[1] + v[1] * roll];
    v = [w[0] - s[0], w[1] - s[1]];
    far = Math.hypot(...v);
  }
  const limit = reach * .93;
  if (far > limit) {
    const kept = limit + (reach - limit) * (1 - Math.exp(-(far - limit) / (reach - limit)));
    w = [s[0] + v[0] * kept / far, s[1] + v[1] * kept / far];
    far = kept;
  }
  const bend = hand.bend ?? (name === "near" ? 1 : -1);
  return { s, e: joint(s, w, 34.6, -bend), w, k: hand.kind, a: hand.a, m: hand.mirror, f: Boolean(hand.front), b: hand.front === false, t: clamp(72 / far, .84, 1) };
}

// `ground` is 1 while there is a floor under him. Without one his feet hang from his legs, and no toe bends.
function trouser(name: "near" | "far", foot: RigFoot, hip: Vec, ground: number): Limb {
  const m = foot.dir === -1, k = m ? -1 : 1, rise = Math.max(0, -foot.y), lift = rise * rise / (rise + 3);
  const low = Math.max(rot(heel[0] * k, heel[1], foot.a)[1], rot(ball[0] * k, ball[1], foot.a)[1]);
  const down = (1 - smoother(0, 7, lift)) * ground, toe = Math.max(0, foot.a * k - 6) * .85 * down;
  const planted = -low + 1.2 * down - lift, ankle: Vec = [foot.x, foot.y - heel[1] + (planted - foot.y + heel[1]) * ground + (name === "near" ? 1.4 : -1.8)];
  return { hip, knee: joint(hip, ankle, 36.5, k), ankle, a: foot.a, toe, m, low: Math.min(0, -lift) };
}

export function body(p: RigPose, loose: Loose, mood: Face, room: Room = {}, grin = 0): Drawn {
  const { lean, stretch: q } = p, h: Vec = [p.hip[0], -98.6 + p.hip[1] + loose.fall];
  const at = (x: number, y: number): Vec => { const [dx, dy] = rot(x / Math.sqrt(q), y * q, lean); return [h[0] + dx, h[1] + dy]; };
  const hipAt = (x: number, y: number): Vec => { const [dx, dy] = rot(x, y, lean * .4); return [h[0] + dx, h[1] + dy]; };
  const tilt = lean * .35 + p.tilt, [gx, gy] = p.gaze;
  const ground = clamp(p.shadow * 1.6, 0, 1), talk = p.talk > .03 ? p.talk ** .8 * mood.open : 0;
  const drawn: Drawn = {
    face: p.face < 0 ? -1 : 1, hip: h, lean, sq: q,
    near: trouser("near", p.back, hipAt(-13.5, 1.5), ground), far: trouser("far", p.front, hipAt(12.8, .5), ground),
    na: sleeve("near", p.near, at(-35.5, -78 + loose.up)), fa: sleeve("far", p.far, at(34, -78 + loose.up)),
    tie: 32 * Math.tanh((-lean * .55 + loose.lean * 1.1 + loose.late[0] * 1.5 + loose.speed[0] * .03) / 32),
    hem: clamp(-loose.late[0] * .55 - loose.speed[0] * .012, -9, 9), flap: clamp(-loose.late[1] * .5, -5, 6), yaw: .03 * gx,
    head: { tilt: tilt + loose.tilt * .7, at: [p.nod[0] * .9 + loose.head[0] * .5, p.nod[1] * .9 + loose.up * .45 + loose.head[1] * .6], yaw: .055 * gx, pitch: .03 * gy },
    m: { ...mood, lids: clamp(mood.lids + p.lids * (p.lids > .5 ? 1 : .8 + .4 * Math.max(0, p.lids - .25)), -.12, 1.05), o: Math.max(talk, mood.round * 14.5), gx: gx * 6.6, gy: gy * 5.6 },
    grin, slip: p.slip ?? null, fn: null, room,
  };
  if (p.slip !== undefined) {
    const [nx, ny] = rot(-3, -80 * q, lean);
    drawn.fn = [p.hip[0] + nx + p.nod[0], -98 + p.hip[1] + ny + p.nod[1], tilt];
  }
  return p.spin ? turned(drawn, p.spin, p.pivot) : drawn;
}

/** The whole body turned around his hands, with the light left where it is. */
function turned(d: Drawn, spin: number, pivot: RigPose["pivot"]): Drawn {
  const go = ([x, y]: Vec): Vec => { const [dx, dy] = rot(x - pivot[0], y - pivot[1], spin); return [pivot[0] + dx, pivot[1] + dy]; };
  const leg = (l: Limb): Limb => ({ ...l, hip: go(l.hip), knee: go(l.knee), ankle: go(l.ankle), a: l.a + spin });
  const arm = (l: Arm): Arm => ({ ...l, s: go(l.s), e: go(l.e), w: go(l.w), a: l.a === undefined ? undefined : l.a + spin });
  const [hx, hy] = rot(d.head.at[0], d.head.at[1], spin);
  return { ...d, hip: go(d.hip), lean: d.lean + spin, near: leg(d.near), far: leg(d.far), na: arm(d.na), fa: arm(d.fa), head: { ...d.head, tilt: d.head.tilt + spin, at: [hx, hy] } };
}

/** What the follow-through is measured from, sixty times a second. Root and neck are in his own units. */
export type Beat = { x: number; y: number; lean: number; tilt: number };
const steps = 50;
function kernel(speed: number, damping: number) {
  const w = Math.PI * 2 * speed, out: number[] = [], sub = 8, dt = 1 / 60 / sub;
  let y = 0, v = 0;
  for (let i = 0; i < steps; i++) {
    for (let k = 0; k < sub; k++) {
      const u = (k + 1) / sub, input = i === 0 ? u : i === 1 ? 1 - u : 0;
      v += dt * (w * w * (input - y) - 2 * damping * w * v);
      y += dt * v;
    }
    out.push(y);
  }
  const sum = out.reduce((a, b) => a + b, 0);
  return out.map((value) => value / sum);
}
const springs = { root: kernel(3.1, .42), neck: kernel(4.2, .55), tilt: kernel(4.6, .5), lean: kernel(2.6, .38) };

/** The late parts at any moment, from the poses just before it. Nothing is remembered, so the film can be scrubbed. */
export function follow(beat: (tick: number) => Beat, seconds: number): Omit<Loose, "up" | "fall"> {
  const tick = Math.floor(seconds * 60), part = seconds * 60 - tick;
  const one = (at: number) => {
    const now = beat(at), neck = now.x + now.lean * 1.55;
    let x = 0, y = 0, hx = 0, hy = 0, tilt = 0, lean = 0;
    for (let k = 0; k < steps; k++) {
      const b = beat(at - k);
      x += springs.root[k] * b.x; y += springs.root[k] * b.y;
      hx += springs.neck[k] * (b.x + b.lean * 1.55); hy += springs.neck[k] * b.y;
      tilt += springs.tilt[k] * b.tilt; lean += springs.lean[k] * b.lean;
    }
    const before = beat(at - 3), after = beat(at + 3);
    return [x - now.x, y - now.y, hx - neck, hy - now.y, tilt - now.tilt, lean - now.lean, (after.x - before.x) * 10, (after.y - before.y) * 10];
  };
  const a = one(tick), b = one(tick + 1), v = a.map((value, i) => value + (b[i] - value) * part);
  return { late: [clamp(v[0], -14, 14), clamp(v[1], -14, 14)], head: [clamp(v[2], -7, 7), clamp(v[3], -7, 7)], tilt: clamp(v[4], -5, 5), lean: v[5], speed: [v[6], v[7]] };
}
