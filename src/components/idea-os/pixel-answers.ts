import type { Project } from "@/content/types";
import type { Language } from "./copy";
import type { PixelAction } from "./pixel-guide";

export type Answer = { text: string; label?: string; action?: PixelAction; forward?: string };
type Topic = { words: string[]; ar: string; en: string; go?: "chat" | "contact" | "about" | "work" | "help" | "show" };

// Every fact here comes from the site's own content. Anything else goes to Hesham.
const topics: Topic[] = [
  { words: ["سعر", "اسعار", "بكام", "بتاخد كام", "كام فلوس", "تكلف", "هيكلف", "ميزاني", "فلوس", "price", "pricing", "cost", "budget", "how much", "quote"], go: "chat",
    ar: "السعر بيعتمد على المطلوب، ومش هخترع لك رقم. جاوب على سؤالين وهشام يرد عليك بالتفاصيل.", en: "It depends on what you need, and I won’t make up a number. Answer two questions and Hesham can get back to you." },
  { words: ["مده", "هياخد وقت", "وقت قد ايه", "في قد ايه", "يخلص", "هتخلص", "امتي", "تسليم", "how long", "deadline", "timeline", "turnaround"], go: "chat",
    ar: "المدة بتعتمد على حجم الشغل. اكتب المعاد اللي يناسبك في الرسالة، وهشام يقولك ينفع ولا لأ.", en: "It depends on the size of the job. Add your deadline to the message and Hesham can tell you what’s possible." },
  { words: ["تطبيق", "ابلكيشن", "موبايل اب", "android", "اندرويد", "ios", "ايفون", "mobile app", "متجر", "ecommerce", "e-commerce", "online store", "shopify"], go: "contact",
    ar: "المشاريع المعروضة هنا مواقع وأنظمة ويب. لو محتاج متجر أو تطبيق موبايل، اسأل هشام مباشرة.", en: "The projects here are websites and web systems. For a store or a mobile app, it’s best to ask Hesham directly." },
  { words: ["واتس", "رقم", "رقمه", "رقمك", "تليفون", "ايميل", "اتواصل", "تواصل", "اكلم", "whatsapp", "phone", "email", "contact", "reach"], go: "contact",
    ar: "واتساب، تليفون، إيميل، كله في صفحة «نشتغل سوا».", en: "WhatsApp, phone and email are all on the Collaborate page." },
  { words: ["وظيف", "توظيف", "نوظف", "متاح", "فريلانس", "hire", "hiring", "job", "available", "freelance", "vacancy"], go: "contact",
    ar: "هشام متاح لمشاريع جديدة ولفرص شغل كمطوّر متكامل، من إسكندرية أو عن بُعد.", en: "Hesham is available for new projects and full-stack roles, in Alexandria or remotely." },
  { words: ["سيره", "سي في", "cv", "resume", "résumé"], go: "about", ar: "السيرة الذاتية موجودة في «نبذة وخدمات».", en: "You’ll find the résumé in About & Services." },
  { words: ["تقني", "تكنولوجي", "برمج", "يستخدم", "بتستخدم", "react", "next", "node", "django", "angular", "stack", "tech", "skills", "مهار"], go: "about",
    ar: "بيشتغل بـReact وNext.js وTypeScript وNode.js وDjango وPostgreSQL، واشتغل كمان بـAngular.", en: "He works with React, Next.js, TypeScript, Node.js, Django and PostgreSQL, and has used Angular too." },
  { words: ["خبره", "خبرته", "خبرتك", "خبرات", "اشتغل فين", "شركات", "experience", "worked", "background"], go: "about",
    ar: "بدأ في دعم المستخدمين، وبعدها App-Soft، وبعدها مطوّر واجهات في Geek-Creation.", en: "He started in IT support, then joined App-Soft, then became a front-end developer at Geek-Creation." },
  { words: ["جامع", "كليه", "دراس", "خريج", "شهاد", "study", "studied", "degree", "university", "education"], go: "about",
    ar: "بكالوريوس نظم معلومات من الأكاديمية العربية AAST.", en: "He has a degree in Information Systems from AAST." },
  { words: ["ساكن", "منين", "مكان", "اسكندري", "مصر", "where is", "where are", "based", "location", "remote", "عن بعد"], go: "contact",
    ar: "هشام في إسكندرية، وبيشتغل عن بُعد كمان.", en: "Hesham is in Alexandria, Egypt, and works remotely too." },
  { words: ["انجليزي", "لغات", "english", "arabic", "languages", "bilingual"], go: "work",
    ar: "بيتكلم عربي وإنجليزي، وبيعمل مواقع باللغتين. الموقع ده مثال!", en: "He speaks Arabic and English, and builds sites in both. This one’s an example!" },
  { words: ["خدمات", "خدمه", "بيعمل ايه", "يعمل ايه", "services", "what does he do", "offer", "workflow", "automation", "اتمت"], go: "about",
    ar: "مواقع باللغتين، وأنظمة ولوحات إدارة، وربط وأتمتة الشغل.", en: "Bilingual websites, systems and dashboards, and workflow automation." },
  { words: ["عايز موقع", "عاوز موقع", "محتاج موقع", "عايز سايت", "عاوز سايت", "اعمل موقع", "عندي فكر", "عندي مشروع", "need a website", "want a website", "build me", "new website", "have an idea"], go: "chat",
    ar: "جيت للمكان الصح! سؤالين بس وأجهّز لك الرسالة.", en: "You’re in the right place! Two questions and I’ll prepare your message." },
  { words: ["اعمال", "مشاريع", "مشروع", "شغل", "شغله", "شغلك", "portfolio", "projects", "work", "examples"], go: "work", ar: "كل الشغل في «أعمالي»، ومعاه مواقع شغالة تقدر تجرّبها.", en: "It’s all in My Work, including live sites you can try." },
  { words: ["انت مين", "انت بتعمل ايه", "about yourself", "what are you", "مين انت", "اسمك", "ذكاء", "روبوت", "بوت", "who are you", "your name", "robot", "chatgpt", "are you ai", "are you real", "bot"],
    ar: "أنا بيكسل، مساعد هشام المرسوم. بجاوب من المعلومات اللي في الموقع، مش ذكاء اصطناعي.", en: "I’m Pixel, Hesham’s cartoon helper. I answer from what’s on this site. I’m not an AI." },
  { words: ["ماوس", "المؤشر", "cursor", "mouse"], go: "show", ar: "ماوس إيه؟ أنا ماشفتش حاجة… تحب ندوّر عليه سوا؟", en: "Cursor? I haven’t seen it. Shall we go and look for it?" },
  { words: ["نكته", "ضحكني", "joke", "funny"], ar: "مرة مبرمج نزل يجيب عيش، قالوله لو فيه بيض هات عشرة. رجع بعشر أرغفة!", en: "A developer went out for bread and was told: if they have eggs, get ten. He came back with ten loaves!" },
  { words: ["اعمل ايه", "ابدا منين", "مساعده", "ساعدني", "تايه", "محتار", "help", "lost", "what now", "what should i do"], go: "help", ar: "ولا يهمّك، تعالى أقولك الخطوة الجاية.", en: "Don’t worry, I’ll show you the next step." },
  { words: ["شكرا", "تسلم", "حبيبي", "thanks", "thank you", "cheers"], ar: "العفو! الشاي الجاي عليك بقى.", en: "Any time! The next tea’s on you." },
  { words: ["بتحبني", "زعلان", "وحش", "رخم", "غبي", "love you", "stupid", "annoying"], ar: "الله يسامحك! برضه هساعدك. عايز تشوف إيه؟", en: "I’ll pretend I didn’t hear that. What would you like to see?", go: "work" },
  { words: ["ازيك", "عامل ايه", "اخبارك", "how are you", "what's up"], ar: "زي الفل! النضارة متلمّعة والشاي سخن. إنت محتاج إيه؟", en: "Great! Clean glasses, hot tea. What can I do for you?" },
  { words: ["اهلا", "سلام", "هاي", "مرحبا", "صباح", "مساء", "hello", "hi", "hey"], ar: "أهلًا بيك! اسألني عن الشغل أو الأسعار أو إزاي تكلّم هشام.", en: "Hello! Ask me about the work, pricing or how to reach Hesham." },
];

