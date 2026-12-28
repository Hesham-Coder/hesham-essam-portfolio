// SVG geometry ported from docs/film-530-boards/source. All content is local artwork.
export const L = "#4f3b56";
const n = (v) => Math.round(v * 10) / 10;
export const g = (x, y, inner, { s = 1, r = 0, sx = 1, o } = {}) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${r}) scale(${s * sx} ${s})"${o === undefined ? "" : ` opacity="${o}"`}>${inner}</g>`;
export const p = (d, fill = "none", sw = 4, stroke = L, extra = "") =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;
export const flat = (d, fill, o = 1) => `<path d="${d}" fill="${fill}" opacity="${o}"/>`;
export const rect = (x, y, w, h, fill, { r = 0, sw = 4, stroke = L, o = 1 } = {}) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}" stroke="${sw ? stroke : "none"}" stroke-width="${sw}" opacity="${o}"/>`;
export const circle = (x, y, r, fill, { sw = 4, stroke = L, o = 1, ry } = {}) =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(ry ?? r)}" fill="${fill}" stroke="${sw ? stroke : "none"}" stroke-width="${sw}" opacity="${o}"/>`;
export const text = (x, y, s, { size = 24, w = 600, fill = L, a = "middle", o = 1 } = {}) =>
  `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${a}" direction="rtl" opacity="${o}">${s}</text>`;
