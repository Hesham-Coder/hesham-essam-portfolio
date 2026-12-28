// SVG geometry ported from docs/film-530-boards/source. All content is local artwork.
import { L, g, p, flat, rect, circle, text, limb, SKIN, person, hand, clock, slip, deskPhone, files, book } from "./board-kit.mjs";
import { ball, calendar, clip, COFFEE, cup, drop, hours, list, pen, plate, puddle, RESULT, sheet, spill, stamp, stick, tape, todo } from "./board-details.mjs";

const REC = { skin: "brown", hair: "bob", hairColor: "#4b3c56", top: ["#cf97a6", "#ad7486"], earrings: true };
const PAT = { skin: "tan", hair: "curly", hairColor: "#3d2c40", top: ["#a892bd", "#83729e"], hood: true, legs: "#655774", shoe: "#f2e1c5" };
const BOSS = { skin: "light", hair: "side", hairColor: "#8d8496", top: ["#7fa3a5", "#5f8386"], coat: true, glasses: true };
const NURSE = { skin: "light", hair: "bob", hairColor: "#7a4e48", top: ["#8fbcc0", "#649499"], collar: "#e4f1f0" };

/* A — the reception, always from the same camera. It is drawn in layers so that people can move and the room cannot. */
export const receptionRoom = () => {
  const shelf = (y, seed) => rect(960, y, 300, 14, "#a5806f") + [0, 1, 2].map((i) => files(1016 + i * 94, y, .68, 4 + ((i + seed) % 3), { seed: seed + i * 2 })).join("");
  return `<rect x="-300" y="-500" width="1900" height="1500" fill="url(#wallG)"/>`
    + flat("M-300-500H1600V-40H-300Z", "#e3ead6", .7)
    + `<path d="M-300 392H1600" stroke="#fff8eb" stroke-width="5" opacity=".6"/><path d="M420 60h12m220 200h10m-300-30h12m330-150h9m-90 230h12" stroke="#704f67" stroke-width="4" opacity=".22"/>`
    // evening window
    + rect(48, 66, 250, 236, "#c6d2c0") + rect(62, 80, 222, 208, "url(#dusk)", { sw: 3 }) + circle(226, 206, 26, "#fff0b8", { sw: 0, o: .95 }) + p("M173 80V288M62 184H284", "none", 6, "#c6d2c0") + p("M36 302H310V318H36Z", "#d9e2d0")
    + flat("M62 318L300 318L560 720L190 720Z", "url(#shaft)", .45)
    + shelf(196, 1) + shelf(342, 4)
    + calendar(790, 104, .92) + hours(490, 142) + plate(1038, 222, 118, "ملفات قديمة", 18)
    // floor
    + `<rect x="-300" y="640" width="1900" height="700" fill="#e6c5a8"/><path d="M-300 640H1600" stroke="${L}" stroke-width="4"/><path d="M-120 700H260M330 760H760M-40 830H420M700 690H1500" stroke="#c49a80" stroke-width="4" opacity=".6"/>`;
};
export const wallTime = [640, 140, 74];
export const receptionClock = (hour, minute, sec, ghosts = 0) => clock(...wallTime, hour, minute, { numerals: true, sec, ghosts });

const waiting = [
  { x: 96, turn: -.2, skin: "light", hair: "side", hairColor: "#6d4a4f", top: ["#8fb3a4", "#6d9484"] },
  { x: 196, turn: .1, skin: "brown", hair: "bob", hairColor: "#382b41", top: ["#dcab66", "#b98648"] },
  { x: 292, turn: .4, skin: "tan", hair: "curly", hairColor: "#4a3340", top: ["#c78092", "#a55f75"] },
];
/** Someone on the bench: `notice` goes from their own thoughts to the scene at the counter. */
export const waiter = (i, notice = 0, blink = 0) => {
  const { x, turn, ...looks } = waiting[i];
  return person(x, 508 - i * 7, .52, { ...looks, turn: turn + (.65 - turn) * notice, look: [notice, .7 * (1 - notice)], mouth: notice > .6 ? "o" : "flat", brow: notice > .4 ? "up" : "flat", lids: Math.max(.5 * (1 - notice), blink) });
};
export const bench = () => rect(20, 578, 340, 22, "#b98f7c", { r: 6 }) + rect(40, 600, 18, 66, "#8f6b64") + rect(322, 600, 18, 66, "#8f6b64");
export const receptionist = (o) => person(900, 330, .96, { ...REC, ...o });
export const receptionCounter = () => p("M556 436L590 404H1500V436Z", "#d9e5d4") + p("M556 436H1500V690H556Z", "#9dbbab") + flat("M556 436H1500V462H556Z", "#7e9f92", .8)
  + Array.from({ length: 12 }, (_, i) => `<path d="M${600 + i * 76} 476V676" stroke="#7f9f91" stroke-width="4"/>`).join("") + p("M556 690H1500V712H556Z", "#7e9f92") + plate(778, 540, 148, "الاستقبال", 27);
