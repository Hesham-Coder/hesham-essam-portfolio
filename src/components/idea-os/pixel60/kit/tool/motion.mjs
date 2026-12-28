// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// Everything a move is written with. Locked: a move may only import from this file.
//
// Units: one unit is one pixel of his approved drawing. He is about 300 units tall and faces right.
// x grows forwards (to the right), y grows DOWN. The floor is y = 0, so anything above it is negative.
// Time: t goes from 0 to 1 over the whole move, one drawing every 1/60.

export const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));
export const mix = (a, b, t) => a + (b - a) * t;

/** How a value goes from one key to the next. */
export const ways = {
  soft: (t) => t * t * t * (t * (t * 6 - 15) + 10), // slow, fast, slow: a calm change
  fast: (t) => 1 - (1 - t) ** 3, //                    leaves at once and settles slowly: a reaction, a throw
  slow: (t) => t * t * (2.2 - 1.2 * t), //             gathers first and arrives with speed: into a jump or a hit
  even: (t) => t, //                                   constant speed: only for something carried
  rise: (t) => 1 - (1 - t) ** 2, //                    going up against gravity
  fall: (t) => t * t, //                               coming down with gravity
};

/** The value at t. keys: [[time, value], [time, value, "way in"], …] with times rising. */
export function keys(t, list) {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) {
    const [to, value, way = "soft"] = list[i];
    if (t <= to) {
      const [from, start] = list[i - 1];
      return mix(start, value, ways[way]((t - from) / (to - from)));
    }
  }
  return list.at(-1)[1];
}

/** A curve through all the points without stopping between them: for a hand or a hip that keeps moving.
 *  It is at rest at both ends, unless you give the speed there (units over the whole move). */
export function curve(t, list, speedIn = 0, speedOut = 0) {
  const n = list.length, x = list.map(([at]) => at), y = list.map(([, value]) => value);
  if (t <= x[0]) return y[0];
  if (t >= x[n - 1]) return y[n - 1];
  const h = x.slice(1).map((at, i) => at - x[i]), slope = h.map((d, i) => (y[i + 1] - y[i]) / d);
  // Never runs past a key (Fritsch-Carlson), and is at rest at both ends.
  const m = y.map((_, i) => i === 0 ? speedIn : i === n - 1 ? speedOut : slope[i - 1] * slope[i] <= 0 ? 0
    : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / slope[i - 1] + (h[i] + 2 * h[i - 1]) / slope[i]));
  const i = x.findLastIndex((at) => at <= t), u = (t - x[i]) / h[i], v = 1 - u;
  return y[i] * (1 + 2 * u) * v * v + m[i] * h[i] * u * v * v + y[i + 1] * u * u * (3 - 2 * u) - m[i + 1] * h[i] * u * u * v;
}

/** What is left ringing after a stop at time `at`: size in units, swings per second, and how fast it dies. */
export const settle = (t, at, size, speed = 4.5, fade = 9) =>
  t <= at ? 0 : size * Math.exp(-(t - at) * fade) * Math.sin((t - at) * speed * Math.PI * 2);

/** Up and back down once, between two times. */
export const bump = (t, from, top, to) => t <= from || t >= to ? 0
  : t < top ? ways.soft((t - from) / (top - from)) : 1 - ways.soft((t - top) / (to - top));

/** Free flight: height above the ground between take-off and landing. Nothing else may move the hip in the air. */
export function flight(t, off, land, height) {
  if (t <= off || t >= land) return 0;
  const u = (t - off) / (land - off);
  return -4 * height * u * (1 - u);
}

/**
 * The hip's height through a whole jump, with one speed through the take-off and the landing.
 * gather: [time, height] the lowest point before it · off, down: leaving the floor and touching it again
 * high: the hip at those two moments, legs almost straight (-22 is on his toes) · height: how far he rises
 * sink: [time, height] the lowest point after it · back: [time, height] a small rise past standing, if there is one
 */
export function jump(t, { start = -9, gather, off, down, high = -22, height, sink, back, end = -9 }) {
  const speed = 4 * height / (down - off);
  if (t <= off) return curve(t, [[0, start], gather, [off, high]], 0, -speed);
  if (t < down) return high + flight(t, off, down, height);
  return curve(t, [[down, high], sink, ...(back ? [back] : []), [1, end]], speed, 0);
}

/** A foot in the air: it leaves from one planted foot, lands on another, and is tucked up on the way.
 *  top: [time, x, tuck, angle] where it is highest under him. */
