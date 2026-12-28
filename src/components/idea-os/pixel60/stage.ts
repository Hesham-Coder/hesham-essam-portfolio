// Draws every living Pixel on the page with one graphics context, at the pace of the screen.
import { withBase } from "@/lib/site";
import type { RigHand, RigPose } from "../film530/rig";
import type { MouthFrame } from "../pixel-mouth";
import { mouthOf } from "../pixel-mouth-motion";
import { driveOf, setAlive } from "./drive.mjs";

/** waiting: nothing can be drawn yet · live: he moves · drawn: this browser cannot, so his first drawings are used */
export type PixelArt = "waiting" | "live" | "drawn";
type Picture = { cell: number[]; na: { w: number[] }; fa: { w: number[] } };
type Moment = {
  phase?: number; at?: number; rate?: number; gaze?: number[] | null; mouth?: MouthFrame | null; mirror?: boolean;
  /** A pose that the page makes up itself, and how far it carried him since the last one. */
  pose?: object; ride?: { x: number; y: number; spin: number };
};
type Player = {
  readonly name: string;
  play(pose: string): void;
  wear(cape: boolean): void;
  follow(other: Player): void;
  step(seconds: number, moment?: Moment): Picture;
};
type Kit = { createPlayer(): Player; mainDrawing(name: string): number };
type Engine = {
  gl: WebGL2RenderingContext;
  dress(url: (name: string) => string): Promise<void>;
  pack(url: (name: string) => string): Promise<void>;
  pace(picture: Picture, wide: number): Promise<number>;
  draw(picture: Picture, wide: number): number;
  close(): void;
};
type Performer = {
  span: HTMLElement; canvas: HTMLCanvasElement; paint: CanvasRenderingContext2D; style: CSSStyleDeclaration;
  /** The still picture that stands in for him until he can be drawn. */
  poster: string | null;
  size: string; pose: string; cape: boolean; speech: boolean; told: string | null; player: Player | null;
  /** Everything around him that may carry him, turn him or speak for him, nearest first. */
  around: HTMLElement[]; show: HTMLElement | null; tracks: boolean;
  near: boolean; hidden: boolean; dirty: boolean; since: number; shown: number;
  /** His picture on the page in screen pixels, how much the page enlarges it, and when that was last looked at. */
  wide: number; high: number; zoom: number; zoomed: number; small: number;
  /** The way the page turns him, and the way he is seen: from -1 to 1 while he turns round. */
  side: number; seen: number; turn: { from: number; at: number } | null;
  middle: { x: number; y: number; high: number } | null; measured: number;
};

// ---- The engine -----------------------------------------------------------------------------------------------------

let art: PixelArt = "waiting", kit: Kit | null = null, engine: Engine | null = null, loading: Promise<void> | null = null, fine = 2, losses = 0;
/** How many pixels he gets at most for one of the page's. A phone has three, but nobody sees the third. */
let dense = 2;
let prepare: () => Promise<unknown> = async () => undefined;
const listeners = new Set<() => void>();
export const watchArt = (tell: () => void) => { listeners.add(tell); return () => { listeners.delete(tell); }; };
export const currentArt = () => art;
/** What has to be there before his first drawings can take over. */
export const beforeDrawings = (ready: () => Promise<unknown>) => { prepare = ready; };
function setArt(next: PixelArt) {
  if (art === next) return;
  art = next;
  setAlive(next === "live");
  listeners.forEach((tell) => tell());
}
const giveUp = () => prepare().catch(() => undefined).then(() => setArt("drawn"));

const pause = (ms: number) => new Promise((next) => setTimeout(next, ms));
// His body and his face are the same pictures as in the film. Only the sheet with his glasses has more on it.
const picture = (name: string) => withBase(`/images/idea-os/${/^(atlas|head[0-4])/.test(name) ? "pixel-live" : "pixel60"}/${name}.avif`);

