// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// From a move to its bodies, one for every drawing. Locked.
import { body, faces, follow, mixFace, smoother, tight } from "./body.mjs";
import { meta, props } from "./engine/tables.mjs";
import { keyPoses, plans } from "./keys.mjs";
import { stand } from "./motion.mjs";
import { grabbed, hands, spot, things } from "./things.mjs";

/** What the kit knows about a move: how many drawings it has, whether it goes round, and what he holds. */
export const planOf = (move) => plans[move.name] ?? {};
export const count = (move) => planOf(move).drawings ?? 60;
export const faceNames = Object.keys(faces);
/** A pose with everything in it that a move may leave out. */
export const full = (pose, plan = {}) => grounded(hands({ x: 0, y: 0, s: 1, face: 1, spin: 0, pivot: [0, 0], ...stand(), ...pose, mood: pose.face ?? { plain: 1 } }, plan));
/** When his whole body is turned about his toes, a hand with world: true still keeps its place on the floor. */
function grounded(p) {
  if (!p.spin) return p;
  const go = (h) => { if (!h.world) return h; const c = Math.cos(-p.spin * Math.PI / 180), s = Math.sin(-p.spin * Math.PI / 180), dx = h.x - p.pivot[0], dy = h.y - p.pivot[1]; return { ...h, x: p.pivot[0] + dx * c - dy * s, y: p.pivot[1] + dx * s + dy * c, ...(h.a === undefined ? {} : { a: h.a - p.spin }) }; };
  return { ...p, near: go(p.near), far: go(p.far) };
}

/** The pose of any drawing: before a move he was standing (or held its first pose), and a loop has always been running. */
const kept = new WeakMap();
export function poseAt(move, i) {
  const n = count(move), k = move.loop ? ((i % n) + n) % n : Math.max(-1, Math.min(n, i)); let mine = kept.get(move); if (!mine) kept.set(move, mine = new Map());
  if (!mine.has(k)) mine.set(k, fresh(move, k)); return mine.get(k);
}
function fresh(move, i) {
  const n = count(move), plan = planOf(move);
  if (move.loop) return full(move.pose((((i % n) + n) % n) / n), plan);
  if (i < 0) return full(move.from === "free" ? move.pose(0) : stand(), plan);
  return full(i > n - 1 ? (move.to === "free" ? move.pose(1) : stand()) : move.pose(i / (n - 1)), plan);
}

/** The face for a mood of several parts. */
export function faceOf(mood) {
  const names = Object.keys(mood).filter((name) => mood[name] > 0), sum = names.reduce((a, name) => a + mood[name], 0);
  let out = faces.plain, had = Math.max(0, 1 - sum);
  for (const name of names) { had += mood[name]; out = had > 0 ? mixFace(out, faces[name], mood[name] / had) : out; }
  return out;
}

const glove = { ...meta, ...props }, own = ["cup", "saucer", "tea", "none"];
const turns = (h) => (own.includes(h.k) ? false : Math.cos((h.a ?? Math.atan2(h.w[1] - h.e[1], h.w[0] - h.e[0]) / R) * R) * Math.cos(glove[h.k].native * R) < 0);
/** A glove is one picture, seen from one side. Which side is decided once for as long as he keeps that hand, so it can never turn over on the spot. */
const known = new WeakMap();
export function sides(move) {
  if (known.has(move)) return known.get(move);
  const n = count(move), raw = Array.from({ length: n }, (_, i) => { const p = poseAt(move, i); return { p, d: body({ ...p, face: 1 }, tight, faces.plain) }; }), out = { na: [], fa: [] };
  for (const key of ["na", "fa"]) {
    const name = (i) => `${raw[i].d[key].k}${raw[i].d[key].m ?? ""}`, first = move.loop ? Math.max(0, raw.findIndex((_, i) => name(i) !== name((i + n - 1) % n))) : 0;
    for (let a = 0; a < n;) {
      let b = a; while (b + 1 < n && name((first + b + 1) % n) === name((first + a) % n)) b++;
      const all = Array.from({ length: b - a + 1 }, (_, k) => (first + a + k) % n), kind = raw[all[0]].d[key].k, given = (keyPoses[move.name] ?? []).filter(([, at]) => all.includes(Math.round(at) % n)).map(([, , pose]) => body({ ...full(pose, planOf(move)), face: 1 }, tight, faces.plain)[key]).filter((h) => h.k === kind);
      const votes = given.length ? given.map(turns) : all.map((i) => turns(raw[i].d[key])), flip = raw[all[0]].d[key].m ?? votes.filter(Boolean).length * 2 > votes.length - (given.length && votes[0] ? 1 : 0);
      for (const i of all) out[key][i] = flip; a = b + 1;
    }
  }
  known.set(move, out); return out;
}

