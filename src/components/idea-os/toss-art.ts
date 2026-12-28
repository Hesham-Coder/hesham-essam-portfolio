/* The office the game is played in, drawn on a canvas. The room never changes, so it is painted once for each
   size and kept; everything that moves is painted over it. */
import { BIN, FASTEST, FLOOR, HIGH, POWER, RADIUS, START, WIDE, newBody, step, type Body } from "./toss-physics";

export type Paper = Body & { gold: boolean };
export type Rest = { dx: number; dy: number; angle: number; gold: boolean };
export type Bit = { x: number; y: number; vx: number; vy: number; angle: number; tone: string; life: number };
export type Scene = {
  time: number; bin: number; wind: number; shake: number; rtl: boolean;
  papers: Paper[]; inside: Rest[]; bits: Bit[]; trail: [number, number][]; ghost: [number, number][];
  /** The paper waiting on the desk, and how the player is pulling it. */
  ready?: { gold: boolean }; aim?: { vx: number; vy: number } | null; hint: boolean;
  float: { text: string; x: number; life: number; gold: boolean } | null;
};

const LINE = "#3c2b45";
type Ink = CanvasRenderingContext2D;

function box(ink: Ink, x: number, y: number, w: number, h: number, r: number, fill: string, line = LINE, width = 2) {
  ink.beginPath(); ink.roundRect(x, y, w, h, r); ink.fillStyle = fill; ink.fill();
  if (width) { ink.lineWidth = width; ink.strokeStyle = line; ink.stroke(); }
}

function room(ink: Ink) {
  const wall = ink.createLinearGradient(0, 0, 0, FLOOR);
  wall.addColorStop(0, "#d9cbe4"); wall.addColorStop(1, "#f6e3d0");
  ink.fillStyle = wall; ink.fillRect(0, 0, WIDE, FLOOR);

  // The window at the end of the day, and the light it lays on the wall.
  box(ink, 150, 62, 118, 112, 8, "#fff8ea", LINE, 3);
  const sky = ink.createLinearGradient(0, 68, 0, 168);
  sky.addColorStop(0, "#8d6ea3"); sky.addColorStop(.55, "#e9967a"); sky.addColorStop(1, "#ffd59b");
  ink.fillStyle = sky; ink.fillRect(156, 68, 106, 100);
  ink.fillStyle = "#fff0b8"; ink.beginPath(); ink.arc(232, 140, 15, 0, Math.PI * 2); ink.fill();
  ink.fillStyle = "#5d4470";
  [[156, 148, 18], [172, 132, 16], [188, 154, 22], [236, 156, 26]].forEach(([x, y, w]) => ink.fillRect(x, y, w, 168 - y));
  ink.strokeStyle = "#fff8ea"; ink.lineWidth = 4; ink.beginPath(); ink.moveTo(209, 68); ink.lineTo(209, 168); ink.moveTo(156, 112); ink.lineTo(262, 112); ink.stroke();
  box(ink, 144, 172, 130, 9, 3, "#c9a37c");

  // The clock that always says half past five.
  ink.fillStyle = "#fffaf0"; ink.strokeStyle = LINE; ink.lineWidth = 3.5; ink.beginPath(); ink.arc(322, 76, 23, 0, Math.PI * 2); ink.fill(); ink.stroke();
  ink.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ink.beginPath(); ink.moveTo(322 + Math.cos(a) * 18, 76 + Math.sin(a) * 18); ink.lineTo(322 + Math.cos(a) * 20, 76 + Math.sin(a) * 20); ink.stroke(); }
  ink.lineWidth = 3.5; ink.beginPath(); ink.moveTo(322, 76); ink.lineTo(325, 87); ink.stroke();
  ink.lineWidth = 2; ink.strokeStyle = "#d4572f"; ink.beginPath(); ink.moveTo(322, 76); ink.lineTo(322, 94); ink.stroke();

  // A shelf of files, quiet enough for the paper to read against.
  ink.globalAlpha = .75;
  let x = 362;
  ["#e9bd73", "#a9d3b4", "#cdbee9", "#f0a48a", "#a9cfe4"].forEach((tone, i) => {
    const h = 34 + (i * 7) % 15, w = 13 + (i * 5) % 6;
    box(ink, x, 150 - h, w, h, 2, tone, LINE, 1.5);
    ink.fillStyle = "#fffaf0"; ink.fillRect(x + 3, 150 - h + 7, w - 6, 9);
    x += w + 2;
  });
  box(ink, 356, 150, 92, 7, 2, "#c9a37c", LINE, 1.5);
  ink.globalAlpha = 1;

  // The floor: boards running away from the viewer.
  const floor = ink.createLinearGradient(0, FLOOR, 0, HIGH);
  floor.addColorStop(0, "#b98a60"); floor.addColorStop(1, "#8f6546");
  ink.fillStyle = floor; ink.fillRect(0, FLOOR, WIDE, HIGH - FLOOR);
  ink.strokeStyle = "#00000026"; ink.lineWidth = 1.5;
  for (let at = -40; at < WIDE + 60; at += 46) { ink.beginPath(); ink.moveTo(at + 14, FLOOR); ink.lineTo(at - 8, HIGH); ink.stroke(); }
  ink.fillStyle = LINE; ink.fillRect(0, FLOOR - 2, WIDE, 2.5);

  // The desk the throws come from, with a cold coffee and the pile still waiting.
  const top = START.y + RADIUS;
  box(ink, 8, top + 8, 9, FLOOR - top - 8, 2, "#8a5d3c");
  box(ink, 90, top + 8, 9, FLOOR - top - 8, 2, "#8a5d3c");
  box(ink, -6, top, 116, 10, 3, "#c28f62");
  box(ink, 14, top - 20, 19, 20, 4, "#fffaf0");
  ink.strokeStyle = LINE; ink.lineWidth = 2.5; ink.beginPath(); ink.arc(34, top - 11, 5.5, -1.4, 1.4); ink.stroke();
  ink.fillStyle = "#6b4226"; ink.fillRect(16.5, top - 18, 14, 4);
  for (let i = 0; i < 4; i++) box(ink, 39 + (i % 2) * 2, top - 4 - i * 4, 24, 4, 1, "#fff6df", LINE, 1);
}