async function build() {
  const [player, { pixelLive }] = await Promise.all([
    import("./player.mjs") as unknown as Promise<Kit>,
    import("./kit/tool/engine/pixel-live.mjs") as unknown as Promise<{ pixelLive(canvas: HTMLCanvasElement, how: { careful: boolean }): Promise<Engine | null> }>,
  ]);
  const canvas = document.createElement("canvas");
  let lost = false;
  canvas.addEventListener("webglcontextlost", () => {
    lost = true;
    engine = null;
    loading = null;
    // It happens to a phone that was put away. He keeps his last picture and goes on when there is a new context.
    if (++losses > 3) void giveUp();
    else void pause(400).then(wake);
  });
  const made = await pixelLive(canvas, { careful: true });
  if (!made || lost) return giveUp();
  await made.dress(picture);
  // What this device cannot paint in time gets a coarser picture, and after that his first drawings.
  const one = player.createPlayer(), wide = Math.max(240, ...[...cast].map((p) => p.canvas.width));
  one.play("still");
  const time = async (size: number, enough: number) => {
    let best = Infinity;
    for (let i = 0; i < 4 && best > enough; i++) best = Math.min(best, await made.pace(one.step(0), size));
    return best;
  };
  fine = 2;
  if (!document.hidden && await time(Math.min(960, wide * 2), 8) > 8) {
    fine = 1;
    if (await time(Math.min(960, wide), 13) > 13) {
      const share = 1.25 / Math.min(dense, devicePixelRatio);
      if (share > .8 || await time(Math.min(960, wide * share), 13) > 13) { made.close(); return giveUp(); }
      dense = 1.25;
    }
  }
  if (lost) return;
  engine = made;
  kit = player;
  for (const p of cast) p.dirty = true;
  setArt("live");
  run();
  // What he holds and wears comes last.
  await made.pack(picture).catch(() => undefined);
  for (const p of cast) p.dirty = true;
  run();
}

/** Gets everything ready, once the page has nothing better to do. The film paints its own Pixel and needs all the room there is. */
function wake() {
  if (loading || art === "drawn" || !cast.size || document.documentElement.dataset.film) return;
  const soon = window.requestIdleCallback ?? ((begin: () => void) => window.setTimeout(begin, 200));
  loading = new Promise<void>((ready) => soon(() => ready(), { timeout: 700 })).then(build).catch(giveUp);
}

// ---- Everybody on the page ------------------------------------------------------------------------------------------

const cast = new Set<Performer>();
let left: Performer[] = [], request = 0, last = 0, pointer: { x: number; y: number } | null = null;
let calm: MediaQueryList | null = null, onScreen: IntersectionObserver, sizes: ResizeObserver, turns: MutationObserver;
const owner = new WeakMap<Element, Performer>();

function begin() {
  if (calm) return;
  calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const again = () => { for (const p of cast) p.dirty = true; run(); };
  calm.addEventListener("change", again);
  onScreen = new IntersectionObserver((all) => {
    for (const { target, isIntersecting } of all) { const p = owner.get(target); if (p) p.near = isIntersecting; }
    run();
  }, { rootMargin: "20px" });
  sizes = new ResizeObserver((all) => {
    for (const { target, devicePixelContentBoxSize: exact, contentRect } of all) {
      const p = owner.get(target);
      if (!p) continue;
      const wide = contentRect.width * devicePixelRatio, real = exact?.[0], sure = real && Math.abs(real.inlineSize - wide) < 2;
      p.wide = sure ? real.inlineSize : wide;
      p.high = sure ? real.blockSize : contentRect.height * devicePixelRatio;
      if (fit(p) && !p.hidden) show(p, 0, performance.now());
    }
  });
  // The page turns him round at once. He is given a few drawings for it, from this very picture on.
  // And whoever is uncovered in this moment has to be there before the page is painted.
  turns = new MutationObserver(() => { for (const p of cast) { face(p); if (p.hidden) uncover(p); } });
  const motion = new MutationObserver(again);
  for (const shell of document.querySelectorAll("main")) motion.observe(shell, { attributes: true, attributeFilter: ["data-motion"] });
  new MutationObserver(wake).observe(document.documentElement, { attributes: true, attributeFilter: ["data-film"] });
  document.addEventListener("pointermove", (event) => { pointer = event.pointerType === "touch" ? null : { x: event.clientX, y: event.clientY }; }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointer = null; }, { passive: true });
}