const projectWords: Record<string, string[]> = {
  satt: ["satt", "سات", "موسسه", "جمعيه"],
  "cancer-center": ["مركز", "اورام", "cancer center", "cancer centre", "وليد"],
  "caper-egypt": ["caper", "كابر", "توعيه"],
  carelink: ["carelink", "كيرلينك", "حجوزات", "مواعيد", "appointment", "booking"],
};

const labels = {
  chat: ["يلا نكتبها", "Let’s write it"], contact: ["افتح التواصل", "Open Contact"], about: ["افتح النبذة", "Open About"],
  work: ["ورّيني الشغل", "Show me the work"], help: ["يلا", "Go on"], show: ["ندوّر عليه", "Let’s look"],
} as const;

function normalize(text: string) {
  return text.toLowerCase().normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .replace(/’/g, "'").replace(/[^\p{L}\p{N}'-]+/gu, " ").trim();
}

// Matches the start of a word, with or without Arabic prefixes such as "ال" and "بال".
function score(question: string, words: string[]) {
  const tokens = question.split(" ").flatMap((token) => [token, token.replace(/^(وال|بال|فال|لل|ال|و|ب)(?=.{3})/, "")]);
  return words.reduce((total, raw) => {
    const word = normalize(raw);
    if (word.includes(" ")) return total + (` ${question} `.includes(` ${word}`) ? 3 : 0);
    const exact = word.length <= 3;
    return total + (tokens.some((token) => exact ? token === word : token.startsWith(word)) ? 1 : 0);
  }, 0);
}

export function answer(asked: string, lang: Language, projects: readonly Project[]): Answer {
  const ar = lang === "ar";
  const question = normalize(asked);
  const best = topics.map((topic) => ({ topic, hits: score(question, topic.words) })).reduce((a, b) => b.hits > a.hits ? b : a);
  const titled = (title: string) => { const name = normalize(title); return name.length > 2 && ` ${question} `.includes(` ${name} `) ? 3 : 0; };
  const named = projects.map((project) => ({ project, hits: titled(project.title) + score(question, projectWords[project.slug] ?? [project.slug]) })).reduce(
    (a, b) => b.hits > a.hits ? b : a, { project: projects[0], hits: 0 });

  if (named.project && named.hits && (named.hits > 2 || best.hits < 2)) return {
    text: [named.project.title, named.project.headline].filter(Boolean).join(": "), label: ar ? "افتح المشروع" : "Open the project",
    action: { open: `project-${named.project.slug}` },
  };
  if (!best.hits) return {
    text: ar ? "دي محتاجة هشام نفسه يرد عليها. أحط سؤالك في الرسالة؟" : "That one’s for Hesham. Shall I put your question in a message?",
    label: ar ? "أيوه، حطّه" : "Yes, add it", forward: asked.trim(),
  };
  const { go } = best.topic;
  const action: PixelAction | undefined = go === "chat" ? { chat: true } : go === "help" ? { help: true } : go === "show" ? { show: true } : go && { open: go };
  return { text: ar ? best.topic.ar : best.topic.en, label: go && labels[go][ar ? 0 : 1], action };
}
