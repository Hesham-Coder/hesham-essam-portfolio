import type { Language } from "./copy";
import type { Pose } from "./PixelCharacter";
import type { PixelTrip, Point } from "./PixelFlight";
import { scriptFor, type Stage } from "./pixel-scenes";

/** What the page currently wants from him. React updates it, the engine reads it. */
export type ResidentInput = {
  lang: Language;
  /** A gesture that outranks whatever he was about to do: talking, sleeping, waving. */
  gesture?: Pose;
  trip?: PixelTrip;
  /** The guide panel is open. */
  open: boolean;
  /** He is dangling from the visitor's hand. */
  held: boolean;
  /** A page where he should stay out of the way. */
  calm: boolean;
  playful: boolean;
  mayTalk: () => boolean;
  /** The visitor asked him to be quiet. */
  isQuiet: () => boolean;
  onSpoke: () => void;
  onTripEnd: (trip: PixelTrip) => void;
  onPose: (pose: Pose) => void;
  onSay: (line: string) => void;
  onSound: (sound: "step" | "drop" | "cheer") => void;
};
type Parts = { layer: HTMLElement; actor: HTMLElement; body: HTMLElement; say: HTMLElement; ball: HTMLElement; tile: HTMLElement; ledge: HTMLElement; burst: HTMLElement };
/** One behaviour. It runs until it yields, once per frame, and cleans up in `finally`. */
type Act = Generator<void, void, void>;
type Spot = { x: () => number; perch?: HTMLElement };

/** Where he was when he last left the screen, so the next scene can pick him up from there. */
export const lastSeen = { x: 0, y: 0, width: 0, at: -Infinity };

/** Opening scenes play once per visit. */
const played = new Set<string>();

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));
const activeWindow = '[data-window][data-active="true"]:not([hidden])';
const controls = "a, button, input, textarea, select, summary, label, iframe, [role=button]";
const gravity = 1900;
// How far down each drawing his weight rests. The rest stand on their feet.
const soles: Partial<Record<Pose, number>> = { sit: .7, parachute: .86 };

const offers: Record<string, [string, string]> = {
  work: ["ده شغل هشام كله. دوس عليه وأنا أفتحهولك.", "This is all of Hesham’s work. Click it and I’ll open it."],
  about: ["عايز تعرف هشام أكتر؟ دوس هنا.", "Want to know Hesham better? Click here."],
  pop: ["معاك فكرة ومش عارف تبدأ؟ جرّب دي.", "Got an idea and no starting point? Try this."],
  lab: ["هنا التجارب اللي بنلعب بيها. دوس وجرّب.", "This is where we play with experiments. Click to try."],
  inbox: ["كل فكرة تحفظها هتلاقيها هنا.", "Every idea you save ends up in here."],
  contact: ["عايز تكلّم هشام؟ دوس هنا وأنا أظبطها.", "Want to talk to Hesham? Click here and I’ll set it up."],
};

