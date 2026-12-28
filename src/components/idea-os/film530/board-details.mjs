// The small things that tell the same story as the slip: a cup, a request, a result, and one list. All content is local artwork.
import { L, g, p, flat, rect, circle, text, limb } from "./board-kit.mjs";

const n = (v) => Math.round(v * 100) / 100;
export const COFFEE = "#7d4a30";
/** Pale blue, so the corner seen on the desk is recognised when the lens finds it again. */
export const RESULT = "#dbe8f2";

/* ---------- on walls and counters ---------- */
export const calendar = (x, y, s, ringed) => g(x, y, rect(-46, -52, 92, 104, "#fffaf0", { r: 5, sw: 3.5 }) + rect(-46, -52, 92, 24, "#cf6f5a", { r: 5, sw: 3 })
  + `<path d="${[0, 1, 2, 3].flatMap((a) => [0, 1, 2, 3].map((b) => `M${-36 + b * 19} ${-20 + a * 17}h12v9h-12z`)).join("")}" fill="#dccbc0"/>` + (ringed ? circle(9, 18, 14, "none", { sw: 4, stroke: "#e2582c" }) : ""), { s });
export const stick = (x, y, r, t, c = "#f8d98a", s = 1) => g(x, y, flat("M-34-32H40V28L28 40H-34Z", L, .16) + p("M-38-38H38V24L24 38H-38Z", c, 3.5) + text(0, 8, t, { size: 22, w: 700 }), { r, s });
export const tape = (x, y, r) => g(x, y, rect(-15, -7, 30, 14, "#fffaf0", { r: 1, sw: 0, o: .75 }), { r });
export const plate = (x, y, w, t, size = 24) => g(x, y, rect(-w / 2, -22, w, 44, "#fff6e0", { r: 8, sw: 3.5 }) + text(0, size * .36, t, { size, w: 700 }));
export const ball = (x, y, s = 1, c = "#fff6e0") => g(x, y, circle(4, 17, 24, L, { sw: 0, o: .16, ry: 6 }) + p("M-22 4L-16-14L2-20L20-10L23 8L8 19L-12 17Z", c, 3.5) + `<path d="M-14-8L0-2L14-10M0-2L4 14M-16 6L-4 6" fill="none" stroke="#c9b09a" stroke-width="3" stroke-linecap="round"/>`, { s });
export const tea = (x, y, s) => g(x, y, circle(0, 2, 26, "#f7efe2", { sw: 3, ry: 7 }) + p("M-15-42H15L11 0H-11Z", "#e8eef0", 3) + flat("M-12.5-24H12.5L10-2H-10Z", "#a4512f", .9), { s });
export const hours = (x, y) => g(x, y, rect(-58, -68, 116, 136, "#fff6e0", { r: 5, sw: 4 }) + rect(-58, -68, 116, 34, "#8cc3ac", { r: 5, sw: 3 }) + text(0, -44, "مواعيد العمل", { size: 17, w: 700 })
  + text(0, -6, "٩ الصبح", { size: 23, w: 700 }) + text(0, 20, "لحد", { size: 16, w: 500 }) + text(0, 48, "٩ بالليل", { size: 23, w: 700 }));

/* ---------- on a desk, from above ---------- */
export const pen = (x, y, r, s = 1) => g(x, y, limb("M-52 0H40", 9, "#5b7f9b", 3) + p("M40-6L58 0L40 6Z", "#fff0d0", 2.5) + `<path d="M-46-4H-20" stroke="#cfe0ea" stroke-width="3"/>`, { r, s });
export const clip = (x, y, r) => g(x, y, `<path d="M-14 6V-10A8 8 0 0 1 2-10V12A5 5 0 0 1-8 12V-6" fill="none" stroke="#6d7f93" stroke-width="3.5" stroke-linecap="round"/>`, { r });
export const stamp = (x, y, r) => g(x, y, rect(-58, -30, 54, 60, "#4d3a5c", { r: 8 }) + rect(-50, -22, 38, 44, "#b8506a", { r: 4, sw: 2.5 }) + circle(34, 0, 25, "#a5806f") + circle(34, 0, 13, "#c9a493", { sw: 3 }), { r });
export const todo = (x, y, r) => g(x, y, flat("M-70-56H80V68H-70Z", L, .16) + rect(-76, -62, 152, 124, "#fdf3c8", { r: 4, sw: 4 })
  + ["اتصل بالمعمل", "إمضا الطلب", "عدّ الحالات"].map((t, i) => rect(50, -44 + i * 36, 15, 15, "#fffaf0", { sw: 2.6, r: 2 }) + text(42, -30 + i * 36, t, { size: 20, w: 600, a: "start" })).join(""), { r });