/** A crumpled sheet: a lumpy ball lit from the upper left, with a few creases. */
function ball(ink: Ink, x: number, y: number, angle: number, gold: boolean) {
  const shape = [1.05, .84, 1.1, .9, 1, .82, 1.12, .88, 1.02, .9];
  ink.save(); ink.translate(x, y); ink.rotate(angle);
  const points = shape.map((r, i) => { const a = i / shape.length * Math.PI * 2; return [Math.cos(a) * RADIUS * r, Math.sin(a) * RADIUS * r] as const; });
  ink.beginPath(); points.forEach(([px, py]) => ink.lineTo(px, py)); ink.closePath();
  ink.fillStyle = gold ? "#ffc93c" : "#fffaf0"; ink.fill();
  const shades = gold ? ["#ffe58f", "#e9a514", "#ffd45c"] : ["#ffffff", "#d8ccd9", "#efe6dc"];
  [[0, 2, 0], [3, 5, 1], [6, 8, 2]].forEach(([from, to, tone]) => {
    ink.beginPath(); ink.moveTo(1, -1); for (let i = from; i <= to; i++) ink.lineTo(...points[i % points.length]); ink.closePath();
    ink.fillStyle = shades[tone]; ink.fill();
  });
  ink.beginPath(); points.forEach(([px, py]) => ink.lineTo(px, py)); ink.closePath();
  ink.lineJoin = "round"; ink.strokeStyle = gold ? "#7a4d00" : LINE; ink.lineWidth = 1.8; ink.stroke();
  ink.lineWidth = .9; ink.beginPath(); ink.moveTo(1, -1); ink.lineTo(...points[1]); ink.moveTo(1, -1); ink.lineTo(...points[4]); ink.moveTo(1, -1); ink.lineTo(...points[7]); ink.stroke();
  ink.restore();
}

