// SVG geometry ported from docs/film-530-boards/source. All content is local artwork.
import { g, p, flat, rect, circle, text, limb, person, hand, slip, deskPhone, files } from "./board-kit.mjs";
import { plate, stick, tea } from "./board-details.mjs";
import { REC, PAT, BOSS } from "./board-sets.mjs";

/* E — the manager upstairs: one small man in the middle, and paper standing over him on both sides. */
const n = (v) => Math.round(v * 10) / 10;
/** A pile that leaves the frame. One path for each colour, so its height costs nothing. */
export function tower(x, y, s, count, seed = 0) {
  const colors = ["#e7b98a", "#c7a9b8", "#a9c0a4", "#f0cf9b", "#b9a6cb", "#dd9f86"], covers = colors.map(() => "");
  let pages = "", labels = "";
  for (let i = 0; i < count; i++) {
    const off = ((i * 37 + seed * 13) % 23) - 11, turn = (((i * 29 + seed * 7) % 7) - 3) * Math.PI / 180, half = (124 - (i * 17 + seed) % 22) / 2;
    const at = (px, py) => `${n(off + px * Math.cos(turn) - py * Math.sin(turn))} ${n(px * Math.sin(turn) + py * Math.cos(turn) - 25 * i)}`;
    covers[(i + seed) % 6] += `M${at(-half, -20)}L${at(half, -20)}L${at(half, 0)}L${at(-half, 0)}Z`;
    pages += `M${at(6 - half, -20)}L${at(14 - half, -27)}L${at(half - 4, -27)}L${at(half - 4, -20)}Z`;
    labels += `M${at(half - 34, -10)}L${at(half - 12, -10)}`;
  }
  return g(x, y, p(pages, "#fff5df", 3) + covers.map((d, i) => p(d, colors[i], 3.5)).join("") + `<path d="${labels}" fill="none" stroke="#fff5df" stroke-width="4" stroke-linecap="round"/>`, { s });
}
const blinds = (x) => rect(x, 72, 148, 330, "#b7a5c6", { sw: 5 }) + rect(x + 14, 86, 120, 302, "url(#dusk)", { sw: 3 }) + `<path d="${Array.from({ length: 13 }, (_, i) => `M${x + 14} ${94 + i * 22}h120v10h-120z`).join("")}" fill="#f3ebf3" stroke="#4f3b56" stroke-width="2"/>`;
export const office = () => `<rect x="-300" y="-600" width="1900" height="1600" fill="url(#wallP)"/><path d="M-300 420H1600" stroke="#fff" stroke-width="5" opacity=".5"/>`
  + blinds(390) + blinds(742) + flat("M404 402H524L470 520H300ZM756 402H876L980 520H810Z", "#ffe9b0", .3);
export const officeClock = [640, 146, 68];
const seat = (art) => g(133, 118.6, art, { s: .768 });
export const officeManager = (o) => seat(person(660, 356, 1.12, { ...BOSS, arms: [], hands: [], ...o }));
/** `ready`: what was waiting for his signature is on the screen, so its pile is gone and the window is back. */
export const officeDesk = (ready) => tower(146, 600, 1.2, 25, 2) + (ready ? "" : tower(1136, 600, 1.2, 25, 5))
  + p("M-300 560L-260 516H1540L1580 560Z", "url(#wood)", 5) + rect(-300, 560, 1880, 400, "#b98672", { sw: 5 }) + `<path d="M-300 620H430M850 620H1580M-300 700H430M850 700H1580" stroke="#976a5c" stroke-width="5" opacity=".7"/>`
  + rect(500, 584, 280, 96, "#c3917c", { r: 6 }) + circle(640, 656, 9, "#f2cd80") + plate(640, 616, 150, "المدير", 27)
  + tower(300, 552, 1.2, 23, 3) + plate(300, 420, 128, "تقارير", 24) + (ready ? "" : tower(980, 552, 1.2, 23, 6) + plate(980, 420, 146, "مستني إمضا", 23) + stick(352, 536, -6, "كام؟", "#f8d98a", .9) + stick(930, 538, 5, "راجع", "#f3b69a", .9))
  + tea(ready ? 392 : 820, 550, .95);