// A tube with an ink outline: arms, legs, fingers, cords.
export const limb = (d, w, color, sw = 4) =>
  `<path d="${d}" fill="none" stroke="${L}" stroke-width="${w + sw * 2}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const SKIN = {
  tan: ["#c98d68", "#a96c50"], brown: ["#a8735a", "#86543f"], light: ["#e8b691", "#cc8f70"],
  // The tan of the patient with the light behind him.
  dusk: ["#a06f58", "#7a4f49"],
};

export const defs = `<defs>
<marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#e2582c"/></marker>
<linearGradient id="wallG" x2="0" y2="1"><stop stop-color="#edf1e0"/><stop offset="1" stop-color="#c9d9c7"/></linearGradient>
<linearGradient id="wallP" x2="0" y2="1"><stop stop-color="#ece6f2"/><stop offset="1" stop-color="#cfc4dc"/></linearGradient>
<linearGradient id="wallO" x2="0" y2="1"><stop stop-color="#f8e4cf"/><stop offset="1" stop-color="#e8bd9f"/></linearGradient>
<linearGradient id="wood" x2="0" y2="1"><stop stop-color="#efd0a9"/><stop offset="1" stop-color="#dcae86"/></linearGradient>
<linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#f7c98f"/><stop offset=".55" stop-color="#f3a27d"/><stop offset="1" stop-color="#b98aa8"/></linearGradient>
<linearGradient id="morning" x2="0" y2="1"><stop stop-color="#cfe3ec"/><stop offset="1" stop-color="#fbeecb"/></linearGradient>
<linearGradient id="under" x2="0" y2="1"><stop stop-color="#3f3048"/><stop offset="1" stop-color="#6d5370"/></linearGradient>
<linearGradient id="floorD" x2="0" y2="1"><stop stop-color="#8f6d78"/><stop offset="1" stop-color="#c79c86"/></linearGradient>
<linearGradient id="shaft" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#ffe9b0" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></linearGradient>
<radialGradient id="vig" cx=".5" cy=".46" r=".78"><stop offset=".52" stop-color="#3b2343" stop-opacity="0"/><stop offset="1" stop-color="#3b2343" stop-opacity=".5"/></radialGradient>
<radialGradient id="vigSoft" cx=".5" cy=".46" r=".8"><stop offset=".62" stop-color="#5b3b55" stop-opacity="0"/><stop offset="1" stop-color="#5b3b55" stop-opacity=".2"/></radialGradient>
<radialGradient id="pool"><stop stop-color="#fff3c4" stop-opacity=".95"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
<radialGradient id="flash"><stop stop-color="#ffffff"/><stop offset=".45" stop-color="#fffbe9" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
</defs>`;

/* ---------- people ---------- */
function headArt({ skin = "tan", hair = "curly", hairColor = "#3d2c40", turn = 0, look = [0, 0], brow = "flat", mouth = "flat", lids = 0, glasses = false, earrings = false, beard = false, open = 1 }) {
  const [sk, sh] = SKIN[skin];
  const tx = turn * 17;
  let back = "", front = "";
  if (hair === "bob") {
    back = p("M-62 6C-72-62-40-96 2-96S76-60 64 8C66 34 62 52 54 62C36 70-36 70-52 62C-62 48-64 30-62 6Z", hairColor);
    front = p(`M-55-6C-60-60-30-86 4-86S60-58 55-4C50-26 38-40 ${14 + tx}-52C${-4 + tx}-34-30-26-44-26C-50-20-53-14-55-6Z`, hairColor)
      + `<path d="M-34-68q18-14 40-12" fill="none" stroke="#a4798c" stroke-width="4" stroke-linecap="round"/>`;
  } else if (hair === "curly") {
    const curls = [[-50, -34, 20], [-44, -60, 21], [-20, -78, 22], [8, -84, 22], [34, -72, 21], [50, -48, 19]];
    front = curls.map(([x, y, r]) => circle(x, y, r, hairColor)).join("")
      + flat("M-56-30C-50-70-20-84 6-84S52-62 52-40C30-52-30-52-56-30Z", hairColor)
      + `<path d="M-40-66q8-8 16-5M-6-88q9-4 17 0M26-78q8 0 12 7" fill="none" stroke="#8a6472" stroke-width="3.5" stroke-linecap="round"/>`;
  } else {
    front = p(`M-54-4C-64-56-36-88 4-88S66-54 54-4C50-18 48-30 40-42C22-36 ${-4 + tx}-44 ${-16 + tx}-56C-24-44-40-38-46-32C-50-22-52-14-54-4Z`, hairColor)
      + `<path d="M-26-70q22-12 46-4" fill="none" stroke="#c9bccb" stroke-width="4" stroke-linecap="round"/>`;
  }
  const ear = (side) => circle(side * 53 - turn * 5, 4, 11, sk, { ry: 15 }) + `<path d="M${side * 53 - turn * 5 - 2} -2q5 6 0 12" fill="none" stroke="${sh}" stroke-width="3"/>`
    + (earrings ? circle(side * 54 - turn * 5, 24, 5, "#f2cd80", { sw: 3 }) : "");
  const showL = turn > -0.6, showR = turn < 0.6;
  const face = p("M-53-14C-54-62-30-80 0-80S54-62 53-14C52 26 30 56 0 56S-52 26-53-14Z", sk)
    + flat("M-50 6C-42 36-22 48 0 48S40 38 50 8C46 36 26 54 0 54S-46 36-50 6Z", sh, .55);
  const ex = [tx - 21, tx + 21], ey = -8;
  const eyes = ex.map((x, i) => {
    const w = (i === 0 ? 1 - Math.max(0, -turn) * .25 : 1 - Math.max(0, turn) * .25) * 11.5;
    const px = x + look[0] * 5, py = ey + look[1] * 5;
    if (lids === "happy") return `<path d="M${x - 11} ${ey + 2}q11-14 22 0" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`;
    return `<g>${circle(x, ey, w, "#fff6e4", { sw: 3, ry: 14 })}${circle(px, py, 5.2, "#2e1c33", { sw: 0, ry: 7 })}${circle(px + 1.8, py - 2.6, 1.8, "#fff", { sw: 0 })}`
      + (lids ? `<path d="M${x - w - 1} ${ey + 1}C${x - w} ${ey - 19} ${x + w} ${ey - 19} ${x + w + 1} ${ey + 1}Q${x} ${ey - 12 + lids * 14} ${x - w - 1} ${ey + 1}Z" fill="${sk}" stroke="${L}" stroke-width="3"/>` : "")
      + "</g>";
  }).join("");
  const by = { flat: [0, 0], worry: [-7, 5], up: [-9, -9], angry: [6, -5] }[brow];
  const brows = `<path d="M${ex[0] - 13} ${-32 - by[0] * -0 + by[1]}Q${ex[0]} ${-40 + by[0] / 2} ${ex[0] + 12} ${-32 + by[0]}M${ex[1] - 12} ${-32 + by[0]}Q${ex[1]} ${-40 + by[0] / 2} ${ex[1] + 13} ${-32 + by[1]}" fill="none" stroke="${hairColor}" stroke-width="6.5" stroke-linecap="round"/>`;
  const nose = `<path d="M${tx + turn * 6 - 3} 0q${7 + turn * 8} 10 ${3 + turn * 4} 15q-6 4-11 0" fill="none" stroke="${sh}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const mx = tx + turn * 3, my = 31;
  const mouths = {
    flat: `<path d="M${mx - 11} ${my}h22" stroke="${L}" stroke-width="4.5" stroke-linecap="round"/>`,
    sad: `<path d="M${mx - 13} ${my + 4}q13-11 26 0" fill="none" stroke="${L}" stroke-width="4.5" stroke-linecap="round"/>`,
    smile: p(`M${mx - 17} ${my - 5}Q${mx} ${my + 2} ${mx + 17} ${my - 5}Q${mx + 12} ${my + 15} ${mx} ${my + 15}Q${mx - 12} ${my + 15} ${mx - 17} ${my - 5}Z`, "#fff6e4", 4),
    soft: `<path d="M${mx - 14} ${my - 2}q14 13 28 0" fill="none" stroke="${L}" stroke-width="4.5" stroke-linecap="round"/>`,
    talk: p(`M${mx - 13} ${my - 4}Q${mx} ${my - 9} ${mx + 13} ${my - 4}Q${mx + 10} ${my - 4 + 18 * open} ${mx} ${my - 4 + 18 * open}Q${mx - 10} ${my - 4 + 18 * open} ${mx - 13} ${my - 4}Z`, "#7c2f3c", 4),
    o: circle(mx, my + 2, 7, "#7c2f3c", { ry: 9 }),
  };
  const stubble = beard ? flat(`M-51 6C-44 24-24 20 ${mx - 18} 20Q${mx} 14 ${mx + 18} 20C30 20 46 20 51 6C50 36 28 56 0 56S-50 36-51 6Z`, hairColor, .92) + p(`M${mx - 13} 30Q${mx} 25 ${mx + 13} 30Q${mx} 40 ${mx - 13} 30Z`, "#b5665c", 2.5) : "";
  const specs = glasses ? ex.map((x) => circle(x, ey, 18, "#fff", { sw: 4, o: .28 }) + `<ellipse cx="${x}" cy="${ey}" rx="18" ry="18" fill="none" stroke="${L}" stroke-width="4"/>`).join("") + `<path d="M${ex[0] + 18} ${ey - 2}q3-4 6 0" fill="none" stroke="${L}" stroke-width="4"/>` : "";
  return back + (showL ? ear(-1) : "") + (showR ? ear(1) : "") + face + front + stubble + eyes + specs + brows + nose + (beard && mouth === "flat" ? "" : mouths[mouth] ?? "");
}