/** A sheet of paper. Its centre is its origin; `at` moves the title down, clear of whatever stands on the top edge. */
export const sheet = (x, y, s, r, title, { foot = "", w = 150, h = 176, size = 25, top = "#fffaf0", at = 34 } = {}) => g(x, y, flat(`M${-w / 2 + 6}${-h / 2 + 8}H${w / 2 + 7}V${h / 2 + 8}H${-w / 2 + 6}Z`, L, .18)
  + rect(-w / 2, -h / 2, w, h, top, { r: 4, sw: 4.5 }) + text(0, -h / 2 + at, title, { size, w: 700, fill: "#5a3350" })
  + `<path d="M${-w / 2 + 20} ${-h / 2 + at + 24}H${w / 2 - 20}M${-w / 2 + 20} ${-h / 2 + at + 46}H${w / 2 - 44}M${-w / 2 + 20} ${-h / 2 + at + 68}H${w / 2 - 20}" stroke="#d9b98f" stroke-width="5" stroke-linecap="round"/>` + foot, { s, r });

/* ---------- coffee ---------- */
export const drop = (x, y, a, o = .8) => circle(x, y, a, COFFEE, { sw: 0, o, ry: a * .85 });
const pool = "M-74 6C-78-30-40-52 2-50C34-52 58-46 74-30C92-14 92 16 72 32C50 50 22 50-6 52C-42 54-72 38-74 6Z";
/** Coffee on a flat surface: thin, see-through, darker where it dries at the edge. The thin runs leave it last. */
export const spill = (x, y, s, r, grow = 1) => {
  if (grow <= 0) return "";
  const runs = Math.max(0, Math.min(1, (grow - .35) / .65));
  return g(x, y, (runs > 0 ? `<g fill="none" stroke="#9a5f3c" stroke-linecap="round" opacity=".62" stroke-dasharray="${n(60 * runs)} 80"><path d="M66-28C86-42 96-40 112-56M74 26C94 34 100 34 118 48M-30 46C-36 62-34 68-40 80" stroke-width="9"/></g>` : "")
    + g(0, 0, flat(pool, "#9a5f3c", .62) + `<path d="${pool}" fill="none" stroke="#6b3d25" stroke-width="3.5" opacity=".6"/>` + flat("M-54 2C-54-20-22-34 6-34C36-34 60-26 64-6C66 14 44 30 10 34C-26 38-54 26-54 2Z", "#b87a50", .35)
      + `<path d="M-40-14Q-20-32 14-32M30-30L42-27" fill="none" stroke="#fff1dc" stroke-width="5" stroke-linecap="round" opacity=".8"/>`, { s: n(.12 + .88 * grow) }), { s, r });
};
/** The same on the floor, seen from low down. */
export const puddle = (x, y, s) => s <= 0 ? "" : g(x, y, circle(0, 0, 70, "#8a5236", { sw: 0, o: .6, ry: 13 }) + circle(26, 9, 40, "#8a5236", { sw: 0, o: .6, ry: 8 }) + `<path d="M-40-4Q-16-9 14-7" fill="none" stroke="#f3dcc2" stroke-width="3.5" stroke-linecap="round" opacity=".75"/>`, { s: n(s) });

const standing = (ripple) => circle(6, 8, 62, L, { sw: 0, o: .16 }) + limb("M44-34Q92-60 80-6", 12, "#f7efe2", 3.5) + circle(0, 0, 58, "#f7efe2") + circle(0, 0, 45, "#e6d2c4")
  + circle(ripple * 2, 0, 36, "#a86d4c", { ry: 36 - Math.abs(ripple) }) + (ripple ? `<ellipse cx="${n(ripple * 3)}" cy="0" rx="${n(20 + ripple * 3)}" ry="${n(20 - ripple * 2)}" fill="none" stroke="#d9a883" stroke-width="3" opacity=".8"/>` : "");
const lying = (long) => circle(8, 12, 54, L, { sw: 0, o: .16, ry: 44 }) + limb("M22-40Q58-74 66-30", 11, "#f7efe2", 3.5) + p(`M${n(-34 * long)}-50L56-34Q68 0 56 34L${n(-34 * long)} 50Z`, "#f7efe2", 4)
  + `<path d="M40-30Q50 0 40 30" fill="none" stroke="#d9c6b8" stroke-width="5"/>` + circle(-34 * long, 0, 20, "#e6d2c4", { ry: 50 }) + circle(-32 * long, 4, 13, "#a86d4c", { sw: 2.5, ry: 36 });
