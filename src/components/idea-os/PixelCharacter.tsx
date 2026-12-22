"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { withBase } from "@/lib/site";
import { stillMarks, type LipMark } from "./speech-marks";
import styles from "./PixelCharacter.module.css";

export type Pose = keyof typeof frames;

type PixelSize = "scene" | "guide" | "dock" | "roam" | "show";

// Each cel is a separate, fully inked drawing. The two motion rows are
// contact, passing and high poses on alternating strides.
const sheets = {
  motion: withBase("/images/idea-os/pixel-motion.webp"),
  mischief: withBase("/images/idea-os/pixel-mischief.webp"),
  club: withBase("/images/idea-os/pixel-club.webp"),
  classic: withBase("/images/idea-os/pixel-classic.webp"),
  step: withBase("/images/idea-os/pixel-step.webp"),
  play: withBase("/images/idea-os/pixel-play.webp"),
  antics: withBase("/images/idea-os/pixel-antics.webp"),
};
// Sheets that are decoded and can be drawn without a blank frame.
const ready = new Set<string>([sheets.classic]);
const loading = new Map<string, Promise<void>>();
function loadSheet(url: string) {
  let job = loading.get(url);
  if (!job) {
    const sheet = new Image();
    sheet.fetchPriority = "low";
    sheet.src = url;
    job = sheet.decode().then(() => { ready.add(url); }, () => { loading.delete(url); });
    loading.set(url, job);
  }
  return job;
}
type Cel = readonly [keyof typeof sheets, number];
const frames = {
  run: ["motion", 0], leap: ["motion", 4], scramble: ["motion", 8], balance: ["motion", 12],
  push: ["mischief", 0], sneak: ["mischief", 4], suspicious: ["mischief", 5], startled: ["mischief", 6],
  surrender: ["mischief", 7], polish: ["mischief", 8], snooze: ["mischief", 12],
  oneEye: ["mischief", 13], stretch: ["mischief", 14], edge: ["mischief", 15],
  kick: ["club", 0], knee: ["club", 1], header: ["club", 2], save: ["club", 3],
  cap: ["club", 4], magic: ["club", 8], breakfast: ["club", 12], lunch: ["club", 13],
  book: ["club", 14], night: ["club", 15],
  net: ["play", 0], ladder: ["play", 1], parachute: ["play", 2], exercise: ["play", 3],
  heart: ["play", 5], point: ["play", 6], football: ["play", 7],
  wave: ["classic", 0], still: ["classic", 1], watch: ["classic", 1],
  talk: ["classic", 0], wink: ["classic", 2], fly: ["classic", 3],
  think: ["classic", 4], sit: ["classic", 5], cheer: ["classic", 6],
  wake: ["step", 6], five: ["classic", 0], sleep: ["classic", 8],
  walk: ["step", 0], hang: ["step", 6], land: ["step", 7], climb: ["step", 8],
  shy: ["antics", 0], cool: ["antics", 1], dizzy: ["antics", 2],
  tea: ["antics", 3], photo: ["antics", 4], tune: ["antics", 5],
  dance: ["antics", 6], up: ["step", 8], dust: ["classic", 7], peek: ["classic", 2],
} satisfies Record<string, Cel>;
const animated = new Set<Pose>(["run", "leap", "scramble", "balance", "push", "polish", "cap", "magic"]);

function Cape({ id }: { id: string }) {
  return (
    <g className={styles.cape} strokeLinejoin="round">
      <path d="M145 100q-6-8-16-4c-15 6-17 15-29 14-22-2-28-11-44-8-19 4-26 23-38 25 12 2 16 8 14 18-2 11-8 13-6 23 2 9 9 12 15 13 6-16 21-18 35-20 13-2 21-11 27-24 12-1 27-9 38-24 6-5 8-9 4-13Z" fill={`url(#${id}-cape)`} stroke="#29182b" strokeWidth="2.9" />
      <path d="M22 128q19-5 31-17c10-8 21-2 30 0q-21-2-28 9c-8 8-12 13-21 16Zm8 37q5-18 32-26c19-6 22-9 32-18-7 19-18 26-34 30-12 3-21 10-23 22Zm66-46c19-4 23-20 38-20-11 5-16 18-26 24Z" fill="#c756c8" />
      <path d="M28 132c19 1 28-8 42-13 9-3 19-4 29-2-14 2-20 5-26 12l-5-2c-12 4-22 12-36 13Zm14 42c9-14 23-14 37-21 8-4 14-11 19-22-6 19-14 27-25 29-14 2-25 7-31 14Zm56-49q22-12 33-24-3 15-20 24l1-4Z" fill="#351b3f" />
      <path d="M24 126q12-6 20-13c9-8 20-9 30-5-11-2-20 0-26 6l-6 6c13-5 23-5 31-4-17 1-32 9-49 10Zm73-13q14-3 26-13l-4 5q-8 8-22 8Z" fill="#ffdbdb" />
    </g>
  );
}

