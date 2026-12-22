import type { Point, Step } from "./PixelFlight";

type RoamingSpace = {
  origin?: Point;
  scene?: DOMRect;
  character?: DOMRect;
  frame?: DOMRect;
  edgeOnly?: boolean;
  shortcuts: DOMRect[];
  others: DOMRect[];
  top: number;
  bottom: number;
  dock: Point;
  width: number;
  rtl: boolean;
  turn: number;
  cursor: () => Point;
};

const between = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value));
const center = (box: DOMRect) => ({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

const busy = 'a, button, input, select, textarea, summary, [role="button"], [role="link"], [contenteditable], [tabindex], p, h1, h2, h3, h4, h5, h6, label, dt, dd, pre, figcaption';

function clearPause({ x, y }: Point, spriteWidth: number) {
  const half = spriteWidth * .46;
  for (const dx of [-half, 0, half]) {
    // The boots rest on the sill. Sampling below them hits the title bar itself.
    for (const dy of [-spriteWidth * .405, 0, spriteWidth * .365]) {
      const target = document.elementFromPoint(x + dx, y + dy);
      if (target?.closest("[data-pixel-scene]")) {
        if (target.closest("[data-pixel-label]")) return false;
        continue;
      }
      const obstacle = target?.closest(busy);
      if (obstacle && !obstacle.matches("[data-window]")) return false;
      if (target && Array.from(target.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim())) return false;
    }
  }
  return true;
}

function exposedRoof(box: DOMRect, spot: Point, spriteWidth: number) {
  const surface = document.elementFromPoint(spot.x, box.top + 4)?.closest("[data-window]")?.getBoundingClientRect();
  return surface && Math.abs(surface.left - box.left) < 1 && Math.abs(surface.top - box.top) < 1 &&
    clearPause(spot, spriteWidth);
}

export function planRoam(space: RoamingSpace) {
  const { origin, frame, character, scene, shortcuts, top, bottom, dock, width, turn, cursor } = space;
  const viewportWidth = window.innerWidth;
  const height = bottom - top;
  if (height < 72) return;

  const home = character ? center(character) : dock;
  const homeSize = character ? character.width / width : .34;
  const route: Step[] = [];
  const compact = viewportWidth <= 820 || height < 340;
  const spriteWidth = Math.min(compact ? 57 : 117, Math.max(48, viewportWidth * .081), height * .23, viewportWidth * .23);
  const size = spriteWidth / width;
  const halfHeight = spriteWidth * .42;
  const limit = spriteWidth / 2 + 6;
  const direction = home.x === viewportWidth / 2 ? (space.rtl ? 1 : -1) : home.x < viewportWidth / 2 ? 1 : -1;
  const across = (fraction: number) => viewportWidth * (direction === 1 ? fraction : 1 - fraction);
  const upper = top + halfHeight + 5;
  const floor = bottom - spriteWidth * .39;
  const point = (x: number, y: number): Point => ({
    x: between(x, limit, viewportWidth - limit),
    y: between(y, upper, floor),
  });
  const highNear = point(across(compact ? .11 : .19), top + height * .17);
  const highFar = point(across(compact ? .91 : .86), top + height * .17);
  const midFar = point(across(compact ? .91 : .78), top + height * .59);
  const floorFar = point(across(.86), floor);
  const floorNear = point(across(.24), floor);
  const lookAt = (destination: Point) => () => cursor().x - destination.x;
  let previous = origin ?? home;

  function move(destination: Point, step: Omit<Step, "to">) {
    const stepWidth = (step.size ?? size) * width;
    const headroom = Math.max(0, Math.min(previous.y, destination.y) - top - stepWidth * .42 - 5);
    const flightTime = step.pose === "fly" ? Math.min(distance(previous, destination) * 1.3, 1700) : 0;
    route.push({
      size, ...step,
      duration: Math.max(step.duration, flightTime),
      arc: step.arc ? Math.min(step.arc, headroom) : undefined,
      to: () => destination,
    });
    previous = destination;
  }

  function spring(destination: Point, stepWidth: number, arc: number) {
    move(destination, { duration: 560, pose: "leap", size: stepWidth / width, arc });
    move(destination, { duration: 155, pose: "land", size: stepWidth / width });
  }

  // Without a free margin beside the window there is nowhere to go politely.

  if (frame && (space.edgeOnly || compact)) {
    const leftRoom = Math.max(0, frame.left);
    const rightRoom = Math.max(0, viewportWidth - frame.right);
    const preferredSide = space.rtl ? -1 : 1;
    const side = leftRoom === rightRoom ? preferredSide * (turn % 2 ? -1 : 1) : leftRoom > rightRoom ? -1 : 1;
    const sideRoom = Math.max(leftRoom, rightRoom);
    const edgeWidth = Math.min(spriteWidth, Math.max(35, sideRoom - 12));
    const edgeSize = edgeWidth / width;
    const inset = Math.max(edgeWidth / 2 + 4, sideRoom * .5);
    const x = side < 0 ? inset : viewportWidth - inset;
    const ledge = { x, y: bottom - edgeWidth * .39 };
    const high = { x, y: top + height * (turn % 2 === 0 ? .24 : .14) };
    const nearby = previous.y < top + height * .47 ? high : ledge;
    move(nearby, { duration: 640, pose: "fly", size: edgeSize, easing: "arrive", arc: 16 });
    if (nearby === ledge) move(high, { duration: 1050, pose: "fly", size: edgeSize, easing: "arrive" });
    if (sideRoom > edgeWidth && clearPause(high, edgeWidth)) {
      move(high, { duration: 1050, pose: "wink", size: edgeSize, look: () => -side, catchable: true });
    }
    move(ledge, { duration: 1500, pose: "parachute", size: edgeSize, easing: "fall" });
    return { home, homeSize, route };
  }

  function climbWindow() {
    if (!frame) return false;
    const climbWidth = Math.min(spriteWidth * .78, (frame.top - top - 18) / .81);
    if (climbWidth < 38 || frame.width < climbWidth * 2) return false;

    for (const side of [direction, -direction]) {
      const edge = side === 1 ? frame.right : frame.left;
      const x = edge + side * climbWidth * .5;
      const grip = { x, y: frame.top + climbWidth * .22 };
      const base = { x, y: Math.min(floor, frame.bottom - climbWidth * .52) };
      const roof = { x: edge - side * climbWidth * .65, y: frame.top - climbWidth * .39 };
      const margin = climbWidth * .5 + 6;
      const rise = base.y - grip.y;
      if (x < margin || x > viewportWidth - margin || rise < climbWidth ||
          !exposedRoof(frame, roof, climbWidth)) continue;

      const rungs = Math.ceil(rise / (climbWidth * .6));
      const edgeClear = Array.from({ length: rungs + 1 }, (_, rung) => ({ x, y: base.y - rise * rung / rungs }))
        .every((spot) => clearPause(spot, climbWidth));
      if (!edgeClear) continue;

      const climbSize = climbWidth / width;
      move(base, { duration: 590, pose: "fly", size: climbSize, arc: 22, easing: "arrive" });
      move(grip, { duration: between(rise * 2.7, 720, 1520), pose: "scramble", size: climbSize,
        easing: "linear", look: () => -side });
      spring(roof, climbWidth, 28);

      for (const other of space.others) {
        const inset = climbWidth * .65;
        const left = Math.max(other.left + inset, margin);
        const right = Math.min(other.right - inset, viewportWidth - margin);
        if (left > right) continue;
        const y = other.top - climbWidth * .39;
        const arc = Math.min(54, Math.min(roof.y, y) - top - climbWidth * .42 - 5);
        if (arc < 12) continue;
        const next = [left, right, between(roof.x - climbWidth, left, right), between(roof.x + climbWidth, left, right)]
          .map((x) => ({ x, y }))
          .filter((spot) => Math.abs(roof.x - spot.x) >= climbWidth && distance(roof, spot) <= 360)
          .sort((a, b) => distance(roof, a) - distance(roof, b))
          .find((spot) => exposedRoof(other, spot, climbWidth) && [.25, .5, .75].every((progress) => clearPause({
            x: roof.x + (spot.x - roof.x) * progress,
            y: roof.y + (spot.y - roof.y) * progress - Math.sin(Math.PI * progress) * arc,
          }, climbWidth)));
        if (!next) continue;
        spring(next, climbWidth, arc);
        break;
      }
      return true;
    }
    return false;
  }

  function dockLanding(from: Point) {
    const tasks = document.querySelector("[data-pixel-dock]")?.closest("footer")?.querySelector("nav");
    if (!tasks) return;
    const rail = tasks.getBoundingClientRect();
    const landings = Array.from(tasks.querySelectorAll("button"), (button) => center(button.getBoundingClientRect()))
      .filter(({ x, y }) => x >= Math.max(limit, rail.left) && x <= Math.min(viewportWidth - limit, rail.right) &&
        y >= rail.top && y <= rail.bottom)
      .map(({ x }) => ({ x, y: floor }))
      .sort((a, b) => distance(from, a) - distance(from, b));
    return landings.find((spot) => clearPause(spot, spriteWidth));
  }

  function inspectShortcut() {
    const inspectWidth = Math.min(65, spriteWidth);
    const towardIcons = space.rtl ? 1 : -1;
    const visible = shortcuts.filter((box) => box.top >= top && box.bottom <= bottom);
    const start = turn % Math.max(1, visible.length);
    const ordered = [...visible.slice(start), ...visible.slice(0, start)];
    for (const icon of ordered) {
      const beside = point(towardIcons < 0 ? icon.right + inspectWidth * .65 : icon.left - inspectWidth * .65, center(icon).y);
      const below = point(center(icon).x, icon.bottom + inspectWidth * .55);
      const spot = [beside, below].find((candidate) =>
        distance(candidate, center(icon)) < inspectWidth * 2 && clearPause(candidate, inspectWidth));
      if (!spot) continue;
      move(spot, { duration: 680, pose: "fly", size: inspectWidth / width, arc: 30, easing: "arrive" });
      move(spot, { duration: 980, pose: "peek", size: inspectWidth / width, look: () => center(icon).x - spot.x });
      return true;
    }
    return false;
  }


  if (turn % 4 === 3 || (!frame && turn % 4 === 1)) {
    // A little peek around the outside of the desktop, away from the icon rail.
    const side = space.rtl ? 1 : -1;
    const edge = { x: side === 1 ? spriteWidth * .17 : viewportWidth - spriteWidth * .17, y: highNear.y };
    const sign = point(across(.26), floor);
    const visited = inspectShortcut();
    if (!visited) move(highNear, { duration: 520, pose: "fly", arc: 18 });
    if (!compact && clearPause(edge, spriteWidth)) {
      move(edge, { duration: 420, pose: "run", easing: "arrive" });
      move(edge, { duration: 1140, pose: "edge", look: () => -side });
    }
    move(sign, { duration: 970, pose: "parachute" });
    if (clearPause(sign, spriteWidth)) move(sign, { duration: 1230, pose: "point", look: () => direction, catchable: true });
    move(highFar, { duration: 940, pose: "fly", arc: 24 });
  } else if (turn % 4 === 0) {
    const aim = point(across(.13), previous.y - spriteWidth * .7);
    const candidates = [
      aim,
      ...[aim.x, home.x, highNear.x, across(.32), across(.43), scene?.left, scene?.right]
        .flatMap((x) => x === undefined ? [] : [aim.y, aim.y + spriteWidth, aim.y - spriteWidth, upper + 8, floor - 10]
          .map((y) => point(x, y))),
    ];
    const reach = Math.max(175, viewportWidth * .35);
    const pause = candidates
      .filter((candidate) => distance(previous, candidate) >= spriteWidth * .48 && distance(previous, candidate) <= reach)
      .sort((a, b) => distance(aim, a) - distance(aim, b))
      .find((candidate) => clearPause(candidate, spriteWidth));

    move(pause ?? aim, { duration: 475, pose: "fly", arc: 18, easing: "arrive" });
    if (pause) {
      move(pause, { duration: 760, pose: "wink", catchable: true, look: lookAt(pause) });
    } else {
      move(highNear, { duration: 420, pose: "fly", arc: 16, catchable: true });
    }
    if (turn === 0 && scene) {
      const work = document.querySelector('[data-window][data-active="true"] [data-pixel-target="explore"]')?.getBoundingClientRect();
      if (work && work.top > top && work.bottom < bottom) {
        const cueWidth = Math.min(65, spriteWidth);
        const sign = { x: (space.rtl ? work.right : work.left) + (space.rtl ? 1 : -1) * (cueWidth * .5 + 3), y: center(work).y };
        if (sign.x > limit && sign.x < viewportWidth - limit && clearPause(sign, cueWidth)) {
          move(sign, { duration: 450, pose: "fly", size: cueWidth / width, arc: 15 });
          move(sign, { duration: 800, pose: "point", size: cueWidth / width, look: () => space.rtl ? -1 : 1 });
        }
      }
    }
    move(highFar, { duration: 1020, pose: "fly", arc: 34 });
    move(midFar, { duration: 490, pose: "parachute" });
    move(floorFar, { duration: 530, pose: "parachute" });
    move(floorFar, { duration: 155, pose: "land" });
    move(point(across(.60), floor), { duration: 1080, pose: "walk", easing: "linear", catchable: true });
    if (clearPause(previous, spriteWidth)) {
      move(previous, { duration: 1380, pose: turn % 8 === 0 ? "football" : "exercise", catchable: true });
    }
  } else if (turn % 4 === 1) {
    const roofRoom = frame ? frame.top - top : 0;
    const roofWidth = Math.min(spriteWidth, (roofRoom + 7) / .81);
    const canPerch = frame && roofWidth >= 36 && frame.width >= roofWidth * 3;
    if (canPerch) {
      const offset = roofWidth * .63;
      const y = frame.top - roofWidth * .39;
      const left = Math.max(frame.left + offset, limit);
      const right = Math.min(frame.right - offset, viewportWidth - limit);
      const entry = { x: direction === 1 ? left : right, y };
      const seat = { x: direction === 1 ? right : left, y };
      const clearRoof = right - left >= roofWidth * 2 && space.others.every((box) =>
        box.bottom <= y - roofWidth * .45 || box.top >= frame.top || box.right <= left - offset || box.left >= right + offset);
      if (clearRoof && [entry, { x: (entry.x + seat.x) / 2, y }, seat].every((spot) => exposedRoof(frame, spot, roofWidth))) {
        const roofSize = roofWidth / width;
        move(entry, { duration: 655, pose: "fly", size: roofSize, easing: "arrive" });
        move(seat, { duration: 1770, pose: "walk", size: roofSize, easing: "linear", catchable: true });
        move(seat, { duration: 1180, pose: "sit", size: roofSize, catchable: true, look: lookAt(seat) });
      }
    }
    if (!route.length) {
      move(highNear, { duration: 590, pose: "fly", arc: 22 });
      move(point(across(.52), top + height * .37), { duration: 510, pose: "fly", arc: 14 });
    }
    move(highFar, { duration: 790, pose: "fly", arc: 23 });
    move(midFar, { duration: 520, pose: "fly", catchable: true });
    move(floorNear, { duration: 910, pose: "fly", arc: 34 });
  } else {
    if (climbWindow()) {
      const descent = point(previous.x, floor);
      move(descent, { duration: 930, pose: "parachute" });
      move(descent, { duration: 155, pose: "land" });
    } else {
      move(floorNear, { duration: 485, pose: "land", arc: 16 });
      if (clearPause(floorNear, spriteWidth)) move(floorNear, { duration: 900, pose: "exercise", catchable: true });
    }
    const landing = dockLanding(previous) ?? point(across(.64), floor);
    const approach = landing.x < previous.x ? 1 : -1;
    const takeoff = point(landing.x + approach * spriteWidth * 1.35, floor);
    move(takeoff, { duration: between(distance(previous, takeoff) * 1.5, 350, 920), pose: "run", easing: "linear", catchable: true });
    spring(landing, spriteWidth, 48);
    move(highFar, { duration: 840, pose: "fly", arc: 26, easing: "arrive" });
    move(midFar, { duration: 610, pose: "net", catchable: true });
    move(point(across(.57), top + height * .47), { duration: 640, pose: "fly", arc: 18 });
    move(point(across(.40), top + height * .69), { duration: 500, pose: "hang", easing: "fall" });
  }

  return { home, homeSize, route };
}
