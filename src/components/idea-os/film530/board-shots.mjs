// SVG geometry ported from docs/film-530-boards/source. All content is local artwork.
import { tablet, underDesk, patientDay, REC, PAT, BOSS } from "./board-sets.mjs";
import { ball, drop, pen, puddle } from "./board-details.mjs";
import { g, p, flat, rect, circle, text, limb, SKIN, person, clock, slip, heldPhone, superRole } from "./board-kit.mjs";

const role = (f, who, span) => superRole(f === "d" ? 1244 : 690, f === "d" ? 58 : 48, who, span);
// Nine in the morning, always from the same camera: first a slip, then a blank slip, then a screen.
export const NINE = (f) => f === "d" ? [600, 360, 3.1] : [330, 420, 2.7];
export const nine = (f, art = "") => `<rect x="-200" y="-100" width="1700" height="1200" fill="url(#wood)"/><path d="M0 90C300 60 700 130 1280 84M0 640C400 600 800 690 1280 640M0 820C400 780 800 860 1280 820" fill="none" stroke="#c9976f" stroke-width="7" opacity=".5"/>` + p("M-40-60H250L226 96L-40 120Z", "#8a5f7d", 6) + p("M-40-60H232L212 76L-40 98Z", "#a87a98", 4) + art;
export const writing = (f, lift = 0, nib) => { const [x, y, s] = NINE(f); return g(nib ? nib.x + 34 : x + 66 * s + lift, nib ? nib.y - 10 : y + 52 * s + lift * .6, `<path d="M96 120C160 180 380 330 900 640" transform="translate(-26 54)" fill="none" stroke="#3b2343" stroke-width="150" stroke-linecap="round" opacity=".15"/>` + limb("M150 190C250 260 380 330 900 640", 150, REC.top[0], 7) + limb("M70 110C130 150 170 190 230 240", 96, SKIN.brown[0], 7) + limb("M-14-12L150-190", 18, "#ee6c3b", 5) + p("M-34 10L-24-22L-2-2Z", "#fff0d0", 5)
  + limb("M52 118C28 92 26 66 44 34", 38, SKIN.brown[0], 6) + limb("M100 92C74 60 70 30 78 4", 40, SKIN.brown[0], 6) + limb("M150 108C128 66 112 40 104 20", 40, SKIN.brown[0], 6) + circle(110, 122, 60, SKIN.brown[0], { sw: 0 })); };
// The window frame throws its shadow across whatever is on the desk. It never moves with the props.
const shade = (areas) => areas.map((d) => flat(d, "#3f2550", .17)).join("");
export const deskLight = (f) => shade(f === "d" ? ["M-400-400H592L-20 960H-400Z", "M826-240L880-240L444 960L390 960Z", "M1294-400H1800V960H880Z"]
  : ["M-300-400H630L130 1300H-300Z", "M902-300L960-300L520 1300L462 1300Z", "M1244-400H1800V1300H860Z"]);
export const morningLight = (f) => shade(f === "d" ? ["M330-60H396L-60 660V540Z", "M770-60H836L280 780H214Z", "M1130-60H1400V800H560Z"]
  : ["M250-60H306L-60 590V490Z", "M600-60H650L60 1020H10Z", "M880-60H900V1020H290Z"]);
const example = (f) => { const [w, h] = f === "d" ? [1280, 720] : [720, 960]; const x = w - (f === "d" ? 86 : 80), y = h - (f === "d" ? 30 : 24); return rect(x - 66, y - 23, 132, 33, "#0b080d", { r: 9, sw: 0, o: .6 }) + text(x, y, "مثال توضيحي", { size: 19, w: 500, fill: "#dccfd6" }); };

function split(f, parts) {
  const [w, h] = f === "d" ? [1280, 720] : [720, 960]; const k = parts.length; let out = "<defs>", body = "";
  parts.forEach(({ art, name, status, time }, i) => {
    const a = i / k, b = (i + 1) / k;
    const poly = f === "d"
      ? [[i ? w * a : -5, -5], [i < k - 1 ? w * b : w + 5, -5], [i < k - 1 ? w * b : w + 5, h + 5], [i ? w * a : -5, h + 5]]
      : [[-5, i ? h * a : -5], [w + 5, i ? h * a : -5], [w + 5, i < k - 1 ? h * b : h + 5], [-5, i < k - 1 ? h * b : h + 5]];
    const pts = poly.map((q) => q.join(",")).join(" ");
    out += `<clipPath id="s${i}"><polygon points="${pts}"/></clipPath>`;
    const cx = f === "d" ? w * (a + b) / 2 : w / 2, cy = f === "d" ? h / 2 : h * (a + b) / 2;
    body += `<g data-530-panel="${name}" data-status="${status}" data-clock="${time}" clip-path="url(#s${i})">${g(cx, cy, art)}</g><polygon points="${pts}" fill="none" stroke="#2f1b33" stroke-width="12"/>`;
  });
  return out + "</defs>" + body;
}