/** Gives him as many pixels as he covers on the screen. True when his canvas is empty after it. */
function fit(p: Performer) {
  const most = Math.min(p.zoom * Math.min(1, dense / devicePixelRatio), 1200 / Math.max(1, p.wide));
  const wide = Math.max(1, Math.round(p.wide * most)), high = Math.max(1, Math.round(p.high * most));
  if (p.canvas.width === wide && p.canvas.height === high) return false;
  p.canvas.width = wide;
  p.canvas.height = high;
  return p.dirty = true;
}
/** How much the page enlarges him, as on a flight that starts from his big picture. */
function zoomOf(p: Performer) {
  if (p.size !== "roam" && p.size !== "show") return 1;
  const scale = p.canvas.getBoundingClientRect().height / (p.canvas.offsetHeight || 1);
  return scale < 1.3 ? 1 : scale < 2.1 ? 2 : scale < 3.1 ? 3 : 4;
}
/** A bigger size is taken at once, a smaller one only when it lasts. */
function lookCloser(p: Performer, now: number) {
  if (now - p.zoomed < 90) return;
  p.zoomed = now;
  const zoom = zoomOf(p);
  if (zoom >= p.zoom) p.small = now;
  if (zoom > p.zoom || now - p.small > 500) p.zoom = zoom;
}

/** Which way the page shows him now. */
function sideOf(p: Performer) {
  let side = p.show && Number(p.show.style.getPropertyValue("--actor-facing")) === -1 ? -1 : 1;
  for (const node of p.around) if (node.dataset.facing) { side *= Number(node.dataset.facing) < 0 ? -1 : 1; break; }
  return p.size === "scene" && p.style.scale.startsWith("-1") ? -side : side;
}
const turning = 8;
function face(p: Performer) {
  const side = sideOf(p);
  if (side === p.side) return;
  p.side = side;
  if (!p.player || p.hidden) { p.seen = side; p.turn = null; }
  else p.turn = { from: p.seen, at: 0 };
  lay(p);
}
function turnOn(p: Pick<Performer, "turn" | "seen" | "side">, seconds: number) {
  if (!p.turn) return;
  p.turn.at += seconds * 60 / turning;
  const t = Math.min(1, p.turn.at);
  p.seen = p.turn.from + (p.side - p.turn.from) * t * t * (3 - 2 * t);
  if (t === 1) p.turn = null;
}
/** While he turns he gets narrower and wider again, seen from the front for a moment. */
const widthOf = (p: Pick<Performer, "seen">) => Math.sign(p.seen || 1) * Math.max(.34, Math.abs(p.seen));
function lay(p: Performer) {
  const scale = widthOf(p) * p.side;
  const text = Math.abs(scale - 1) < .001 ? "" : `scaleX(${scale.toFixed(3)})`;
  if (p.canvas.style.transform !== text) p.canvas.style.transform = text;
}

type Place = { x: number; y: number; high: number };
/** What there is to know about one of him, for another one who goes on from there. */
type Seen = Pick<Performer, "player" | "told" | "shown" | "seen" | "middle"> & {
  /** Goes, now that the other one is here. */
  release?: () => void;
};
const middleOf = (p: Performer): Place => {
  const box = p.span.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height * .34, high: box.height };
};
/** Another one of him who was seen at this place a moment ago. The visitor must not notice that it is another. */
function forerunner(p: Seen, here: Place, now: number) {
  let best: Seen | null = null, least = Infinity;
  for (const other of [...cast, ...left, ...puppets] as Seen[]) {
    if (other === p || !other.player || other.told === null || now - other.shown > 260) continue;
    const there = cast.has(other as Performer) ? middleOf(other as Performer) : other.middle!, far = Math.hypot(here.x - there.x, here.y - there.y);
    if (far < least && far < Math.max(here.high, there.high) * .7) { least = far; best = other; }
  }
  return best;
}

