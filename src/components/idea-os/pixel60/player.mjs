// One living Pixel. He plays the approved moves at the pace of the screen, and goes from one to the next without a cut:
// a change starts from exactly how he stands and moves at that moment, whatever he was in the middle of.
import { body, faces, sleeve, tight } from "./kit/tool/body.mjs";
import { faceOf, full } from "./kit/tool/figure.mjs";
import { keyPoses, plans } from "./kit/tool/keys.mjs";
import { shoulder } from "./kit/tool/motion.mjs";
import { grabbed, spot, things } from "./kit/tool/things.mjs";
import { light, meta, props } from "./kit/tool/engine/tables.mjs";
import { flips } from "./kit/flips.mjs";
import { moves } from "./kit/moves/index.mjs";

const R = Math.PI / 180;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const soft = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (t * 6 - 15) + 10));
const wrap = (degrees) => degrees - 360 * Math.round(degrees / 360);
const direction = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) / R;

/** The part of his world that every picture shows. All moves share it, so he never changes his place on the page. */
export const cell = [-230, -520, 540, 614];

// Everything about him that can be between two poses, as one row of numbers.
const faceKeys = Object.keys(faces.plain);
const HIP = 0, LEAN = 2, STRETCH = 3, NOD = 4, TILT = 6, GAZE = 7, LIDS = 9, TALK = 10;
const LAUGH = 11, WINK = 12, DIZZY = 13, STAND = 14, SPIN = 15, NEAR = 16, FAR = 21, FACE = 26;
const SIZE = FACE + faceKeys.length;
// The five numbers of an arm. Its hand is told from its own shoulder, so it travels on a round path.
const ANGLE = 0, REACH = 1, BEND = 2, PALM = 3, PULL = 4;
const arms = [
  { side: "near", at: NEAR, drawn: "na" },
  { side: "far", at: FAR, drawn: "fa" },
];
const legs = ["back", "front"];

// In a change the eyes and the face lead, the body follows, the head and the far hand come last.
const pace = new Float64Array(SIZE).fill(1);
pace.fill(.88, NOD, GAZE).fill(1.5, GAZE, LAUGH).fill(.88, FAR, FACE).fill(1.4, FACE);

/** How many drawings a change into a move may take. What is not here takes 16. */
const changes = {
  leap: 8, land: 7, startled: 8, strike: 8, run: 10, scramble: 9, climb: 10, push: 11, hang: 10, balance: 9,
  kick: 9, knee: 9, header: 9, save: 9, football: 10, five: 11, wake: 9, net: 11,
  still: 20, sit: 18, sleep: 26, snooze: 24, stretch: 22, night: 22, think: 19, tea: 19, book: 19,
};
/** What would tire him: after this many rounds he only stands there. */
const rounds = { wave: 3, dance: 4, dust: 2, exercise: 3 };
/** The page carries him in these. They begin with the drawing that is nearest to how his feet are. */
const carried = new Set(["walk", "run", "sneak", "scramble", "climb"]);

/** Not a move: a pose that the page makes up picture by picture, as when he hangs from the arrow. It is played like the others. */
const posed = "posed";
/** A glove is one picture. Seen from the other side it is turned over. */
const turned = (hand, arm) => {
  const a = hand.a ?? direction(arm.e, arm.w);
  return hand.kind !== "none" && Math.cos(a * R) * Math.cos(meta[hand.kind].native * R) < 0;
};

// Things that have a place of their own, and the pieces that belong to a thing of another name.
const standsAlone = new Set(["pillow", "stool", "ball", "heart"]);
const pieceOf = { stick: "net", cord: "canopy", star: "stars", zed: "zeds", spark: "wand" };
/** How a thing that is made for two hands lies between them. */
const lies = Object.fromEntries(["camera", "sandwich", "book"].map((name) => [name, direction(props[name].near, props[name].far)]));

/** The mouth of a sound: how open, how round, how wide. */
const lips = {
  closed: [0, 0, 1], bilabial: [0, 0, .9], bite: [2.5, 0, 1], spread: [5, 0, 1.1],
  half: [7, 0, 1], open: [11, 0, 1], round: [8, .8, .7],
};
// Seen from the other side, he keeps the light where it is in the page.
const mirrored = {
  ...light,
  key: [-light.key[0], ...light.key.slice(1)],
  rims: light.rims.map(([x, ...rest]) => [-x, ...rest]),
};
const floor = { kind: 5, wall: [0, 0, 1, 0], floor: [0, 0, 1, 0] };

