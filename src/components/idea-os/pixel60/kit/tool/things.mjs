// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// What he holds, wears and stands on. Locked: a move only says where the thing he holds is; everything here follows him by itself.
import { props } from "./engine/tables.mjs";

const R = Math.PI / 180;
const rot = (x, y, a) => [x * Math.cos(a * R) - y * Math.sin(a * R), x * Math.sin(a * R) + y * Math.cos(a * R)];
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / R;
/** The matrix that lays the point `pin` of a picture on the place `at`. */
const place = (at, pin, a, sx = 1, sy = sx) => { const p = rot(sx, 0, a), q = rot(0, sy, a); return [p[0], p[1], 0, q[0], q[1], 0, at[0] - p[0] * pin[0] - q[0] * pin[1], at[1] - p[1] * pin[0] - q[1] * pin[1], 1]; };
const times = (A, B) => [0, 1, 2].flatMap((c) => [0, 1, 2].map((r) => A[r] * B[c * 3] + A[r + 3] * B[c * 3 + 1] + A[r + 6] * B[c * 3 + 2]));
const wave = (i, every, shift = 0) => Math.sin((i / every + shift) * Math.PI * 2), smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Things made for two hands: where each wrist is, seen from the middle between them. */
const pair = Object.fromEntries(["camera", "sandwich", "book"].map((n) => { const { near, far } = props[n], m = mid(near, far); return [n, { m, near: [near[0] - m[0], near[1] - m[1]], far: [far[0] - m[0], far[1] - m[1]] }]; }));
/** held: [x, y, angle] is the middle between his two hands. They are part of the drawing of the thing. */
export function hands(pose, plan) {
  if (!pose.held) return pose;
  const [x, y, a = 0] = pose.held, p = pair[plan.holds], wrist = (side, bend) => { const [dx, dy] = rot(...p[side], a); return { x: x + dx, y: y + dy, kind: "none", swung: true, front: true, bend }; };
  return { ...pose, near: wrist("near", pose.bend?.[0] ?? 1), far: wrist("far", pose.bend?.[1] ?? -1) };
}

/** The places on his head that a hand can take hold of, in the numbers of his head, and where the wrist is, seen from there. */
const holds = {
  brim: (pose) => { const [px, py, hx, hy, a] = props.cap.pin, [dx = 0, dy = 0, da = 0] = pose.cap ?? [], [x, y] = rot(160 - px, 50 - py, a + da); return [hx + dx + x, hy + dy + y]; },
  "near rim": () => [55, 84], "far rim": () => [135, 62],
};
const headOf = (d) => { const top = plus(plus(d.hip, rot(-1 / Math.sqrt(d.sq), -93 * d.sq, d.lean)), d.head.at); return place(top, [99, 139], d.head.tilt, .935); }, onto = (M, [x, y]) => [M[0] * x + M[3] * y + M[6], M[1] * x + M[4] * y + M[7]];
/** His glasses: on his nose at off = 0, in his hands at [x, y, angle] at off = 1, and on the way between them. specs: [off, x, y, angle] */
const glasses = (pose, d) => { const M = headOf(d), [off = 0, x = 0, y = 0, a = 0] = pose.specs ?? []; if (!off) return [M, d.head.tilt]; const on = onto(M, [95, 73]), turn = d.head.tilt + (a - d.head.tilt) * off; return [place([on[0] + (x - on[0]) * off, on[1] + (y - on[1]) * off], [95, 73], turn, .935), turn]; };
/** near or far: { …, grab: ["brim", how much from 0 to 1, x, y] }. At 1 the hand is on it and goes with it; between, it is on its way. x, y: the wrist, seen from that place. */
export function grabbed(pose, d) {
  const M = headOf(d), take = (h) => { if (!h.grab) return h; const [on, u, dx = 0, dy = 0] = h.grab, at = plus(onto(on.endsWith("rim") ? glasses(pose, d)[0] : M, holds[on](pose)), [dx, dy]); return { ...h, x: h.x + (at[0] - h.x) * u, y: h.y + (at[1] - h.y) * u }; };
  return { ...pose, near: take(pose.near), far: take(pose.far) };
}

