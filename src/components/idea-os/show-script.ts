import arVoice from "../../../public/media/show/ar.json";
import enVoice from "../../../public/media/show/en.json";
import type { Language } from "./copy";

export const acts = [
  { at: 0, app: "welcome", ar: "الخروج من الشاشة", en: "Out of the screen" },
  { at: 9, app: "work", ar: "تلات ملفات", en: "Three folders" },
  { at: 18, app: "project-cancer-center", ar: "المركز الطبي", en: "Cancer Center" },
  { at: 31, app: "project-caper-egypt", ar: "كابر مصر", en: "CAPER Egypt" },
  { at: 43.5, app: "about", ar: "ورا الكواليس", en: "Behind the scenes" },
  { at: 54, app: "inbox", ar: "سرّ الملف التالت", en: "The third folder" },
  { at: 65, app: "contact", ar: "دورك إنت", en: "Your turn" },
] as const;
export const showLength = 75;

// The show stops here, in a pause between two spoken lines, until the visitor
// makes the next move. Each hold sits before the act or beat that it unlocks.
export const holds = [
  { at: 17.95, id: "files" },
  { at: 23.1, id: "clinic" },
  { at: 30.95, id: "center" },
  { at: 32.2, id: "book" },
  { at: 43.45, id: "caper" },
  { at: 46.76, id: "curtain" },
  { at: 57.6, id: "folder" },
  { at: 64.9, id: "idea" },
] as const;
export type Hold = typeof holds[number]["id"];
export const cursorFound = 59.9;
const voices = { ar: arVoice, en: enVoice };
export const actAt = (seconds: number) => Math.max(0, acts.findLastIndex(act => seconds >= act.at));

// Each sample represents the strength of the voice alone on the final timeline.
export function voiceLevel(seconds: number, lang: Language) {
  const { levels, fps } = voices[lang];
  return loudness(levels, seconds * fps);
}

// The samples are 40 ms apart, so the mouth travels between them.
function loudness(levels: string, at: number) {
  const index = Math.floor(at);
  const [now, next] = [index, index + 1].map((sample) => parseInt(levels[sample] ?? "0", 16) / 15);
  return now + (next - now) * (at - index);
}

// What Pixel says while the show waits. The recordings share these names.
export const prompts = {
  files: ["ابدأ بالملف الأخضر، وأنا معاك خطوة بخطوة.", "Start with the green folder. I’ll guide you through it."],
  "files-lost": ["ممم… الماوس في ملف من دول. ابدأ بالأخضر، وأنا معاك.", "Your cursor’s in one of these. Start with the green one. I’m with you."],
  guard: ["لأ لأ لأ! ده مفاجأة! خلّيه للآخر.", "Not yet, that’s the surprise! Save it for last."],
  clinic: ["دوس على شاشة التليفون، وهنفتح الخدمات.", "Tap the phone, and we’ll open the services."],
  book: ["دوس على الغلاف، ونفتح الكتاب سوا.", "Tap the cover, and we’ll open it together."],
  "next-caper": ["كده شفت الحجز. تعالى أورّيك كابر مصر.", "That’s booking done. Next, let me show you CAPER Egypt."],
  "next-center": ["حلو! دلوقتي تعالى نشوف المركز الطبي.", "Nice! Now let’s see the Cancer Center."],
  "next-behind": ["شفت الاتنين! تعالى أورّيك ورا الكواليس.", "You’ve seen both! Come behind the scenes with me."],
  curtain: ["شيل الستارة، وأنا أورّيك الشغل اللي وراها.", "Lift the curtain, and I’ll show you the work behind it."],
  folder: ["جه وقته! افتح الملف.", "It’s time! Open the folder."],
  "folder-lost": ["الماوس جوّه ده! افتحه وخده.", "Your cursor’s in here! Open it and grab it."],
  idea: ["قول لهشام فكرتك، وأنا هفتح لك الرسالة.", "Tell Hesham your idea. I’ll open the message for you."],
  nudge: ["خد وقتك. أنا هنا لو احتجتني.", "Take your time. I’m right here."],
} as const;
export type Prompt = keyof typeof prompts;