export const officeHands = (ready) => seat(limb("M566 470C560 500 580 522 612 530", 36, "#fbf7f0") + hand(626, 528, 80, "light", "rest", 1) + (ready ? "" : limb("M756 470C764 500 742 522 712 530", 36, "#fbf7f0") + hand(698, 528, -80, "light", "rest", 1)));
export const officePhone = () => deskPhone(478, 546, .84);
export const officeVoice = (loud) => g(34, 4, `<g fill="none" stroke="#e2582c" stroke-width="7" stroke-linecap="round" opacity="${loud}"><path d="M392 462Q368 436 382 404M362 470Q328 432 350 384"/><path d="M500 462Q524 436 510 404M530 470Q564 432 542 384"/></g>`);
/** What he had to ask for by phone is already in front of him. `yes` is his finger on the button, then the answer. */
export function officeScreen(yes) {
  return g(872, 424, p("M-52 96L-70 126H70L52 96Z", "#6b5c80", 5) + rect(-176, -146, 352, 252, "#4d3a5c", { r: 20, sw: 5 }) + rect(-160, -130, 320, 220, "#fdf8ee", { r: 10, sw: 3 }) + rect(-160, -130, 320, 44, "#8cc3ac", { r: 10, sw: 3 }) + text(0, -99, "متابعة النهاردة", { size: 25, w: 700 })
    + text(146, -54, "فاضل ٣ حالات", { size: 25, w: 700, a: "start", fill: "#5a3350" }) + rect(-146, -44, 292, 13, "#e8ddee", { r: 6, sw: 2.5 }) + rect(-96, -44, 242, 13, "#8cc3ac", { r: 6, sw: 2.5 })
    + rect(-146, -20, 292, 48, yes < 1 ? "#fff0cd" : "#dff0e4", { r: 8, sw: 3 }) + text(0, 13, yes < 1 ? "طلب مستلزمات مستنيك" : "طلب مستلزمات", { size: 23, w: 700, fill: yes < 1 ? "#a1542c" : "#2c6a55" })
    + g(0, 59, rect(-146, -21, 292, 42, yes < 1 ? "#ee6c3b" : "#8cc3ac", { r: 8, sw: 3 }) + text(0, 9, yes < 1 ? "وافق" : "اتوافق عليه", { size: 25, w: 700, fill: yes < 1 ? "#2f1b33" : "#1f4a3b" }), { s: yes > 0 && yes < 1 ? .95 : 1 }));
}
export const officeTap = (reach) => { const x = 700 + 44 * reach, y = 524 - 34 * reach; return limb(`M706 448C728 ${488 + 8 * reach} ${712 + 14 * reach} ${528 - 8 * reach} ${x - 20} ${y + 12}`, 28, "#fbf7f0") + hand(x, y, 76 * (1 - reach) + 62 * reach, "light", reach > .3 ? "point" : "rest", .8); };

