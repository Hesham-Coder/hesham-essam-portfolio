import type { Project } from "@/content/types";
import type { Language } from "./copy";
import type { Pose } from "./PixelCharacter";
import { pixelHints, type PixelAction, type PixelContext } from "./pixel-guide";
import { careLinkNotes, screenshotNotes } from "./project-notes";

export type Reply = { label: string; action?: PixelAction; answer?: string };
export type Thought = { text: string; pose: Pose; kind: "tip" | "tease" | "react"; replies?: Reply[] };
/** Pixel walks over and points instead of talking from his corner. */
export type Visit = { point: string; text: string };
export type Situation = {
  lang: Language;
  context: PixelContext;
  project?: Project;
  projects: readonly Project[];
  seen: readonly string[];
  metContact: boolean;
};

type Pair = readonly [ar: string, en: string];
const say = (lang: Language, pair: Pair) => pair[lang === "ar" ? 0 : 1];

export const isNoted = (project: Project) => project.screenshots
  ? Boolean(screenshotNotes[project.slug]?.length) : project.slug === "carelink" && careLinkNotes.length > 0;

/** What a visitor who has stopped should do next. Each call for the same page goes one step further. */
export function advise(at: Situation, step: number): Thought | Visit | undefined {
  const { lang, context, project, projects, seen } = at;
  const t = (ar: string, en: string) => lang === "ar" ? ar : en;
  const tip = (text: string, label: string, action: PixelAction, pose: Pose = "point"): Thought => ({ kind: "tip", text, pose, replies: [{ label, action }] });
  const fresh = projects.find(({ slug }) => slug !== project?.slug && !seen.includes(slug));
  const chat = tip(
    seen.length
      ? t("عجبك حاجة من اللي شفته؟ جاوب على سؤالين وأنا أكتب الرسالة لهشام.", "Seen something you like? Answer two questions and I’ll write the message to Hesham.")
      : t("عندك فكرة؟ جاوب على سؤالين وأنا أكتب الرسالة لهشام.", "Got an idea? Answer two questions and I’ll write the message to Hesham."),
    t("يلا نكتبها", "Let’s write it"), { chat: true }, "think");
  const openFresh = fresh && tip(
    seen.length ? t(`لسه ماشفتش «${fresh.title}». أفتحه؟`, `You haven’t seen ${fresh.title} yet. Shall I open it?`)
      : t(`محتار تبدأ منين؟ جرّب «${fresh.title}».`, `Not sure where to start? Let’s try ${fresh.title}.`),
    t("افتحه", "Open it"), { open: `project-${fresh.slug}` });
  const waiting: Thought = {
    kind: "tip", pose: "tea",
    text: t("أنا مستنّيك، والشاي معايا. محتاج حاجة ولا بتفكّر؟", "I’m right here with my tea. Need anything, or just thinking?"),
    replies: [{ label: t("بفكّر", "Just thinking"), answer: t("خد وقتك. أنا هنا.", "Take your time. I’m here.") }, { label: t("ساعدني", "Help me"), action: { chat: true } }],
  };

  if (context === "contact") return step ? undefined : adviseForm(lang);
  if (context === "settings") return undefined;
  if (context === "welcome") {
    return [
      seen.length && !at.metContact ? chat : openFresh ?? chat,
      { point: "explore", text: t("دوس هنا، وهتشوف الشغل كله.", "Press here to see all the work.") },
      seen.length ? openFresh ?? waiting : chat,
      waiting,
    ][step];
  }
  if (context === "work") {
    return [openFresh ?? chat, { point: "card", text: t("دوس على الصورة دي وادخل جوّه.", "Press this picture and step inside.") }, chat, waiting][step];
  }
  if (project && (context === "project" || context === "diagram" || context === "explored")) {
    const noted = isNoted(project);
    return [
      noted && context !== "explored"
        ? { point: "note", text: t("دوس على الرقم ده، وأقولك اتعمل كده ليه.", "Press this number and I’ll tell you why it’s made this way.") }
        : project.embeddable
          ? tip(t("جرّب الموقع بنفسك من غير ما تسيب الصفحة.", "Try the real site without leaving this page."), t("فين؟", "Where?"), { point: "live" })
          : chat,
      tip(t("عايز حاجة شبه المشروع ده؟ أرفقه لك في الرسالة.", "Want something like this? I can attach it to your message."), t("ورّيني إزاي", "Show me how"), { point: "project-contact" }),
      openFresh ?? chat,
      waiting,
    ][step];
  }
  const hint = pixelHints[lang][context];
  return [tip(hint.message, hint.label, hint.action), chat, waiting][step];
}