/** Before the change the counter remembers for everybody. The stained request hangs there to dry, and nobody says why until shot 8. */
export const receptionNotes = () => g(642, 474, flat("M-34-44H42V56H-34Z", L, .16) + p("M-38-62L-30-48V48H40V-48L34-62Z", "#fffaf0", 4) + p("M-38-62L-30-48H40L34-62Z", "#efe3cf", 3) + `<path d="M-18-32H28M-18-19H16" stroke="#d9b98f" stroke-width="4" stroke-linecap="round"/>`
    + flat("M-30 0C-26-20-6-24 10-16C28-14 34 2 26 16C22 34 0 36-14 30C-28 28-32 14-30 0Z", "#9a5f3c", .5) + `<path d="M-30 0C-26-20-6-24 10-16C28-14 34 2 26 16C22 34 0 36-14 30C-28 28-32 14-30 0Z" fill="none" stroke="#6b3d25" stroke-width="2.5" opacity=".55"/>` + rect(-8, 22, 42, 17, "none", { r: 3, sw: 2.6, stroke: "#e2582c" }), { r: -2 })
  + ball(634, 392, .62, "#d8b99c") + ball(656, 398, .48, "#c79f7d") + ball(622, 676, .9) + ball(690, 700, .62)
  + stick(990, 512, -6, "اتصل") + stick(1070, 520, 5, "بكرة", "#f3b69a") + stick(1150, 508, -3, "مين؟", "#cfe0d6") + stick(906, 516, 6, "ضروري", "#f3b69a")
  + [[990, 480, -10], [1070, 486, 8], [1150, 475, -6], [906, 483, 9]].map((at) => tape(...at)).join("");
/** She holds the box the way she would show it to somebody: open, and empty. */
export const nurse = (x, y, s, o, box = 0) => person(x, y, s, { ...NURSE, ...o }) + g(x + 34 * s, y + (74 - box * 10) * s, limb("M-66 66C-78 40-70 20-46 6", 26, NURSE.top[0], 3.5) + limb("M70 66C82 40 74 20 50 6", 26, NURSE.top[0], 3.5)
  + p("M-44-22L-34 32H34L44-22Z", "#dcb68c", 3.5) + p("M-44-22L-62-8L-74-22L-50-38Z", "#e9c8a2", 3) + p("M44-22L62-8L74-22L50-38Z", "#e9c8a2", 3) + p("M-44-22L-34-40H34L44-22Z", "#6f4f42", 3) + text(0, 16, "شاش", { size: 25, w: 700, fill: "#6b4636" })
  + hand(-46, 8, 60, "light", "rest", .8) + hand(46, 8, -60, "light", "rest", .8), { s, r: -7 * box });
export const receptionPhone = (ring) => deskPhone(690, 420, .84, { ring });
export const receptionBook = (page) => book(905, 426, .92, page);
export const receptionScreen = () => screenOnDesk(905, 424);
export const receptionFiles = () => files(1232, 432, .96, 8, { seed: 5 });
// The empty place on the counter, outlined the way he would mark it: `drawn` runs round the edge.
export const missing = (drawn) => flat("M1010 430L1022 408H1104L1096 430Z", "#fff6da", .42 * drawn)
  + (drawn > 0 ? `<path d="M1010 430L1022 408H1104L1096 430Z" pathLength="100" fill="none" stroke="#e2582c" stroke-width="4.5" stroke-dasharray="${Array.from({ length: 11 }, (_, i) => i * 9 < drawn * 100 ? "5 4" : "0 9").join(" ")} 0 100"/>` : "");