// Bust or full figure. Origin: middle of the shoulders.
export function person(x, y, s, o) {
  const [, sh] = SKIN[o.skin ?? "tan"];
  const [top, topSh] = o.top ?? ["#a892bd", "#83729e"];
  const legs = o.legs ? limb("M-30 200C-32 270-34 320-34 372", 42, o.legs) + limb("M30 200C32 270 34 320 34 372", 42, o.legs)
    + p("M-66 398q-2-26 26-28h20q6 2 6 28z", o.shoe ?? "#f2e1c5") + p("M4 398q0-26 6-28h20q28 2 34 28z", o.shoe ?? "#f2e1c5") : "";
  const h = o.legs ? 215 : 230;
  const torso = p(`M-92 ${h}V58C-92 16-62-4-26-12H26C62-4 92 16 92 58V${h}Z`, top)
    + flat(`M-88 ${h - 3}V70C-74 100-72 160-70 ${h - 3}ZM88 ${h - 3}V70C74 100 72 160 70 ${h - 3}Z`, topSh, .75);
  const coat = o.coat ? p(`M-34-10L-6 ${h}H-92V58C-92 16-62-4-34-10Z`, "#fbf7f0") + p(`M34-10L6 ${h}H92V58C92 16 62-4 34-10Z`, "#fbf7f0")
    + p("M-34-10L-52 38L-34 46L-20 66M34-10L52 38L34 46L20 66", "none", 4) + `<path d="M-24-6C-22 60 24 60 26-6M2 44V92" fill="none" stroke="#54727a" stroke-width="7" stroke-linecap="round"/>` + circle(2, 100, 11, "#b9ccd0") : "";
  const collar = o.coat ? "" : o.hood ? p("M-40-6C-30 26 30 26 40-6C26 10-26 10-40-6Z", topSh) + `<path d="M-12 16v34M12 16v34" stroke="#efe6f2" stroke-width="5" stroke-linecap="round"/>`
    : p("M-28-12L0 26L28-12L40 2L4 48H-4L-40 2Z", o.collar ?? "#f5d3cb");
  const neck = p("M-20-44V-6Q0 18 20-6V-44Z", sh);
  const arms = (o.arms ?? []).map((d) => limb(d, 34, top)).join("");
  const hands = (o.hands ?? []).map(([hx, hy, hr = 0, kind]) => hand(hx, hy, hr, o.skin ?? "tan", kind)).join("");
  const head = g((o.turn ?? 0) * 5, -86, headArt(o), { r: o.tilt ?? 0 });
  return g(x, y, legs + (o.hair === "bob" ? "" : "") + torso + neck + coat + collar + head + arms + hands, { s });
}