export const knows = (name) => Object.hasOwn(moves, name);
export const lengthOf = (name) => plans[name]?.drawings ?? 60;
/** The drawing that says most about a move, for when he may not move at all. */
export function mainDrawing(name) {
  const keys = keyPoses[name] ?? [];
  const strongest = /^(top|clap|startle|reach|winks|glide|rise|hits it|wipes|strain|bows|ta-da)/;
  return (keys.find(([word]) => strongest.test(word)) ?? keys[0])?.[1] ?? 0;
}

function flipOf(name, side, drawing) {
  let flip = false;
  for (const [from, value] of flips[name][side]) if (from <= drawing) flip = value === 1;
  return flip;
}

/** Where a foot is, seen from the joint of its leg: the angle (90 is straight down) and how far away. */
function legOf(foot, hip, k) {
  const x = foot.x - hip[0] - (k ? 12.8 : -13.5), y = foot.y + 59 - hip[1], angle = Math.atan2(y, x) / R;
  return [angle < -90 ? angle + 360 : angle, Math.hypot(x, y)];
}

/** A move at any moment, or the pose that is `given`, taken apart into the numbers above. */
function read(name, d, given) {
  const move = moves[name], plan = plans[name] ?? {}, n = lengthOf(name);
  const at = given ? 0 : move.loop ? ((d % n) + n) % n : clamp(d, 0, n - 1);
  const p = full(given ?? move.pose(move.loop ? at / n : at / (n - 1)), plan);
  // A hand that holds on to something on his head goes where his head is.
  const taken = p.near.grab || p.far.grab ? grabbed(p, body({ ...p, face: 1 }, tight, faces.plain)) : null;
  const row = new Float64Array(SIZE), hands = [], mood = p.mood, face = faceOf(mood);
  row[HIP] = p.hip[0];
  row[HIP + 1] = p.hip[1];
  row[LEAN] = p.lean;
  row[STRETCH] = p.stretch;
  row[NOD] = p.nod[0];
  row[NOD + 1] = p.nod[1];
  row[TILT] = p.tilt;
  row[GAZE] = p.gaze[0];
  row[GAZE + 1] = p.gaze[1];
  row[LIDS] = p.lids;
  row[TALK] = p.talk;
  row[LAUGH] = Math.min(1, (mood.joy ?? 0) + (mood.proud ?? 0) + (mood.found ?? 0) + .6 * (mood.fond ?? 0) + .8 * (mood.strain ?? 0));
  row[WINK] = p.wink ?? 0;
  row[DIZZY] = p.dizzy ?? 0;
  row[STAND] = p.stand ?? (plan.floor === false ? 0 : 1);
  row[SPIN] = p.spin ?? 0;
  faceKeys.forEach((key, i) => { row[FACE + i] = face[key]; });
  arms.forEach(({ side, at: base }, index) => {
    const hand = taken ? taken[side] : p[side], from = shoulder(p, side);
    const arm = sleeve(side, { ...hand, pull: 0 }, from);
    const [x, y] = hand.swung ? [hand.x - from[0], hand.y - from[1]] : [arm.w[0] - from[0], arm.w[1] - from[1]];
    const angle = Math.atan2(y, x) / R;
    row[base + ANGLE] = side === "near" && angle < -90 ? angle + 360 : angle;
    row[base + REACH] = Math.hypot(x, y);
    row[base + BEND] = hand.bend ?? (side === "near" ? 1 : -1);
    row[base + PALM] = hand.a === undefined ? 0 : wrap(hand.a - direction(arm.e, arm.w)) * (hand.flat ?? 1);
    row[base + PULL] = hand.pull ?? (hand.kind === "relax" ? 0 : 1);
    hands.push({ k: hand.kind, m: given ? hand.mirror ?? turned(hand, arm) : flipOf(name, index, Math.round(at) % n), f: Boolean(hand.front) });
  });
  return { p, row, hands, taken, plan, n, bare: Boolean(plan.things?.includes("lens") || p.specs?.[0]) };
}