// Coordinates trace the interiors of the original ink lines in each 360px classic cel.
const faces = {
  greeting: {
    eyes: [
      {
        sclera: "M162 77c7-6 18-2 24 9 5 9 5 18-1 23-6 5-17 2-23-5-7-7-8-20 0-27Z",
        crease: "M157 91q14 13 32 3",
        pupil: [174, 95, 7.4, 12],
      },
      {
        sclera: "M202 72c4-7 11-4 16 6 4 9 4 17-2 22-2-5-7-6-14-4-4-7-5-17 0-24Z",
        crease: "M198 83q9 10 22 6",
        pupil: [206, 87, 6.2, 10.8],
      },
    ],
    brows: [
      "M149 76c-2-9 3-19 9-22 4-3 9-1 15 6-7-4-12-2-15 2-4 4-7 9-9 14Z",
      "M198 58c1-7 4-11 8-11s7 4 10 12c-5-6-8-8-11-7-3 0-5 2-7 6Z",
    ],
    browColor: "#f49453",
  },
  idle: {
    eyes: [
      {
        sclera: "M165 75c7-7 18-2 24 7 6 8 7 18 0 23-6 4-16 3-23-3-8-6-11-21-1-27Z",
        crease: "M162 87q14 13 31 4",
        pupil: [174.5, 93, 8, 11.5],
      },
      {
        sclera: "M206 66c5-6 12-1 17 7 5 9 6 17-1 21-1-5-6-6-15-5-4-5-5-17-1-23Z",
        crease: "M203 77q11 10 23 7",
        pupil: [211.5, 82.5, 6.7, 10.5],
      },
    ],
    brows: [
      "M151 76c-3-8 1-17 6-21 6-4 11-2 18 5-7-3-12-2-16 2-4 4-6 9-8 14Z",
      "M201 57c1-8 4-14 8-14 3 0 6 4 8 10-4-4-7-5-9-4-3 2-5 4-7 8Z",
    ],
    browColor: "#f3985a",
  },
};

function Face({ id, profile, talking }: { id: string; profile: keyof typeof faces; talking: boolean }) {
  const face = faces[profile];
  return <svg className={styles.face} viewBox="0 0 360 360" focusable="false">
    <defs>
      <radialGradient id={`${id}-sclera`} cx=".38" cy=".27" r=".83">
        <stop stopColor="#fff8da" /><stop offset="1" stopColor="#ebd39e" />
      </radialGradient>
      <linearGradient id={`${id}-lid`} x2=".15" y2="1">
        <stop stopColor="#f6ab72" /><stop offset="1" stopColor="#d97f47" />
      </linearGradient>
      {talking && <linearGradient id={`${id}-lip`} x2=".35" y2="1">
        <stop stopColor="#f2a16b" /><stop offset="1" stopColor="#e18749" />
      </linearGradient>}
      {face.eyes.map(({ sclera }, index) => <clipPath key={sclera} id={`${id}-eye-${index}`}>
        <path d={sclera} />
      </clipPath>)}
    </defs>
    {face.brows.map(brow => <g key={brow} className={styles.brow}>
      <path d={brow} fill={face.browColor} stroke={face.browColor} strokeWidth="2.6" strokeLinejoin="round" />
      <path d={brow} fill="#301808" transform="translate(0 -1.9)" />
    </g>)}
    {face.eyes.map(({ sclera, crease, pupil: [x, y, rx, ry] }, index) => <g key={index} clipPath={`url(#${id}-eye-${index})`}>
      <g className={styles.gaze}>
        <path d={sclera} fill={`url(#${id}-sclera)`} />
        <g className={styles.pupil}>
          <g transform={`translate(${x} ${y}) rotate(-17)`}>
            <ellipse rx={rx} ry={ry} fill="#2c190d" />
            <ellipse cx={rx * .65} cy={ry * -.57} rx={rx * .39} ry={ry * .32} fill="#fff7dd" />
          </g>
        </g>
      </g>
      <g className={styles.lid}>
        <path d={sclera} fill={`url(#${id}-lid)`} />
        <path d={crease} fill="none" stroke="#6a3219" strokeWidth="2.1" strokeLinecap="round" />
      </g>
    </g>)}
    {talking && <g className={styles.mouth}>
      <path d="M174 122c9-4 19-1 32-6l15-5c-1 9-3 18-4 27-2 9-5 15-12 15-15 0-26-14-31-31Z"
        fill={`url(#${id}-lip)`} />
      <g className={styles.syllable}>
        <path d="M175 123c12 2 31-2 45-10-2 14-4 21-11 25-9 6-26-2-34-15Z" fill="#3c170d" />
        <path d="M179 124c15 0 29-4 37-8-2 6-7 10-15 12-8 2-16 1-22-4Z" fill="#f8e8b7" />
        <path d="M193 135c4-3 11-4 17 1-4 4-11 3-17-1Z" fill="#d45e43" />
      </g>
    </g>}
  </svg>;
}