const quiet = (p: Performer) => p.size === "dock" || calm!.matches || p.show?.dataset.showReduced === "true" || !!p.span.closest('[data-motion="essential"]');

function momentOf(p: Performer, player: Player, now: number): Moment {
  const moment: Moment = { mirror: p.seen < 0 };
  for (const node of p.around) {
    const known = driveOf(node);
    if (known?.name !== player.name) continue;
    if (known.phase !== undefined) moment.phase = known.phase;
    else if (known.at !== undefined) moment.at = known.at;
    else if (known.ms !== undefined) moment.at = known.from! + (known.to! - known.from!) * Math.max(0, Math.min(1, (now - known.since!) / known.ms));
    if (known.rate) moment.rate = known.rate;
    break;
  }
  if (p.show) {
    const read = (name: string) => parseFloat(p.show!.style.getPropertyValue(name)) || 0;
    // The page has already turned these the way he faces.
    if (read("--look-active") > .05) moment.gaze = [Math.max(-1, Math.min(1, read("--look-x") / 8)), Math.max(-1, Math.min(1, read("--look-y") / 5))];
  } else if (pointer && p.tracks) {
    if (!p.middle || now - p.measured > 90) { p.middle = middleOf(p); p.measured = now; }
    const { x, y, high } = p.middle, toward = (offset: number) => offset / (high * .55 + Math.abs(offset));
    moment.gaze = [toward(pointer.x - x) * 1.1 * (p.seen < 0 ? -1 : 1), toward(pointer.y - y)];
  }
  if (p.speech || p.show?.dataset.voicing === "true") {
    moment.mouth = p.around.map(mouthOf).find(Boolean) ?? { shape: "closed", to: "closed", blend: 0 };
  }
  return moment;
}

/** Draws a picture of him and lays it on his canvas. */
function put(picture: Picture, { canvas, paint }: Pick<Performer, "canvas" | "paint">) {
  const wide = Math.round(canvas.width * (canvas.width <= 480 ? fine : 1)), high = engine!.draw(picture, wide), from = engine!.gl.canvas;
  paint.globalCompositeOperation = "copy";
  paint.drawImage(from, 0, from.height - high, wide, high, 0, 0, canvas.width, canvas.height);
}

/** Paints him as he is `seconds` after his last picture. */
function show(p: Performer, seconds: number, now: number) {
  if (!engine || !kit) return;
  let next: Picture;
  if (quiet(p)) {
    if (!p.dirty && p.told === p.pose) return;
    p.player = kit.createPlayer();
    p.player.wear(p.cape);
    p.player.play(p.pose);
    p.turn = null;
    p.seen = p.side;
    next = p.player.step(0, { at: kit.mainDrawing(p.pose), mirror: p.seen < 0 });
  } else {
    if (p.show?.dataset.showPaused === "true" && p.told !== null && !p.dirty) { p.shown = now; return; }
    if (!p.player || p.since) {
      const other = forerunner(p, middleOf(p), now);
      if (other || !p.player || now - p.since > 500) {
        p.player = kit.createPlayer();
        p.told = null;
        if (other) {
          p.player.follow(other.player!);
          p.turn = other.seen === p.side ? null : { from: other.seen, at: 0 };
          p.seen = p.turn ? other.seen : p.side;
          seconds = 1 / 60;
        } else if (p.poster) {
          // He begins as he stands in the still picture that the visitor has seen until now.
          p.player.play(p.poster);
          p.player.step(0, { at: kit.mainDrawing(p.poster) });
          seconds = 1 / 60;
        }
      }
      p.since = 0;
      // There is only one of him. Whoever has been let go is gone when he comes back, wherever that is.
      for (const one of puppets) if (one.free) one.release!();
    }
    p.player.wear(p.cape);
    if (p.told !== p.pose) p.player.play(p.pose);
    turnOn(p, seconds);
    next = p.player.step(seconds, momentOf(p, p.player, now));
  }
  lay(p);
  p.told = p.pose;
  put(next, p);
  if (!p.shown) p.canvas.dataset.drawn = "";
  p.poster = null;
  p.shown = now;
  p.dirty = false;
}