/** A cup from above. `tip` lays it on its side towards `r`, so its mouth faces the way the coffee goes. */
export const cup = (x, y, s, { tip = 0, r = 0, ripple = 0 } = {}) => {
  if (tip <= 0) return g(x, y, standing(ripple), { s });
  const turn = r * Math.PI / 180, slide = 34 * tip;
  return g(x + Math.cos(turn) * slide * s, y + Math.sin(turn) * slide * s, tip < .5 ? g(0, 0, standing(0), { s: 1 }).replace("scale(1 1)", `rotate(${r}) scale(${n(1 - .5 * tip)} 1) rotate(${-r})`) : lying(n(.35 + .65 * (tip - .5) * 2)), { s: s * (tip < .5 ? 1 : .96), r: tip < .5 ? 0 : r + 180 });
};

/* ---------- one list for everything ---------- */
const tone = { ok: ["#dff0e4", "#2c6a55"], wait: ["#fff0cd", "#a1542c"], go: ["#e4e0f2", "#5a4a86"] };
/** One line: what it is, how it stands, and who has it. `at` is the minute it was entered. */
const line = (y, w, { no, what, state, owner, kind, at }) => g(0, y, rect(-w / 2, -34, w, 68, tone[kind][0], { r: 10, sw: 3 }) + text(w / 2 - 34, 9, no, { size: 24, w: 700, fill: "#6d5872" })
  + (at ? text(w / 2 - 76, 24, at, { size: 16, w: 500, a: "start", fill: "#6d5872" }) : "") + text(w / 2 - 76, at ? 0 : 10, what, { size: 28, w: 700, a: "start" })
  + text(owner ? -w * .06 : -w * .25, 10, state, { size: 25, w: 700, fill: tone[kind][1] }) + (owner ? text(-w / 2 + 16, 9, owner, { size: 22, w: 600, fill: "#6d5872", a: "end" }) : ""));
/**
 * The screen that keeps everything. `rows` may still be arriving (`in` from 0 to 1), and `lit` marks a column: 0 the number, 1 the state, 2 the owner.
 * @param {number} x @param {number} y @param {number} s
 * @param {ReadonlyArray<{ no: string; what: string; state: string; owner?: string; kind: string; at?: string; in?: number }>} rows
 * @param {{ w?: number; lit?: readonly number[]; focus?: readonly [row: number, amount: number] }} [options]
 */
export const list = (x, y, s, rows, { w = 560, lit = [0, 0, 0], focus } = {}) => {
  const h = 104 + rows.length * 80, owned = rows.some(({ owner }) => owner), inner = w - 24;
  const columns = [["رقم", w / 2 - 46, 54], ["الحالة", -inner * (owned ? .06 : .25), 172], ...(owned ? [["المسؤول", -w / 2 + 70, 122]] : [])];
  return g(x, y, flat(`M${-w / 2 - 14} ${-h / 2 - 6}H${w / 2 + 34}V${h / 2 + 32}H${-w / 2 - 14}Z`, L, .2) + rect(-w / 2 - 24, -h / 2 - 20, w + 48, h + 40, "#4d3a5c", { r: 26, sw: 5 }) + rect(-w / 2 - 4, -h / 2, w + 8, h, "#fdf8ee", { r: 12, sw: 3 })
    + rect(-w / 2 - 4, -h / 2, w + 8, 52, "#8cc3ac", { r: 12, sw: 3 }) + text(0, -h / 2 + 36, "شغل النهاردة", { size: 27, w: 700 })
    + columns.map(([t, at], i) => text(at, -h / 2 + 80, t, { size: 19, w: lit[i] > .5 ? 700 : 600, fill: lit[i] > .5 ? "#b8451f" : "#8a7396" })).join("")
    + rows.map((row, i) => { const t = row.in ?? 1; return t <= 0 ? "" : g(0, -26 * (1 - t), line(-h / 2 + 128 + i * 80, inner, row), { o: t < 1 ? t : undefined }); }).join("")
    + columns.map(([, at, wide], i) => lit[i] > 0 ? rect(at - wide / 2, -h / 2 + 58, wide, 38 + rows.length * 80, "none", { r: 10, sw: 5, stroke: "#e2582c", o: lit[i] }) : "").join("")
    + (focus && focus[1] > 0 ? rect(-inner / 2 - 5, -h / 2 + 89 + focus[0] * 80, inner + 10, 78, "none", { r: 13, sw: 7, stroke: "#e2582c", o: focus[1] }) : ""), { s });
};