export const patient = (o) => person(440, 392, .8, { ...PAT, turn: .7, look: [1, 0], ...o });
export const manager = (x, y, s, o) => person(x, y, s, { ...BOSS, ...o });
export const sleeve = (d) => limb(d, 30, REC.top[0]);
export const browHand = (x, y, r, s = .95) => hand(x, y, r, "brown", "rest", s);
const screenOnDesk = (x, y) => g(x, y, p("M-34 6L-22-40H22L34 6Z", "#6b5c80") + rect(-96, -112, 192, 104, "#4d3a5c", { r: 16, sw: 5 }) + rect(-84, -100, 168, 80, "#5b4a6c", { r: 9, sw: 0 }) + circle(0, -60, 9, "#8a7a9c", { sw: 0 }));

/* B — the desk seen from straight above. The file, the slip and the cup touch, so one push is enough for all three. */
const places = {
  d: { people: 0, phone: [196, 330], recv: [560, 208], f1: [440, 470, -9], f2: [545, 512, 7], green: [880, 512, 3], slip: [930, 250], n1: [640, 120, 9], n2: [748, 168, -11],
    cup: [1078, 404], falls: 52, request: [1080, 500, .88], pool: [1092, 506, .8], todo: [444, 254, 4], result: [424, 396, .92, -12], tab: [440, 470], stamp: [170, 590, -6], clips: [262, 520], pen: [196, 500, -12], list: [936, 226, .66], spare: [1076, 520, -64], arm: [330, 900] },
  p: { people: -210, phone: [500, 236], recv: [682, 44], f1: [440, 640, -9], f2: [552, 712, 7], green: [850, 660, 3], slip: [960, 330], n1: [560, 44, 9], n2: [872, 66, -11],
    cup: [1060, 505], falls: 58, request: [1074, 611, .98], pool: [1082, 616, .94], todo: [600, 456, 4], result: [410, 544, 1, -13], tab: [440, 640], stamp: [424, 402, -8], clips: [1100, 60], pen: [980, 70, -20], list: [957, 274, .86], spare: [1078, 640, -64], arm: [330, 1240] },
};
/** A free hand going through the files while the other one holds the phone. */
export function searchArm(tall, x, y, turn) {
  const [fromX, fromY] = places[tall ? "p" : "d"].arm, skin = SKIN.brown[0], endX = x - 52, endY = y + 104;
  return limb(`M${fromX} ${fromY}C${fromX + 20} ${fromY - 140} ${endX - 70} ${endY + 100} ${endX} ${endY}`, 100, REC.top[0], 6) + limb(`M${endX} ${endY}Q${x - 24} ${y + 70} ${x - 10} ${y + 44}`, 60, skin, 6)
    + g(x, y, ["-40 8L-34-42", "-14 0L-10-58", "14 2L16-52", "40 14L40-28"].map((d) => limb(`M${d}`, 25, skin, 4)).join("") + p("M-56 10Q0-16 54 14Q58 62 0 66Q-58 58-56 10Z", skin, 0) + limb("M-46 40L-78 14", 24, skin, 4), { r: turn });
}
/** The place the slip was in. Nobody at the desk is looking at it. */
export const emptyPlace = (tall, drawn) => { const [x, y] = places[tall ? "p" : "d"].slip; return drawn <= 0 ? "" : g(x, y, flat("M-116-74H116V74H-116Z", "#fff6da", .26 * drawn) + `<path d="M-116-74H116V74H-116Z" fill="none" stroke="#e2582c" stroke-width="5" stroke-dasharray="12 11" opacity="${drawn}"/>`, { r: -5 }); };
/** The cup and what comes out of it. With the screen in the way the file only knocks it. */
export function deskCup({ after, tall, tip, grow, knock, ripple }) {
  const { cup: [x, y], falls, pool: [px, py, size] } = places[tall ? "p" : "d"];
  return { pool: after || grow <= 0 ? "" : `<clipPath id="edge"><rect x="0" y="-900" width="1157" height="2600"/></clipPath><g clip-path="url(#edge)">${spill(px, py, size, -8, grow)}</g>` + (grow > .1 ? drop(px - 78 * size, py + 70 * size, 7) + drop(px + 52 * size, py + 78 * size, 5) + drop(px - 62 * size, py - 66 * size, 5) : ""),
    cup: cup(x + knock * (after ? tall ? 9 : 5 : 0), y, .8, { tip: after ? 0 : tip, r: falls, ripple }) };
}
export function topDesk({ after, tall, action, rows, focus }) {
  const rec = SKIN.brown[0];
  const position = places[tall ? "p" : "d"];
  const base = `<rect x="-400" y="-900" width="2100" height="2600" fill="#8f6d78"/><path d="M-400 1060H1700M-400 1260H1700M1240-900V1700M1420-900V1700" stroke="#785a68" stroke-width="5"/>`
    + flat(`M-400-900H1186V${tall ? 1022 : 672}H-400Z`, "#3b2343", .25) + p(`M-400-900H1160V${tall ? 1000 : 650}H-400Z`, "url(#wood)", 6)
    + `<path d="M-340 60C40 40 300 90 620 66S980 40 1140 58M-340 250C-60 230 200 280 520 254S960 236 1140 256M-340 470C20 452 330 492 640 470S1010 456 1140 474M-340-180C20-198 330-160 640-182S1010-196 1140-178M-340 700C20 682 330 722 640 700S1010 686 1140 704" fill="none" stroke="#c9976f" stroke-width="5" opacity=".55" ${tall ? "" : 'clip-path="inset(0 0 60 0)"'}/>`;
  const topFile = (x, y, r, c, s = 1) => g(x, y, flat("M-92-116H112V140H-92Z", "#4f3b56", .18) + p("M-104-128H-20L-4-108H100V128H-104Z", c, 5) + p("M-86-96H84V112H-86Z", "#fff5df", 3.5) + `<path d="M-64-66H60M-64-36H44M-64-6H60M-64 24H20" stroke="#cfae94" stroke-width="6" stroke-linecap="round"/>`, { r, s });
  const note = ([x, y, r], c, t) => g(x, y, p("M-46-46H46V30L30 46H-46Z", c, 4) + text(0, 12, t, { size: 26, w: 700 }), { r });
  const px0 = tall ? [430, 640, 850] : [150, 420, 690];
  const people = g(0, position.people + (tall ? 30 : 52), [["tan", "#8fb3a4", 8], ["light", "#dcab66", -6], ["brown", "#c78092", 6]].map(([sk, c, r], i) => { const x = px0[i];
    return limb(`M${x - 20} -190C${x - 14} -110 ${x - 4} -60 ${x} -24`, 62, c, 5) + g(x, 40, hand(0, 0, 180, sk, "rest", 1.7), { r }) + g(x + 6, 104, p("M-52-34H52V34H-52Z", i === 1 ? "#cfe0d6" : "#fff3d8", 4) + `<path d="M-34-12H30M-34 8H10" stroke="#b7917d" stroke-width="5" stroke-linecap="round"/>`, { r: r * 2 }); }).join(""));
  const handsetOnBase = rect(-100, -96, 72, 192, "#b5a5c7", { r: 30, sw: 5 }) + rect(-90, -86, 52, 44, "#cdbfda", { r: 18, sw: 3 }) + rect(-90, 42, 52, 44, "#cdbfda", { r: 18, sw: 3 });
  const phoneBase = g(position.phone[0], position.phone[1], flat("M-104-92H120V112H-104Z", "#4f3b56", .2) + rect(-112, -104, 224, 208, "#84779a", { r: 26, sw: 5 }) + rect(-8, -78, 98, 156, "#cfc2dc", { r: 14 })
    + [0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c) => circle(13 + c * 28, -54 + r * 36, 8, "#5d4d70", { sw: 0 }))).join("")
    + rect(-92, -84, 60, 168, "#5d4d70", { r: 18 }));
  const ring = g(position.phone[0], position.phone[1], `<g fill="none" stroke="#e2582c" stroke-width="10" stroke-linecap="round"><path d="M-136-80Q-160 0-136 80"/><path d="M-172-108Q-206 0-172 108" opacity=".6"/><path d="M136-80Q160 0 136 80"/><path d="M172-108Q206 0 172 108" opacity=".6"/></g>`);
  // Before: a request under the cup, a result inside the invoices, and a note of things to remember. After: they are lines on the screen.
  const [requestX, requestY, requestSize] = position.request, [clipX, clipY] = position.clips, [resultX, resultY, resultSize, resultTurn] = position.result;
  const loose = clip(clipX, clipY, 20) + clip(clipX + (tall ? -30 : 28), clipY + (tall ? 26 : 28), -30) + pen(...position.pen) + stamp(...position.stamp);
  const papers = loose + (after ? pen(...position.spare) : todo(...position.todo) + sheet(resultX, resultY, resultSize, resultTurn, "", { top: RESULT })
    + sheet(requestX, requestY, requestSize, 5, "طلب مستلزمات", { w: 172, size: 23, at: 54, foot: rect(-74, 50, 112, 27, "#fff0cd", { r: 4, sw: 3, stroke: "#e2582c" }) }));
  const billTab = g(...position.tab, rect(-100, -125, 74, 24, "#fff6da", { r: 3, sw: 2.5 }) + text(-63, -106, "فواتير", { size: 19, w: 700 }), { r: -9, s: .92 });
  const handset = rect(-42, -112, 84, 224, "#b5a5c7", { r: 36, sw: 5 }) + rect(-32, -102, 64, 52, "#cdbfda", { r: 22, sw: 3 }) + rect(-32, 50, 64, 52, "#cdbfda", { r: 22, sw: 3 });
  const grip = ["-58-34L46-52", "-60 0L50-18", "-56 34L48 18", "-44 64L42 50"].map((d) => limb(`M${d}`, 26, rec, 4)).join("");
  const foreground = papers + topFile(...position.f1, "#c7a9b8", .92) + billTab + (after ? "" : note(position.n1, "#f8d98a", "اتصل") + note(position.n2, "#f3b69a", "؟")) + topFile(...position.f2, "#e7b98a", .9);
  const dock = [position.phone[0] - 64, position.phone[1]];
  const receiverPosition = dock.map((coordinate, i) => coordinate + (position.recv[i] - coordinate) * action.sleeve);
  const [receiverX, receiverY] = receiverPosition;
  const receiverScale = .85 + .15 * action.sleeve;
  const receiverAngle = 24 * action.sleeve;
  const contactFile = tall ? [905, after ? 589 : 551, 12] : [915, after ? 499 : 468, 13];
  const filePosition = position.green.map((coordinate, i) => coordinate + (contactFile[i] - coordinate) * action.file);
  const [fileX, fileY, fileAngle] = filePosition;
  const [paperX, paperY] = position.slip;
  const canSeeArm = action.pickup > 0 || action.sleeve > 0;
  const gripX = canSeeArm ? receiverX + 8 + (1 - action.pickup) * (tall ? 320 : 610) : receiverX;
  const gripY = canSeeArm ? receiverY + 10 + (1 - action.pickup) * (tall ? 1300 : 650) : receiverY;
  const bendX = fileX - 157 - (1 - action.sleeve) * 76;
  const bendY = fileY + 12 + (1 - action.sleeve) * 106;
  // The cuff reaches the left side of the file before driving it into the slip.
  const reach = `M${tall ? "700 1240" : "960 820"}Q${bendX + 86} ${bendY + 156} ${bendX} ${bendY}Q${bendX - 10} ${bendY - 70} ${gripX + 54} ${gripY + 50}`;
  const cast = canSeeArm ? `<path d="${reach}" transform="translate(26 34)" fill="none" stroke="#3b2343" stroke-width="112" stroke-linecap="round" opacity=".2"/>` : "";
  const sleeve = canSeeArm ? limb(`M${tall ? "700 1240" : "960 820"}Q${bendX + 86} ${bendY + 156} ${bendX} ${bendY}Q${bendX - 10} ${bendY - 70} ${gripX + 54} ${gripY + 50}`, 104, REC.top[0], 6) : "";
  const fingers = canSeeArm ? limb(`M${gripX + 55} ${gripY + 60}Q${gripX + 30} ${gripY + 46} ${gripX + 12} ${gripY + 24}`, 62, rec, 6) + g(gripX, gripY, grip, { r: receiverAngle - 4, s: receiverScale }) : "";
  const cord = action.sleeve > 0 ? limb(`M${position.phone[0] - 26} ${position.phone[1] - 80}C${position.phone[0] + 48} ${position.phone[1] - 174} ${receiverX - 90} ${receiverY - 16} ${receiverX - 20} ${receiverY - 24}`, 7, "#6b5c80", 3) : "";
  return {
    background: base,
    foreground,
    people,
    phone: phoneBase,
    ring,
    cast,
    sleeve,
    cord,
    fingers,
    file: { x: fileX, y: fileY, art: topFile(0, 0, fileAngle, "#a9c0a4", .95) },
    receiver: { x: receiverX, y: receiverY, art: action.sleeve > 0
      ? g(0, 0, handset, { r: receiverAngle, s: receiverScale })
      : g(64, 0, handsetOnBase) },
    paper: {
      x: paperX + action.paper.x * (tall ? 500 : 530),
      y: paperY + action.paper.y * (tall ? 125 : 80),
      art: slip(0, 0, 1.15, action.paper.angle, { glow: action.paper.x === 0 }),
    },
    screen: { x: position.list[0], y: position.list[1], art: after ? list(0, 0, position.list[2], rows, { w: tall ? 400 : 560, focus }) : "" },
  };
}
export const tablet = (x, y, s = 1, done = false, { title = "طلبات النهاردة", status = done ? "تم" : "مستني تأكيد", owner = "عند الاستقبال", value = "٥:٣٠" } = {}) => g(x, y, flat("M-178-116H190V132H-178Z", "#4f3b56", .2) + rect(-184, -124, 368, 248, "#4d3a5c", { r: 22, sw: 5 }) + rect(-166, -106, 332, 212, "#fdf8ee", { r: 10, sw: 3 })
  + rect(-166, -106, 332, 44, done ? "#8cc3ac" : "#d8cbe6", { r: 10, sw: 3 }) + text(0, -76, title, { size: 23, w: 700 })
  + rect(-150, -48, 300, 72, done ? "#dff0e4" : "#fff0cd", { r: 10, sw: 3 }) + text(92, 1, value, { size: 38, w: 700 }) + text(-46, -18, status, { size: 23, w: 700, fill: done ? "#2c6a55" : "#a1542c" }) + text(-46, 10, owner, { size: 18, w: 500, fill: "#6d5872" })
  + (done ? `<path d="M-140 52H140M-140 78H20" stroke="#d8cbe6" stroke-width="10" stroke-linecap="round"/>` : ""), { s });

