// The four wide frames of the film: a small person, and one thing too big for him. All content is local artwork.
import { L, g, p, flat, rect, circle, text, limb, person, hand, mobile } from "./board-kit.mjs";
import { calendar, COFFEE, drop, pen, RESULT, stick } from "./board-details.mjs";

const n = (v) => Math.round(v * 10) / 10;
const mix = (a, b, t) => a + (b - a) * t;

/* Shot 4 — the patient, the last light, and the date on the wall. */
export const evening = {
  d: { win: [96, 40, 934, 556], sun: [566, 452, 66], floor: 612, cal: [1140, 236, 1.32], note: [1140, 372], s: .81, feet: 646, from: 760, to: 392 },
  p: { win: [36, 50, 474, 650], sun: [236, 540, 58], floor: 716, cal: [614, 330, 1.22], note: [614, 456], s: 1.02, feet: 792, from: 408, to: 96 },
};
export function eveningRoom(f) {
  const { win: [x, y, w, h], sun: [sx, sy, r], floor, cal, note } = evening[f], bottom = y + h;
  const roofs = [[0, 90], [.09, 150], [.2, 110], [.3, 190], [.41, 120], [.52, 108], [.62, 130], [.73, 96], [.84, 170], [.93, 120]];
  const skyline = `M${x} ${bottom}` + roofs.map(([, up], i) => `V${bottom - up}H${n(x + w * (roofs[i + 1]?.[0] ?? 1))}`).join("") + `V${bottom}Z`;
  const bars = [.25, .5, .75].map((at) => x + w * at);
  return `<rect x="-400" y="-500" width="2100" height="1300" fill="#a3768a"/><path d="M-400 ${floor - 46}H1700" stroke="#c79aa0" stroke-width="5" opacity=".6"/>`
    + rect(x - 16, y - 16, w + 32, h + 32, "#7d5a70", { r: 5, sw: 5 }) + rect(x, y, w, h, "url(#dusk)", { sw: 4 })
    + circle(sx, sy, r * 3.4, "url(#pool)", { sw: 0 }) + circle(sx, sy, r, "#fff3c9", { sw: 0 }) + flat(skyline, "#7d5f86", .85)
    + `<path d="${bars.map((at) => `M${n(at)} ${y}V${bottom}`).join("")}M${x} ${y + h * .3}H${x + w}" stroke="${L}" stroke-width="17"/><path d="${bars.map((at) => `M${n(at)} ${y}V${bottom}`).join("")}M${x} ${y + h * .3}H${x + w}" stroke="#8d687e" stroke-width="9"/>`
    + `<rect x="-400" y="${floor}" width="2100" height="1000" fill="#80586d"/><path d="M-400 ${floor}H1700" stroke="${L}" stroke-width="5"/>`
    // The light comes through each pane and lies down on the floor.
    + [0, 1, 2, 3].map((i) => { const a = x + w * i / 4 + 10, b = x + w * (i + 1) / 4 - 10, out = (at) => n(at + (at - sx) * .75); return flat(`M${n(a)} ${floor + 3}H${n(b)}L${out(b)} ${floor + 330}H${out(a)}Z`, "#ffc98f", .5); }).join("")
    + calendar(...cal, true) + stick(...note, -4, "٥:٣٠", "#f8d98a", 1.2);
}
const DUSK = { skin: "dusk", hair: "curly", hairColor: "#2b1d30", top: ["#6f5d86", "#574870"], hood: true };
/** `steps` is how many he has taken. A planted foot stays where it was put. */
export function leaver(f, { x, steps, go, pocket, look, lids, tilt, open }) {
  const { s, feet } = evening[f], stride = 138, whole = Math.floor(steps), part = steps - whole, smooth = part * part * (3 - 2 * part);
  const [sx] = evening[f].sun, lean = (x - sx) * .62;
  const planted = mix(-30, (part - .5) * stride, go), moving = mix(30, (part + .5) * stride - 2 * stride * smooth, go), lift = Math.sin(part * Math.PI) * 30 * go;
  const bob = go * Math.abs(Math.cos(part * Math.PI)) * 5;
  const leg = (side, foot, up, roll, dark) => {
    const hip = [side * 20, 200 + bob], ankle = [foot, 368 - up], dx = ankle[0] - hip[0], dy = ankle[1] - hip[1], reach = Math.hypot(dx, dy);
    const out = Math.sqrt(Math.max(0, 87 * 87 - reach * reach / 4)) / reach, kx = (hip[0] + ankle[0]) / 2 - dy * out, ky = (hip[1] + ankle[1]) / 2 + dx * out;
    return limb(`M${n(hip[0])} ${n(hip[1])}Q${n(kx * 1.5 - (hip[0] + ankle[0]) / 4)} ${n(ky * 1.5 - (hip[1] + ankle[1]) / 4)} ${n(ankle[0])} ${n(ankle[1])}`, 42, dark ? "#3b3048" : "#4a3c58")
      + g(ankle[0], ankle[1] + 30, p("M-42 0Q-44-24-10-30L16-34H26Q32-14 30 0Z", "#b39c86") + rect(-44, 0, 76, 8, "#d8c7b0", { sw: 3 }), { r: -roll });
  };
  const first = whole % 2 === 0, roll = Math.sin(part * Math.PI * 2) * 16 * go, swing = Math.cos(part * Math.PI) * (first ? 1 : -1) * 34 * go;
  const far = leg(1, first ? moving : planted, first ? lift : 0, first ? roll : 0, true), near = leg(-1, first ? planted : moving, first ? 0 : lift, first ? 0 : roll, false);
  // The phone goes down into the pocket, and the empty hand swings like the other one.
  const hx = mix(mix(-112, -66, pocket), -74 - swing, go), hy = mix(mix(142, 204, pocket), 196, go), px = 80 + swing, phone = pocket < .8
    ? g(0, 0, mobile(hx - 42, hy - 58, .52, -9 + pocket * 26, circle(0, -40, 46, "#f3d9cd") + p("M-30-38C-20-52 20-52 30-38L24-24L11-27L9-36H-9L-11-27L-24-24Z", "#e2582c", 3) + text(0, 66, "مشغول", { size: 50, w: 700, fill: "#b8451f" }))) : "";
  const glow = pocket < .8 ? circle(hx - 42, hy - 58, 150, "url(#pool)", { sw: 0, o: .5 * (1 - pocket) }) : "";
  const body = person(0, 0, 1, { ...DUSK, turn: -.55, look, lids, tilt, brow: "worry", ...(open > .16 ? { mouth: "talk", open: .35 + open * .75 } : { mouth: "flat" }), arms: [`M78 50C${n(104 + swing * .2)} 104 ${n(px + 22)} 146 ${n(px)} 182`], hands: [[px, 194, 184, "fist"]] });
  const down = Math.max(pocket, go), arm = limb(`M-78 50C${n(mix(-92, -106, go))} ${n(mix(118, 106, go))} ${n(mix(hx + 40, hx - 26, down))} ${n(hy + 26 - 66 * down)} ${n(hx + 8 * (1 - down))} ${n(hy + 8 * (1 - down))}`, 34, DUSK.top[0]), palm = hand(hx, hy + 10 * down, mix(-62, 186, down), "dusk", "fist");
  return flat(`M${n(x - 44 * s)} ${feet - 2}H${n(x + 44 * s)}L${n(x + lean + 96)} ${feet + 300}H${n(x + lean - 96)}Z`, "#2f1b33", .42)
    + g(x, feet - 398 * s + bob, far + near + (pocket > .5 ? phone + arm + palm : "") + body + (pocket > .5 ? "" : glow + arm + phone + palm), { s });
}