// The order within a pose follows its sprite animation, including the return
// to the hanging drawing halfway through the climb.
const lipMarks: Partial<Record<Pose, LipMark[]>> = {
  ...stillMarks,
  net: [{ lip: [164, 187, 192, 183, 17, 3], cover: "M163 186Q179 188 193 182Q194 192 188 199Q175 208 163 186Z" }],
  climb: [
    { lip: [181, 105, 222, 92, 33, 11], cover: "M179 104Q201 103 222 90Q224 89 224 96L224 124Q224 134 215 133Q197 132 179 108Z" },
    { lip: [215, 159, 233, 155, 24, 0], cover: "M212 164Q216 149 229 149Q238 151 235 169Q232 185 221 184Q210 182 212 164Z", skin: "#e8945e" },
  ],
  balance: [
    { lip: [159, 128, 208, 105, 36, 11], cover: "M158 127Q191 119 208 103Q212 102 212 113L211 141Q207 159 181 150Q164 143 158 127Z" },
    { lip: [177, 126, 226, 118, 34, 1], cover: "M175 125Q201 129 227 116Q227 137 214 152Q201 164 186 148Q177 138 175 125Z" },
    { lip: [185, 116, 233, 136, 36, -9], cover: "M184 114Q206 128 235 134Q229 150 211 160Q191 170 183 148Q179 134 184 114Z" },
    { lip: [168, 127, 220, 126, 35, 3], cover: "M166 125Q191 131 221 124Q217 147 206 158Q187 170 174 147Q168 135 166 125Z" },
  ],
  leap: [
    { lip: [245, 137, 297, 131, 40, 3], cover: "M243 135Q270 140 298 129Q292 153 285 165Q272 183 254 168Q247 157 243 135Z" },
    { lip: [200, 119, 245, 106, 35, 8], cover: "M199 118Q226 117 246 104Q249 132 242 143Q229 155 213 143Q202 132 199 118Z" },
    { lip: [188, 131, 238, 115, 39, 9], cover: "M187 129Q217 128 239 113Q240 139 231 157Q223 171 205 160Q194 152 187 129Z" },
    { lip: [186, 128, 233, 119, 37, 5], cover: "M185 126Q210 131 234 117Q231 141 224 155Q213 169 196 154Q189 146 185 126Z" },
  ],
  walk: [
    { lip: [217, 119, 255, 122, 26, 1], cover: "M216 117Q237 121 260 121Q257 128 252 133L247 147Q241 156 230 146Q220 137 216 117Z" },
    { lip: [213, 123, 248, 126, 26, 0], cover: "M212 121Q237 127 253 124Q249 137 244 140Q243 157 234 153Q220 150 212 121Z" },
    { lip: [206, 117, 241, 120, 25, 0], cover: "M204 115Q224 120 246 118Q244 128 238 132L232 147Q218 151 209 132Z" },
    { lip: [221, 119, 257, 122, 26, 0], cover: "M220 117Q243 122 263 120Q260 129 253 134L249 148Q242 154 232 146Q222 132 220 117Z" },
    { lip: [213, 123, 249, 127, 25, 0], cover: "M212 121Q235 125 255 125Q251 136 245 141Q244 158 235 154Q221 151 212 121Z" },
    { lip: [210, 117, 246, 120, 25, 0], cover: "M209 115Q233 119 251 118Q249 128 243 133L238 146Q228 151 217 136Z" },
  ],
  push: [
    { lip: [206, 130, 243, 121, 14, 4], cover: "M204 129Q226 128 246 119Q246 139 228 142L214 141Q207 136 204 129Z" },
    { lip: [189, 152, 235, 141, -23, -1], cover: "M185 133Q189 128 207 128Q224 126 232 120Q240 118 240 140Q239 145 232 144Q219 143 204 152Q186 161 185 149Q183 140 185 133Z" },
    { lip: [215, 163, 265, 151, -23, -2], cover: "M212 142Q216 136 232 136L261 130Q270 131 269 151Q269 155 262 154Q244 153 228 165Q211 172 211 158Z" },
    { lip: [162, 117, 211, 104, 30, 9], cover: "M160 115Q184 115 213 102Q216 124 207 135Q197 145 175 135Q165 128 160 115Z" },
  ],
};