/* C — under the desk, camera on the floor. */
export function underDesk({ pxArt = "", slipArt = "" }) {
  const shoe = (x, y, c, flip = 1, s = 1) => g(x, y, p("M-58 0Q-62-34-24-38L10-62H56V0Z", c, 5) + p("M-60 0H58V12H-60Z", "#f4e6d2", 4), { sx: flip, s });
  const legs = limb("M980-40V360", 74, "#564660", 6) + shoe(968, 424, "#7c5266", 1, 1.05) + limb("M1100-40V380", 74, "#564660", 6) + shoe(1090, 444, "#7c5266", 1, 1.05);
  return `<rect x="-300" y="-500" width="1900" height="1000" fill="url(#under)"/>`
    + flat("M-300 118H470V436H-300Z", "#e9d8b8") + `<rect x="-300" y="118" width="770" height="318" fill="url(#wallG)" opacity=".85"/>`
    + limb("M120 40V330", 62, "#655774", 6) + shoe(134, 404, "#f2e1c5", -1) + limb("M238 40V350", 62, "#655774", 6) + shoe(252, 420, "#f2e1c5", -1)
    + legs + `<rect x="-300" y="430" width="1900" height="1000" fill="url(#floorD)"/><path d="M-300 430H1600" stroke="${L}" stroke-width="5"/>`
    + `<path d="M-300 520H1600M-300 640H1600M-300 800H1600M300 430L-60 1300M640 430V1300M980 430L1340 1300" stroke="#7d5c68" stroke-width="5" opacity=".5"/>`
    + flat("M-300 118H470L760 760H-300Z", "url(#shaft)", .8)
    + shoe(134, 404, "#f2e1c5", -1) + shoe(252, 420, "#f2e1c5", -1) + shoe(968, 424, "#7c5266", 1, 1.05) + shoe(1090, 444, "#7c5266", 1, 1.05)
    + p("M-300-500H1600V118H-300Z", "#7a5b52", 6) + flat("M-300 84H1600V118H-300Z", "#5a4048", .8) + `<path d="M-300 20C200 0 500 44 900 18S1400 30 1600 20M-300-80C200-100 500-56 900-82S1400-70 1600-80" fill="none" stroke="#644a47" stroke-width="6" opacity=".7"/>`
    + p("M470 118H506V452H470Z", "#8f6b5c", 5)
    + [[720, 500], [820, 560], [380, 610], [1180, 610], [560, 690]].map(([x, y]) => circle(x, y, 5, "#f6ddb7", { sw: 0, o: .7 })).join("")
    + slipArt + pxArt;
}


