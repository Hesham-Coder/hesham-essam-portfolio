// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// The way through the key poses. Locked.
// through(name, …) gives a move that already passes through every key pose of keys.mjs, each part on its own soft curve.
// What you add is the timing: which part comes first and which last, how long he stays, and what lives while he stays.
import { sleeve } from "./body.mjs";
import { keySheet, plans } from "./keys.mjs";
import { arm, clamp, foot, mix, roll, shoulder } from "./motion.mjs";

const R = Math.PI / 180, near = (a, b) => a + Math.round((b - a) / 360) * 360;
/** A soft curve through points [drawing, value], at rest wherever it turns back. With `round` it goes on for ever. */
export function track(list, round = 0) {
  const all = list.slice().sort((a, b) => a[0] - b[0]).filter(([x], i, l) => i === 0 || x > l[i - 1][0] + 1e-6), n = all.length;
  if (n === 1 || all.every(([, y]) => y === all[0][1])) return () => all[0][1];
  const pts = round ? [[all[n - 1][0] - round, all[n - 1][1]], ...all, [all[0][0] + round, all[0][1]], [all[1][0] + round, all[1][1]]] : all, x = pts.map((p) => p[0]), y = pts.map((p) => p[1]), h = x.slice(1).map((v, i) => v - x[i]), s = h.map((d, i) => (y[i + 1] - y[i]) / d);
  const m = y.map((_, i) => (i === 0 || i === y.length - 1 ? 0 : s[i - 1] * s[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / s[i - 1] + (h[i] + 2 * h[i - 1]) / s[i])));
  const first = round ? all[0][0] : 0;
  return (d) => {
    if (round) d = first + (((d - first) % round) + round) % round;
    if (d <= x[0]) return y[0]; if (d >= x[x.length - 1]) return y[y.length - 1];
    let i = x.length - 2; while (x[i] > d) i--;
    const u = (d - x[i]) / h[i], v = 1 - u; return y[i] * (1 + 2 * u) * v * v + m[i] * h[i] * u * v * v + y[i + 1] * u * u * (3 - 2 * u) - m[i + 1] * h[i] * u * u * v;
  };
}

/** Standing, said like a key pose. */
export const standing = { hip: [0, -9], lean: 0, stretch: 1, nod: [0, 0], tilt: 0, gaze: [0, 0], lids: 0, talk: 0, face: { plain: 1 }, near: [108.1, 63.1, "relax", 1], far: [72, 63.2, "relax", -1], back: ["roll", -30, 0], front: ["roll", 28, 0] };
const usual = { hip: 0, chest: 1, head: 3, near: 2, far: 4, gaze: -4, face: -2, lids: 0, talk: 0, things: 0 };
const numbers = ["pillow", "specs", "cloth", "heart", "cap", "sail", "wand", "spark", "sway", "wink", "dizzy", "shine", "spin", "pivot", "held", "bend"], none = { specs: (v) => [0, ...v.slice(1)], cloth: (v) => [...v.slice(0, 3), 0] };

/**
 * late:  how many drawings each part comes after the key's own drawing (before it, if below 0): hip, chest, head, near, far, gaze, face, lids, talk, things
 * hold:  he stays near every key pose for this many drawings before and after it, and drifts a little while he stays
 * more:  more keys of your own, only with the parts they change: [[30, { tilt: 4, hip: [2, -8] }], …]
 * down:  which foot is on the floor in which drawings, as in `planted`; a foot that is not named stays down all the time
 * lift:  { near: [heel up as it leaves, heel up as it lands], far: … } in degrees; below 0 the toes are up
 * swap:  { near: [[drawing, kind], …] } if a hand has to change its picture at another moment than halfway
 * add:   (drawing) => what to add to the body before the arms are hung on it: { hip: [x, y], lean, stretch, nod: [x, y], tilt, near: [angle, reach, palm], far }
 */