function InkedMouth({ mark, index }: { mark: LipMark; index: number }) {
  const { lip: [x, y, right, top, depth, shift = 0], cover, skin = "#f49c60" } = mark;
  const tone = `lip-${useId().replace(/[^a-z0-9_-]/gi, "")}`;
  const width = right - x;
  // A frown has an inverted contour, but the teeth still belong above the tongue.
  const frown = depth < 0;
  return <g className={styles.speechFrame} style={{ "--lip-index": index } as CSSProperties}
    data-lip-index={index} data-lip-x={(x + right + shift) / 2} data-lip-y={(y + top + depth) / 2}>
    <defs>
      <radialGradient id={tone} cx=".49" cy=".39" r=".64" fx=".49" fy=".46">
        <stop stopColor="#ffb673"/>
        <stop offset=".57" stopColor={skin}/>
        <stop offset=".86" stopColor="#d57840"/>
        <stop offset="1" stopColor="#9d4f28"/>
      </radialGradient>
    </defs>
    <path d={cover} fill={`url(#${tone})`} stroke={`url(#${tone})`} strokeOpacity=".45"
      strokeWidth="2" strokeLinejoin="round" style={{ filter: "blur(.75px)" }} />
    <g transform={`matrix(${width / 48} ${(top-y) / 48} ${shift / 34} ${depth / 34} ${x} ${y})`}>
      <g className={styles.closed}>
        <path d={frown ? "M2 6Q23 24 46 6Q23 32 2 6" : "M0 0Q21 12 48 0Q27 19 0 0"}
          fill="#3b180e" stroke="#3b180e" strokeWidth="1.4" strokeLinejoin="round" />
        <path d={frown ? "M17 7Q22 10 31 7" : "M17 15Q22 18 31 15"} fill="none" stroke="#a94f26" strokeWidth="1.4" strokeLinecap="round" />
      </g>
      <g className={styles.round}>
        <ellipse cx="25" cy="14" rx="11" ry="13" fill="#3a150f" stroke="#36160d" strokeWidth="1.7"/>
        <path d="M17 21Q24 15 32 21Q26 29 17 21" fill="#e96c54" transform={frown ? "translate(0 28) scale(1 -1)" : undefined}/>
      </g>
      <g className={styles.open}>
        <path d={frown ? "M1 6Q1 1 7 3Q24 8 41 3Q48 2 47 9Q43 32 25 32Q6 32 1 6Z" : "M0 0Q23 6 48 0Q43 32 25 32Q9 32 0 0Z"}
          fill="#42180f" stroke="#31140d" strokeWidth="2.2" strokeLinejoin="round"/>
        <path d={frown ? "M13 26Q24 34 36 26Q26 27 13 26" : "M4 2Q24 8 44 2Q42 10 25 11Q9 10 4 2"} fill="#fff3ce" />
        <path d={frown ? "M7 5Q15 18 33 7Q22 8 7 5" : "M14 24Q24 17 35 25Q27 35 14 24"} fill="#ed6250" />
      </g>
    </g>
  </g>;
}

function SpeechMouth({ pose }: { pose: Pose }) {
  const marks = lipMarks[pose];
  if (!marks) return null;
  return <svg viewBox="0 0 360 360" className={styles.speech} focusable="false">
    {marks.map((mark, index) => <InkedMouth key={index} mark={mark} index={index} />)}
  </svg>;
}