/* The race: three people, one minute. Every part is drawn around the middle of its frame. */
function knee(from, to, half) {
  const dx = to[0] - from[0], dy = to[1] - from[1], reach = Math.hypot(dx, dy);
  const out = Math.sqrt(Math.max(0, half * half - reach * reach / 4)) / reach;
  return [(from[0] + to[0]) / 2 + dy * out, (from[1] + to[1]) / 2 - dx * out];
}
// `steps` counts the stairs he has climbed. The lens climbs with him.
export function stairs(steps) {
  const run = 190, rise = 120, whole = Math.floor(steps), part = steps - whole;
  const at = (n) => [n * run - 150 - steps * run + 190, 128 - n * rise + steps * rise - 60];
  let ground = "", light = "";
  for (let n = whole - 5; n <= whole + 6; n++) {
    const [x, y] = at(n);
    ground += `${ground ? "L" : "M"}${x - 100} ${y + 2}H${x + 90}`;
    light += `M${x - 100} ${y + 14}H${x + 90}`;
  }
  const smooth = part * part * (3 - 2 * part);
  // One foot stays on its stair while the other passes it by two.
  const planted = at(whole), from = at(whole - 1), to = at(whole + 1);
  const moving = [from[0] + (to[0] - from[0]) * smooth, from[1] + (to[1] - from[1]) * smooth - Math.sin(part * Math.PI) * 46];
  const roll = Math.sin(part * Math.PI * 2) * 14;
  const hip = [-4, -432 + Math.cos(part * Math.PI * 2) * 12];
  const leg = ([x, y], offset, turn) => {
    const top = [hip[0] + offset, hip[1]], ankle = [x, y - 66], [kx, ky] = knee(top, ankle, 262);
    return limb(`M${top.join(" ")}Q${kx * 1.5 - (top[0] + ankle[0]) / 4} ${ky * 1.5 - (top[1] + ankle[1]) / 4} ${ankle.join(" ")}`, 74, "#655774", 6)
      + g(x, y, p("M-46 0V-60H12Q24-28 62-26Q82-20 78 0Z", "#f2e1c5", 5) + rect(-50, 0, 132, 13, "#fff", { sw: 4 }), { r: turn });
  };
  const first = whole % 2 === 0;
  return `<rect x="-700" y="-600" width="1400" height="1200" fill="url(#wallO)"/>` + p(`${ground}V700H-1400Z`, "#d7b6a4", 6) + `<path d="${light}" stroke="#f3ddcc" stroke-width="8"/>`
    + (first ? leg(moving, -34, roll) + leg(planted, 30, 0) : leg(planted, -34, 0) + leg(moving, 30, roll));
}
export function drawer(out) {
  const y = 128 - 168 * out;
  return `<rect x="-700" y="-600" width="1400" height="1200" fill="#a37c6d"/>` + rect(-700, -600, 1400, 480, "#8f6b5c", { sw: 6 })
    + p("M-260-110H260V170H-260Z", "#5b4450", 6)
    + [[-180, 60, -14], [170, 70, 12], [-60, 110, 6], [90, 118, -8]].map(([x, yy, r], i) => g(x, yy, p("M-70-48H54L70-32V48H-70Z", ["#fff3d8", "#f9d6b2", "#e9e0f0", "#dfeadf"][i % 4], 4), { r })).join("")
    + limb(`M-330-520C-300-360-230-150-150 ${y - 20}`, 84, REC.top[0], 6) + limb(`M330-520C300-360 230-170 140 ${y - 20}`, 84, REC.top[0], 6)
    + g(0, y, flat("M-128-112H140V120H-128Z", "#2f1b33", .25) + p("M-134-122H134V112H-134Z", "#8a5f7d", 6) + p("M-134-122H-104V112H-134Z", "#6d4a66", 5) + rect(-78, -76, 184, 84, "#fff6da", { r: 8 }) + text(14, -44, "دفتر", { size: 30, w: 700 }) + text(14, -8, "المواعيد", { size: 32, w: 700 }), { r: 3 - 8 * out })
    + hand(-140, y + 26, 96, "brown", "fist", 1.9) + hand(136, y + 10, -96, "brown", "fist", 1.9)
    + p("M-290 150H290V330H-290Z", "#deb095", 6) + rect(-60, 214, 120, 26, "#f1d2ab", { r: 8 }) + `<rect x="-700" y="332" width="1400" height="400" fill="#8f6b5c"/>`;
}
// The hinge is on the left. The free edge turns away from us and lets the light in.
export function officeDoor(open) {
  const turn = open * 1.18, edge = -230 + 520 * Math.cos(turn), depth = 74 * Math.sin(turn);
  const at = (t, y) => `${-230 + (edge + 230) * t} ${y * (1 - depth / 500 * t)}`;
  const panel = (top, bottom) => p(`M${at(.2, top)}L${at(.82, top)}L${at(.82, bottom)}L${at(.2, bottom)}Z`, "#ab90a6", 5);
  const [kx, ky] = at(.9, 10).split(" ").map(Number);
  return `<rect x="-700" y="-600" width="1400" height="1200" fill="#fff6d8"/>` + flat(`M${edge} -600H290V600H${edge}Z`, "#fffbe9")
    + rect(-720, -620, 490, 1240, "#b7a5c6", { sw: 6 }) + rect(290, -620, 460, 1240, "#b7a5c6", { sw: 6 }) + rect(290, -620, 34, 1240, "#cdbfda", { sw: 5 })
    + p(`M${at(0, -620)}L${at(1, -620)}L${at(1, 620)}L${at(0, 620)}Z`, "#9a7f95", 7) + panel(-420, -70) + panel(70, 420)
    + flat(`M290 -600L700 -600V600H290Z`, "#fff3c4", .5 * open)
    + limb(`M-460 430C-330 340 ${kx - 190} 210 ${kx - 62} ${ky + 44}`, 100, "#fbf7f0", 6) + g(kx + 8, ky, rect(-52, -12, 104, 24, "#f2cd80", { r: 12, sw: 5 }) + circle(52, 0, 20, "#dcb25f", { sw: 5 })) + hand(kx - 24, ky + 10, 62, "light", "fist", 2.1);
}