// Only checks which fields are still empty. Nothing that was typed is read or kept.
function adviseForm(lang: Language): Thought | undefined {
  const t = (ar: string, en: string) => lang === "ar" ? ar : en;
  const form = document.querySelector('[data-window="contact"][data-active="true"] form');
  if (!form || form.querySelector("[data-message-ready]")) return;
  const empty = (name: string) => form.querySelector(`[name="${name}"]`)?.matches(":placeholder-shown, :invalid") ?? false;
  if (empty("description")) return {
    kind: "tip", pose: "think",
    text: t("مش عارف تكتب إيه؟ جاوب على سؤالين وأنا أكتبها عنك.", "Not sure what to write? Answer two questions and I’ll draft it."),
    replies: [{ label: t("اكتبها إنت", "You write it"), action: { chat: true } }, { label: t("هكتب بنفسي", "I’ll write it"), answer: t("تمام، سطرين بس كفاية.", "Great. Two lines are plenty.") }],
  };
  if (empty("name") || empty("contact")) return {
    kind: "tip", pose: "point",
    text: empty("name") ? t("قرّبنا! فاضل اسمك عشان هشام يعرف بيكلّم مين.", "Nearly there! Add your name so Hesham knows who’s writing.")
      : t("فاضل رقمك أو إيميلك عشان هشام يعرف يرد عليك.", "Just add a phone number or email so Hesham can reply."),
  };
  return { kind: "tip", pose: "cheer", text: t("كله تمام! اختار واتساب أو الإيميل، وراجع الرسالة قبل ما تتبعت.", "All set! Pick WhatsApp or email, and check the message before it goes.") };
}

const reactions = {
  back: [["رجعت! كنت ماسك لك المكان.", "You’re back! I saved your spot."], ["أهو! كنت هبدأ أقلق.", "There you are! I was starting to worry."]],
  rushing: [["بالراحة! الحلو في النص.", "Slow down! The good bit’s in the middle."], ["إيه السرعة دي؟ أنا دوّخت.", "That was fast. I’m dizzy."]],
  glanced: [["لحقت تشوفه؟ ده لسه فيه كلام جوّه!", "Done already? There’s more in there!"], ["زيارة خاطفة! المشروع زعل.", "Quick visit! The project’s feelings are hurt."]],
  moved: [["المكان ده أحسن فعلًا.", "Good call, it looks better there."], ["بتوضّب؟ وضّب لي معاك!", "Tidying up? Do my corner next!"]],
  copied: [["خد راحتك، مش هقول لحد.", "Go ahead. I won’t tell."]],
  ready: [["رسالتك جاهزة! كمّل الإرسال من التطبيق اللي اتفتح.", "Your message is ready! Finish sending it in the app that opened."]],
  afterShow: [["رجّعت لك الماوس… المرة دي.", "You got your cursor back… this time."]],
} satisfies Record<string, readonly Pair[]>;
export type Happening = keyof typeof reactions | "lost" | "finished";