/** What is loose on him comes a little later than he does: his weight, his head, his tie and his coat. */
function createSway() {
  const springs = [[3.1, .42], [3.1, .42], [4.2, .55], [4.2, .55], [4.6, .5], [2.6, .38]]
    .map(([speed, damping]) => [(Math.PI * 2 * speed) ** 2, Math.PI * 4 * speed * damping]);
  const place = new Float64Array(6), rush = new Float64Array(6), before = new Float64Array(6), speed = [0, 0];
  return {
    place, rush, before, speed,
    /** Where his root is while the page carries him, counted from where that began. */
    way: null,
    step(row, seconds, rest, ride) {
      if (ride) {
        this.way ??= [before[0], before[1]];
        this.way[0] += ride.x;
        this.way[1] += ride.y;
      } else if (this.way) {
        for (let i = 0; i < 4; i++) {
          const by = row[HIP + i % 2] - this.way[i % 2];
          place[i] += by;
          before[i] += by;
        }
        this.way = null;
      }
      const [x, y] = this.way ?? [row[HIP], row[HIP + 1]], spin = ride?.spin ?? 0, lean = row[LEAN] + spin;
      const now = [x, y, x + lean * 1.55, y, row[LEAN] * .35 + row[TILT] + spin, lean];
      if (rest) {
        place.set(now);
        before.set(now);
        rush.fill(0);
        speed.fill(0);
      } else if (seconds > 0) {
        const parts = Math.ceil(seconds * 480), h = seconds / parts, calm = 1 - Math.exp(-seconds / .03);
        for (let i = 0; i < 6; i++) {
          const [pull, brake] = springs[i];
          for (let part = 1; part <= parts; part++) {
            const to = before[i] + (now[i] - before[i]) * part / parts;
            rush[i] += h * (pull * (to - place[i]) - brake * rush[i]);
            place[i] += h * rush[i];
          }
        }
        for (let i = 0; i < 2; i++) speed[i] += ((now[i] - before[i]) / seconds - speed[i]) * calm;
        before.set(now);
      }
      return {
        ...tight,
        late: [clamp(place[0] - now[0], -14, 14), clamp(place[1] - now[1], -14, 14)],
        head: [clamp(place[2] - now[2], -7, 7), clamp(place[3] - now[3], -7, 7)],
        tilt: clamp(place[4] - now[4], -5, 5),
        lean: place[5] - now[5],
        speed: [...speed],
      };
    },
  };
}