export function promptLevel(seconds: number, lang: Language, name: Prompt) {
  const voice = voices[lang];
  return loudness(voice.prompts[name], seconds * voice.fps);
}

// Absolute foreground time, shared with the dialogue and foley mix.
const script = [
  [0, 1.6, "تُكّ… تُكّ…", "Knock… knock…", true],
  [1.6, 3.45, "أهو… وصل!", "There you are!"],
  [3.45, 6.08, "استنّى شوية… أنا مسيطر!", "Wait! I’ve got this!"],
  [6.08, 6.95, "طَخّ!", "Thud!", true],
  [6.95, 9.3, "محدّش شافني… صح؟", "Nobody saw that, right?"],
  [9.3, 12.6, "أهلًا! أنا بيكسل، مساعد هشام.", "Hey, I’m Pixel, Hesham Essam’s assistant."],
  [12.6, 15.6, "هوّ بيبرمج… وأنا بساعدك توصل للي محتاجه.", "He writes the code. I help you find your way."],
  [15.6, 18, "وده؟ هنسيبه للآخر.", "This one? Let’s save it for last."],
  [19.1, 23.15, "طب لو عايز تحجز عند الدكتور… هتبدأ منين؟", "Need a doctor’s appointment? Where do you start?"],
  [23.15, 28.05, "تشوف الخدمات، تختار اللي محتاجه، وتبعت طلب الحجز.", "Explore the services, pick one, and request a visit."],
  [28.05, 31, "وكل ده من تليفونك!", "All from your phone!"],
  [32.6, 35.7, "أما هنا بقى، فالموضوع مختلف شوية.", "This one’s a little different."],
  [35.7, 40.35, "كابر مصر بيساعد الناس تفهم أكتر عن الوقاية من السرطان والكشف المبكر.", "CAPER Egypt helps people learn about cancer prevention and early detection."],
  [40.35, 43.5, "عشان كده خلّينا الوصول للمعلومات سهل.", "That’s why the information needs to be easy to find."],
  [43.6, 46.92, "فاكر إن الموقع شوية صفحات وخلاص؟", "Think it’s just a few pages?"],
  [46.92, 52.3, "ورا كل ضغطة في شغل كتير، وهشام بيربط كل ده ببعضه.", "A lot happens behind every click. Hesham brings it all together."],
  [54.7, 58.26, "فاكر الملف اللي خبّيته منك في الأول؟", "Remember that folder I hid earlier?"],
  [59.9, 64.9, "ده مكان فكرتك إنت!", "It’s waiting for your idea."],
  [65.95, 71.75, "مش لازم ترتّب كل التفاصيل. احكي لهشام عن فكرتك، وفكّروا فيها سوا.", "You don’t need all the details. Tell Hesham what you have in mind and work it out together."],
  [71.75, 75, "إنت عليك الفكرة… والشاي عليّا!", "You bring the idea. I’ll bring the tea!"],
] as const;

const spokenLines = script.filter((cue) => !cue[4]);

export function dialogue(seconds: number, lang: Language) {
  let cue = script.find(([from, until]) => seconds >= from && seconds < until);
  // A line that runs into a sound effect finishes first.
  const running = spokenLines.findLastIndex(([from]) => seconds >= from);
  if (cue?.[4] && seconds < (voices[lang].words[running]?.at(-1) ?? 0)) cue = spokenLines[running];
  return {
    text: cue?.[lang === "ar" ? 2 : 3], speaking: Boolean(cue && !cue[4]),
    said: cue && !cue[4] ? wordsBy(voices[lang].words[running], seconds) : undefined,
  };
}

// How many words he has begun. Reading leads the ear by a blink.
const wordsBy = (times: number[], seconds: number) => times.slice(0, -1).filter((time) => time <= seconds + .06).length;

/** How many words of a spoken direction have been heard. */
export const promptWords = (seconds: number, lang: Language, name: Prompt) => wordsBy(voices[lang].promptWords[name], seconds);