/* Shot 8 — the result, lost among the folders as if between hills. */
const ridge = (tops, front, edge, tab) => {
  const line = tops.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");
  return p(`${line}V1200H${tops[0][0]}Z`, front, 5) + `<path d="${tops.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y + 13}`).join("")}" fill="none" stroke="${edge}" stroke-width="9" opacity=".75"/>` + (tab ?? "");
};
const tag = (x, y, w, t, size, r, fill = "#fff6da") => g(x, y, p(`M${-w / 2} 6L${-w / 2 + 12}-38H${w / 2 - 12}L${w / 2} 6Z`, fill, 5) + text(0, -9, t, { size, w: 700 }), { r });
// Drawn once each. Only the sheet moves, so nothing else is read again while the lens pulls back.
export const hills = {
  behind: `<rect x="-600" y="-900" width="2600" height="2300" fill="url(#under)"/>` + flat("M120-900H640L1080 760H420Z", "url(#shaft)", .6)
    + ridge([[-500, 250], [-120, 214], [180, 246], [470, 196], [760, 232], [1080, 186], [1420, 236], [1800, 208]], "#8b7690", "#cbb6c4", tag(300, 226, 170, "ملفات قديمة", 24, 3, "#e9dccb"))
    + ridge([[-500, 300], [-60, 322], [260, 268], [620, 312], [900, 262], [1240, 316], [1800, 282]], "#a08399", "#dcc7cd", tag(1060, 292, 118, "عقود", 27, 9, "#f3e6d0")),
  sheet: circle(0, -20, 260, "url(#pool)", { sw: 0, ry: 230 }) + flat("M-112-130H132V170H-112Z", L, .24) + rect(-122, -142, 244, 330, RESULT, { r: 5, sw: 5 }) + text(0, -88, "نتيجة تحليل", { size: 38, w: 700, fill: "#3f4a68" })
    + `<path d="M-92-58H92M-92-30H52M-92-2H92" stroke="#a9bccb" stroke-width="7" stroke-linecap="round"/>` + g(-14, 52, rect(-94, -28, 188, 56, "none", { r: 8, sw: 5, stroke: "#b8506a" }) + text(0, 11, "وصلت ٤:٢٥", { size: 31, w: 700, fill: "#b8506a" }), { r: -6 }),
  front: ridge([[-500, 420], [-20, 372], [330, 410], [660, 404], [960, 414], [1300, 366], [1800, 408]], "#c7a9b8", "#fff0df", tag(958, 410, 146, "فواتير", 33, -3))
    + ridge([[-500, 520], [140, 548], [560, 512], [980, 560], [1400, 516], [1800, 548]], "#8a5f7d", "#d3b0c2", tag(250, 542, 128, "شيكات", 25, 3))
    + ridge([[-500, 640], [220, 612], [760, 654], [1260, 618], [1800, 650]], "#5f4263", "#97799a"),
};