export function createPlayer() {
  // How he looks now, how fast each number goes, and how far each still is from the move he plays.
  const out = new Float64Array(SIZE), before = new Float64Array(SIZE), speed = new Float64Array(SIZE);
  const gap = new Float64Array(SIZE), rush = new Float64Array(SIZE), limit = new Float64Array(SIZE).fill(1e9);
  const sway = createSway(), look = [0, 0, 0], voice = [0, 0, 0, 1];
  let name = "still", d = 0, start = 0, lead = null, age = 1e9, time = 16, born = false, cape = false;
  let feet = [], footSpeed = [[0, 0, 0], [0, 0, 0]], steps = [null, null];
  let gloves = [], turning = [null, null], bare = false, pivot = [0, 0], toes = false;
  let last = null, leaving = [], worn = 1, stays = new Set(), places = {}, gaps = {};
  let clock = 0, blink = 2.4, seed = .37, given = null;

  function plan() {
    const own = plans[name] ?? {};
    return cape && !own.things?.includes("cape") ? { ...own, things: [...(own.things ?? []), "cape"] } : own;
  }

  /** The drawing of a carried move that is nearest to where his feet are. */
  function nearest(next) {
    const n = lengthOf(next);
    let best = 0, least = Infinity;
    for (let i = 0; i < n; i += 2) {
      const p = moves[next].pose(i / n);
      const cost = legs.reduce((sum, leg, k) => sum + Math.hypot(p[leg].x - feet[k].x, (p[leg].y - feet[k].y) * 1.6), 0);
      if (cost < least) { least = cost; best = i; }
    }
    return best;
  }

  /** His feet step to their new places, one after the other, instead of sliding there. */
  function stepOver(now) {
    const ways = legs.map((leg, k) => {
      const to = now.p[leg], foot = feet[k], up = foot.y < -2, down = to.y > -2;
      const [angle, reach] = legOf(foot, [out[HIP], out[HIP + 1]], k), [there, long] = legOf(to, now.p.hip, k);
      // A leg that has far to turn swings round from the hip. A straight way would fold it up and throw its knee about.
      const swings = Math.abs(angle - there) > (down && !up ? 55 : 38) || Math.min(reach, long) < 34;
      const o = [...(swings ? [angle - there, reach - long] : [foot.x - to.x, foot.y - to.y]), wrap(foot.a - to.a)];
      return {
        o, swings, up, down, turn: foot.dir - to.dir, way: Math.abs(o[0]) + Math.abs(foot.dir - to.dir) * 7, age: 0,
        v: up && !swings ? footSpeed[k].map((v) => clamp(v, -700, 700)) : [0, 0, 0],
        limit: 4300 / Math.max(1, swings ? Math.abs(o[0]) * R * Math.max(reach, long) : Math.hypot(o[0], o[1])),
      };
    });
    const first = ways[0].up !== ways[1].up ? Number(ways[1].up) : Number(ways[1].way > ways[0].way);
    const both = ways.every(({ down, up, way }) => down && (up || way > 6));
    steps = ways.map((way, k) => ({
      ...way, wait: both && k !== first ? time * .4 : 0,
      lift: way.down && !way.up && !way.swings && way.way > 5 ? Math.min(15, 4 + way.way * .16) : 0,
    }));
  }

  function change(next) {
    name = next === posed || knows(next) ? next : "still";
    if (name !== posed) given = null;
    start = d = born && carried.has(name) ? nearest(name) : 0;
    lead = null;
    if (!born) return;
    time = changes[name] ?? 16;
    age = 0;
    const now = read(name, d, given), soon = given || carried.has(name) ? now : read(name, d + .5);
    for (let i = 0; i < SIZE; i++) {
      gap[i] = out[i] - now.row[i];
      rush[i] = clamp(speed[i] - (soon.row[i] - now.row[i]) * 120, -1400, 1400);
    }
    limit.fill(1e9);
    arms.forEach(({ at }, k) => {
      // Over his head when that is the shorter way, but never through his back.
      if (Math.abs(gap[at]) > 200) gap[at] -= 360 * Math.sign(gap[at]);
      gap[at + PALM] = wrap(gap[at + PALM]);
      // Nothing on him goes faster than an arm or a leg can: what has a long way to go takes longer.
      const swing = Math.abs(gap[at]) * R * Math.max(out[at + REACH], now.row[at + REACH]);
      limit.fill(4900 / Math.max(1, swing), at, at + PALM);
      const old = gloves[k], hand = now.hands[k];
      turning[k] = old.k !== "none" && (old.k !== hand.k || old.m !== hand.m) ? { from: old, palm: out[at + PALM] } : null;
      if (turning[k]) gap[at + PALM] = rush[at + PALM] = 0;
    });
    limit.fill(4300 / Math.max(1, Math.hypot(gap[HIP], gap[HIP + 1])), HIP, LEAN);
    limit[LEAN] = limit[SPIN] = 4900 / Math.max(1, (Math.abs(gap[LEAN]) + Math.abs(gap[SPIN])) * R * 150);
    stepOver(now);
    // What he held goes, what he takes comes, and what is in both moves stays.
    const own = plan();
    stays = new Set((last.plan.things ?? []).filter((thing) => own.things?.includes(thing)));
    gaps = Object.fromEntries(Object.entries(places).filter(([thing]) => stays.has(thing)));
    leaving = [...leaving.slice(-1), { ...last, see: worn, stays }];
    worn = 0;
  }

  /** The hands to draw now. One that becomes another is turned until it points as its arm does, and changes there. */
  function glovesOf(now, frames) {
    const swap = Math.min(9, time * .55);
    return now.hands.map((hand, k) => {
      const palm = arms[k].at + PALM, old = gloves[k], turn = turning[k];
      if (turn && age < swap) {
        out[palm] = turn.palm * (1 - soft(age / swap));
        return { ...turn.from, was: null, see: 1 };
      }
      if (turn && age < swap * 2.1) out[palm] = now.row[palm] * soft((age - swap) / (swap * 1.1));
      else turning[k] = null;
      if (!old) return { ...hand, was: null, see: 1 };
      // His hands are part of the picture of a thing that he holds with both: they stay his own until it is there.
      if (hand.k === "none" && worn < 1 && old.k !== "none") return { ...old, was: null, see: 1 };
      if (old.k === hand.k && old.m === hand.m) {
        const see = Math.min(1, old.see + frames / 3);
        return { ...hand, was: see < 1 ? old.was : null, see };
      }
      return old.k === "none" || hand.k === "none" ? { ...hand, was: null, see: 1 } : { ...hand, was: { k: old.k, m: old.m }, see: .34 };
    });
  }

  function feetOf(now, seconds) {
    const quickness = 4.74 * 60 / time * .92;
    return legs.map((leg, k) => {
      const to = now.p[leg], step = steps[k];
      if (!step) return { x: to.x, y: to.y, a: to.a, dir: to.dir };
      step.age += seconds * 60;
      const mine = step.age - step.wait, w = Math.min(quickness, step.limit);
      if (mine > 0) {
        const e = Math.exp(-w * seconds);
        step.o = step.o.map((o, i) => {
          const j = step.v[i] + o * w;
          step.v[i] = (step.v[i] - j * w * seconds) * e;
          return (o + j * seconds) * e;
        });
      }
      const whole = Math.max(time * .95, 285 / w), up = step.lift * Math.sin(Math.PI * clamp(mine / whole, 0, 1)) ** 2;
      if (mine > whole * 2.4) steps[k] = null;
      let x = to.x + step.o[0], y = to.y + step.o[1];
      if (step.swings) {
        const [angle, reach] = legOf(to, now.p.hip, k), turn = (angle + step.o[0]) * R, long = reach + step.o[1];
        x = out[HIP] + (k ? 12.8 : -13.5) + Math.cos(turn) * long;
        y = out[HIP + 1] - 59 + Math.sin(turn) * long;
      }
      return {
        x, y: Math.min(0, y) - up, a: to.a + step.o[2] + up * (leg === "back" ? .5 : -.2),
        dir: clamp(to.dir + step.turn * (1 - soft(mine / (whole * .85))), -1, 1),
      };
    });
  }

  /** What he holds, wears and stands on. It comes and goes with the change and stays in his hands meanwhile. */
  function thingsOf(now, own, drawn, frames) {
    const { na, fa } = drawn, middle = [(na.w[0] + fa.w[0]) / 2, (na.w[1] + fa.w[1]) / 2], line = direction(na.w, fa.w);
    const lay = (p, plan, i, n) =>
      things(p.held && plan.holds ? { ...p, held: [...middle, wrap(line - lies[plan.holds])] } : p, drawn, plan, i, n);
    const all = [];
    for (const one of leaving) {
      one.see -= frames / 7;
      one.d += frames;
      const plan = { ...one.plan, things: (one.plan.things ?? []).filter((thing) => !one.stays.has(thing)) };
      if (one.see > 0) for (const piece of lay(one.p, plan, one.d, one.n)) all.push({ ...piece, see: (piece.see ?? 1) * soft(one.see) });
    }
    leaving = leaving.filter(({ see }) => see > 0);
    const rest = 4.74 * age / Math.max(10, time), left = (1 + rest) * Math.exp(-rest), next = {}, moved = {};
    for (const piece of lay(now.p, own, d, now.n)) {
      const { n, M } = piece, stayed = stays.has(pieceOf[n] ?? n);
      let by = [0, 0];
      if (standsAlone.has(n)) {
        // A pillow or a ball that is in both moves goes over to its new place.
        if (gaps[n]) {
          gaps[n].gap ??= [gaps[n].x - M[6], gaps[n].y - M[7]];
          by = moved[n] = gaps[n].gap.map((v) => v * left);
        }
        next[n] = { x: M[6] + by[0], y: M[7] + by[1] };
      }
      all.push({ ...piece, M: [...M.slice(0, 6), M[6] + by[0], M[7] + by[1], 1], see: (piece.see ?? 1) * (stayed ? 1 : soft(worn)) });
    }
    places = next;
    const [x, y, half, dark] = spot(now.p, own, d, now.n), thing = moved.ball ?? moved.stool;
    return { all, shade: [x + (thing?.[0] ?? 0), y, half, dark * (stays.has("ball") || stays.has("stool") ? 1 : soft(worn))] };
  }

  /** His eyes go to the visitor, and he blinks, in the moves that leave both to the page. */
  function eyesOf(own, gaze, seconds) {
    const follows = 1 - Math.exp(-seconds / .08), free = own.site || name === "wave";
    look[0] += ((gaze?.[0] ?? 0) - look[0]) * follows;
    look[1] += ((gaze?.[1] ?? 0) - look[1]) * follows;
    look[2] += ((gaze && free ? 1 : 0) - look[2]) * follows;
    if (clock > blink + .2) {
      seed = (seed * 9301 + .49297) % 1;
      blink = clock + 2.2 + 2.8 * seed;
    }
    const since = clock - blink;
    if (!own.site || since < 0) return 0;
    return since < .07 ? soft(since / .07) : since < .09 ? 1 : 1 - soft((since - .09) / .11);
  }

  function speak(mouth, m, seconds) {
    voice[0] += ((mouth ? 1 : 0) - voice[0]) * (1 - Math.exp(-seconds / .035));
    if (mouth) {
      const from = lips[mouth.shape] ?? lips.closed, to = lips[mouth.to] ?? from, t = clamp(mouth.blend ?? 0, 0, 1);
      for (let i = 0; i < 3; i++) voice[i + 1] = from[i] + (to[i] - from[i]) * t;
    }
    const [loud, open, round, wide] = voice;
    if (loud < .004) return m;
    return { ...m, o: m.o + (open - m.o) * loud, round: m.round + (round - m.round) * loud, w: m.w * (1 + (wide - 1) * loud) };
  }

  return {
    get name() { return name; },
    get drawing() { return d; },
    /** How many drawings ago he began this move. */
    get age() { return age; },
    play: change,
    /** With his cape or without it. */
    wear(on) { cape = on; },
    state: () => (born ? { out, speed, sway, look, feet, footSpeed, gloves, bare, pivot, toes, last, leaving, worn, places, clock, blink, cape } : null),
    /** Is exactly where another one stopped. Tell him next what to play. */
    follow(other) {
      const s = other.state();
      if (!s) return;
      out.set(s.out);
      before.set(s.out);
      speed.set(s.speed);
      for (const key of ["place", "rush", "before"]) sway[key].set(s.sway[key]);
      sway.speed.splice(0, 2, ...s.sway.speed);
      sway.way = s.sway.way && [...s.sway.way];
      look.splice(0, 3, ...s.look);
      feet = s.feet.map((foot) => ({ ...foot }));
      footSpeed = s.footSpeed.map((v) => [...v]);
      gloves = s.gloves.map((glove) => ({ ...glove }));
      leaving = s.leaving.map((one) => ({ ...one }));
      ({ bare, pivot, toes, last, worn, places, clock, blink, cape } = s);
      born = true;
    },
    /**
     * The next picture, `seconds` after the last one.
     * phase: rounds he has gone, for a move that the page carries · at: the drawing itself, when the page knows it
     * rate: how much faster than it was drawn · gaze: where he looks, from -1 to 1 · mouth: the sound he makes
     * mirror: the page shows him from the other side
     * pose: how the page wants him now, instead of a move · ride: how far it has carried him since the last picture, and how he is turned
     */
    step(seconds, { phase, at, rate = 1, gaze = null, mouth = null, mirror = false, pose: wanted = null, ride = null } = {}) {
      const dt = Math.min(seconds, .05), frames = dt * 60, move = moves[name], n = lengthOf(name), fresh = !born;
      if (wanted) {
        const old = given;
        given = wanted;
        // Which side of a glove is seen is settled when he takes that hand, so it never turns over on the spot.
        for (const side of ["near", "far"]) if (old?.[side].kind === wanted[side].kind) given = { ...given, [side]: { ...given[side], mirror: old[side].mirror } };
        if (name !== posed) change(posed);
      }
      clock += dt;
      age += frames;
      if (given) d = 0;
      else if (at !== undefined) d = at;
      else if (phase !== undefined) d = start + (phase - (lead ??= phase)) * n;
      else {
        d += frames * rate;
        const over = move.loop ? rounds[name] && d >= start + rounds[name] * n
          : move.to !== "free" ? d >= n - 1 : name !== "leap" && d >= n + 24;
        if (over) change("still");
      }
      const own = plan(), now = read(name, d, given), quickness = 4.74 * 60 / time;
      if (given) for (const [k, side] of ["near", "far"].entries()) given = { ...given, [side]: { ...given[side], mirror: now.hands[k].m } };
      // In a leap the page carries him through the air. His shadow stays on the floor that he left.
      if (name === "leap" && at !== undefined) now.row[STAND] *= 1 - soft((d - 17) / 6);
      for (const { at: angle } of arms) {
        // An arm goes on round the same way, past any full turn.
        if (!fresh) now.row[angle] += 360 * Math.round((before[angle] - gap[angle] - now.row[angle]) / 360);
      }
      for (let i = 0; i < SIZE; i++) {
        if (gap[i] || rush[i]) {
          const w = Math.min(quickness * pace[i], limit[i]), j = rush[i] + gap[i] * w, e = Math.exp(-w * dt);
          gap[i] = (gap[i] + j * dt) * e;
          rush[i] = (rush[i] - j * w * dt) * e;
          if (Math.abs(gap[i]) < 1e-4 && Math.abs(rush[i]) < 1e-2) gap[i] = rush[i] = 0;
        }
        out[i] = now.row[i] + gap[i];
      }
      for (const { at: base } of arms) {
        // A hand at work pulls its shoulder with it, and lets go of it softly.
        const pull = base + PULL;
        out[pull] = fresh ? now.row[pull] : before[pull] + (now.row[pull] - before[pull]) * (1 - Math.exp(-dt / .045));
      }
      gloves = glovesOf(now, frames);
      const stood = feet;
      feet = feetOf(now, dt);
      if (dt > 0 && !fresh) {
        footSpeed = feet.map((foot, k) => [foot.x - stood[k].x, foot.y - stood[k].y, foot.a - stood[k].a].map((v) => v / dt));
        for (let i = 0; i < SIZE; i++) speed[i] = (out[i] - before[i]) / dt;
      }
      before.set(out);
      born = true;

      const loose = sway.step(out, dt, fresh, ride), lids = Math.max(out[LIDS], eyesOf(own, gaze, dt)), [gx, gy, looks] = look;
      if (now.p.spin || !out[SPIN]) pivot = now.p.pivot;
      if (fresh || age > time / 2) {
        ({ bare } = now);
        toes = Boolean(now.p.toes);
      }
      worn = fresh ? 1 : Math.min(1, worn + (age > Math.min(9, time * .55) * .8 ? frames / 8 : 0));

      const root = { hip: [out[HIP], out[HIP + 1]], lean: out[LEAN], stretch: out[STRETCH] };
      const hand = ({ side, at: base }, k) => {
        const [x, y] = shoulder(root, side), angle = out[base + ANGLE] * R, reach = out[base + REACH];
        return {
          x: x + Math.cos(angle) * reach, y: y + Math.sin(angle) * reach, swung: true, bend: out[base + BEND],
          pull: out[base + PULL], kind: gloves[k].k, mirror: gloves[k].m, front: gloves[k].f,
        };
      };
      const pose = {
        ...root, x: 0, y: 0, s: 1, face: 1, spin: out[SPIN], pivot, toes, back: feet[0], front: feet[1],
        nod: [out[NOD] + gx * looks * 2.4, out[NOD + 1] + gy * looks * 1.8], tilt: out[TILT] + (gx * 1.6 + gy * 1.2) * looks,
        gaze: [out[GAZE] + (gx - out[GAZE]) * looks, out[GAZE + 1] + (gy - out[GAZE + 1]) * looks],
        lids: clamp(lids, 0, 1), talk: Math.max(0, out[TALK]), near: hand(arms[0], 0), far: hand(arms[1], 1),
      };
      const mood = Object.fromEntries(faceKeys.map((key, i) => [key, out[FACE + i]]));
      const room = { ...floor, stand: clamp(out[STAND], 0, 1) };
      let drawn = body(pose, loose, mood, room, 0);
      if (now.taken) {
        // His head is a little late; the hand on it is late with it.
        const held = grabbed(now.p, drawn), sure = fresh ? 1 : soft(age / (time * 1.5));
        for (const { side } of arms) {
          pose[side].x += (held[side].x - now.taken[side].x) * sure;
          pose[side].y += (held[side].y - now.taken[side].y) * sure;
        }
        drawn = body(pose, loose, mood, room, 0);
      }
      arms.forEach(({ at: base, drawn: key }, k) => {
        const arm = drawn[key], a = direction(arm.e, arm.w) + out[base + PALM], { m, see, was } = gloves[k];
        drawn[key] = { ...arm, a, m, see, was: was && { ...was, a } };
      });
      drawn.m = speak(mouth, drawn.m, dt);
      const { all, shade } = thingsOf(now, own, drawn, frames);
      last = { p: now.p, plan: own, d, n };
      return {
        ...drawn, cell, bare, things: all, spot: shade, L: mirror ? mirrored : light,
        dizzy: clamp(out[DIZZY], 0, 1), wink: clamp(out[WINK], 0, 1), laugh: clamp(out[LAUGH], 0, 1),
      };
    },
  };
}