// Small mitten-like hand seen from outside. Fingers point up before rotation.
export function hand(x, y, r, skin, kind = "rest", s = 1) {
  const [sk, sh] = SKIN[skin];
  const f = (d, w = 12) => limb(d, w, sk, 3);
  const art = {
    rest: f("M-10-8V-22") + f("M2-10V-26") + f("M13-7V-20") + p("M-19-10Q0-20 20-8Q24 18 2 20Q-20 20-19-10Z", sk) + f("M-16 4L-25-8", 11),
    fist: p("M-20-14Q0-24 20-14Q26 16 2 20Q-24 18-20-14Z", sk) + `<path d="M-8-18v14M4-19v14M14-16v12" stroke="${sh}" stroke-width="3.5" stroke-linecap="round"/>`,
    point: f("M-8-10V-40", 12) + p("M-19-12Q0-20 20-10Q24 18 2 20Q-20 20-19-12Z", sk) + `<path d="M5-14v12M14-11v10" stroke="${sh}" stroke-width="3.5" stroke-linecap="round"/>` + f("M-14 6L-24-6", 11),
  }[kind];
  return g(x, y, art, { r, s });
}

/* ---------- props ---------- */
export function clock(x, y, r, hour, min, { numerals = false, sec = -1, ghosts = 0, face = "#fff6e0", rim = "#8a7396" } = {}) {
  const at = (deg, len) => `${n(Math.sin(deg * Math.PI / 180) * len)} ${n(-Math.cos(deg * Math.PI / 180) * len)}`;
  const ha = (hour % 12) * 30 + min / 2, ma = min * 6;
  const ticks = Array.from({ length: 12 }, (_, i) => `<path d="M${at(i * 30, r * .82)}L${at(i * 30, r * (i % 3 ? .74 : .68))}" stroke="${L}" stroke-width="${i % 3 ? r * .03 : r * .05}" stroke-linecap="round"/>`).join("");
  const nums = numerals ? [["١٢", 0], ["٣", 90], ["٦", 180], ["٩", 270]].map(([t, d]) => { const [a, b] = at(d, r * .52).split(" "); return text(+a, +b + r * .07, t, { size: r * .2, w: 700 }); }).join("") : "";
  const gh = Array.from({ length: ghosts }, (_, i) => `<path d="M0 0L${at(ma + (i + 1) * 17, r * .7)}" stroke="#e2582c" stroke-width="${r * .05}" stroke-linecap="round" opacity="${.42 - i * .07}"/><path d="M0 0L${at(ha + (i + 1) * 9, r * .45)}" stroke="${L}" stroke-width="${r * .06}" stroke-linecap="round" opacity="${.26 - i * .045}"/>`).join("");
  return g(x, y, circle(0, 0, r, rim, { sw: Math.max(4, r * .035) }) + circle(0, 0, r * .88, face, { sw: Math.max(3, r * .02) }) + ticks + nums + gh
    + `<path d="M0 0L${at(ha, r * .45)}" stroke="${L}" stroke-width="${r * .085}" stroke-linecap="round"/><path d="M0 0L${at(ma, r * .7)}" stroke="${L}" stroke-width="${r * .06}" stroke-linecap="round"/>`
    + (sec < 0 ? "" : `<path d="M${at(sec + 180, r * .16)}L${at(sec, r * .76)}" stroke="#e2582c" stroke-width="${r * .03}" stroke-linecap="round"/>`)
    + circle(0, 0, r * .065, "#e2582c", { sw: 3 }));
}