function shadow(ink: Ink, x: number, y: number, ground: number, wide: number) {
  const far = Math.max(0, Math.min(1, (ground - y) / 220));
  ink.fillStyle = `rgba(52, 30, 30, ${.3 - far * .22})`;
  ink.beginPath(); ink.ellipse(x, ground + 3, wide * (1 - far * .5), 4 * (1 - far * .4), 0, 0, Math.PI * 2); ink.fill();
}

/** A mesh bin seen a little from above: what is in it is painted between its back and its front. */
function bin(ink: Ink, scene: Scene) {
  const at = scene.bin, top = FLOOR - BIN.height, lt = at - BIN.top / 2, rt = at + BIN.top / 2, lb = at - BIN.bottom / 2, rb = at + BIN.bottom / 2;
  shadow(ink, at, FLOOR, FLOOR - 2, 36);
  ink.save(); ink.translate(at, FLOOR); ink.rotate(Math.sin(scene.shake * 34) * scene.shake * .13); ink.translate(-at, -FLOOR);
  const shape = () => { ink.beginPath(); ink.moveTo(lt, top); ink.lineTo(lb, FLOOR - 5); ink.quadraticCurveTo(at, FLOOR + 4, rb, FLOOR - 5); ink.lineTo(rt, top); };
  shape(); ink.closePath(); ink.fillStyle = "#2f3b46"; ink.fill();
  ink.beginPath(); ink.ellipse(at, top, BIN.top / 2, 8, 0, 0, Math.PI * 2); ink.fillStyle = "#1c242c"; ink.fill();
  ink.strokeStyle = "#9fb0bd"; ink.lineWidth = 3; ink.beginPath(); ink.ellipse(at, top, BIN.top / 2, 8, 0, Math.PI, Math.PI * 2); ink.stroke();

  for (const rest of scene.inside) ball(ink, at + rest.dx, FLOOR + rest.dy, rest.angle, rest.gold);
  for (const paper of scene.papers) if (paper.result === "hit") ball(ink, paper.x, paper.y, paper.angle, paper.gold);

  ink.save(); shape(); ink.closePath(); ink.clip();
  ink.fillStyle = "#5d70805c"; ink.fillRect(lt, top, BIN.top, BIN.height + 6);
  ink.strokeStyle = "#c3d1db8c"; ink.lineWidth = 1.2;
  for (let i = -6; i <= 12; i++) {
    ink.beginPath(); ink.moveTo(lt + i * 9, top); ink.lineTo(lt + i * 9 + 34, FLOOR + 6); ink.stroke();
    ink.beginPath(); ink.moveTo(lt + i * 9 + 34, top); ink.lineTo(lt + i * 9, FLOOR + 6); ink.stroke();
  }
  const light = ink.createLinearGradient(lt, 0, rt, 0);
  light.addColorStop(0, "#00000040"); light.addColorStop(.3, "#ffffff1f"); light.addColorStop(1, "#0000004d");
  ink.fillStyle = light; ink.fillRect(lt, top, BIN.top, BIN.height + 6);
  ink.restore();
  shape(); ink.strokeStyle = LINE; ink.lineWidth = 2.5; ink.stroke();
  ink.strokeStyle = "#232c35"; ink.lineWidth = 6; ink.beginPath(); ink.ellipse(at, top, BIN.top / 2 + 1, 8, 0, 0, Math.PI); ink.stroke();
  ink.strokeStyle = "#d7e2ea"; ink.lineWidth = 2; ink.beginPath(); ink.ellipse(at, top - 1, BIN.top / 2 + 1, 8, 0, .15, Math.PI - .15); ink.stroke();
  ink.restore();
}

