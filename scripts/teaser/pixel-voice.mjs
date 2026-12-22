// Records Pixel's lines with Gemini TTS: node scripts/teaser/pixel-voice.mjs <output folder> [group ...]
// Needs GEMINI_API_KEY in .env.local. The free tier allows ten requests a day, so
// each request performs a whole group of lines. Only the dialogue is sent.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

export const voice = "ar-eg-concierge-1";
// Line number in live-audio.py (dialogue first, then prompts), words, delivery.
export const groups = {
  intro: [
    [3, "أهلًا! أنا بيكسل، مساعد هشام.", "cheerful, confident, a little cheeky"],
    [4, "هو بيبرمج... وأنا بساعدك توصل للي محتاجه.", "cheerful, confident, a little cheeky"],
  ],
  ask: [[6, "طب لو عايز تحجز عند الدكتور... هتبدأ منين؟", "curious, teasing"]],
  guard: [[20, "<gasp> لأ لأ لأ! ده مفاجأة! <short pause> خلّيه للآخر.", "playful, alarmed, talking fast"]],
  arrival: [
    [0, "أهو! <short pause> وصل!", "excited whisper, spotting someone"],
    [1, "استنى شوية! أنا مسيطر!", "strained, struggling but bluffing"],
    [2, "محدش شافني... صح؟", "embarrassed, half whispering"],
    [5, "وده؟ هنسيبه للآخر.", "secretive, teasing"],
    [8, "وكل ده من تليفونك!", "impressed, bright"],
  ],
  projects: [
    [7, "تشوف الخدمات، تختار اللي محتاجه، وتبعت طلب الحجز.", "easy, quick, friendly"],
    [9, "أما هنا بقى، فالموضوع مختلف شوية.", "lower, intriguing"],
    [10, "كابر مصر بيساعد الناس تفهم أكتر عن الوقاية من السرطان والكشف المبكر.", "warm, sincere"],
    [11, "عشان كده، خلّينا الوصول للمعلومات سهل.", "calm, reassuring"],
    [12, "فاكر إن الموقع شوية صفحات وخلاص؟", "teasing, raised eyebrow"],
  ],
  finale: [
    [13, "ورا كل ضغطة فيه شغل كتير... وهشام بيربط كل ده ببعضه.", "proud, revealing a secret"],
    [14, "فاكر الملف اللي خبّيته منك في الأول؟", "mysterious, playful"],
    [15, "ده... مكان فكرتك إنت!", "big happy reveal"],
    [16, "مش لازم ترتّب كل التفاصيل. احكي لهشام عن فكرتك، وفكّروا فيها سوا.", "warm, encouraging"],
    [17, "إنتَ عليك الفكرة... والشاي عليّا!", "joking, quick"],
  ],
  directions: [
    [18, "ابدأ بالملف الأخضر، وأنا معاك خطوة بخطوة.", "confident, inviting"],
    [19, "الماوس في ملف من دول! ابدأ بالأخضر، وأنا معاك.", "mischievous"],
    [21, "دوس على شاشة التليفون، وهنفتح الخدمات.", "friendly, eager"],
    [22, "دوس على الغلاف، ونفتح الكتاب سوا.", "friendly, curious"],
    [23, "كده شفت الحجز. تعالى أورّيك كابِر مَصر.", "satisfied, then eager"],
    [24, "حلو! دلوقتي تعالى نشوف المركز الطبي.", "pleased, lively"],
  ],
  nudges: [
    [25, "شفت الاتنين! تعالى أورّيك ورا الكواليس.", "conspiratorial, excited"],
    [26, "شيل الستارة، وأنا أورّيك الشغل اللي وراها.", "showman, playful"],
    [27, "جه وقته! افتح الملف.", "thrilled"],
    [28, "الماوس جوّه ده! افتحه وخده.", "giving up a secret, laughing"],
    [29, "قول لهشام فكرتك، وأنا هفتح لك الرسالة.", "warm, helpful"],
    [30, "خد وقتك. أنا هنا لو احتجتني.", "relaxed, kind"],
  ],
};

async function record(lines) {
  const key = readFileSync(".env.local", "utf8").match(/GEMINI_API_KEY\s*=\s*["']?([^"'\s]+)/)[1];
  const content = lines.map(([, text, style], index) => ({
    type: "text", text: index ? `<long pause> ${text}` : text,
    annotations: [{ type: "speech_metadata", style }],
  }));
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST", headers: { "x-goog-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({
      model: process.env.PIXEL_TTS_MODEL ?? "gemini-3.8-flash-tts", input: [{ type: "user_input", content }],
      response_format: { type: "audio" }, generation_config: { speech_config: [{ voice }] },
    }),
  });
  const reply = await response.json();
  if (!response.ok) throw new Error(`${response.status} ${reply.error?.message}`);
  const audio = (node) => !node || typeof node !== "object" ? undefined
    : typeof node.data === "string" && node.data.length > 2000 ? node.data
    : Object.values(node).map(audio).find(Boolean);
  const data = audio(reply);
  if (!data) throw new Error("The reply holds no audio.");
  return Buffer.from(data, "base64");
}

/** Cuts a group back into lines: the pauses that best fit how long each line should take. */
function split(file, lines, folder, floor = -42) {
  const total = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" }));
  const report = spawnSync("ffmpeg", ["-hide_banner", "-i", file, "-af", `silencedetect=noise=${floor}dB:d=0.12`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const starts = [...report.matchAll(/silence_start: ([\d.]+)/g)].map((match) => Number(match[1]));
  const ends = [...report.matchAll(/silence_end: ([\d.]+)/g)].map((match) => Number(match[1]));
  const pauses = starts.map((from, index) => ({ from, to: ends[index] ?? total })).filter(({ from, to }) => from > 0.2 && to < total - 0.2);
  const letters = lines.map(([, text]) => text.replace(/<[^>]*>|[^\p{L}]/gu, "").length + 4);
  const pace = (total - 0.6 * (lines.length - 1)) / letters.reduce((sum, count) => sum + count);
  let best = { cost: Infinity, cuts: [] };
  const search = (line, after, from, cost, cuts) => {
    if (cost >= best.cost) return;
    const off = (until) => ((until - from) / (letters[line] * pace) - 1) ** 2 * 4;
    if (line === lines.length - 1) {
      if (cost + off(total) < best.cost) best = { cost: cost + off(total), cuts };
      return;
    }
    for (let index = after; index < pauses.length; index++) {
      const pause = pauses[index];
      search(line + 1, index + 1, pause.to, cost + off(pause.from) + 0.25 / (pause.to - pause.from), [...cuts, pause]);
    }
  };
  search(0, 0, 0, 0, []);
  if (best.cost === Infinity) {
    // Some takes carry more room sound between the lines.
    if (floor >= -28) throw new Error(`No pauses to cut in ${file}`);
    return split(file, lines, folder, floor + 4);
  }
  lines.forEach(([id], index) => {
    const from = Math.max(0, (best.cuts[index - 1]?.to ?? 0) - 0.05);
    const until = Math.min(total, (best.cuts[index]?.from ?? total) + 0.12);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", file, "-ss", String(from), "-to", String(until), "-b:a", "160k", `${folder}/ar-${String(id).padStart(2, "0")}.mp3`]);
  });
}

const [folder, ...names] = process.argv.slice(2);
if (folder) {
  mkdirSync(folder, { recursive: true });
  for (const name of names.length ? names : Object.keys(groups)) {
    const file = `${folder}/${name}.wav`;
    if (!existsSync(file)) writeFileSync(file, await record(groups[name]));
    split(file, groups[name], folder);
    console.log("Ready", name);
  }
}