export function createResident({ layer, actor, body, say, ball, tile, ledge, burst }: Parts, input: { current: ResidentInput }) {
  const desktop = layer.closest("main") ?? document.body;
  const footer = desktop.querySelector("footer");
  const width = actor.offsetWidth || 120;
  const height = actor.offsetHeight || 100;
  const half = width * .27;

  let now = 0;
  let dt = .016;
  let x = 0;
  let y = 0;
  let facing = 1;
  let lean = 0;
  let squash = 0;
  let pose: Pose = "still";
  let saying = "";
  /** What he stands on: the taskbar, a window, or nothing while he is in the air. */
  let ground: "floor" | HTMLElement | undefined;
  let anchor: { left: number; top: number } | undefined;
  let shaken = 0;
  let act: Act | undefined;
  let kind = "";
  let serving: PixelTrip | undefined;
  let frame = 0;
  let turn = 0;
  let passable = true;
  let checked = 0;

  const pointer = { x: innerWidth / 2, y: innerHeight / 2, at: -Infinity, speed: 0, seen: false, down: false, over: undefined as Element | undefined };
  const attention = { target: undefined as HTMLElement | undefined, since: 0, served: undefined as HTMLElement | undefined, at: -Infinity };
  let scrolled = -Infinity;
  let used = performance.now();
  let hung = performance.now() - 25000;
  let offered = performance.now() - 30000;
  /** Something on the page he is standing on during a scene. */
  let prop: { node: HTMLElement; part: number } | undefined;
  let scene: { page?: string; cued: number } = { page: undefined, cued: Infinity };
  let answer: { run: () => Act; at: number } | undefined;
  let answered = -Infinity;
  let looked = 0;
  let nod: { pose: Pose; left: number } | undefined;
  const thanked = new Set<string>();

  const rect = (node?: Element | null) => {
    if (!node?.isConnected) return;
    const box = node.getBoundingClientRect();
    return box.width && box.height ? box : undefined;
  };
  const floor = () => footer?.getBoundingClientRect().top ?? innerHeight - 66;
  const pane = () => desktop.querySelector<HTMLElement>(activeWindow);
  const isTyping = () => !!document.activeElement?.closest('input:not([type="radio"], [type="checkbox"]), textarea, select');
  const inside = (value: number) => clamp(value, half + 4, innerWidth - half - 4);

  /** A window he can stand on: visible, in front, and not filling the screen. */
  function perchTop(node?: HTMLElement | null) {
    if (!node?.isConnected || node.hidden || node.dataset.active !== "true" || node.dataset.placement === "max") return;
    const box = rect(node);
    return box && box.top > height * .7 && box.top < floor() - height ? box : undefined;
  }

  function draw(next: Pose) {
    if (next === pose) return;
    pose = next;
    input.current.onPose(next);
  }
  function speak(line: string) {
    if (line === saying) return;
    saying = line;
    input.current.onSay(line);
  }
  const face = (dx: number, slack = 0) => { if (Math.abs(dx) > slack) facing = dx > 0 ? 1 : -1; };
  const watch = () => face(pointer.x - x, 46);

  /** On a window near the top edge there is only headroom to sit. */
  const cramped = () => ground instanceof HTMLElement && y < height * 1.12;

  // ---- Movement -----------------------------------------------------------

  function* stay(ms: number, drawing: Pose, look?: () => void): Act {
    const until = now + ms;
    while (now < until) { draw(drawing); look?.(); yield; }
  }

  function* walkTo(target: () => number, hurry = false): Act {
    let speed = 0;
    let run = hurry;
    while (true) {
      const box = ground instanceof HTMLElement ? perchTop(ground) : undefined;
      const goal = box ? clamp(target(), box.left + half, box.right - half) : inside(target());
      const left = goal - x;
      if (Math.abs(left) < 3) break;
      run ||= Math.abs(left) > 330;
      const top = run ? height * 3.5 : height * 1.35;
      speed = Math.min(top, speed + top * 5 * dt, Math.max(height * .7, Math.abs(left) * 6));
      face(left);
      x += Math.sign(left) * Math.min(Math.abs(left), speed * dt);
      draw(run ? "run" : "walk");
      yield;
    }
    lean = 0;
  }

  /** A jump along an arc to somewhere that may move while he is in the air. */
  function* leapTo(target: () => Point | undefined, drawing: Pose = "leap", lift = 46): Act {
    const from = { x, y };
    ground = undefined;
    let to = target() ?? from;
    yield* crouch();
    const time = clamp(Math.hypot(to.x - from.x, to.y - from.y) * 1.05 + 260, 380, 820);
    const start = now;
    while (now - start < time) {
      to = target() ?? to;
      const t = (now - start) / time;
      face(to.x - from.x, 12);
      x = from.x + (to.x - from.x) * t;
      const high = Math.max(lift, from.y - to.y > 0 ? lift : height * .5);
      y = from.y + (to.y - from.y) * t - 4 * high * t * (1 - t);
      lean = clamp((to.x - from.x) * .04, -12, 12) * (1 - t);
      draw(drawing);
      yield;
    }
    x = to.x;
    y = to.y;
    lean = 0;
  }
  function* crouch(): Act {
    const until = now + 90;
    while (now < until) { squash = .13; yield; }
    squash = -.08;
  }

  function stand(on: "floor" | HTMLElement) {
    ground = on;
    const box = on === "floor" ? undefined : rect(on);
    anchor = box && { left: box.left, top: box.top };
    y = box ? box.top : floor();
    lean = 0;
  }

  function* fall(vx = 0, vy = 0, rising: Pose = "hang"): Act {
    ground = undefined;
    prop = undefined;
    let chute = false;
    let peak = y;
    while (true) {
      vy += gravity * dt;
      peak = Math.min(peak, y);
      if (!chute && floor() - peak > height * 2.6 && vy > 520 && floor() - y > height * 1.2) { chute = true; input.current.onSound("drop"); }
      if (chute) {
        vy += (235 - vy) * Math.min(1, 7 * dt);
        vx *= 1 - Math.min(1, 1.6 * dt);
        lean = Math.sin(now / 330) * 7;
      } else lean = clamp(vx * .02, -20, 20);
      const before = y;
      x += vx * dt;
      if (x !== inside(x)) { x = inside(x); vx *= -.45; }
      y += vy * dt;
      draw(chute ? "parachute" : vy < 0 ? rising : "hang");
      const window = pane();
      const box = perchTop(window);
      if (window && box && vy > 0 && before <= box.top && y >= box.top && x > box.left + half && x < box.right - half) { stand(window); break; }
      if (y >= floor()) { stand("floor"); break; }
      yield;
    }
    squash = .2;
    yield* stay(190, "land");
    if (!chute && vy > 900) yield* stay(620, "dust");
  }

  function* descend(): Act {
    const box = ground instanceof HTMLElement ? perchTop(ground) : undefined;
    if (!box) return;
    const side = Math.abs(x - box.left) < Math.abs(x - box.right) ? -1 : 1;
    yield* walkTo(() => side < 0 ? box.left + half : box.right - half);
    yield* stay(260, "edge", () => { facing = side; });
    yield* fall(side * 170, -260);
  }

  /** Up the side of the front window, hand over hand, then onto its top edge. */
  function* climb(): Act {
    const window = pane();
    let box = perchTop(window);
    if (!window || !box) return;
    const room = [box.left, innerWidth - box.right];
    const side = room[0] > width * .5 && (room[1] < width * .5 || Math.abs(x - box.left) < Math.abs(x - box.right)) ? 0 : 1;
    if (room[side] < width * .42) return;
    const beside = () => {
      const current = perchTop(window);
      return current ? side ? current.right + half * .8 : current.left - half * .8 : undefined;
    };
    yield* walkTo(() => beside() ?? x);
    facing = side ? -1 : 1;
    yield* stay(320, "stretch");
    yield* leapTo(() => ({ x: beside() ?? x, y: floor() - height * .45 }), "climb", 6);
    while (true) {
      box = perchTop(window);
      const edge = beside();
      if (!box || edge === undefined || pointer.down) return yield* fall();
      x = edge;
      facing = side ? -1 : 1;
      // Pulls himself up in heaves rather than sliding.
      y -= height * (1.5 + Math.sin(now / 95) * 1.3) * dt;
      draw("scramble");
      if (y - height * .55 < box.top) break;
      yield;
    }
    const until = now + 420;
    while (now < until) {
      if (!perchTop(window)) return yield* fall();
      draw("edge");
      yield;
    }
    yield* leapTo(() => {
      const current = perchTop(window);
      return current && { x: side ? current.right - width * .55 : current.left + width * .55, y: current.top };
    }, "leap", 26);
    if (perchTop(window)) stand(window); else yield* fall();
  }

  // ---- Places to rest -----------------------------------------------------

  /** True when nothing he would cover can be pressed. */
  function clear(atX: number, atY: number) {
    for (const [dx, dy] of [[0, .15], [0, .5], [0, .85], [-.7, .5], [.7, .5]]) {
      const px = atX + dx * half, py = atY - height * dy;
      if (px < 0 || py < 0 || px > innerWidth || py > innerHeight) continue;
      const hit = document.elementsFromPoint(px, py).find((node) => !layer.contains(node));
      if (hit?.closest(controls)) return false;
    }
    return true;
  }

  function lanes(): Spot[] {
    const box = rect(pane());
    if (!box) return [.25, .5, .75].map((part) => ({ x: () => innerWidth * part }));
    const found: Spot[] = [];
    const shortcuts = rect(desktop.querySelector("button[data-current]")?.parentElement);
    const start = shortcuts && shortcuts.left < innerWidth / 2 ? shortcuts.right : 0;
    const end = shortcuts && shortcuts.left > innerWidth / 2 ? shortcuts.left : innerWidth;
    const guide = input.current.open ? rect(document.getElementById("idea-pixel-suggestion")) : undefined;
    for (const [from, to] of [[start, box.left], [box.right, end]]) {
      if (to - from < half * 1.55) continue;
      const middle = to - from > width * 1.6 ? (from === box.right ? from + width * .7 : to - width * .7) : (from + to) / 2;
      if (guide && middle > guide.left - half && middle < guide.right + half) continue;
      found.push({ x: () => middle });
    }
    return found;
  }
  function spots(): Spot[] {
    const found = lanes();
    const window = pane();
    const box = perchTop(window);
    if (window && box) for (const part of [.28, .42, .58, .72]) {
      if (clear(box.left + box.width * part, box.top)) found.push({ perch: window, x: () => (rect(window) ?? box).left + box.width * part });
    }
    if (found.length) return found;
    // The window fills the screen. Keep to the corner that covers the least.
    const corners = [innerWidth - width * .6, width * .6, innerWidth * .72, innerWidth * .3];
    const free = corners.find((corner) => clear(corner, floor())) ?? corners[0];
    return [{ x: () => free }];
  }
  const nearest = (from: Spot[], to: number) => from.toSorted((a, b) => Math.abs(a.x() - to) - Math.abs(b.x() - to))[0];

  function* goTo(spot: Spot): Act {
    if (spot.perch) {
      if (ground !== spot.perch) {
        if (ground instanceof HTMLElement) yield* descend();
        yield* climb();
      }
      if (ground !== spot.perch) return;
    } else if (ground !== "floor") yield* descend();
    yield* walkTo(spot.x);
  }

  // ---- Things he does -----------------------------------------------------

  function* rest(ms: number): Act {
    const until = now + ms;
    const at = pointer.seen ? pointer.x : innerWidth / 2;
    // Home is down on the taskbar. He only settles on a window when there is no room beside it.
    const low = lanes();
    const choices = low.length && (kind !== "rest" || ground === "floor") ? low : spots();
    const best = nearest(choices, at);
    const here = choices.find((spot) => (spot.perch ?? "floor") === ground && Math.abs(spot.x() - x) < 12);
    if (!here || (best.perch === here.perch && Math.abs(best.x() - x) > innerWidth * .3)) {
      yield* goTo(here && !input.current.calm ? best : nearest(choices, x));
    }
    while (now < until) {
      const reading = now - scrolled < 5000;
      if (nod && (nod.left -= dt) < 0) nod = undefined;
      draw(nod ? nod.pose : ground instanceof HTMLElement ? "sit" : reading ? "book" : now - used > 45000 ? "tea" : isTyping() ? "think" : "watch");
      watch();
      yield;
    }
  }

  function* visitWindow(): Act {
    if (ground !== "floor") yield* descend();
    yield* climb();
    const box = perchTop(pane());
    if (!box || ground === "floor") return;
    const seat = nearest(spots().filter((spot) => spot.perch), pointer.x);
    if (seat) yield* walkTo(seat.x);
    if (!cramped()) yield* stay(1100, "peek", () => { facing = 1; });
    yield* stay(5200, "sit", watch);
  }

  /** Puts his shoulder to the window. It gives a little, then wins. */
  function* shove(): Act {
    if (ground !== "floor") yield* descend();
    const window = pane();
    const box = perchTop(window);
    if (!window || !box) return;
    const side = box.left > width * .5 && Math.abs(x - box.left) < Math.abs(x - box.right) ? 0 : 1;
    if ((side ? innerWidth - box.right : box.left) < width * .42) return;
    const beside = () => { const current = rect(window) ?? box; return side ? current.right + half * 1.05 : current.left - half * 1.05; };
    yield* walkTo(beside);
    facing = side ? -1 : 1;
    for (let push = 0; push < 3; push++) {
      if (!perchTop(window) || pointer.down) return;
      if (!window.dataset.adjusting) window.animate([{ translate: "0" }, { translate: `${facing * (3 + push * 2)}px` }, { translate: "0" }], { duration: 520, easing: "ease-in-out" });
      yield* stay(720, "push");
    }
    yield* stay(1300, "polish");
  }

  function* kickabout(): Act {
    if (ground !== "floor") yield* descend();
    const size = ball.offsetWidth / 2;
    let bx = x, by = y - size, vx = 0, vy = 0, spin = 0, kicks = 0, returned = 0, lastTouch = 0, quiet = 0;
    let px = pointer.x, py = pointer.y;
    const roll = () => {
      vy += gravity * .62 * dt;
      bx += vx * dt; by += vy * dt;
      if (by > floor() - size) { by = floor() - size; vy = Math.abs(vy) > 90 ? -vy * .62 : 0; vx *= 1 - Math.min(1, .7 * dt); }
      if (bx < size || bx > innerWidth - size) { bx = clamp(bx, size, innerWidth - size); vx *= -.72; }
      // The visitor's cursor is a boot too.
      const mx = (pointer.x - px) / dt, my = (pointer.y - py) / dt;
      px = pointer.x; py = pointer.y;
      const dx = bx - pointer.x, dy = by - pointer.y, gap = Math.hypot(dx, dy) || 1;
      if (pointer.seen && gap < size + 16 && now - lastTouch > 220) {
        lastTouch = now;
        returned += 1;
        vx = clamp(dx / gap * 240 + mx * .55, -950, 950);
        vy = clamp(dy / gap * 200 + my * .45 - 330, -900, 200);
        input.current.onSound("step");
      }
      spin += vx * dt / size;
      ball.style.transform = `translate(${bx - size}px, ${by - size}px) rotate(${spin}rad)`;
    };
    try {
      yield* stay(700, "football", watch);
      ball.hidden = false;
      const until = now + 15000;
      while (now < until && kicks < 5) {
        const near = Math.abs(bx - x) < half + size * 1.4 && by > y - height * .75;
        if (near && now - quiet > 420) {
          face(pointer.x - x);
          bx = x + facing * half;
          const distance = Math.abs(pointer.x - bx);
          vx = facing * clamp(distance * 1.05, 190, 720);
          vy = -clamp((floor() - pointer.y) * 1.5 + 260, 420, 860);
          quiet = now;
          kicks += 1;
          input.current.onSound("step");
          const swing = now + 340;
          while (now < swing) { draw("dance"); roll(); yield; }
        } else if (Math.abs(vx) < 260 && by > floor() - height * .9 && now - quiet > 900) {
          const dx = bx - x;
          face(dx);
          x = inside(x + Math.sign(dx) * Math.min(Math.abs(dx), height * 3 * dt));
          draw("run");
          roll();
          yield;
        } else { face(bx - x, 8); draw("still"); roll(); yield; }
      }
      const drift = now + 420;
      while (now < drift) { roll(); draw(returned ? "cheer" : "wink"); yield; }
      if (returned > 1) { input.current.onSound("cheer"); yield* stay(900, "cheer"); }
    } finally { ball.hidden = true; }
  }

  /** Jumps up and swings from the arrow until the visitor shakes him off. */
  function* hangOn(chase = false): Act {
    input.current.onSpoke();
    if (ground !== "floor" && ground !== undefined && pointer.y > y) yield* descend();
    if (Math.abs(pointer.x - x) > height) yield* walkTo(() => pointer.x + (pointer.x > x ? -height * .6 : height * .6), true);
    yield* stay(380, "sneak", () => face(pointer.x - x));
    if (!chase && (pointer.speed > 260 || y - pointer.y > height * 4.6 || isTyping())) return;
    hung = now;
    input.current.onSpoke();
    const grip = () => ({ x: inside(pointer.x), y: pointer.y + height * .98 });
    yield* leapTo(grip, "hang", 30);
    let swing = 0, push = 0, last = pointer.x, tired = 0;
    const until = now + 4200;
    try { while (now < until && tired < 1 && !pointer.down) {
      input.current.onSpoke();
      const at = grip();
      const speed = (at.x - last) / dt;
      last = at.x;
      push += (-swing * 46 - push * 3.2 - speed * .11) * dt * 6;
      swing = clamp(swing + push * dt, -52, 52);
      tired += Math.abs(speed) > 900 ? dt * 3 : 0;
      x = at.x;
      y = at.y;
      lean = swing;
      layer.dataset.grip = "top";
      draw("hang");
      yield;
    } } finally { delete layer.dataset.grip; }
    yield* fall(clamp(pointer.speed * .4, 0, 480) * (swing > 0 ? -1 : 1), -60);
    yield* stay(tired >= 1 ? 1500 : 700, tired >= 1 ? "dizzy" : "wink", watch);
  }

  /** Takes an icon off the desktop, brings it over and offers it. */
  function* fetchIcon(app?: string, line?: string): Act {
    const buttons = [...desktop.querySelectorAll<HTMLButtonElement>("button[data-app]")]
      .filter((button) => button.dataset.current !== "true" && offers[button.dataset.app ?? ""] && rect(button));
    const source = app ? buttons.find((button) => button.dataset.app === app) : buttons[turn % Math.max(1, buttons.length)];
    const icon = source?.firstElementChild as HTMLElement | null;
    if (!source || !icon) return;
    if (ground !== "floor") yield* descend();
    const home = () => { const box = rect(icon) ?? icon.getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2 }; };
    yield* walkTo(() => home().x + (home().x < innerWidth / 2 ? 12 : -12));
    const reach = () => ({ x: home().x, y: Math.min(floor(), home().y + height * .95) });
    yield* leapTo(reach, "hang", 12);
    let at = home();
    const move = () => { tile.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -50%)`; };
    const above = () => { at = { x: x + (pose === "run" || pose === "walk" ? Math.sin(now / 70) * 1.5 : 0), y: y - height * 1.16 }; move(); input.current.onSpoke(); };
    input.current.onSpoke();
    let wanted = false;
    const open = () => { wanted = true; };
    try {
      // It takes a few tugs to come loose.
      const until = now + 850;
      while (now < until) {
        const spot = reach();
        lean = Math.sin(now / 75) * 10;
        x = spot.x; y = spot.y + Math.abs(Math.sin(now / 110)) * 4;
        draw("hang");
        yield;
      }
      tile.replaceChildren(icon.cloneNode(true));
      source.setAttribute("data-pixel-borrowed", "");
      tile.hidden = false;
      let vy = 0;
      while (y < floor()) { vy += gravity * dt; y += vy * dt; lean = 0; draw("hang"); above(); yield; }
      stand("floor");
      squash = .2;
      const pause = now + 240;
      while (now < pause) { draw("land"); above(); yield; }
      const options = lanes().filter((spot) => Math.abs(spot.x() - home().x) > width * .7);
      const goal = options.length ? nearest(options, pointer.x) : { x: () => innerWidth / 2 };
      const walk = walkTo(goal.x);
      while (!walk.next().done) { above(); yield; }
      tile.addEventListener("click", open);
      tile.dataset.ready = "";
      offered = now;
      speak(line ?? offers[source.dataset.app!][input.current.lang === "ar" ? 0 : 1]);
      const waiting = now + 7500;
      while (now < waiting && !wanted) { input.current.onSpoke(); draw("surrender"); watch(); at = { x, y: y - height * 1.2 + Math.sin(now / 260) * 3 }; move(); yield; }
      speak("");
      if (wanted) { source.click(); yield* stay(700, "cheer"); return; }
      // Nobody wanted it, so it goes back where it came from.
      delete tile.dataset.ready;
      const from = at, start = now;
      while (now - start < 760) {
        const t = (now - start) / 760, to = home();
        at = { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t - Math.sin(Math.PI * t) * 90 };
        move();
        face(to.x - x);
        draw("dance");
        yield;
      }
    } finally {
      speak("");
      tile.hidden = true;
      delete tile.dataset.ready;
      tile.removeEventListener("click", open);
      source.removeAttribute("data-pixel-borrowed");
    }
  }

  /** The visitor is weighing up a button, so he comes over and points it out. */
  function* attend(target: HTMLElement): Act {
    const box = rect(target);
    if (!box) return;
    const middle = box.left + box.width / 2;
    if (ground !== "floor") { yield* stay(1500, cramped() ? "sit" : "point", () => face(middle - x)); return; }
    // Stand to the side of anything low enough to be covered.
    const low = box.bottom > floor() - height * 1.05;
    const side = x < middle ? -1 : 1;
    const goal = low ? middle + side * (box.width / 2 + width * .62) : middle;
    yield* walkTo(() => goal);
    const until = now + 1700;
    while (now < until && attention.target === target) {
      if (low) { draw("point"); face(middle - x); } else draw("up");
      yield;
    }
  }

  // ---- Scenes: one story per page -----------------------------------------

  /** Where the top of something is, as long as the visitor can see it. */
  function topOf(node?: HTMLElement) {
    const box = rect(node);
    const clip = rect(node?.closest("[data-window-body]"));
    if (!box || !clip || !node?.closest(activeWindow) || box.top < clip.top - 2 || box.top > clip.bottom - 20) return;
    return box;
  }
  const spotOn = (on: { node: HTMLElement; part: number }) => {
    const box = topOf(on.node);
    return box && { x: inside(box.left + box.width * on.part), y: box.top };
  };
  const wording = (line: readonly [string, string]) => line[input.current.lang === "ar" ? 0 : 1];

  const stage: Stage = {
    find: (selector) => [...pane()?.querySelectorAll<HTMLElement>(`[data-window-body] :is(${selector})`) ?? []].filter((node) => {
      const box = topOf(node);
      return box && box.top + Math.min(box.height, 60) <= (rect(node.closest("[data-window-body]"))?.bottom ?? 0);
    }),
    *hop(node, part = .5) {
      const next = node && { node, part };
      if (!next || !spotOn(next)) return;
      if (ground instanceof HTMLElement) yield* descend();
      const start = spotOn(next);
      if (!start) return;
      if (ground === "floor" && Math.abs(start.x - x) > height * 1.8) yield* walkTo(() => (spotOn(next) ?? start).x + (start.x > x ? -height : height), true);
      prop = undefined;
      yield* leapTo(() => spotOn(next), "leap", 52);
      if (!spotOn(next)) return;
      prop = next;
      squash = .16;
      input.current.onSound("step");
    },
    *act(drawing, line, ms = 0) {
      if (!ground && !prop) yield* fall();
      const text = line && wording(line);
      if (text) speak(text);
      const until = now + Math.max(ms, text ? 1000 + text.length * 48 : 0);
      try {
        while (now < until) {
          if (prop) {
            const at = spotOn(prop);
            if (!at) { prop = undefined; return; }
            x = at.x; y = at.y;
          }
          draw(ground && cramped() ? "sit" : drawing);
          if (drawing !== "photo") watch();
          yield;
        }
      } finally { if (text) speak(""); }
    },
    *home() {
      if (prop) yield* fall(x > innerWidth / 2 ? 90 : -90, -300);
      const low = lanes();
      if (low.length) yield* goTo(nearest(low, x));
    },
    shake: (node, force) => {
      node?.animate([0, 1, -1, .7, -.6, .3, 0].map((part) => ({ transform: `translateX(${part * force}px) rotate(${part * force * .06}deg)` })), { duration: 430 });
    },
    burst: (kind, node) => {
      const box = rect(node);
      burst.dataset.kind = kind;
      const [left, top, wide, tall] = kind === "flash" && box ? [box.left, box.top, box.width, box.height]
        : [x - height * 1.1, y - height * 1.5, height * 2.2, height * 2.2];
      Object.assign(burst.style, { left: `${left}px`, top: `${top}px`, width: `${wide}px`, height: `${tall}px` });
      burst.hidden = false;
      burst.getAnimations().forEach((running) => running.cancel());
      const running = burst.animate(kind === "flash" ? [{ opacity: 0 }, { opacity: .85, offset: .15 }, { opacity: 0 }]
        : [{ opacity: .95, scale: .3 }, { opacity: .8, scale: .95, offset: .4 }, { opacity: 0, scale: 1.25 }], { duration: kind === "flash" ? 420 : 760, easing: "ease-out" });
      running.onfinish = () => { burst.hidden = true; };
      input.current.onSound(kind === "flash" ? "step" : "drop");
    },
    *launch() { yield* fall(x > innerWidth / 2 ? -70 : 70, -1180, "startled"); },
    *deliver() {
      const low = lanes();
      const icon = desktop.querySelector('button[data-app="contact"]')?.firstElementChild;
      if (!icon || !ground) return;
      const goal = low.toSorted((a, b) => Math.abs(b.x() - x) - Math.abs(a.x() - x))[0]?.x() ?? innerWidth / 2;
      const from = { x, y }, start = now;
      try {
        tile.replaceChildren(icon.cloneNode(true));
        tile.hidden = false;
        ground = undefined;
        while (now - start < 1900) {
          const t = (now - start) / 1900, soft = t * t * (3 - 2 * t);
          x = from.x + (goal - from.x) * soft;
          y = from.y - Math.sin(Math.PI * soft) * height * 2.2;
          face(goal - x, 4);
          lean = Math.sin(now / 160) * 4;
          tile.style.transform = `translate(${x + facing * half * 1.5}px, ${y - height * .8}px) translate(-50%, -50%) rotate(${lean * 2}deg)`;
          draw("fly");
          yield;
        }
      } finally { tile.hidden = true; }
      yield* fall();
      yield* stage.act("cheer", undefined, 900);
    },
    offer: (app, line) => fetchIcon(app, wording(line)),
  };

  /** Starts this page's scene, or his reply to what the visitor just did here. */
  function direct() {
    const page = pane()?.dataset.window;
    if (page !== scene.page) {
      // Gone from the page: that story is over.
      if (kind === "scene") begin("fall", ground ? rest(500) : fall());
      scene = { page, cued: now + 700 };
      answer = undefined;
    }
    if (input.current.open || input.current.trip || input.current.isQuiet()) return false;
    if (answer && now - answer.at > 1700) answer = undefined;
    if (answer && (ground || prop)) {
      const { run } = answer;
      answer = undefined;
      answered = now;
      begin("scene", run());
      return true;
    }
    if (kind === "scene") {
      if (isTyping() && page !== "contact") begin("fall", ground ? rest(500) : fall());
      return false;
    }
    const free = ground && (kind === "rest" || kind === "attend" || (ground === "floor" && kind in antics && kind !== "icon"));
    if (!free || now < scene.cued || now - looked < 200 || now - scrolled < 800 || input.current.gesture || isTyping() || pointer.down) return false;
    looked = now;
    const beat = scriptFor(page)?.beats.find(({ id, ready }) => !played.has(`${page}/${id}`) && (ready?.(stage) ?? true));
    if (!beat) return false;
    played.add(`${page}/${beat.id}`);
    begin("scene", beat.play(stage));
    layer.dataset.beat = beat.id;
    return true;
  }

  /** Something on the page was pressed. The script decides whether he cares. */
  function noticePress(node: EventTarget | null) {
    const page = pane()?.dataset.window;
    if (!(node instanceof HTMLElement) || layer.contains(node) || !node.closest(activeWindow) || page !== scene.page) return;
    if (now - answered < (page === "lab" ? 20000 : 3000)) return;
    const run = scriptFor(page)?.answer?.(node, stage);
    if (run) answer = { run, at: now };
  }

  // ---- Errands the rest of the site sends him on --------------------------

  function* pointOut({ target, say: lines }: PixelTrip): Act {
    const visible = () => {
      const box = rect(target);
      const clip = rect(target?.closest("[data-window-body]"));
      return box && (!clip || (box.bottom > clip.top + 8 && box.top < clip.bottom - 8)) ? box : undefined;
    };
    const first = visible();
    if (!first) return;
    if (ground !== "floor") yield* descend();
    const right = first.left < innerWidth - first.right;
    const beside = () => {
      const box = visible();
      return box && { x: inside(right ? box.right + width * .55 : box.left - width * .55), y: clamp(box.top + box.height / 2 + height * .42, height, floor()) };
    };
    const start = beside();
    if (!start) return;
    if (Math.abs(start.x - x) > height * 1.6) yield* walkTo(() => (beside() ?? start).x, true);
    try {
      yield* leapTo(beside, "leap", 34);
      const until = now + (lines?.length ? 4200 : 1700);
      speak(lines?.[0] ?? "");
      while (now < until) {
        const at = beside();
        if (!at) break;
        x = at.x; y = at.y;
        facing = right ? -1 : 1;
        // He drew himself something to stand on.
        ledge.hidden = y > floor() - 6;
        ledge.style.transform = `translate(${x}px, ${y}px) translateX(-50%)`;
        draw("point");
        yield;
      }
    } finally { speak(""); ledge.hidden = true; }
    yield* fall();
  }

  function* sneakUp({ say: lines }: PixelTrip): Act {
    if (ground !== "floor") yield* descend();
    try {
      const goal = () => pointer.x + (x < pointer.x ? -1 : 1) * width * .6;
      speak(lines?.[0] ?? "");
      const until = now + 3200;
      while (now < until && Math.abs(goal() - x) > 6) {
        face(pointer.x - x, 10);
        x = inside(x + Math.sign(goal() - x) * Math.min(Math.abs(goal() - x), height * 2.3 * dt));
        draw("sneak");
        yield;
      }
      speak(lines?.[1] ?? "");
      hung = now - 60000;
      yield* hangOn();
    } finally { speak(""); }
  }

  function* errand(trip: PixelTrip): Act {
    layer.dataset.trip = trip.kind;
    try {
      if (trip.kind === "drop") yield* fall(clamp(trip.impulse?.x ?? 0, -1300, 1300), clamp(trip.impulse?.y ?? 0, -900, 700));
      else if (trip.kind === "point") yield* pointOut(trip);
      else if (trip.kind === "sneak") yield* sneakUp(trip);
      else if (trip.kind === "chase") yield* hangOn(true);
      else if (trip.kind === "tour") yield* visitWindow();
    } finally {
      delete layer.dataset.trip;
      input.current.onTripEnd(trip);
    }
  }

  function* gesture(): Act {
    if (input.current.open) {
      // Beside the panel, where the visitor is looking.
      const panel = rect(document.getElementById("idea-pixel-suggestion"));
      const beside = panel && (panel.left > innerWidth - panel.right ? panel.left - half * 1.4 : panel.right + half * 1.4);
      const free = lanes();
      yield* goTo(beside !== undefined ? { x: () => beside } : free.length ? nearest(free, x) : spots()[0]);
    }
    while (input.current.gesture) { draw(cramped() ? "sit" : input.current.gesture); watch(); yield; }
  }

  // ---- Choosing what is next ----------------------------------------------

  const antics: Record<string, { ready: () => boolean; run: () => Act }> = {
    window: { ready: () => !!perchTop(pane()), run: visitWindow },
    icon: { ready: () => now - offered > 42000 && input.current.mayTalk(), run: () => fetchIcon() },
    ball: { ready: () => true, run: kickabout },
    cursor: { ready: () => pointer.seen && now - hung > 38000 && pointer.speed < 60 && floor() - pointer.y < height * 4.4 && !pointer.over?.closest(controls), run: () => hangOn() },
    shove: { ready: () => !!perchTop(pane()), run: shove },
  };
  const order = ["window", "icon", "cursor", "ball", "shove"];

  function choose(): [string, Act] {
    const busy = now - scrolled < 5000 || isTyping() || pointer.down || now - used > 60000;
    if (kind !== "rest" || busy || input.current.calm || input.current.open) return ["rest", rest(input.current.playful ? 1500 : 3400)];
    for (let i = 0; i < order.length; i++) {
      const name = order[turn % order.length];
      turn += 1;
      if (antics[name].ready()) return [name, antics[name].run()];
    }
    return ["rest", rest(3400)];
  }

  function begin(name: string, next: Act) {
    act?.return();
    if (name !== "scene" && prop) prop = undefined;
    delete layer.dataset.beat;
    kind = name;
    layer.dataset.act = name;
    act = next;
  }

  function decide() {
    const { trip, gesture: wanted, calm } = input.current;
    if (trip && trip !== serving) {
      if (trip.kind === "drop") {
        x = trip.x ?? x;
        y = Math.min((trip.y ?? y) + height * .85, floor());
        serving = trip;
        ground = undefined;
        return begin("errand", errand(trip));
      }
      if (ground) { serving = trip; return begin("errand", errand(trip)); }
      if (kind !== "fall" && kind !== "enter") return begin("fall", fall());
      return;
    }
    if (kind === "errand") {
      // Called off: the visitor clicked, typed or scrolled.
      if (serving && !trip) { serving = undefined; begin("fall", ground ? rest(600) : fall()); }
      return;
    }
    if (kind === "enter" || kind === "fall") return;
    if (direct()) return;
    // He can talk while he works. Only a conversation makes him drop what he is doing.
    if (wanted && kind !== "gesture" && (input.current.open || kind === "rest" || kind === "attend")) {
      if (ground) return begin("gesture", gesture());
      return begin("fall", fall());
    }
    if (kind === "gesture") return;
    // The visitor comes before his own games.
    const free = kind === "rest" || (ground === "floor" && (kind === "window" || kind === "ball" || kind === "shove"));
    if (ground && free && !calm && !input.current.open && attention.target && attention.served !== attention.target
      && now - attention.since > 420 && now - attention.at > 5000 && !isTyping()) {
      attention.served = attention.target;
      attention.at = now;
      return begin("attend", attend(attention.target));
    }
    if (calm && kind !== "rest" && kind !== "scene" && ground) begin("rest", rest(3400));
  }

  /** Windows move under him, close, or are pulled away. */
  function ride() {
    if (!(ground instanceof HTMLElement)) { if (ground === "floor") y = floor(); return; }
    const box = perchTop(ground);
    if (!box || !anchor) { begin("fall", fall()); return; }
    const dx = box.left - anchor.left, dy = box.top - anchor.top;
    anchor = { left: box.left, top: box.top };
    x += dx;
    y = box.top;
    shaken = Math.max(0, shaken - dt * 1.8) + Math.hypot(dx, dy) / 520;
    lean += (clamp(-dx * 1.4, -22, 22) - lean) * Math.min(1, 12 * dt);
    if (x < box.left + half * .4 || x > box.right - half * .4 || shaken > 1.6) { shaken = 0; begin("fall", fall(dx / dt * .35, -240)); }
  }

  function paint() {
    const top = layer.dataset.grip === "top";
    const sole = soles[pose] ?? .955;
    squash += -squash * Math.min(1, 13 * dt);
    const drawn = shaken > .3 && ground instanceof HTMLElement ? "balance" : pose;
    if (drawn === "balance") input.current.onPose("balance");
    else input.current.onPose(pose);
    body.style.transformOrigin = top ? "46% 3%" : `50% ${sole * 100}%`;
    body.style.transform = `rotate(${lean}deg) scale(${facing * (1 + squash * .7)}, ${1 - squash})`;
    actor.style.transform = `translate3d(${x - width / 2}px, ${y - height * sole}px, 0)`;
    if (actor.dataset.facing !== String(facing)) actor.dataset.facing = String(facing);
    if (say.offsetWidth) {
      const middle = say.offsetWidth / 2 + 10;
      const lift = tile.hidden ? 0 : height * .42;
      const above = y - height * (sole + .04) - lift - say.offsetHeight - 8;
      say.style.transform = `translate3d(${clamp(above > 66 ? x : x + (x > innerWidth / 2 ? -1 : 1) * (middle + half), middle, innerWidth - middle)}px, ${above > 66 ? above : Math.max(70, y - height * .85)}px, 0) translateX(-50%)`;
    }
    // He can be picked up or pressed, but never instead of something underneath him.
    if (now - checked > 160) {
      checked = now;
      // On the page itself he never takes a press meant for what is behind him.
      const free = !prop && (!input.current.held && !top && clear(x, y));
      if (free === passable) { passable = !free; actor.toggleAttribute("data-catchable", free); }
    }
    lastSeen.x = x; lastSeen.y = y - height / 2; lastSeen.width = width; lastSeen.at = now;
  }

  function tick(time: number) {
    frame = requestAnimationFrame(tick);
    dt = clamp((time - now) / 1000, .001, .034);
    now = time;
    pointer.speed *= Math.exp(-dt * 9);
    layer.toggleAttribute("data-held", input.current.held);
    if (input.current.held) { if (kind !== "held") begin("held", (function* (): Act { while (true) yield; })()); ground = undefined; return; }
    if (kind === "held" && !input.current.trip) begin("fall", fall());
    // No advice in the middle of these: they are the conversation.
    if (kind === "icon" || kind === "cursor" || kind === "scene") input.current.onSpoke();
    ride();
    decide();
    if (!act || act.next().done) {
      if (kind === "errand") serving = input.current.trip;
      if (!ground) begin("fall", fall());
      else { act = undefined; const [name, next] = choose(); begin(name, next); }
      act?.next();
    }
    paint();
    layer.dataset.visible = "true";
  }

  function* enter(): Act {
    const scene = desktop.querySelector(`${activeWindow}[data-window="welcome"] [data-pixel-scene] [data-size="scene"]`);
    const box = rect(scene);
    const clip = rect(scene?.closest("[data-window-body]"));
    if (box && clip && box.top >= clip.top - 4 && box.bottom <= clip.bottom + 60) {
      // Out of his frame on the page and down to the taskbar.
      x = box.left + box.width / 2;
      y = box.bottom;
      ground = undefined;
      const start = now, large = box.width / width;
      while (now - start < 520) {
        const t = (now - start) / 520;
        actor.style.scale = String(large + (1 - large) * t * t);
        draw(t < .35 ? "cheer" : "leap");
        y = box.bottom - Math.sin(Math.PI * t) * 60;
        yield;
      }
      actor.style.scale = "";
      yield* fall(x > innerWidth / 2 ? 60 : -60, 0);
    } else {
      const lane = nearest(spots().filter((spot) => !spot.perch).concat({ x: () => innerWidth * .5 }), innerWidth);
      x = inside(lane.x());
      y = -10;
      yield* fall(0, 200);
    }
    yield* stay(1300, "wave", watch);
  }

  const listeners = new AbortController();
  const options = { capture: true, passive: true, signal: listeners.signal };
  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const gap = Math.max(4, event.timeStamp - pointer.at);
    if (pointer.seen && gap < 120) pointer.speed = pointer.speed * .6 + Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) / gap * 400;
    Object.assign(pointer, { x: event.clientX, y: event.clientY, at: event.timeStamp, seen: true });
    used = performance.now();
  }, options);
  document.addEventListener("pointerover", (event) => {
    if (!(event.target instanceof Element) || event.pointerType !== "mouse") return;
    pointer.over = event.target;
    const target = event.target.closest<HTMLElement>("[data-pixel-target], [data-start-show], button[data-app], [data-window-body] a[href]") ?? undefined;
    if (target !== attention.target) { attention.target = target; attention.since = performance.now(); }
    if (!target) attention.served = undefined;
  }, options);
  document.addEventListener("pointerdown", () => { pointer.down = true; used = performance.now(); }, options);
  for (const name of ["pointerup", "pointercancel"]) window.addEventListener(name, () => { pointer.down = false; }, options);
  document.addEventListener("scroll", (event) => { if (event.target instanceof HTMLElement && event.target.closest("[data-window-body]")) { scrolled = performance.now(); used = scrolled; } }, options);
  document.addEventListener("click", (event) => { if (!(event.target instanceof HTMLSelectElement)) noticePress(event.target); }, options);
  document.addEventListener("change", (event) => { if (event.target instanceof HTMLSelectElement) noticePress(event.target); }, options);
  // A silent nod for every field that gets filled in. What was typed is never read.
  document.addEventListener("focusout", (event) => {
    const field = event.target;
    if (!(field instanceof HTMLElement) || !field.matches('[data-window="contact"] :is(input:not([type="radio"]), textarea):not(:placeholder-shown, :invalid)')) return;
    const name = field.getAttribute("name") ?? "";
    if (thanked.has(name)) return;
    thanked.add(name);
    const poses: Record<string, Pose> = { name: "heart", contact: "five", description: "cheer" };
    nod = { pose: poses[name] ?? "wink", left: 1.6 };
  }, options);
  document.addEventListener("keydown", () => { used = performance.now(); }, options);

  now = performance.now();
  if (input.current.trip?.kind === "drop") decide(); else begin("enter", enter());
  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    listeners.abort();
    act?.return();
    delete layer.dataset.visible;
  };
}