export function through(name, { late = {}, hold = 0, more = [], down = [], lift = {}, swap = {}, add } = {}) {
  const plan = plans[name] ?? {}, n = plan.drawings ?? 60, loop = Boolean(plan.loop), round = loop ? n : 0, end = n - 1, lag = { ...usual, ...late };
  const sheet = keySheet[name].map(([, at, key]) => [at, key, true]);
  if (!loop && plan.from !== "free") sheet.unshift([0, standing, true]);
  if (!loop && plan.to !== "free") sheet.push([end, standing, true]);
  const all = [...sheet, ...more.map(([at, key]) => [at, key, false])].sort((a, b) => a[0] - b[0]);
  const shift = (at, by) => (loop ? at + by : at <= 0 ? 0 : at >= end ? end : clamp(at + by, .5, end - .5));
  /** One number of him: get(key) or undefined when a key says nothing about it. */
  const line = (get, by = 0, stay = hold) => {
    const pts = all.map(([at, key]) => [at, get(key)]).filter(([, v]) => v !== undefined); return pts.length ? path(pts, by, stay) : undefined;
  };
  const path = (pts, by, stay) => {
    if (!stay || pts.length < 2) return track(pts.map(([at, v]) => [shift(at, by), v]), round);
    const drift = Math.min(.07, .006 * stay), out = []; pts.forEach(([at, v, middle], i) => {
      if (middle) return out.push([shift(at, by), v]);
      const before = i ? pts[i - 1] : loop ? [pts.at(-1)[0] - n, pts.at(-1)[1]] : null, after = pts[i + 1] ?? (loop ? [pts[0][0] + n, pts[0][1]] : null), a = before ? Math.min(stay, (at - before[0]) * .36) : 0, b = after ? Math.min(stay, (after[0] - at) * .36) : 0;
      if (before && a > .5) out.push([shift(at, by) - a, mix(v, before[1], drift)]); out.push([shift(at, by), v]); if (after && b > .5) out.push([shift(at, by) + b, mix(v, after[1], drift)]);
    });
    return track(out, round);
  };
  const pick = (part, i, by) => line((k) => (Array.isArray(k[part]) ? k[part][i] : k[part]), by), pair = (part, by) => { const a = pick(part, 0, by), b = pick(part, 1, by); return (d) => [a(d), b(d)]; };
  const hip = pair("hip", lag.hip), lean = pick("lean", 0, lag.chest), stretch = pick("stretch", 0, lag.chest), nod = pair("nod", lag.head), tilt = pick("tilt", 0, lag.head), gaze = pair("gaze", lag.gaze), lids = pick("lids", 0, lag.lids), talk = pick("talk", 0, lag.talk);
  const moods = [...new Set(all.flatMap(([, k]) => Object.keys(k.face ?? {})))], mood = Object.fromEntries(moods.map((m) => [m, line((k) => (k.face ? k.face[m] ?? 0 : undefined), lag.face)]));

  // His hands. Everything a hand does is said from its own shoulder, so it travels on a round path by itself.
  const hand = (side) => {
    const list = all.filter(([, k]) => k[side] !== undefined), by = lag[side]; if (!list.length) return null;
    const said = list.map(([, k]) => k[side]), object = (h) => !Array.isArray(h), same = said.every((h) => object(h) && Math.hypot(h.x - said[0].x, h.y - said[0].y) < .05), loose = said.every((h) => object(h) && !h.swung);
    const polar = list.map(([at, k]) => { const h = k[side], from = (key) => ({ ...standing, ...key }); if (!object(h)) return { at, angle: h[0], reach: h[1], kind: h[2], bend: h[3], a: h[4], more: h[2] === "relax" && side === "far" ? { mirror: true } : {}, key: k };
      const [sx, sy] = shoulder(from(k), side), raw = Math.atan2(h.y - sy, h.x - sx) / R; const { x, y, kind, a, bend, grab, ...rest } = h; delete rest.swung; return { at, angle: side === "near" && raw < -90 ? raw + 360 : raw, reach: Math.hypot(h.x - sx, h.y - sy), kind, bend: bend ?? (side === "near" ? 1 : -1), a, more: rest, x, y, grab, key: k }; });
    const forearm = (k, angle, reach, kind, bend) => { const s = shoulder({ ...standing, ...k }, side), l = sleeve(side, { x: s[0] + reach * Math.cos(angle * R), y: s[1] + reach * Math.sin(angle * R), kind, bend, swung: true }, s); return Math.atan2(l.w[1] - l.e[1], l.w[0] - l.e[0]) / R; };
    // An elbow goes to the other side only through a straight arm: halfway between two such keys the arm is stretched out.
    const straight = polar.map((h, i) => { const was = i ? polar[i - 1] : loop && polar.length > 1 ? { ...polar.at(-1), at: polar.at(-1).at - n } : null; return was && !loose && !same && was.bend * h.bend < 0 && Math.min(Math.abs(was.bend), Math.abs(h.bend)) > .25 ? { at: (shift(was.at, by) + shift(h.at, by)) / 2 - by, angle: (was.angle + h.angle) / 2, reach: 75, bend: 0, a: (was.angle + h.angle) / 2, middle: true } : null; }).filter(Boolean);
    const own = (get, b = by, stay = hold) => path([...polar, ...straight].sort((p, q) => p.at - q.at).map((h) => [h.at, get(h), h.middle]).filter(([, v]) => v !== undefined), b, stay);
    const angle = own((h) => h.angle), reach = own((h) => h.reach), bend = own((h) => h.bend), x = loose ? own((h) => h.x) : null, y = loose ? own((h) => h.y) : null;
    const grabs = polar.some((h) => h.grab), on = polar.find((h) => h.grab)?.grab[0], u = grabs ? own((h) => h.grab?.[1] ?? 0, 0, 0) : null, gx = grabs ? own((h) => h.grab?.[2], 0) : null, gy = grabs ? own((h) => h.grab?.[3], 0) : null;
    // A hand changes its picture halfway between two keys, when it is fastest.
    const turns = (swap[side] ?? polar.map((h, i) => { const was = i ? polar[i - 1] : loop ? { ...polar.at(-1), at: polar.at(-1).at - n } : null; return was && was.kind !== h.kind ? [(was.at + h.at) / 2 + by, h.kind] : null; }).filter(Boolean)).slice().sort((a, b) => a[0] - b[0]);
    const kindAt = (d) => { if (!turns.length) return polar[0].kind; const w = loop ? turns.map(([at, k]) => [((at % n) + n) % n, k]).sort((a, b) => a[0] - b[0]) : turns, last = w.filter(([at]) => at <= d).at(-1); return last ? last[1] : loop ? w.at(-1)[1] : polar[0].kind; };
    // The palm. A hanging hand goes with its forearm; when it turns into another hand, that hand begins just as the forearm points, and only then turns its own way.
    let palm = null; const palms = () => {
      if (palm) return palm; const pts = [...polar, ...straight].filter((h) => h.kind !== "relax").map((h) => [shift(h.at, by), h.a ?? forearm(h.key, h.angle, h.reach, h.kind, h.bend)]), way = (at) => (loop ? ((at % n) + n) % n : at);
      turns.forEach(([at, kind], i) => { const was = i ? turns[i - 1][1] : loop ? turns.at(-1)[1] : polar[0].kind; if ((was === "relax") !== (kind === "relax")) { const d = way(at); pts.push([d, forearm({ hip: hip(d), lean: lean(d), stretch: stretch(d) }, angle(d), reach(d), kind, bend(d))]); } });
      pts.sort((a, b) => a[0] - b[0]); pts.forEach((p, i) => { if (i) p[1] = near(p[1], pts[i - 1][1]); }); return palm = pts.length ? track(pts, round) : () => 0;
    };
    const flags = (kind) => { const h = polar.find((p) => p.kind === kind); return { ...(h?.more ?? {}), ...(polar.every((p) => p.more.front) ? { front: true } : {}), ...(kind === "relax" && side === "far" && !loose ? { mirror: true } : {}) }; };
    return (d, now, plus = [0, 0, 0]) => {
      const kind = kindAt(d), extra = { bend: bend(d), ...flags(kind), ...(kind !== "relax" && said.some((h) => (object(h) ? h.a : h[4]) !== undefined) ? { a: palms()(d) + (plus[2] ?? 0) } : {}), ...(grabs ? { grab: [on, u(d), gx(d), gy(d)] } : {}) };
      if (loose) return { x: x(d), y: y(d), kind, ...flags(kind) };
      if (same) return { x: polar[0].x, y: polar[0].y, kind, swung: true, ...extra };
      return arm(now, side, angle(d) + plus[0], reach(d) + plus[1], kind, extra);
    };
  };
  const hands = { near: hand("near"), far: hand("far") };

  // His feet. A foot that is down stays where it is and only rolls; between two times on the floor it flies.
  const sole = (part, side) => {
    const list = all.filter(([, k]) => k[part]), dirs = list.map(([, k]) => k[part][4] ?? (k[part][0] === "roll" ? k[part][3] : undefined) ?? (part === "back" ? -1 : 1)), dir = dirs[0], held = list.filter(([, k]) => k[part][0] === "roll"), windows = down.filter(([s]) => s === side).map(([, a, b]) => [a, b]);
    if (!held.length) { const get = [1, 2, 3].map((i) => line((k) => k[part]?.[i])); return (d) => foot(get[0](d), Math.min(0, get[1](d)), get[2](d), dir); }
    if (held.length === list.length && list.every(([, k]) => k[part][1] === list[0][1][part][1])) { const up = line((k) => k[part]?.[2]); return (d) => roll(list[0][1][part][1], up(d), dir); }
    if (!windows.length) throw new Error(`${name}: say in \`down\` when the ${side} foot is on the floor`);
    const spot = (a, b) => (held.find(([at]) => (at >= a && at <= b) || (loop && at + n >= a && at + n <= b)) ?? held[0])[1][part], [away, back] = lift[side] ?? [18, 8], laps = windows.map(([a, b]) => ({ a, b, x: spot(a, b)[1] }));
    const upIn = laps.map(({ a, b, x }) => { const keys = held.map(([at, k]) => [at < a && loop ? at + n : at, k[part][2], k[part][1]]).filter(([at, , at0]) => at > a + 1 && at < b - 1 && at0 === x).map(([at, v]) => [at, v]), start = !loop && a <= 0, stop = !loop && b >= end; return track([[a, start ? 0 : back], ...keys, ...(keys.length ? [] : [[a + Math.min(7, (b - a) * .35), 0], [Math.max(b - 8, a + (b - a) * .65), 0]]), [b, stop ? 0 : away]]); });
    const air = laps.map((lap, i) => { const next = laps[i + 1] ?? (loop ? { ...laps[0], a: laps[0].a + n } : null); if (!next) return null; const p = roll(lap.x, away, dir), q = roll(next.x, back, dir), keys = list.filter(([, k]) => k[part][0] === "foot").map(([at, k]) => [at < lap.b && loop ? at + n : at, k[part]]).filter(([at]) => at > lap.b && at < next.a), get = (i0, a0, b0) => track([[lap.b, a0], ...keys.map(([at, f]) => [at, f[i0]]), [next.a, b0]]), x = get(1, p.x, q.x), y = keys.length ? get(2, 0, 0) : (d) => -16 * Math.sin(Math.PI * (d - lap.b) / (next.a - lap.b)), a = get(3, p.a, q.a); return { from: lap.b, to: next.a, at: (d) => foot(x(d), Math.min(-.02, y(d)), a(d), dir) }; });
    return (d) => {
      for (let i = 0; i < laps.length; i++) for (const e of loop ? [d - n, d, d + n] : [d]) { if (e >= laps[i].a && e <= laps[i].b) return roll(laps[i].x, upIn[i](e), dir); if (air[i] && e > air[i].from && e < air[i].to) return air[i].at(e); }
      return roll(laps.at(-1).x, 0, dir);
    };
  };
  const back = sole("back", "near"), front = sole("front", "far");

  // What he holds and wears.
  const extras = numbers.filter((p) => all.some(([, k]) => k[p] !== undefined && k[p] !== null)).map((p) => {
    const first = all.find(([, k]) => k[p] !== undefined && k[p] !== null)[1][p], many = Array.isArray(first), fill = (k, i) => { const v = k[p]; if (v !== undefined && v !== null) return many ? v[i] ?? (p === "cloth" && i === 3 ? 1 : 0) : v; const known = all.some(([, q, own]) => q === k && own); if (!known) return undefined; return many ? (none[p]?.(first) ?? first)[i] ?? 0 : p === "wand" ? first : 0; };
    const size = p === "cloth" ? 4 : many ? first.length : 1, get = Array.from({ length: size }, (_, i) => line((k) => fill(k, i), lag.things)); return [p, many ? (d) => get.map((g) => g(d)) : get[0]];
  });
  const always = Object.fromEntries(["toes"].filter((p) => all.some(([, k]) => k[p])).map((p) => [p, true]));

  return (t) => {
    const d = loop ? t * n : t * end, a = add?.(d) ?? {}, now = { hip: hip(d).map((v, i) => v + (a.hip?.[i] ?? 0)), lean: lean(d) + (a.lean ?? 0), stretch: stretch(d) + (a.stretch ?? 0) }, own = Object.fromEntries(extras.map(([p, get]) => [p, get(d)]));
    return { ...always, ...now, nod: nod(d).map((v, i) => v + (a.nod?.[i] ?? 0)), tilt: tilt(d) + (a.tilt ?? 0), gaze: gaze(d).map((v, i) => v + (a.gaze?.[i] ?? 0)), lids: clamp(lids(d) + (a.lids ?? 0), 0, 1), talk: clamp(talk(d) + (a.talk ?? 0), 0, 1), grin: 0, face: Object.fromEntries(moods.map((m) => [m, Math.max(0, mood[m](d))])),
      ...(own.held ? {} : { near: hands.near(d, now, a.near), far: hands.far(d, now, a.far) }), back: back(d), front: front(d), ...own };
  };
}

/** Breath: he fills and empties once in `every` drawings. Add it to a pose that he holds. size 1 is calm, 2 is out of breath. */
export const breath = (d, every = 120, size = 1, shift = 0) => { const s = Math.sin((d / every + shift) * 2 * Math.PI), late = Math.sin((d / every + shift - .07) * 2 * Math.PI); return { hip: [0, -.7 * size * s], stretch: .0055 * size * s, nod: [0, -.7 * size * late], tilt: -.5 * size * late, near: [0, -.4 * size * late], far: [0, -.4 * size * late] }; };
/** Several additions together. */
export const plus = (...list) => { const out = {}; for (const one of list) for (const [k, v] of Object.entries(one)) out[k] = Array.isArray(v) ? v.map((x, i) => x + (out[k]?.[i] ?? 0)) : v + (out[k] ?? 0); return out; };