export function PixelCharacter({ pose: wanted, size, costume = false }: { pose: Pose; size: PixelSize; costume?: boolean }) {
  const frame = useRef<HTMLSpanElement>(null);
  // Hold the last drawing until the next one has arrived, so he never blinks out.
  const wantedSheet = sheets[frames[wanted][0]];
  const [pose, setPose] = useState<Pose>(wanted);
  if (pose !== wanted && ready.has(wantedSheet)) setPose(wanted);
  useEffect(() => {
    let current = true;
    void loadSheet(wantedSheet).then(() => { if (current && ready.has(wantedSheet)) setPose(wanted); });
    return () => { current = false; };
  }, [wanted, wantedSheet]);
  const id = `pixel-${useId().replace(/[^a-z0-9_-]/gi, "")}`;

  useEffect(() => {
    const element = frame.current;
    const scene = element?.closest<HTMLElement>("[data-pixel-track]");
    if (!element || !scene || size === "dock" || size === "show") return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const listeners = new AbortController();
    let pending = 0;
    let x = 0;
    let y = 0;

    function reset() {
      cancelAnimationFrame(pending);
      pending = 0;
      element?.style.removeProperty("--look-x");
      element?.style.removeProperty("--look-y");
      element?.style.removeProperty("--look-active");
    }

    function move(event: PointerEvent) {
      if (event.pointerType === "touch" || preference.matches || scene?.closest('[data-motion="essential"]')) return;
      x = event.clientX;
      y = event.clientY;
      if (pending) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        if (!element) return;
        const { left, top, width, height } = element.getBoundingClientRect();
        if (!width || !height) return;
        const dx = Math.max(-1, Math.min(1, (x - left - width / 2) / (width / 2)));
        const dy = Math.max(-1, Math.min(1, (y - top - height / 2) / (height / 2)));
        element.style.setProperty("--look-x", `${dx * 3 * (scene?.dataset.facing === "-1" ? -1 : 1)}px`);
        element.style.setProperty("--look-y", `${dy * 1.8}px`);
        element.style.setProperty("--look-active", "1");
      });
    }

    const options = { passive: true, signal: listeners.signal };
    // On the home page he watches the visitor anywhere, not only when they touch him.
    const everywhere = size === "scene" || !!element.closest("[data-pixel-resident]");
    const watched = everywhere ? document : scene;
    watched.addEventListener("pointermove", move as EventListener, options);
    (everywhere ? document.documentElement : scene).addEventListener("pointerleave", reset, options);
    preference.addEventListener("change", reset, options);
    return () => {
      listeners.abort();
      reset();
    };
  }, [size]);

  useEffect(() => {
    if (size !== "scene" || !frame.current) return;
    const shell = frame.current.closest("main");
    // Queue the smaller gesture and step sheets after the first paint.
    const timer = window.setTimeout(() => {
      if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        shell?.matches('[data-motion="essential"], [data-pixel-personality="quiet"], [data-pixel-personality="offline"]')) return;
      for (const url of [sheets.step, sheets.play]) void loadSheet(url);
    }, 1100);
    // The rest follow once the page is quiet, so no pose appears late.
    const later = window.setTimeout(() => {
      const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      if (saving || shell?.matches('[data-motion="essential"], [data-pixel-personality="offline"]')) return;
      for (const url of [sheets.antics, sheets.mischief, sheets.motion]) void loadSheet(url);
    }, 4500);
    return () => { clearTimeout(timer); clearTimeout(later); };
  }, [size]);

  const [sheet, frameIndex] = frames[pose];
  const dock = size === "dock";
  const showCape = costume && !dock && sheet !== "play" && sheet !== "club" && sheet !== "mischief" && pose !== "fly" && pose !== "sleep";
  const showGesture = dock && (sheet === "mischief" || sheet === "club" || pose === "dance");
  const activeSheet = dock && pose !== "cool" && !showGesture ? "classic" : sheet;
  const cel = dock && !showGesture ? (pose === "cool" ? 1 : pose === "sleep" ? 8 : pose === "wink" || pose === "cheer" ? 2 : 0) : frameIndex;
  const strip = activeSheet === "motion" || activeSheet === "mischief" || activeSheet === "club";
  const style: CSSProperties & { "--column"?: string; "--row"?: string } = { backgroundImage: `url("${sheets[activeSheet]}")` };
  if (strip) {
    style["--column"] = (cel % 4) * 100 / 3 + "%";
    style["--row"] = Math.floor(cel / 4) * 100 / 3 + "%";
  }
  const face = !dock && (pose === "wave" || pose === "talk" || pose === "watch" || pose === "still");
  return (
    <span key={size === "show" ? pose : undefined} ref={frame} className={styles.character} data-pose={pose} data-size={size} data-costume={costume || undefined} aria-hidden="true">
      {showCape && <svg className={styles.outfit} viewBox="0 0 240 201" focusable="false">
        <defs><linearGradient id={`${id}-cape`} x1=".2" y1=".25" x2=".75" y2=".8">
          <stop stopColor="#b842bc" /><stop offset="1" stopColor="#50215e" />
        </linearGradient></defs>
        <Cape id={id} />
      </svg>}
      <span className={styles.cel} data-sheet={activeSheet} data-frame={cel}
        data-strip={strip ? animated.has(pose) ? "sequence" : "still" : undefined} style={style}>
        {face && <Face id={id} profile={cel === 0 ? "greeting" : "idle"} talking={pose === "talk" && size !== "show"} />}
        {size === "show" && <SpeechMouth pose={pose} />}
      </span>
    </span>
  );
}