/** A hand that works pulls its shoulder a little, a hanging one does not. It begins and ends over a few drawings, so no shoulder jumps when he changes his hand. */
const pulled = new WeakMap(), bell = Array.from({ length: 9 }, (_, i) => .5 - .5 * Math.cos((i + 1) / 10 * 2 * Math.PI)), whole = bell.reduce((a, b) => a + b, 0);
function pull(move, side, i) {
  let mine = pulled.get(move); if (!mine) pulled.set(move, mine = {}); const n = count(move), free = (k) => poseAt(move, move.loop ? k : Math.max(move.from === "free" ? 0 : -1, Math.min(move.to === "free" ? n - 1 : n, k)))[side].kind !== "relax";
  mine[side] ??= Array.from({ length: n + 2 }, (_, k) => bell.reduce((sum, w, j) => sum + (free(k - 1 + j - 4) ? w : 0), 0) / whole);
  return mine[side][Math.max(0, Math.min(n + 1, i + 1))];
}

export function figure(move, i) {
  const p = { ...poseAt(move, i) }, n = count(move), plan = planOf(move);
  const beat = (tick) => { const b = poseAt(move, tick); return { x: b.hip[0], y: b.hip[1], lean: b.lean, tilt: b.lean * .35 + b.tilt }; };
  const late = follow(beat, i / 60 + 1e-9);
  // What swings after him has come to rest by the last drawing, so the next move starts from true standing.
  const calm = move.loop ? 1 : 1 - smoother(n - 15, n - 1, i), damp = ([x, y]) => [x * calm, y * calm];
  const loose = { ...tight, late: damp(late.late), head: damp(late.head), speed: damp(late.speed), tilt: late.tilt * calm, lean: late.lean * calm };
  const make = (q) => body({ ...q, face: 1 }, loose, faceOf(q.mood), { kind: 5, wall: [0, 0, 1, 0], floor: [0, 0, 1, 0], stand: plan.floor === false ? 0 : 1 }, q.grin);
  p.near = { ...p.near, pull: pull(move, "near", i) }; p.far = { ...p.far, pull: pull(move, "far", i) };
  let drawn = make(p); if (p.near.grab || p.far.grab) { const held = grabbed(p, drawn); p.near = held.near; p.far = held.far; drawn = make(p); }
  if (keyPoses[move.name] && i >= 0 && i < n) { const s = sides(move); drawn.na = { ...drawn.na, m: s.na[i] }; drawn.fa = { ...drawn.fa, m: s.fa[i] }; }
  return { pose: p, drawn: { ...drawn, dizzy: p.dizzy ?? 0, wink: p.wink ?? 0, laugh: Math.min(1, (p.mood.joy ?? 0) + (p.mood.proud ?? 0) + (p.mood.found ?? 0) + .6 * (p.mood.fond ?? 0) + .8 * (p.mood.strain ?? 0)), bare: Boolean(plan.things?.includes("lens") || p.specs?.[0]), things: things(p, drawn, plan, i, n), spot: spot(p, plan, i, n), cell: plan.cell } };
}

const R = Math.PI / 180;
const turn = (x, y, a) => [x * Math.cos(a * R) - y * Math.sin(a * R), x * Math.sin(a * R) + y * Math.cos(a * R)];
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]];
/** The points of his body that are measured. */
export function points({ drawn: d }) {
  const on = (x, y) => plus(d.hip, turn(x / Math.sqrt(d.sq), y * d.sq, d.lean)), neck = plus(on(-1, -93), d.head.at);
  const sole = (l, x, y) => plus(l.ankle, turn(x * (l.m ? -1 : 1), y, l.a));
  return {
    hip: d.hip, chest: on(0, -78), head: plus(neck, turn(0, -60, d.head.tilt)),
    "near elbow": d.na.e, "near hand": d.na.w, "far elbow": d.fa.e, "far hand": d.fa.w,
    "near knee": d.near.knee, "near ankle": d.near.ankle, "far knee": d.far.knee, "far ankle": d.far.ankle,
    "near heel": sole(d.near, -17.4, 38.3), "near ball": sole(d.near, 29.6, 38.3), "far heel": sole(d.far, -17.4, 38.3), "far ball": sole(d.far, 29.6, 38.3),
  };
}