export function fly(t, { off, down, height }, from, to, [time, x, tuck, a]) {
  return {
    x: curve(t, [[off, from.x], [time, x], [down, to.x]]), a: curve(t, [[off, from.a], [time, a], [down, to.a]]), dir: from.dir,
    y: Math.min(-.02, flight(t, off, down, height) - tuck * bump(t, off, time, down)),
  };
}

/** A straight way between two points, bent sideways by `bulge` units in the middle. Plus bends to the left of the way. */
export function arc([ax, ay], [bx, by], bulge, u) {
  const dx = bx - ax, dy = by - ay, d = Math.max(1, Math.hypot(dx, dy)), k = 4 * bulge * u * (1 - u);
  return [ax + dx * u + dy / d * k, ay + dy * u - dx / d * k];
}

const turn = (x, y, degrees) => {
  const c = Math.cos(degrees * Math.PI / 180), n = Math.sin(degrees * Math.PI / 180);
  return [x * c - y * n, x * n + y * c];
};
/** Where a shoulder is, for this hip, lean and stretch. */
export function shoulder({ hip, lean = 0, stretch = 1 }, side) {
  const [x, y] = turn((side === "near" ? -35.5 : 34) / Math.sqrt(stretch), -78 * stretch, lean);
  return [hip[0] + x, hip[1] - 98.6 + y];
}
/**
 * An arm swung from its shoulder, so the hand draws a round path by itself.
 * angle: 90 hangs straight down, 0 points forwards, 180 points backwards, 270 (or -90) points up.
 * reach: 63 hanging loosely, 70 almost straight, 40 well bent. Never above 74.
 * more.bend: which way the elbow points. near: 1 hanging, -1 with the hand above the shoulder. far: -1 hanging, 1 above it.
 *            Go from one to the other through 0 while the arm passes the horizontal, never in one drawing.
 */
export function arm(body, side, angle, reach, kind = "relax", more = {}) {
  const [x, y] = shoulder(body, side), [dx, dy] = turn(reach, 0, angle);
  return { x: x + dx, y: y + dy, kind, swung: true, ...more };
}

/** hand(x, y, kind, angle). kind: relax, open, wave, reach, fist. Leave the angle out and it follows the forearm. */
export const hand = (x, y, kind = "relax", a, more = {}) => ({ x, y, kind, ...(a === undefined ? {} : { a }), ...more });
/** foot(x, y, angle). y is 0 on the floor. A positive angle lifts the heel. */
export const foot = (x, y = 0, a = 0, dir = 1) => ({ x, y, a, dir });

/** A planted foot whose heel (or toes) comes up. It turns on the part that stays down, so it never slides.
 *  lift: degrees the heel is up. Below 0 the toes are up and the heel stays down. */
export function roll(x, lift, dir = 1) {
  const a = lift * dir, r = lift * Math.PI / 180, on = lift > 0 ? 29.6 : -17.4;
  return { x: x + dir * (on * (1 - Math.cos(r)) + 38.3 * Math.sin(r)), y: 0, a, dir };
}

/** A smooth line through all the points (a true cubic spline), leaving the first and reaching the last with the given speeds. */
function spline(x, y, first, last) {
  const n = x.length, h = x.slice(1).map((v, i) => v - x[i]), a = [], b = [], c = [], d = [];
  for (let i = 0; i < n; i++) {
    if (i === 0) { a[i] = 0; b[i] = 2 * h[0]; c[i] = h[0]; d[i] = 6 * ((y[1] - y[0]) / h[0] - first); }
    else if (i === n - 1) { a[i] = h[n - 2]; b[i] = 2 * h[n - 2]; c[i] = 0; d[i] = 6 * (last - (y[n - 1] - y[n - 2]) / h[n - 2]); }
    else { a[i] = h[i - 1]; b[i] = 2 * (h[i - 1] + h[i]); c[i] = h[i]; d[i] = 6 * ((y[i + 1] - y[i]) / h[i] - (y[i] - y[i - 1]) / h[i - 1]); }
  }
  for (let i = 1; i < n; i++) { const k = a[i] / b[i - 1]; b[i] -= k * c[i - 1]; d[i] -= k * d[i - 1]; }
  const m = []; m[n - 1] = d[n - 1] / b[n - 1]; for (let i = n - 2; i >= 0; i--) m[i] = (d[i] - c[i] * m[i + 1]) / b[i];
  return (at) => { let i = n - 2; while (i > 0 && x[i] > at) i--; const p = (x[i + 1] - at) / h[i], q = (at - x[i]) / h[i]; return p * y[i] + q * y[i + 1] + ((p ** 3 - p) * m[i] + (q ** 3 - q) * m[i + 1]) * h[i] * h[i] / 6; };
}
/**
 * A foot that walks on the spot, for moves whose `stride` the website carries: tread({ … }) gives (u) => foot, where u is that foot's own round, from 0 to 1.
 * front: where the heel lands · stride: how far the floor goes back in one round · stance: the part of the round it stays down
 * turns: [[u, degrees], …] its angle while it is down, from the heel landing (below 0) to the last push of the toes · ends: how fast that angle changes at both ends
 * swing: [[u, x, y, degrees], …] the way through the air, the ankle's own place
 */
