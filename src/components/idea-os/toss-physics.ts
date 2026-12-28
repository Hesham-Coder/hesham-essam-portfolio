/* The paper in the air, against the bin and on the floor. No drawing and no React here, so that the difficulty
   can be measured with the very same rules. Distances are in the game's own units, y grows downwards. */

export const WIDE = 520, HIGH = 380, FLOOR = 350, RADIUS = 11, STEP = 1 / 240;
export const START = { x: 78, y: 281 };
/** A crumpled sheet is light: the air drags it towards the fan's own speed. */
export const GRAVITY = 1000, DRAG = .7;
export const POWER = 5, FASTEST = 860;
export const BIN = { top: 54, bottom: 42, height: 74 };

export type Body = {
  x: number; y: number; vx: number; vy: number; angle: number; spin: number;
  result?: "hit" | "miss"; rim?: boolean; still?: boolean;
  /** The strongest knock of the last step, for its sound. */
  knock: number; on?: "bin" | "floor";
};

export function launch(dx: number, dy: number) {
  const vx = -dx * POWER, vy = -dy * POWER, speed = Math.hypot(vx, vy), cut = speed > FASTEST ? FASTEST / speed : 1;
  return { vx: vx * cut, vy: vy * cut };
}

export const newBody = (vx: number, vy: number): Body => ({ x: START.x, y: START.y, vx, vy, angle: 0, spin: vx / 60, knock: 0 });

/** A wall of the bin, from one point to another: the paper bounces off either side of it. */
function wall(body: Body, ax: number, ay: number, bx: number, by: number, rim: boolean) {
  const dx = bx - ax, dy = by - ay, along = Math.max(0, Math.min(1, ((body.x - ax) * dx + (body.y - ay) * dy) / (dx * dx + dy * dy)));
  const px = ax + dx * along, py = ay + dy * along, far = Math.hypot(body.x - px, body.y - py), reach = RADIUS + 2;
  if (far >= reach || far === 0) return;
  const nx = (body.x - px) / far, ny = (body.y - py) / far;
  body.x = px + nx * reach;
  body.y = py + ny * reach;
  const into = body.vx * nx + body.vy * ny;
  if (into >= 0) return;
  const tx = -ny, ty = nx, slide = body.vx * tx + body.vy * ty;
  // It gives back less than half of what it brought, and rubbing the wall sets it turning.
  body.vx = -.42 * into * nx + .86 * slide * tx;
  body.vy = -.42 * into * ny + .86 * slide * ty;
  body.spin = slide / RADIUS * .5;
  if (-into > 40) { body.knock = -into; body.on = "bin"; }
  if (rim && along < .12 && -into > 40) body.rim = true;
}

export function step(body: Body, air: number, bin: number) {
  body.knock = 0;
  if (body.still) return;
  body.vx += DRAG * (air - body.vx) * STEP;
  body.vy += (GRAVITY - DRAG * body.vy) * STEP;
  body.x += body.vx * STEP;
  body.y += body.vy * STEP;
  body.angle += body.spin * STEP;

  const top = FLOOR - BIN.height, lt = bin - BIN.top / 2, rt = bin + BIN.top / 2, lb = bin - BIN.bottom / 2, rb = bin + BIN.bottom / 2;
  wall(body, lt, top, lb, FLOOR - 2, true);
  wall(body, rt, top, rb, FLOOR - 2, true);
  wall(body, lb, FLOOR - 4, rb, FLOOR - 4, false);
  const inside = body.x > lt && body.x < rt && body.y > top + RADIUS;
  if (inside && !body.result) body.result = "hit";

  if (body.y > FLOOR - RADIUS) {
    body.y = FLOOR - RADIUS;
    if (!inside) body.result ??= "miss";
    if (body.vy > 70) {
      body.knock = body.vy;
      body.on = "floor";
      body.vy *= -.34;
      body.vx *= .72;
    } else {
      body.vy = 0;
      body.vx *= 1 - 3.2 * STEP;
    }
    body.spin = body.vx / RADIUS;
  }
  if (body.x > WIDE - RADIUS) { body.x = WIDE - RADIUS; body.vx *= -.3; }
  if (body.x < -40) { body.result ??= "miss"; body.still = true; }
  if (Math.hypot(body.vx, body.vy) < 12 && (body.y > FLOOR - RADIUS - 1 || inside)) body.still = true;
}

/** The speed that carries the paper to a point in the given time, with this wind. */
export function aimAt(x: number, y: number, air: number, time: number) {
  const reach = (1 - Math.exp(-DRAG * time)) / DRAG, falling = GRAVITY / DRAG;
  return { vx: air + (x - START.x - air * time) / reach, vy: falling + (y - START.y - falling * time) / reach };
}