const doneCheck = (x, y, s) => g(x, y, circle(0, 0, 34, "#8cc3ac") + `<path d="M-14 1L-4 12L16-11" fill="none" stroke="#1f4a3b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, { s });
export function moment(f, sync = 1) {
  const back = (c) => `<rect x="-600" y="-600" width="1200" height="1200" fill="url(#${c})"/>`;
  const place = (who, dev) => f === "d" ? g(0, -44, who) + dev(0, 196, 1) : g(208, 34, who, { s: .86 }) + dev(-84, 6, .88);
  const a = back("wallO") + place(person(0, 0, 1.12, { ...PAT, turn: -.15, look: [0, .8], lids: .3, mouth: "smile", brow: "up" }), (x, y, s) => g(x, y, rect(-128, -118, 256, 330, "#4d3a5c", { r: 28, sw: 5 }) + rect(-112, -100, 224, 400, "#fdf8ee", { r: 14, sw: 3 }) + doneCheck(0, -46, 1) + text(0, 24, "ميعادك اتأكد", { size: 31, w: 700, fill: "#2c6a55" }) + text(0, 78, "٥:٣٠", { size: 52, w: 700, fill: "#5a3350" }), { s }));
  const b = back("wallG") + place(person(0, 0, 1.12, { ...REC, turn: .1, look: [0, .8], lids: .3, mouth: "soft", brow: "flat" }), (x, y, s) => g(x, y, tabletDone(), { s: s * .98 }));
  const c = back("wallP") + place(person(0, 0, 1.12, { ...BOSS, turn: .1, look: [0, .8], lids: .25, mouth: "soft", brow: "up" }), (x, y, s) => g(x, y, rect(-150, -104, 300, 210, "#4d3a5c", { r: 20, sw: 5 }) + rect(-134, -88, 268, 178, "#fdf8ee", { r: 10, sw: 3 }) + text(0, -54, "متابعة اليوم", { size: 23, w: 700 }) + rect(-120, -38, 240, 52, "#dff0e4", { r: 8, sw: 3 }) + text(66, 0, "٥:٣٠", { size: 30, w: 700 }) + text(-52, -2, "مؤكد", { size: 25, w: 700, fill: "#2c6a55" }) + `<path d="M-110 42H110M-110 66H40" stroke="#d8cbe6" stroke-width="10" stroke-linecap="round"/>`, { s }));
  const names = f === "d" ? ["المدير", "الاستقبال", "المريض"] : ["المريض", "الاستقبال", "المدير"];
  const label = names.map((t, i) => f === "d" ? g(1280 * (i + .5) / 3, 44, rect(-82, -26, 164, 52, "#2f1b33", { r: 12, sw: 0, o: .9 }) + text(0, 10, t, { size: 27, w: 700, fill: "#fff6e4" })) : g(78, 320 * i + 286, rect(-66, -22, 132, 46, "#2f1b33", { r: 12, sw: 0, o: .9 }) + text(0, 10, t, { size: 25, w: 700, fill: "#fff6e4" }))).join("");
  const people = [
    { art: a, name: "patient", status: "ميعادك اتأكد", offset: 11 },
    { art: b, name: "reception", status: "تم", offset: -10 },
    { art: c, name: "manager", status: "مؤكد", offset: -18 },
  ];
  const parts = (f === "d" ? people.reverse() : people).map((part) => {
    const actual = 540 + part.offset * (1 - sync);
    const rounded = Math.round(actual);
    const stamp = `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, "0")}`;
    return { ...part, actual, time: stamp.replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[digit]) };
  });
  const clocks = parts.map(({ actual }, i) => {
    const hour = Math.floor(actual / 60), minute = actual % 60;
    return f === "d" ? clock(1280 * (i + .5) / 3 - 150, 60, 40, hour, minute) : clock(74, 320 * i + 64, 38, hour, minute);
  }).join("");
  return { world: "", ui: split(f, parts) + label + clocks };
}
const tabletDone = () => tablet(0, 0, .92, true);

export function patientPhone(f, phase) {
  const attempt = ["الأولى", "الثانية", "الثالثة", "الرابعة"][Math.min(3, Math.floor(phase * 4))];
  const scr = text(0, -96, "العيادة", { size: 32, w: 700 }) + circle(0, -20, 44, "#f3d9cd") + p("M-28-18C-18-32 18-32 28-18L22-6L10-8L8-17H-8L-10-8L-22-6Z", "#e2582c", 3) + text(0, 66, "مشغول…", { size: 36, w: 700, fill: "#b8451f" }) + text(0, 110, `المحاولة ${attempt}`, { size: 19, w: 500, fill: "#6d5872" });
  return patientDay({ portrait: f === "p", phase, phone: f === "d" ? heldPhone(980, 330, 1.22, 5, scr) : heldPhone(390, 640, 1.18, 4, scr) });
}

// Somebody stepped on it while it was down there. The mark stays under the writing, so the hour can still be read.
const sole = g(40, 18, flat("M-20-46C-4-60 18-50 18-26C18-8 8 2 8 14H-14C-14 0-30-22-20-46Z", "#8a6a5a", .34) + flat("M-15 22H9C12 40 2 50-6 48C-16 46-18 36-15 22Z", "#8a6a5a", .34) + `<path d="M-20-34L14-40M-20-22L16-26M-16-10L12-12M-14 30L8 30" stroke="#fff6da" stroke-width="4" opacity=".8"/>`, { r: 24, s: .95 });
const worn = puddle(560, 498, 1) + drop(650, 506, 5, .6) + drop(476, 512, 4, .6) + ball(860, 520, .8) + pen(380, 690, 24, .9) + slip(650, 610, 1.5, -8, { glow: true }).replace("<text", `${sole}<text`)
  + g(650, 610, `<path d="M-96 36L-74 62M-98 20L-60 60" stroke="#cdb089" stroke-width="3"/>` + drop(-78, -44, 7, .7) + drop(-62, -54, 4, .7), { s: 1.5, r: -8 });

export const shots = [
  { id: "01", draw: (f) => ({ ui: example(f) }) },
  { id: "02", draw: (f) => ({ ui: example(f) }) },
  { id: "03", draw: () => ({ ui: "" }) },
  { id: "04a", draw: (f) => ({ ui: role(f, "الاستقبال", "الصبح") + example(f) }) },
  { id: "04b", draw: (f) => ({ ui: role(f, "المريض", "يوم") + example(f) }) },
  { id: "04c", draw: (f) => ({ ui: role(f, "المريض", "يوم") + example(f) }) },
  { id: "05a", draw: (f) => ({ ui: role(f, "الاستقبال", "ساعة") + example(f) }) },
  { id: "05b", draw: (f) => ({ ui: role(f, "الاستقبال", "ساعة") + example(f) }) },
  { id: "06", draw: (f) => ({ ui: role(f, "المدير", "دقيقة") + example(f) }) },
  { id: "07", draw: (f) => ({ ui: example(f) }) },
  { id: "08a", draw: (f) => ({ world: underDesk({ slipArt: worn }), ui: example(f) }) },
  { id: "08b", draw: (f) => ({ ui: example(f) }) },
  { id: "08c", draw: (f) => ({ ui: example(f) }) },
  { id: "08d", draw: (f) => ({ ui: example(f) }) },
  { id: "09", draw: () => ({ ui: "" }) },
  { id: "10a", draw: (f) => ({ ui: example(f) }) },
  { id: "10b", draw: (f) => ({ ui: example(f) }) },
  { id: "11a", draw: (f) => ({ ui: role(f, "الاستقبال", "نفس الصبح") + example(f) }) },
  { id: "11b", draw: (f) => ({ ui: example(f) }) },
  { id: "11c", draw: (f) => ({ ui: role(f, "الاستقبال", "نفس الصبح") + example(f) }) },
  { id: "12a", draw: (f) => ({ ui: role(f, "الاستقبال", "نفس الزحمة") + example(f) }) },
  { id: "12c", draw: (f) => ({ ui: role(f, "المدير", "دقيقة") + example(f) }) },
  { id: "12b", draw: (f) => ({ ui: example(f) }) },
  { id: "13", draw: () => ({ ui: "" }) },
  { id: "14", draw: () => ({ ui: "" }) },
];