/* F — the reveal: the clinic is one room in a building, and every room has lost something else. */
export const room = [380, 236];
export const buildings = {
  d: { cols: 3, home: 4, late: 2, rooms: [["مركز", "ميعاد"], ["شركة", "عقد"], ["معمل", "عينة"], ["", "طلب"], ["عيادة", ""], ["مخزن", "إذن"], ["أشعة", "تقرير"], ["مكتب", "فاتورة"], ["جمعية", "طلب"]] },
  p: { cols: 2, home: 4, late: 1, rooms: [["مركز", "ميعاد"], ["معمل", "عينة"], ["", "طلب"], ["شركة", "عقد"], ["عيادة", ""], ["مخزن", "إذن"], ["أشعة", "تقرير"], ["مكتب", "فاتورة"]] },
};
const W = room[0], H = room[1];
export const roomAt = (f, i) => [(i % buildings[f].cols) * W, Math.floor(i / buildings[f].cols) * H];
export const lostSlip = (paper) => circle(0, 14, 62, "url(#pool)", { sw: 0, ry: 34 }) + slip(0, 0, .44, 0, { lines: false, label: "", big: paper });
/** Streets full of other people's offices, with the lights on. */
function city(f) {
  const { cols, rooms } = buildings[f], BW = cols * W, BH = Math.ceil(rooms.length / cols) * H;
  const row = (blocks, color, o, dim) => {
    let shapes = "", lit = "", off = "";
    blocks.forEach(([x, h, w], k) => {
      shapes += `M${x} ${BH + 20}V${BH - h}h${w}V${BH + 20}Z`;
      for (let i = 0; i < Math.floor((w - 24) / 34); i++) for (let j = 0; j < Math.floor((h - 30) / 44); j++) {
        const pane = `M${x + 18 + i * 34} ${BH - h + 22 + j * 44}h18v24h-18z`;
        if ((i * 7 + j * 5 + k * 3) % 4 === 0) off += pane; else lit += pane;
      }
    });
    return flat(shapes, color, o) + flat(off, "#4d3a5c", .3) + flat(lit, "#ffe3a3", dim);
  };
  return row([[-1120, 620, 200], [-900, 820, 170], [-700, 560, 220], [-460, 900, 180], [-250, 700, 210], [BW + 60, 860, 190], [BW + 270, 640, 220], [BW + 510, 940, 180], [BW + 720, 600, 230], [BW + 970, 780, 200]], "#8d749b", .7, .3)
    + row([[-980, 380, 210], [-740, 520, 190], [-520, 330, 200], [-290, 470, 230], [BW + 80, 420, 210], [BW + 320, 580, 190], [BW + 540, 340, 230], [BW + 800, 500, 200]], "#6b5580", .92, .72);
}
/** Where a paper leaves its window, out in the city: one path each, falling for good. */
export const strays = { d: [[-840, 190], [-420, 60], [-196, 330], [1262, 250], [1490, 90], [1700, 300], [-640, 420], [1360, 470]], p: [[-250, 260], [-190, 620], [880, 180], [930, 520], [-150, 60], [850, 760]] };
export const roomSign = (name) => name ? rect(W - 140, 10, 124, 46, "#4d3a5c", { r: 8, sw: 3 }) + text(W - 78, 43, name, { size: 25, w: 700, fill: "#fff6e0" }) : "";
export function building(f) {
  const { cols, rooms, home, late } = buildings[f], rows = Math.ceil(rooms.length / cols), BW = cols * W, BH = rows * H;
  const visitor = (x, y, i) => person(x, y, .36, [{ ...PAT, legs: undefined }, REC, BOSS, { skin: "tan", hair: "side", hairColor: "#4a3340", top: ["#dcab66", "#b98648"] }][i % 4]);
  const inside = rooms.map(([name, paper], i) => {
    if (i === home) return "";
    const row = Math.floor(i / cols), [x, y] = roomAt(f, i), seed = i * 3;
    const furniture = name ? rect(26, 26, 74, 62, "#cdbfda", { sw: 4 }) + p("M63 26V88", "none", 4) + visitor(212, 96, i + 1) + p(`M136 ${H - 90}H300V${H - 34}H136Z`, ["#9dbbab", "#b59cc0", "#c79c86"][(i + row) % 3], 4) + p(`M128 ${H - 102}H308V${H - 88}H128Z`, "#ecd6bd", 4) + files(278, H - 102, .42, 4 + seed % 4, { seed })
      : p(`M60 ${H - 34}h40v-32h40v-32h40v-32h40v-32h40v-32h70v160z`, "#d7b6a4", 4);
    return g(x, y, rect(0, 0, W, H, ["url(#wallG)", "url(#wallP)", "url(#wallO)"][(i + row) % 3], { sw: 5 }) + rect(0, H - 34, W, 34, "#dcb89d", { sw: 4 }) + furniture
      + (i === late ? "" : g(name ? 78 : 330, H - 32, lostSlip(paper), { r: -10 })) + roomSign(name));
  }).join("");
  return `<defs><linearGradient id="night" x2="0" y2="1"><stop stop-color="#6d5a86"/><stop offset=".6" stop-color="#c78f9f"/><stop offset="1" stop-color="#f3b98d"/></linearGradient></defs><rect x="-1600" y="-1600" width="5000" height="5000" fill="url(#night)"/>`
    + city(f) + rect(-1600, BH + 14, 5000, 1400, "#8a6c86", { sw: 5 }) + p(`M-26 0L30-64H${BW - 30}L${BW + 26} 0Z`, "#e2d3e8", 6) + rect(-26, -8, BW + 52, BH + 26, "#8a7396", { sw: 6, r: 4 }) + rect(90, -128, 96, 66, "#c4b2cc", { sw: 5 }) + p(`M${BW - 160}-64V-134m0 0h60m-60 16l44 24`, "none", 5) + inside;
}
export const roomFrame = () => rect(0, 0, W, H, "none", { sw: 5 });