const isHidden = (p: Performer) => !p.near || p.style.visibility === "hidden" || !p.wide;
function uncover(p: Performer) {
  if (!engine || isHidden(p)) return;
  const now = p.small = p.zoomed = performance.now();
  p.hidden = false;
  p.zoom = zoomOf(p);
  fit(p);
  show(p, 0, now);
}

function run() { if (!request && engine) request = requestAnimationFrame(frame); }
function frame(now: number) {
  request = 0;
  // On a screen that is faster than 90 Hz every other refresh is enough.
  if (last && now - last < 9.5) return run();
  const seconds = last ? Math.min(.05, (now - last) / 1000) : 1 / 60;
  last = now;
  let moving = false;
  for (const p of cast) {
    if (isHidden(p)) {
      if (!p.hidden) p.since = now;
      p.hidden = true;
    } else if (p.hidden) uncover(p);
    else {
      lookCloser(p, now);
      fit(p);
      show(p, seconds, now);
    }
    // One who is only covered may come back at any moment.
    if (p.near && !quiet(p)) moving = true;
  }
  left = left.filter((p) => now - p.shown < 300);
  if (moving) run(); else last = 0;
}

/** A new one of him enters the page. */
export function enter(span: HTMLElement, canvas: HTMLCanvasElement, size: string, poster: string | null) {
  begin();
  const around: HTMLElement[] = [];
  for (let node = span.parentElement; node && node.tagName !== "BODY"; node = node.parentElement) around.push(node);
  const p: Performer = {
    span, canvas, paint: canvas.getContext("2d")!, style: getComputedStyle(span), poster, size, pose: "still", cape: false, speech: false,
    told: null, player: null, around, show: span.closest<HTMLElement>("[data-show-actor]"), tracks: !!span.closest("[data-pixel-track]"),
    near: true, hidden: false, dirty: true, since: 0, shown: 0, wide: canvas.offsetWidth * devicePixelRatio, high: canvas.offsetHeight * devicePixelRatio,
    zoom: 1, zoomed: -Infinity, small: 0, side: 1, seen: 1, turn: null, middle: null, measured: 0,
  };
  owner.set(canvas, p);
  cast.add(p);
  p.side = p.seen = sideOf(p);
  for (const node of around.slice(0, 5)) turns.observe(node, { attributes: true, attributeFilter: node === p.show ? ["style"] : ["data-facing", "data-visible", "data-away", "data-held", "data-swing", "data-act"] });
  onScreen.observe(canvas);
  try { sizes.observe(canvas, { box: "device-pixel-content-box" }); } catch { sizes.observe(canvas); }
  wake();
  return {
    play(pose: string, cape: boolean, speech: boolean) {
      Object.assign(p, { pose, cape, speech, dirty: p.dirty || p.pose !== pose || p.cape !== cape });
      face(p);
      if (engine && !p.shown) {
        // His first picture is there as soon as he is.
        p.hidden = true;
        p.since = performance.now();
        uncover(p);
      }
      run();
    },
    leave() {
      if (p.player && !p.hidden) { p.middle = middleOf(p); left.push(p); }
      cast.delete(p);
      onScreen.unobserve(canvas);
      sizes.unobserve(canvas);
    },
  };
}

// ---- When the page moves him itself ---------------------------------------------------------------------------------

type Puppet = Seen & {
  canvas: HTMLCanvasElement; paint: CanvasRenderingContext2D;
  /** The biggest one of his units has been so far, in CSS pixels. His canvas is made for that. */
  size: number; side: number; turn: Performer["turn"]; hung: number; mood: { gasp: number; dir: number; pull: [number, number] };
  root: { x: number; y: number } | null; at: number;
  /** The page has let him go: he only waits for the one who comes after him. */
  free: boolean;
};
const puppets = new Set<Puppet>();
/** The room around him in the picture. While he swings he may be turned over in it. */
const room = [-370, -560, 760, 700];
const toward = (from: number, to: number, seconds: number, time: number) => from + (to - from) * (1 - Math.exp(-seconds / time));