const rim = (n) => props.canopy.rim[n];
export function things(pose, d, plan, i, count) {
  const out = [], put = (n, layer, M, a = 0, more = {}) => out.push({ n, layer, M, a, ...more }), has = (n) => (plan.things ?? []).includes(n), near = d.na.w, far = d.fa.w;
  const on = (x, y) => plus(d.hip, rot(x / Math.sqrt(d.sq), y * d.sq, d.lean)), top = plus(on(-1, -93), d.head.at), head = place(top, [99, 139], d.head.tilt, .935), wear = (n, dx = 0, dy = 0, da = 0) => { const [px, py, hx, hy, a] = props[n].pin; return times(head, place([hx + dx, hy + dy], [px, py], a + da)); };
  // beside and behind him
  if (has("stool")) put("stool", "back", place([plan.stool ?? 0, 0], [0, 0], 0));
  if (has("cape")) put("cape", "back", place(on(-14, -84), props.cape.anchor, d.lean - 14, 1.12, 1.06), d.lean - 14, { swing: { pin: [...props.cape.anchor, 12, 190], along: [-.97, .24], sway: [wave(i, 60) * .05, 9, i / 30 * Math.PI * 2] } });
  if (has("canopy")) {
    const c = mid(near, far), a = (pose.sail?.[2] ?? 0), at = plus(c, [pose.sail?.[0] ?? 0, pose.sail?.[1] ?? -44]), M = place(at, props.canopy.anchor, a, 1.04), end = ([x, y]) => [M[0] * x + M[3] * y + M[6], M[1] * x + M[4] * y + M[7]];
    for (const [n, to] of [[0, near], [1, near], [2, near], [3, far], [4, far]]) { const from = end(rim(n)); put("cord", "back", place(from, [0, 0], angle(from, to), Math.hypot(to[0] - from[0], to[1] - from[1]) / 40, .92), angle(from, to), { pad: 0 }); }
    put("canopy", "back", M, a);
  }
  if (has("arrow")) { const a = angle(near, far), at = mid(near, far); put("arrow", "back", place(plus(at, rot(0, -44, a)), [-4, 4], a, 1), a); }
  // what goes through his fists
  if (has("net")) { const a = angle(near, far), joint = plus(far, rot(plan.reach ?? 58, 0, a)); put("net", "mid", place(joint, props.net.anchor, a + 22), a + 22, { swing: { pin: [...props.net.anchor, 16, 80], along: [-.37, .93], sway: [pose.sway ?? wave(i, count) * .08, 0, 0] } }); put("stick", "mid", place(joint, [0, 0], a), a); }
  if (has("pillow")) { const [x, y, a = 0, s = 1] = pose.pillow ?? plan.pillow; put("pillow", "lap", place([x, y], [0, 0], a, s), a); }
  // on his head
  if (has("blush")) put("blush", "skin", head, d.head.tilt, { see: pose.blush ?? 1 });
  if (has("lens")) put("lens", "head", times(head, place([pose.lens?.[0] ?? 0, pose.lens?.[1] ?? 0], [0, 0], 0)), d.head.tilt);
  if (has("cap")) put("cap", "head", wear("cap", ...(pose.cap ?? [])), d.head.tilt);
  if (has("tophat")) put("tophat", "head", wear("tophat", ...(pose.hat ?? [])), d.head.tilt);
  if (has("nightcap")) { const [x, y, lim, y0, y1] = props.nightcap.tail; for (const part of [lim, -lim]) put("nightcap", "head", wear("nightcap"), d.head.tilt, { swing: { pin: [x, y, y0 - y, y1 - y], along: [0, 1], lim: part, sway: [Math.max(-.5, Math.min(.5, (d.head.tilt + pose.tail * 1 || d.head.tilt) * R * -.9 + wave(i, count) * .06)), 0, 0] } }); }
  // in his hands
  if (pose.held) { const [x, y, a = 0] = pose.held; put(plan.holds, "front", place([x, y], pair[plan.holds].m, a), a); }
  if (has("wand")) { const a = pose.wand ?? 20, fist = plus(far, rot(15.4, 0, (d.fa.a ?? 0) - 8.4)); put("wand", "back", place(fist, [0, -5], a, 1.1), a); const tip = plus(fist, rot(0, -78, a)), s = pose.spark ?? 0; if (s > .02) { put("spark", "front", place(tip, [0, 0], i * 3, .9 * s), 0); for (const k of [0, 1, 2]) { const u = ((i / 40 + k / 3) % 1 + 1) % 1; put("spark", "front", place(plus(tip, [Math.cos(k * 2.1 + .4) * 34 * u, Math.sin(k * 2.1 + .4) * 30 * u + 14 * u * u]), [0, 0], 0, .42 * s * (1 - u)), 0, { see: 1 - u * .5 }); } } }
  if (has("cloth") && pose.cloth) { const [x, y, a = 0, size = 1] = pose.cloth, at = plus(near, [x, y]); if (size > .02) put("cloth", "lap", place(at, [0, 0], a, .8 * size), a, { swing: { pin: [0, 0, 6, 90], along: [0, 1], sway: [pose.sway ?? 0, 0, 0] } }); }
  if (has("specs") && pose.specs?.[0]) { const [M, a] = glasses(pose, d); put("specs", "lap", M, a); }
  if (has("heart")) { const [x, y, s = 1, a = 0] = pose.heart ?? [92, -250]; put("heart", "front", place([x, y], [0, 0], a, s), a); }
  if (has("ball")) { const { x, y, a } = ballAt(plan, i, count); put("ball", "front", place([x, y], [0, 0], a), a); }
  if (has("steam")) { const cup = d.fa.k === "cup", a = d.fa.a ?? 0, from = plus(far, rot(cup ? -14 : 13, cup ? -50 : -66, a)); for (const k of [0, 1]) { const u = ((i / 90 + k / 2) % 1 + 1) % 1; put("steam", "front", place(plus(from, [k * 3 - 2, -26 * u]), props.steam.anchor, 0, .62 + .3 * u, .5 + .34 * u), 0, { see: .9 * smooth(0, .25, u) * (1 - smooth(.55, 1, u)), swing: { pin: [...props.steam.anchor, 0, 80], along: [0, -1], sway: [0, 6, i / 45 * Math.PI] } }); } }
  if (has("stars")) for (const k of [0, 1, 2, 3]) { const t = (i / count + k / 4) * Math.PI * 2, c = plus(top, rot(6, -134, d.head.tilt)), back = Math.sin(t) < 0; put("star", back ? "back" : "front", place(plus(c, rot(Math.cos(t) * 82, Math.sin(t) * 19, d.head.tilt * .6)), [0, 0], i * 2 + k * 40, back ? .62 : .8), 0); }
  if (has("zeds")) for (const k of [0, 1, 2]) { const u = ((i / count + k / 3) % 1 + 1) % 1, c = plus(top, rot(52, -92, d.head.tilt * .4)); put("zed", "front", place(plus(c, [44 * u + 9 * Math.sin(u * 6.3), -84 * u]), [0, 0], -10 + 14 * Math.sin(u * 6.3), .34 + .56 * u), 0, { see: smooth(0, .18, u) * (1 - smooth(.72, 1, u)) }); }
  if (has("flash") && plan.flash !== undefined) { const u = (((i - plan.flash) % count) + count) % count; if (u < 14 && pose.held) { const [x, y, a = 0] = pose.held; put("flash", "front", place(plus([x, y], rot(26, -92, a)), [0, 0], u * 2, (u < 3 ? .5 + .2 * u : 1.1 - .02 * u) * .8), 0, { see: u < 3 ? 1 : 1 - smooth(3, 13, u) }); } }
  if (has("shine") && pose.shine) put("spark", "front", place(onto(head, [176, 22]), [0, 0], i * 2, 1.1 * pose.shine), 0);
  if (has("tongue")) put("tongue", "skin", times(head, place([106 + (pose.tongue?.[0] ?? 0), 112 + (pose.tongue?.[1] ?? 0)], [0, 0], (pose.tongue?.[2] ?? 8))), d.head.tilt);
  return out;
}
/** The ball: thrown up by the touch at drawing 0, and back at the same place for the next one. */
export function ballAt({ ball }, i, count) { const u = (((i % count) + count) % count) / count; return { x: ball.x + 5 * Math.sin(u * Math.PI * 2) + 4 * (ball.out ?? 0) * u * (1 - u), y: ball.y - 4 * ball.high * u * (1 - u), a: 360 * ball.turns * u }; }
/** The shadow on the floor of the thing beside him: [x, height, half its width, 1]. */
export const spot = (pose, plan, i, count) => (plan.things?.includes("stool") ? [(plan.stool ?? 0) - 4, 0, 104, 1] : plan.things?.includes("ball") ? [ballAt(plan, i, count).x, Math.max(0, -ballAt(plan, i, count).y - 36), 34, 1] : [0, 0, 0, 0]);