/* H — the door between the example and the real thing. */
export const doorway = {
  d: { center: 640, half: 190, top: 60, bottom: 610, dir: 1, floor: 610 },
  p: { center: 360, half: 276, top: 70, bottom: 880, dir: -1, floor: 880 },
};
export const wall = (f) => { const { center, half, top, bottom, floor } = doorway[f]; return `<rect x="-400" y="-400" width="2100" height="1900" fill="url(#wallP)"/><path d="M-400 ${top + 330}H1700" stroke="#fff" stroke-width="5" opacity=".4"/>` + rect(-400, floor, 2100, 900, "#dcb89d", { sw: 5 })
  + rect(center - half - 22, top - 22, half * 2 + 44, bottom - top + 22, "#8f78a4", { sw: 5 }) + rect(center - half, top, half * 2, bottom - top, "#fffdf4", { sw: 5 }); };
export const flood = (f, open) => { const { center, half, top, bottom } = doorway[f]; return open <= 0 ? "" : circle(center, (top + bottom) / 2, (half + 400) * open, "url(#flash)", { sw: 0, ry: (half + (f === "d" ? 230 : 330)) * open ** .3, o: .95 }) + flat(`M${center - half * open} ${bottom}H${center + half * open}L${center + (half + 240) * open} ${bottom + 260}H${center - (half + 240) * open}Z`, "#fffbe9", .6); };
/** One leaf, hinged on its own side (`side` 1 is the right). It turns away from us. */
export function leaf(f, side, turn) {
  const { center, half, top, bottom } = doorway[f], hinge = center + side * half, edge = hinge - side * half * Math.cos(turn), near = Math.sin(turn);
  const at = (t, k) => `${hinge + (edge - hinge) * t} ${top + (bottom - top) * k + (k < .5 ? 34 : -46) * near * t}`;
  const panel = (a, b) => p(`M${at(.18, a)}L${at(.82, a)}L${at(.82, b)}L${at(.18, b)}Z`, "#a48bb0", 4);
  const [kx, ky] = at(.88, .54).split(" ").map(Number);
  return p(`M${at(0, 0)}L${at(1, 0)}L${at(1, 1)}L${at(0, 1)}Z`, "#b59cc0", 6) + panel(.07, .44) + panel(.6, .93) + circle(kx, ky, 11, "#f2cd80");
}
export const doorEdge = (f, turn) => { const { center, half, dir } = doorway[f]; return center + dir * half * (1 - Math.cos(turn)); };
export const works = [
  { name: "كابر مصر", line: "حجز الفحص من الموبايل", host: "caper-egypt.org", url: "https://caper-egypt.org", image: "/images/projects/auto/caper-egypt-desktop.jpg", at: { d: [1046, 250, 408], p: [436, 200, 500] } },
  { name: "المركز الطبي المتكامل", line: "موقع بلغتين ولوحة إدارة", host: "waleedarafat.org", url: "https://www.waleedarafat.org", image: "/images/projects/auto/cancer-center-desktop.jpg", at: { d: [234, 250, 408], p: [436, 626, 500] } },
];
export const site = ({ name, line, host }, w, src) => { const h = w * .56; return flat(`M${-w / 2 + 10} ${-h / 2 - 34}H${w / 2 + 12}V${h / 2 + 14}H${-w / 2 + 10}Z`, "#4f3b56", .25) + rect(-w / 2, -h / 2 - 44, w, h + 44, "#efe8dc", { r: 10, sw: 5 }) + `<image href="${src}" x="${-w / 2 + 3}" y="${-h / 2}" width="${w - 6}" height="${h - 3}" preserveAspectRatio="xMidYMin slice"/>` + circle(-w / 2 + 24, -h / 2 - 22, 7, "#ee6c3b", { sw: 2 }) + circle(-w / 2 + 46, -h / 2 - 22, 7, "#f2cd80", { sw: 2 }) + text(w / 2 - 18, -h / 2 - 14, name, { size: 22, w: 700, a: "start" })
  + rect(-w / 2, h / 2 + 12, w, 78, "#fff9ec", { r: 10, sw: 4 }) + text(0, h / 2 + 44, line, { size: 22, w: 600 }) + text(0, h / 2 + 76, host, { size: 20, w: 600, fill: "#b8451f" }); };

/* G — the last paper. It is the slip that went blank at nine o'clock. */
export const lastPaper = { d: [772, 200, 2.7], p: [360, 312, 2.8] };
export const lastDesk = () => `<rect x="-300" y="-300" width="1900" height="1700" fill="url(#wood)"/><path d="M-300 90C300 60 700 130 1600 84M-300 430C400 400 800 470 1600 430M-300 680C400 650 800 710 1600 680M-300 880C400 850 800 910 1600 880" fill="none" stroke="#c9976f" stroke-width="7" opacity=".45"/>`;