export function reactTo(happening: Happening, at: Situation, turn: number): Thought {
  const { lang } = at;
  const t = (ar: string, en: string) => lang === "ar" ? ar : en;
  if (happening === "lost") return {
    kind: "react", pose: "suspicious", text: t("المكان ده مبيتداسش. أوريك فين؟", "Nothing to press there. Want me to show you where?"),
    replies: [{ label: t("ورّيني", "Show me"), action: { help: true } }],
  };
  if (happening === "finished") return {
    kind: "react", pose: "cheer", text: t("وصلت للآخر! عايز حاجة شبه المشروع ده؟", "You made it to the end! Want something like this?"),
    replies: [{ label: t("أيوه", "Yes"), action: { chat: true } }, { label: t("لسه بتفرّج", "Still looking"), answer: t("براحتك خالص.", "No rush at all.") }],
  };
  const lines: readonly Pair[] = reactions[happening];
  const poses: Partial<Record<Happening, Pose>> = { back: "wave", rushing: "dizzy", glanced: "startled", moved: "cool", copied: "wink", ready: "cheer", afterShow: "wink" };
  return { kind: "react", pose: poses[happening] ?? "talk", text: say(lang, lines[turn % lines.length]) };
}

const teases: Partial<Record<PixelContext, readonly Pair[]>> = {
  welcome: [["بتقرا؟ أنا كمان… من فوق كتفك.", "Reading? Me too, over your shoulder."]],
  work: [["بتقارن؟ مش هغشّشك أنهي أحلى.", "Comparing? I’m not telling you my favourite."]],
  project: [["إيه رأيك؟ قول حلو، أنا سامع.", "Well? Say something nice, I can hear you."], ["بص على التفاصيل دي… وأنا هبص عليك.", "You check the details. I’ll check on you."]],
  explored: [["شاطر! مش أي حد بيدوس على الأرقام.", "Nice! Not everyone presses the numbers."]],
  about: [["قلت لهشام يحط صورتي أنا، ماسمعش الكلام.", "I told Hesham to use my photo. He didn’t listen."]],
  pop: [["اطبع واحدة كمان، يمكن دي اللي تكسّر الدنيا.", "Print one more. This could be the big one."]],
  lab: [["لو حاجة باظت، إحنا ماشفناش بعض.", "If something breaks, we never met."]],
  inbox: [["مش بقرا أفكارك… بحرسها بس.", "I’m not reading your ideas. I’m guarding them."]],
};
const anywhere: readonly Pair[] = [
  ["شايفك!", "I see you!"],
  ["كنت هعمل مقلب… بس صعبت عليّا.", "I had a prank ready, but I like you."],
];

export function tease(at: Situation, turn: number): Thought {
  const { lang, context } = at;
  const t = (ar: string, en: string) => lang === "ar" ? ar : en;
  if (turn % 4 === 2) return {
    kind: "tease", pose: "sneak", text: t("ممكن آخد الماوس تاني؟ دقيقة واحدة بس!", "Can I borrow your cursor again? Just for a minute!"),
    replies: [{ label: t("لأ!", "No!"), answer: t("طب خلاص… هستنى لما تسهى.", "Fine. I’ll wait until you’re distracted.") }, { label: t("خده", "Go on then"), action: { trip: "chase" } }],
  };
  const lines = [...teases[context] ?? [], ...anywhere];
  return { kind: "tease", pose: (["wink", "peek", "cool"] as const)[turn % 3], text: say(lang, lines[turn % lines.length]) };
}

export const sneakLines = (lang: Language, turn: number): [string, string, string] => lang === "ar"
  ? ["هششش…", turn % 2 ? "بخ! ماخدتوش أهو." : "كنت هاخده… بهزر!", turn % 2 ? "يا ساتر! شفتني." : "قفشتني!"]
  : ["Shhh…", turn % 2 ? "Boo! See, I didn’t take it." : "Almost had it… kidding!", turn % 2 ? "Yikes! You saw me." : "Busted!"];

export const hushed = (lang: Language): Thought => ({
  kind: "react", pose: "sit", text: lang === "ar" ? "حاضر، هسكت. دوس عليّا لو احتجتني." : "Okay, I’ll be quiet. Tap me if you need me.",
});