/** The fan on the wall, on the side the wind comes from, and the air it pushes across the room. */
function fan(ink: Ink, wind: number, time: number) {
  const x = wind < 0 ? WIDE - 34 : 34, y = 112, to = Math.sign(wind);
  box(ink, x - 5, y + 24, 10, 26, 3, "#9a8aa8");
  box(ink, x - 15, y + 48, 30, 8, 4, "#7d6b96");
  ink.fillStyle = "#fffaf0"; ink.beginPath(); ink.arc(x, y, 27, 0, Math.PI * 2); ink.fill();
  const turn = time * (wind ? 6 + Math.abs(wind) / 14 : .4);
  ink.fillStyle = wind ? "#8f7bab" : "#b3a6c4";
  for (let i = 0; i < 3; i++) { const a = turn + i * 2.094; ink.beginPath(); ink.ellipse(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 13, 7, a, 0, Math.PI * 2); ink.fill(); }
  ink.strokeStyle = LINE; ink.lineWidth = 3; ink.beginPath(); ink.arc(x, y, 27, 0, Math.PI * 2); ink.stroke();
  ink.lineWidth = 1; ink.beginPath(); ink.arc(x, y, 18, 0, Math.PI * 2); ink.moveTo(x - 27, y); ink.lineTo(x + 27, y); ink.moveTo(x, y - 27); ink.lineTo(x, y + 27); ink.stroke();
  ink.fillStyle = "#d4572f"; ink.beginPath(); ink.arc(x, y, 5, 0, Math.PI * 2); ink.fill(); ink.stroke();
  if (!wind) return;
  const strength = Math.min(1, Math.abs(wind) / 230);
  ink.lineCap = "round"; ink.lineWidth = 2.5;
  for (let i = 0; i < 4 + Math.round(strength * 6); i++) {
    const along = ((time * (.25 + strength * .5) + i * .173) % 1), start = to > 0 ? 66 : WIDE - 66;
    const sx = start + to * along * (WIDE - 130), sy = 44 + (i * 47) % 190 + Math.sin(along * 9 + i) * 5, long = 16 + strength * 30;
    ink.strokeStyle = `rgba(122, 82, 150, ${Math.sin(along * Math.PI) * .42})`;
    ink.beginPath(); ink.moveTo(sx, sy); ink.quadraticCurveTo(sx - to * long * .5, sy - 4, sx - to * long, sy); ink.stroke();
  }
}

export function paintRoom(width: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = Math.round(width * HIGH / WIDE);
  const ink = canvas.getContext("2d")!;
  ink.scale(width / WIDE, width / WIDE);
  room(ink);
  return canvas;
}