/* C2 — the desk cut open from the side: hand above, slip falling past the edge. */
export const wallClock = [1132, 50, 88];
/**
 * The same accident from the side. `since` counts from the moment the cup is on its side; `drip` keeps it going, and it runs backwards as easily.
 * @param {{ tip: number; full: number; since: number; drip?: boolean }} state
 */
export function sideCoffee({ tip, full, since, drip = true }) {
  const lip = [845, 229], floor = 662, fall = (age) => lip[1] + 2100 * age * age;
  const front = since > 0 ? Math.min(floor, fall(since)) : 0, back = since > .42 ? fall(since - .42) : lip[1];
  const wave = (y) => 851 + Math.sin(y * .035 + since * 14) * 3.5 * Math.min(1, (y - lip[1]) / 160), run = Array.from({ length: 9 }, (_, i) => back + (front - back) * i / 8);
  const line = front && back < floor ? `${back > lip[1] ? "" : `M836 ${lip[1] + 2}L`}${back > lip[1] ? "M" : ""}${run.map((y) => `${Math.round(wave(y) * 10) / 10} ${Math.round(y * 10) / 10}`).join("L")}` : "";
  const stream = line ? `<path d="${line}" fill="none" stroke="#5d331f" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="${line}" fill="none" stroke="${COFFEE}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` : "";
  // It breaks on the floor for a moment, then only the puddle is left.
  const burst = drip && front >= floor && since < .95 ? [-1, -.55, .5, 1].map((side, i) => { const age = (since * 1.6 + i * .31) % 1; return drop(856 + side * 62 * age, floor - 58 * Math.sin(age * Math.PI) * (1 - Math.abs(side) * .3), 5.5 * (1 - age * .5), .9); }).join("") : "";
  // Then one drop at a time, as slow as a clock: it lands 1.2 s after the cup fell and every 1.24 s from there, where mix.py lets it be heard.
  const age = (since - .13) % 1.24;
  const drops = !drip || since < .5 ? "" : age < .62 ? drop(850, lip[1] + 5 + age * 5, 2 + age * 6, .95) : fall(age - .62) < floor ? drop(850, fall(age - .62), 6, .95) : "";
  return {
    cup: g(811, 236, p("M-30-35H0L-3 0H-27Z", "#f7efe2", 3.5) + `<path d="M-29-28C-45-30-44-8-27-9" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M-29-28C-45-30-44-8-27-9" fill="none" stroke="#f7efe2" stroke-width="4" stroke-linecap="round"/>` + (tip > .4 ? circle(-15, -35, 14, "#a86d4c", { sw: 3, ry: 4 }) : ""), { r: Math.round(90 * tip * 10) / 10 }),
    flow: puddle(864, 666, .8 * full) + stream + burst + drops,
  };
}
export function sideDesk({ lifted, file, lift, enter = 1, sun = 0 }) {
  const background = `<rect x="-300" y="-600" width="1900" height="1300" fill="url(#wallG)"/><rect x="-300" y="290" width="1130" height="360" fill="url(#under)"/>`
    + flat("M300-600H1600V40L980-60L860-600Z", "#8fb0a5", .16)
    + flat(`M${830 + 130 * sun} ${290 - 250 * sun}L1600 ${120 - 330 * sun}V650H${830 + 40 * sun}Z`, sun > .5 ? "#f4f8ea" : "#ffe7b0", .5) + flat(`M${1010 + 70 * sun} ${250 - 235 * sun}L${1040 + 70 * sun} ${243 - 240 * sun}L${1000 + 40 * sun} 650H${950 + 40 * sun}Z`, "#8c8f8a", .16)
    + `<rect x="-300" y="650" width="1900" height="900" fill="url(#floorD)"/><path d="M-300 650H1600" stroke="${L}" stroke-width="5"/><path d="M-300 760H1600M-300 900H1600M420 650L300 1500M820 650V1500M1180 650L1340 1500" stroke="#7d5c68" stroke-width="5" opacity=".5"/>`
    + limb("M90 330V560", 78, "#564660", 6) + g(70, 648, p("M-62 0Q-66-36-26-40L10-66H60V0Z", "#7c5266", 5) + p("M-64 0H62V12H-64Z", "#f4e6d2", 4)) + limb("M240 330V570", 78, "#564660", 6) + g(222, 648, p("M-62 0Q-66-36-26-40L10-66H60V0Z", "#7c5266", 5) + p("M-64 0H62V12H-64Z", "#f4e6d2", 4))
    + p("M770 286H812V650H770Z", "#8f6b5c", 5)
    + p("M-300 238H840V292H-300Z", "url(#wood)", 6) + flat("M-300 272H837V289H-300Z", "#a77a5e", .55)
    + deskPhone(520, 224, 1.05, { lifted }) + files(330, 236, 1, 4, { seed: 2 });
  const handArt = enter > 0 ? g(150 * (1 - enter), -640 * (1 - enter), sideHand(lift, file, lifted)) : "";
  return {
    background: background + files(748, 236, 1, 1, { seed: 1 }),
    file: { x: 706 + 14.4 * file, y: 212, art: files(0, 0, 1, 1, { seed: 2 }) },
    hand: handArt,
  };
}