export function tread({ front, stride, stance, turns, ends = [0, 0], swing }) {
  const heel = [-17.4, 38.3], ball = [29.6, 38.3], angle = spline(turns.map((k) => k[0]), turns.map((k) => k[1]), ...ends);
  const down = (u) => { const a = angle(u), on = a < 0 ? heel : ball, [x, y] = turn(-on[0], -on[1], a); return [front - stride * u + on[0] + x, y, a]; };
  const e = 1e-3, end = down(stance), start = down(0), was = down(stance - e), next = down(e), keys = [[stance, ...end], ...swing, [1, ...start]], ways = [1, 2, 3].map((i) => spline(keys.map((k) => k[0]), keys.map((k) => k[i]), (end[i - 1] - was[i - 1]) / e, (next[i - 1] - start[i - 1]) / e));
  return (at) => { const u = ((at % 1) + 1) % 1, [x, y, a] = u <= stance ? down(u) : ways.map((w) => w(u)), low = Math.max(turn(...heel, a)[1], turn(...ball, a)[1]); return foot(x, u <= stance ? 0 : Math.min(-.02, y + low), a, 1); };
}

/**
 * A hand that climbs, for moves whose `rise` the website carries: grasp({ … }) gives (drawing) => [x, y].
 * It holds on from drawing `from` to drawing `to` (more than the whole move is allowed) and goes down with the wall, `rise` units a round.
 * Then it lets go, swings `out` from the wall and takes hold again at `at`, already going down with the wall when it closes.
 */
export const grasp = ({ drawings, rise, from, to, at: [x, y], out = 0 }) => (drawing) => {
  const speed = rise / drawings, e = (((drawing - from) % drawings) + drawings) % drawings, stay = to - from;
  if (e <= stay) return [x, y + e * speed];
  const air = drawings - stay, u = (e - stay) / air, low = y + stay * speed, s = u * u * (3 - 2 * u);
  return [x - out * Math.sin(Math.PI * u) ** 2, low + (y - low) * s + speed * air * (u - 3 * u * u + 2 * u * u * u)];
};

/** How far the window he pushes has moved by now, in units: the site's own numbers. The hands of "push" go exactly this far. */
export function windowGive(t) {
  const u = Math.max(0, Math.min(1, (t - .49) / .11, (.76 - t) / .16));
  return 8 * u * u * (3 - 2 * u);
}

/** Standing: every move that starts from standing starts and ends exactly here. */
export const stand = () => ({
  hip: [0, -9], lean: 0, stretch: 1, nod: [0, 0], tilt: 0, gaze: [0, 0], lids: 0, talk: 0, face: { plain: 1 }, grin: 0,
  near: hand(-58, -106), far: hand(56, -108, "relax", undefined, { mirror: true }),
  back: foot(-30, 0, 0, -1), front: foot(28, 0, 0, 1),
});

/** One pose turning into another, all parts together. Use it for the whole body only when nothing leads. */
export function between(a, b, u) {
  const pair = (p, q) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
  const grip = (p, q) => ({ ...(u < .5 ? p : q), x: mix(p.x, q.x, u), y: mix(p.y, q.y, u), ...(p.a !== undefined && q.a !== undefined ? { a: mix(p.a, q.a, u) } : {}) });
  const sole = (p, q) => ({ dir: u < .5 ? p.dir : q.dir, x: mix(p.x, q.x, u), y: mix(p.y, q.y, u), a: mix(p.a, q.a, u) });
  const mood = {};
  for (const name of new Set([...Object.keys(a.face), ...Object.keys(b.face)])) mood[name] = mix(a.face[name] ?? 0, b.face[name] ?? 0, u);
  return {
    hip: pair(a.hip, b.hip), lean: mix(a.lean, b.lean, u), stretch: mix(a.stretch, b.stretch, u), nod: pair(a.nod, b.nod), tilt: mix(a.tilt, b.tilt, u),
    gaze: pair(a.gaze, b.gaze), lids: mix(a.lids, b.lids, u), talk: mix(a.talk, b.talk, u), face: mood, grin: mix(a.grin, b.grin, u),
    near: grip(a.near, b.near), far: grip(a.far, b.far), back: sole(a.back, b.back), front: sole(a.front, b.front),
  };
}