export function paintScene(ink: Ink, back: HTMLCanvasElement, scene: Scene) {
  ink.setTransform(1, 0, 0, 1, 0, 0);
  ink.drawImage(back, 0, 0);
  ink.setTransform(back.width / WIDE, 0, 0, back.width / WIDE, 0, 0);
  ink.lineCap = "round"; ink.lineJoin = "round";
  fan(ink, scene.wind, scene.time);

  // The last throw stays faintly, so the next one can be corrected.
  ink.fillStyle = "#7a5296";
  ink.globalAlpha = .26;
  scene.ghost.forEach(([x, y], i) => { if (i % 3 === 0) { ink.beginPath(); ink.arc(x, y, 2.2, 0, Math.PI * 2); ink.fill(); } });
  scene.trail.forEach(([x, y], i) => { ink.globalAlpha = .08 + .42 * i / scene.trail.length; if (i % 2 === 0) { ink.beginPath(); ink.arc(x, y, 1 + 3 * i / scene.trail.length, 0, Math.PI * 2); ink.fill(); } });
  ink.globalAlpha = 1;

  bin(ink, scene);
  for (const paper of scene.papers) if (paper.result !== "hit") { shadow(ink, paper.x, paper.y, FLOOR - 1, RADIUS); ball(ink, paper.x, paper.y, paper.angle, paper.gold); }

  if (scene.ready) {
    const gold = scene.ready.gold, aim = scene.aim;
    let { x, y } = START;
    if (aim) {
      // Pulled back like a sling: the further, the harder.
      const strength = Math.hypot(aim.vx, aim.vy) / FASTEST;
      x -= aim.vx / POWER * .28; y -= aim.vy / POWER * .28;
      ink.strokeStyle = LINE; ink.lineWidth = 3.5 - strength * 1.5;
      ink.beginPath(); ink.moveTo(START.x - 12, START.y + 4); ink.lineTo(x, y); ink.lineTo(START.x + 14, START.y + 8); ink.stroke();
      ink.lineWidth = 6; ink.strokeStyle = "#3c2b4526"; ink.beginPath(); ink.arc(x, y, 21, -Math.PI / 2, Math.PI * 1.5); ink.stroke();
      ink.strokeStyle = strength > .9 ? "#d4572f" : strength > .6 ? "#e89b2d" : "#2f7a55";
      ink.beginPath(); ink.arc(x, y, 21, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, strength)); ink.stroke();
      const next = newBody(aim.vx, aim.vy);
      for (let i = 1; i <= 66; i++) {
        step(next, scene.wind, -999);
        if (i % 11 === 0) { ink.globalAlpha = 1 - i / 96; ink.fillStyle = "#fffaf0"; ink.strokeStyle = LINE; ink.lineWidth = 1.6; ink.beginPath(); ink.arc(next.x, next.y, 4.6 - i / 30, 0, Math.PI * 2); ink.fill(); ink.stroke(); }
      }
      ink.globalAlpha = 1;
    }
    if (gold) {
      for (let i = 0; i < 4; i++) {
        const a = scene.time * 2 + i * Math.PI / 2, r = 20 + Math.sin(scene.time * 5 + i) * 3, sx = x + Math.cos(a) * r, sy = y + Math.sin(a) * r;
        ink.strokeStyle = "#fff2b0"; ink.lineWidth = 2; ink.beginPath(); ink.moveTo(sx - 4, sy); ink.lineTo(sx + 4, sy); ink.moveTo(sx, sy - 4); ink.lineTo(sx, sy + 4); ink.stroke();
      }
    }
    ball(ink, x, y, aim ? 0 : Math.sin(scene.time * 2) * .08, gold);
  }

  for (const bit of scene.bits) {
    ink.save(); ink.translate(bit.x, bit.y); ink.rotate(bit.angle); ink.globalAlpha = Math.max(0, Math.min(1, bit.life * 1.5));
    ink.fillStyle = bit.tone; ink.fillRect(-4, -2.5, 8, 5); ink.restore();
  }
  ink.globalAlpha = 1;

  if (scene.float) {
    const up = 1 - scene.float.life, pop = up < .12 ? .6 + up / .12 * .55 : up < .2 ? 1.15 - (up - .12) / .08 * .15 : 1;
    const x = Math.max(130, Math.min(WIDE - 130, scene.float.x)), y = FLOOR - 112 - up * 46;
    ink.save(); ink.translate(x, y); ink.scale(pop, pop); ink.globalAlpha = Math.min(1, scene.float.life * 2.2);
    ink.font = "900 25px system-ui, sans-serif"; ink.textAlign = "center"; ink.direction = scene.rtl ? "rtl" : "ltr";
    ink.lineWidth = 7; ink.strokeStyle = LINE; ink.strokeText(scene.float.text, 0, 0);
    ink.fillStyle = scene.float.gold ? "#ffd23f" : "#fffaf0"; ink.fillText(scene.float.text, 0, 0);
    ink.restore();
  }

  // Before the first throw, a finger shows the pull.
  if (scene.hint) {
    const t = (scene.time / 1.7) % 1, pulled = Math.min(1, t * 1.7), x = 190 - pulled * 62, y = 222 + pulled * 48;
    ink.strokeStyle = "#7a5296"; ink.setLineDash([4, 7]); ink.lineWidth = 3; ink.beginPath(); ink.moveTo(190, 222); ink.lineTo(x, y); ink.stroke(); ink.setLineDash([]);
    ink.globalAlpha = t > .85 ? (1 - t) / .15 : 1;
    ink.fillStyle = "#fffaf0cc"; ink.strokeStyle = LINE; ink.lineWidth = 2.5; ink.beginPath(); ink.arc(x, y, 13, 0, Math.PI * 2); ink.fill(); ink.stroke();
    ink.fillStyle = LINE; ink.beginPath(); ink.arc(x, y, 4, 0, Math.PI * 2); ink.fill();
    ink.globalAlpha = 1;
  }
}