/* Shot 8 — the request. The cup lies there like a ship on its side, and the coffee is almost at the empty box. */
export const wreck = (() => {
  const flood = "M-60-22C-20-58 60-62 124-44C178-30 214-44 262-22C304-2 292 24 252 32C292 46 322 62 316 88C308 112 262 104 236 92C206 118 132 128 74 112C10 100-58 84-80 48C-94 22-84 0-60-22Z";
  const shine = "M-30 4C10-30 90-34 150-14M190 26Q214 34 236 30M60 82Q110 92 160 80";
  const request = `<g transform="matrix(1.86 0 -.62 1.14 706 468)">` + flat("M-138-118H156V140H-138Z", L, .22) + rect(-146, -130, 292, 258, "#fffaf0", { r: 4, sw: 3 }) + text(30, -88, "طلب مستلزمات", { size: 30, w: 700, fill: "#5a3350" })
    + `<path d="M-20-58H124M-20-36H96" stroke="#d9b98f" stroke-width="5" stroke-linecap="round"/>` + text(126, 6, "اتقدّم ٩:١٠ الصبح", { size: 19, w: 600, a: "start", fill: "#8a6a5a" })
    + rect(-2, 34, 138, 66, "#fff0cd", { r: 5, sw: 3.4, stroke: "#e2582c" }) + text(124, 60, "الإمضا:", { size: 21, w: 700, a: "start", fill: "#a1542c" }) + `<path d="M12 86H122" stroke="#e2582c" stroke-width="3.4" stroke-dasharray="2 9" stroke-linecap="round"/></g>`;
  const cup = g(262, 372, circle(36, 92, 220, L, { sw: 0, o: .24, ry: 40 }) + limb("M-60-88C-96-190 60-206 66-96", 30, "#f7efe2", 6) + p("M-158-40C-160-86-146-112-122-118L128-128C164-128 176 84 138 92L-116 56C-146 52-157 6-158-40Z", "#f7efe2", 6)
    + `<path d="M-120-92L96-101" stroke="#fffdf6" stroke-width="13" stroke-linecap="round"/>` + circle(134, -18, 40, "#e6d2c4", { sw: 6, ry: 110 }) + circle(138, 14, 26, "#a86d4c", { sw: 3, ry: 74 }), { r: 9 });
  return {
    desk: `<rect x="-600" y="-900" width="2600" height="1140" fill="url(#under)"/><rect x="-600" y="236" width="2600" height="1300" fill="url(#wood)"/><path d="M-600 236H2000" stroke="${L}" stroke-width="6"/>`
    + `<path d="M-600 300C-100 280 500 322 2000 296M-600 404C0 380 700 430 2000 398M-600 566C0 530 700 596 2000 560M-600 780C0 740 700 816 2000 774" fill="none" stroke="#c9976f" stroke-width="7" opacity=".5"/>` + flat("M420 236H1000L1360 1500H200Z", "#fff0cd", .22)
    + request,
    // Grows from the lip of the cup.
    flood: flat(flood, "#8a5236", .74) + `<path d="${flood}" fill="none" stroke="#5d331f" stroke-width="5" opacity=".6"/><path d="${shine}" fill="none" stroke="#fff1dc" stroke-width="7" stroke-linecap="round" opacity=".75"/>`,
    splashes: drop(664, 402, 9) + drop(742, 420, 6),
    cup: drop(520, 594, 8) + drop(470, 626, 5) + drop(196, 540, 7) + cup + pen(1080, 640, -9, 1.5),
    pour: (ripple) => `<path d="M404 430Q${n(430 + ripple)} 452 ${n(452 + ripple)} 458" fill="none" stroke="${COFFEE}" stroke-width="15" stroke-linecap="round" opacity=".9"/>`,
  };
})();

/* Shot 11 — one thing in the room, and everybody's work is on it. */
export const oneRoom = (f) => { const floor = f === "d" ? 632 : 812; return `<rect x="-400" y="-500" width="2100" height="2000" fill="url(#wallG)"/>` + flat(f === "d" ? "M300-500H900L1500 640H380Z" : "M60-500H520L940 820H120Z", "#fffdf0", .55)
  + `<rect x="-400" y="${floor}" width="2100" height="900" fill="#d3b59c"/><path d="M-400 ${floor}H1700" stroke="${L}" stroke-width="5"/>` + flat(f === "d" ? "M360 636H1106L1230 900H236Z" : "M52 816H668L760 1200H-40Z", "#fffbe6", .7); };