// The slip that carries the whole story. Origin: its centre. Width 200, height 128.
export function slip(x, y, s = 1, r = 0, { blank = false, o, glow = false, lines = true, label = "ميعاد", big = "٥:٣٠", foot = "" } = {}) {
  return g(x, y, (glow ? circle(0, 0, 175, "url(#pool)", { sw: 0, ry: 120 }) : "")
    + flat("M-96-56H74L104-28V68H-96Z", "#4f3b56", .16)
    + p("M-100-64H72L100-36V64H-100Z", "#fff6da", 4.5) + p("M72-64V-36H100Z", "#eccd97", 4)
    + (blank ? "" : text(-2, -26, label, { size: 27, w: 600, fill: "#8a6a5a" }) + text(-4, 30, big, { size: 62, w: 700, fill: "#5a3350" })
      + (foot ? text(-4, 54, foot, { size: 15, w: 600, fill: "#a1542c" }) : lines ? `<path d="M-74 48H56" stroke="#d9b98f" stroke-width="4" stroke-linecap="round"/>` : "")), { s, r, o });
}

export function deskPhone(x, y, s, { ring = false, lifted = false } = {}) {
  return g(x, y, flat("M-74 4H78L84 12H-80Z", "#4f3b56", .2) + p("M-72 4L-52-54H52L72 4Z", "#84779a") + p("M-78 0H78V14H-78Z", "#6b5c80")
    + circle(0, -24, 25, "#cfc2dc", { ry: 17 }) + [[-9, -30], [0, -30], [9, -30], [-9, -22], [0, -22], [9, -22]].map(([a, b]) => circle(a, b, 2.4, L, { sw: 0 })).join("")
    + (lifted ? p("M-46-54v-9h16v9M30-54v-9h16v9", "#6b5c80") : p("M-76-62C-58-90 58-90 76-62L68-42L44-46L38-60H-38L-44-46L-68-42Z", "#b5a5c7"))
    + (ring ? `<g fill="none" stroke="#e2582c" stroke-width="7" stroke-linecap="round"><path d="M-92-70q-16-26 4-48M92-70q16-26-4-48"/><path d="M-116-64q-26-42 8-76M116-64q26-42-8-76" opacity=".6"/></g>` : ""), { s });
}