const between = (low: number, value: number, high: number) => Math.max(low, Math.min(high, value));
/** How much his shoulder does for a hand: nothing when it hangs, more when what he wants is out of his reach. */
function pullOf({ hip, lean }: RigPose, { x, y, kind }: RigHand, from: number) {
  const a = lean * Math.PI / 180, sx = hip[0] + from * Math.cos(a) + 78 * Math.sin(a), sy = -98.6 + hip[1] + from * Math.sin(a) - 78 * Math.cos(a);
  return kind === "relax" ? 0 : 1 + between(0, (Math.hypot(x - sx, y - sy) - 84) / 10, 1.5);
}
/** The poses of the pranks were made for his first jointed drawings. This tells them in the way he knows now. */
function told(rig: RigPose, { gasp, dir, pull }: Puppet["mood"]) {
  const calm = 1 - gasp, strain = calm * rig.frown, gay = calm * (1 - rig.frown);
  // An open hand in front of him is laid flat on what he pushes.
  const hand = ({ x, y, kind, a, mirror, front }: RigHand, side: 0 | 1) =>
    ({ x, y, kind, a: a ?? (kind === "open" ? -58 : undefined), flat: a === undefined ? between(0, (x - 10) / 50, 1) : 1, mirror, front, pull: pull[side] });
  // With both arms up his head sinks between his shoulders.
  const sunk = 20 * between(0, Math.min(...pull) - 1, 1.5) / 1.5;
  return {
    hip: rig.hip, lean: rig.lean, stretch: rig.stretch, spin: rig.spin, pivot: rig.pivot, nod: [rig.nod[0], rig.nod[1] + sunk], tilt: rig.tilt, gaze: rig.gaze, lids: rig.lids, talk: rig.talk,
    face: { gasp, strain: .9 * strain, found: .45 * gay * rig.brow, fond: .5 * gay * rig.smile },
    near: hand(rig.near, 0), far: hand(rig.far, 1), back: { ...rig.back, dir }, front: rig.front, stand: Math.min(1, rig.shadow * 1.25),
  };
}