function sideHand(lift, file, holding) {
  const rec = SKIN.brown[0], handsetY = 146 * (1 - lift);
  const cuffX = 700 + 180 * (1 - lift) + 14.4 * file, cuffY = 66 + 64 * lift;
  return (holding ? limb(`M470 160C430 ${60 + handsetY} 400 ${110 + handsetY} 420 ${40 + handsetY}`, 6, "#6b5c80", 3) : "")
    + (!holding ? "" : g(500, 6 + handsetY, p("M-92-22C-68-58 68-58 92-22L82 6L50 0L42-18H-42L-50 0L-82 6Z", "#b5a5c7", 5), { r: -8 * lift }))
    + limb(`M890-620C890-260 800 ${66 + 76 * (1 - lift)} ${cuffX} ${cuffY}`, 100, REC.top[0], 6)
    + limb(`M${cuffX} ${cuffY}C640 ${116 + handsetY} 590 ${80 + handsetY} 552 ${36 + handsetY}`, 56, rec, 6)
    + g(512, -10 + handsetY, [-32, -8, 16, 38].map((x) => limb(`M${x} 26L${x + 5}-20`, 21, rec, 4)).join(""), { r: -8 * lift });
}

/* D — the patient's day: one window, the sun crossing it. */
export function patientDay({ phone, portrait, phase = 1 }) {
  const w = portrait ? { x: 60, y: -40, w: 600, h: 430 } : { x: 70, y: 84, w: 700, h: 490 };
  const sun = (t, o) => { const x = w.x + w.w * (.14 + t * .72), y = w.y + w.h * (.62 - Math.sin(t * Math.PI) * .44); return circle(x, y, 40, o < 1 ? "#fff3c9" : "#ffdf8c", { sw: o < 1 ? 0 : 4, o }); };
  return `<defs><linearGradient id="day"><stop stop-color="#bfe0ee"/><stop offset=".5" stop-color="#fdf0c4"/><stop offset="1" stop-color="#f3a27d"/></linearGradient></defs><rect x="-300" y="-600" width="1900" height="2200" fill="url(#wallO)"/>`
    + `<path d="M-300 ${w.y + w.h + 130}H1600" stroke="#fff6e4" stroke-width="6" opacity=".6"/>`
    + rect(w.x - 18, w.y - 18, w.w + 36, w.h + 36, "#c9a493", { r: 6, sw: 5 }) + rect(w.x, w.y, w.w, w.h, "url(#day)")
    + flat(`M${w.x + 2} ${w.y + w.h - 2}V${w.y + w.h * .8}h60v-40h50v26h70v-56h64v40h90v-26h60v50h80v-34h60v24h${w.w - 536}V${w.y + w.h - 2}Z`, "#a98ba6", .75)
    + sun(phase, 1)
    + p(`M${w.x + w.w / 2} ${w.y}V${w.y + w.h}`, "none", 12, "#c9a493") + rect(w.x - 40, w.y + w.h + 18, w.w + 80, 26, "#e3c3ae", { sw: 5 })
    + flat(`M${w.x} ${w.y + w.h + 44}H${w.x + w.w}L${w.x + w.w + 330} 1500H${w.x + 130}Z`, "#ffedbd", .35)
    + phone;
}

export { REC, PAT, BOSS, NURSE };