export function files(x, y, s, count, { r = 0, seed = 0, tidy = false } = {}) {
  const colors = ["#e7b98a", "#c7a9b8", "#a9c0a4", "#f0cf9b", "#b9a6cb", "#dd9f86"];
  let out = "", yy = 0;
  for (let i = 0; i < count; i++) {
    const off = tidy ? 0 : ((i * 37 + seed * 13) % 23) - 11, rot = tidy ? 0 : ((i * 29 + seed * 7) % 9) - 4, w = 124 - (tidy ? 0 : (i * 17 + seed) % 22);
    out += g(off, yy, p(`M${-w / 2}-20H${w / 2}V0H${-w / 2}Z`, colors[(i + seed) % 6], 3.5) + p(`M${-w / 2 + 6}-20L${-w / 2 + 14}-27H${w / 2 - 4}V-20`, "#fff5df", 3) + `<path d="M${w / 2 - 34}-10h22" stroke="#fff5df" stroke-width="4" stroke-linecap="round"/>`, { r: rot });
    yy -= 25;
  }
  return g(x, y, out, { s, r });
}

// A page can be caught on its way over, from 0 on one side to 1 on the other.
export function book(x, y, s, page = 0) {
  const side = -Math.cos(page * Math.PI), rise = Math.sin(page * Math.PI) * 62;
  const leaf = page > 0 && page < 1 ? p(`M0-32Q${46 * side} ${-44 - rise} ${96 * side} ${-34 - rise}L${110 * side} ${8 - rise}Q${50 * side} ${-2 - rise * .6} 0 10Z`, side < 0 ? "#fff6df" : "#f3e2bd") : "";
  return g(x, y, flat("M-112 10H112L122 20H-122Z", "#4f3b56", .18) + p("M-110 8L-96-34Q-50-46 0-32Q50-46 96-34L110 8Q50-4 0 10Q-50-4-110 8Z", "#fff6df") + p("M0-32V10", "none", 4)
    + `<path d="M-84-22q34-8 66 1M-88-10q34-8 72 0M20-21q32-9 64-1M20-9q34-8 70-1" fill="none" stroke="#c9a98c" stroke-width="4" stroke-linecap="round"/>` + leaf, { s });
}

export function mobile(x, y, s, r, inner, { frame = "#4d3a5c" } = {}) {
  return g(x, y, rect(-104, -186, 208, 372, frame, { r: 30, sw: 5 }) + rect(-90, -164, 180, 324, "#fdf8ee", { r: 16, sw: 3 }) + rect(-24, -178, 48, 8, "#8a7396", { r: 4, sw: 0 }) + inner, { s, r });
}
// The same phone held in a hand coming from below right.
export function heldPhone(x, y, s, r, inner, skin = "tan", sleeve = "#a892bd") {
  const [sk] = SKIN[skin];
  return g(x, y, limb("M60 130C110 220 170 300 230 420", 104, sleeve, 5) + limb("M40 90C70 130 90 160 118 210", 84, sk, 5)
    + mobile(0, 0, 1, 0, inner)
    + limb("M118 96C112 60 104 30 86 8", 36, sk, 5)
    + limb("M-126 40H-88", 28, sk, 4) + limb("M-128 78H-86", 28, sk, 4) + limb("M-124 116H-88", 27, sk, 4) + limb("M-116 152H-88", 24, sk, 4), { s, r });
}

// Film supers sit in the black of the frame: whose time this is on the right, the hour on the left.
export const superRole = (x, y, who, span) => `<text x="${x}" y="${y}" font-size="30" font-weight="600" fill="#f6ead8" direction="rtl" text-anchor="start">${who} <tspan fill="#f0a071">· ${span}</tspan></text>`;
export const superTime = (x, y, time, anchor = "middle") => `<text x="${x}" y="${y}" font-size="38" font-weight="600" fill="#f6ead8" direction="ltr" text-anchor="${anchor}" style="font-variant-numeric:tabular-nums">${time}</text>`;