/** For the pranks: he hangs from the arrow, shoves a window or runs off with a sign, and the page works out every pose. */
export function puppet(canvas: HTMLCanvasElement) {
  const p: Puppet = {
    canvas, paint: canvas.getContext("2d")!, player: null, told: null, shown: 0, seen: 1, middle: null,
    size: 0, side: 1, turn: null, hung: 0, mood: { gasp: 0, dir: -1, pull: [0, 0] }, root: null, at: 0, free: false,
  };
  /** The middle between his hands, for what he carries. */
  let hands: { x: number; y: number; turn: number } | undefined;
  let timer = 0, here = false;
  p.release = () => {
    clearTimeout(timer);
    timer = 0;
    canvas.style.visibility = "hidden";
    canvas.removeAttribute("data-pixel-swing");
    puppets.delete(p);
    p.player = null;
  };
  /** Where he is in the window: his stage may be a part of the page that moves. */
  const inWindow = ({ x, y, high }: Place) => { const box = canvas.parentElement!.getBoundingClientRect(); return { x: x + box.left, y: y + box.top, high }; };
  return {
    /** Shows him as the page wants him now, or lets him go. Tells where his hands are in the page. */
    show(rig?: RigPose) {
      if (!rig) {
        // He stays until the one who comes after him has taken his place.
        if (here) {
          p.middle = inWindow(p.middle!);
          p.free = true;
          timer = window.setTimeout(p.release!, 250);
        } else if (!timer) p.release!();
        here = false;
        return undefined;
      }
      if (!engine || !kit) return undefined;
      const now = performance.now(), { x, y, s, pivot, spin } = rig, side = rig.face < 0 ? -1 : 1;
      p.middle = { x, y: y - 160 * s, high: 369 * s };
      const fresh = !here;
      if (fresh) {
        here = true;
        p.free = false;
        const other = forerunner(p, inWindow(p.middle), now);
        clearTimeout(timer);
        timer = 0;
        p.player = kit.createPlayer();
        p.at = now - 1000 / 60;
        p.size = p.hung = 0;
        p.root = p.turn = null;
        p.side = p.seen = side;
        p.mood = { gasp: rig.head === "gasp" ? 1 : 0, dir: rig.back.dir, pull: [0, 0] };
        if (other?.player) {
          p.player.follow(other.player);
          p.seen = other.seen;
          if (p.seen !== side) p.turn = { from: p.seen, at: 0 };
        }
        puppets.add(p);
      }
      const seconds = Math.min(.05, (now - p.at) / 1000);
      // A second picture for the same refresh would be thrown away.
      if (!fresh && seconds < .0045) return hands;
      p.at = now;
      if (side !== p.side) {
        p.side = side;
        p.turn = { from: p.seen, at: 0 };
      }
      turnOn(p, seconds);
      p.mood.gasp = toward(p.mood.gasp, rig.head === "gasp" ? 1 : 0, seconds, .045);
      p.mood.dir = toward(p.mood.dir, rig.back.dir, seconds, .05);
      p.mood.pull = [toward(p.mood.pull[0], pullOf(rig, rig.near, -35.5), seconds, .06), toward(p.mood.pull[1], pullOf(rig, rig.far, 34), seconds, .06)];
      // His hip in the page, wherever he is held. What is loose on him follows it.
      const a = spin * Math.PI / 180, dx = rig.hip[0] - pivot[0], dy = -98.6 + rig.hip[1] - pivot[1];
      const root = { x: x + (pivot[0] + dx * Math.cos(a) - dy * Math.sin(a)) * s * side, y: y + (pivot[1] + dx * Math.sin(a) + dy * Math.cos(a)) * s };
      const ride = { x: p.root ? (root.x - p.root.x) / s * side : 0, y: p.root ? (root.y - p.root.y) / s : 0, spin };
      p.root = root;
      const next = p.player!.step(seconds, { pose: told(rig, p.mood), ride, mirror: p.seen < 0 });
      // The hand that he hangs by is exactly on what it holds.
      const { far } = rig, hangs = far.kind === "fist" && far.x === pivot[0] && far.y === pivot[1];
      p.hung = toward(p.hung, hangs ? 1 : 0, seconds, .05);
      const by = [(pivot[0] - next.fa.w[0]) * p.hung, (pivot[1] - next.fa.w[1]) * p.hung];
      if (s > p.size * 1.02) p.size = p.size ? s * 1.3 : s;
      const [left, top, wide, high] = room, big = p.size, sharp = Math.min(devicePixelRatio, dense, 1200 / (wide * big));
      const cols = Math.round(wide * big * sharp), rows = Math.round(high * big * sharp);
      if (canvas.width !== cols || canvas.height !== rows) {
        canvas.width = cols;
        canvas.height = rows;
        canvas.style.width = `${wide * big}px`;
        canvas.style.height = `${high * big}px`;
      }
      const across = widthOf(p) * s;
      canvas.style.transform = `translate(${x + by[0] * across}px, ${y + by[1] * s}px) scale(${across / big}, ${s / big}) translate(${left * big}px, ${top * big}px)`;
      put({ ...next, cell: room }, p);
      if (canvas.style.visibility !== "visible") canvas.style.visibility = "visible";
      p.told = "posed";
      p.shown = now;
      const [near, other] = [next.na.w, next.fa.w];
      hands = {
        x: x + (by[0] + (near[0] + other[0]) / 2) * across, y: y + (by[1] + (near[1] + other[1]) / 2) * s,
        turn: Math.atan2(other[1] - near[1], Math.max(40, other[0] - near[0])) * 180 / Math.PI * p.seen,
      };
      return hands;
    },
    leave() { p.release!(); },
  };
}
