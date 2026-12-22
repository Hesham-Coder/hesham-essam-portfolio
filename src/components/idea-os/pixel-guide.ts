import type { Language } from "./copy";

export type PixelAction =
  | { open: "work" | "about" | "pop" | "inbox" | "contact" | `project-${string}` }
  | { chat: true }
  | { help: true }
  | { show: true }
  | { trip: "chase" }
  | { point: "explore" | "card" | "note" | "project-contact" | "services" | "dispense" | "save" | "experiment" | "idea" | "description" | "wallpaper" | "live" };

export type PixelContext =
  | "welcome" | "about" | "work" | "project" | "diagram" | "explored"
  | "pop" | "ticket" | "saved" | "lab" | "inbox" | "emptyInbox" | "contact" | "settings";

export type PixelHint = { message: string; label: string; action: PixelAction };

export const pixelHints: Record<Language, Record<PixelContext, PixelHint>> = {
  en: {
    welcome: { message: "Hi, I’m Pixel! Looking for someone to build your website, or just looking around?", label: "Show me the projects", action: { open: "work" } },
    about: { message: "These are the services Hesham offers. Pick one and he’ll know what you need.", label: "Find the services", action: { point: "services" } },
    work: { message: "Pick a project’s image to see it up close and find out what Hesham did.", label: "Point out a project", action: { point: "card" } },
    project: { message: "Tap a number on the image and I’ll tell you why Hesham made it that way.", label: "Show me a design note", action: { point: "note" } },
    diagram: { message: "Pick a step to see how CareLink manages roles, controls data access, or handles booking conflicts.", label: "Show me a step", action: { point: "note" } },
    explored: { message: "Like this one? Attach it to your message so Hesham knows the style you’re after.", label: "Show me how to use this project", action: { point: "project-contact" } },
    pop: { message: "Pick a goal and print a card. You’ll get a project idea and a first step.", label: "Show me the print button", action: { point: "dispense" } },
    ticket: { message: "Your card is ready! Save it if you like it, so you can come back to it.", label: "Where do I save it?", action: { point: "save" } },
    saved: { message: "Saved to your inbox! Hesham can work from it when you’re ready.", label: "Open my inbox", action: { open: "inbox" } },
    lab: { message: "Change one small thing here and watch what happens. Nothing can break.", label: "Find the experiments", action: { point: "experiment" } },
    inbox: { message: "Open an idea to read it again, or combine two and send them to Hesham.", label: "Show me a saved idea", action: { point: "idea" } },
    emptyInbox: { message: "Your saved ideas will show up here. Try printing a card in Idea POP and saving it.", label: "Try Idea POP", action: { open: "pop" } },
    contact: { message: "Two lines are enough: who will use the site, and what should it make easier for them?", label: "Where do I start?", action: { point: "description" } },
    settings: { message: "Pick a wallpaper, adjust the motion, or hide me for a quieter desktop.", label: "Show me the wallpapers", action: { point: "wallpaper" } },
  },
  ar: {
    welcome: { message: "أهلًا، أنا بيكسل! بتدوّر على حد يعمل لك موقع، ولا بتتفرّج؟", label: "ورّيني المشاريع", action: { open: "work" } },
    about: { message: "دي الخدمات اللي هشام بيقدّمها. اختار واحدة وهو هيعرف إنت محتاج إيه.", label: "ورّيني الخدمات", action: { point: "services" } },
    work: { message: "دوس على صورة أي مشروع تشوفه عن قرب وتعرف هشام عمل فيه إيه.", label: "ورّيني مشروع", action: { point: "card" } },
    project: { message: "دوس على رقم في الصورة، وأقولك هشام عمل الجزء ده كده ليه.", label: "ورّيني نقطة شرح", action: { point: "note" } },
    diagram: { message: "اختار خطوة وشوف إزاي CareLink بينظّم صلاحيات الحسابات والوصول للبيانات وبيحلّ تعارض الحجوزات.", label: "ورّيني أول خطوة", action: { point: "note" } },
    explored: { message: "عجبك المشروع ده؟ ارفقه برسالتك عشان هشام يعرف الستايل اللي عايزه.", label: "أرفق المشروع إزاي؟", action: { point: "project-contact" } },
    pop: { message: "اختار هدف واطبع بطاقة، وهتطلع لك فكرة مشروع وأول خطوة فيها.", label: "فين زر الطباعة؟", action: { point: "dispense" } },
    ticket: { message: "بطاقتك جاهزة! لو عجبتك احفظها عشان ترجع لها بعدين.", label: "أحفظها منين؟", action: { point: "save" } },
    saved: { message: "فكرتك اتحفظت في الصندوق! ولما تبقى جاهز، ابعتها لهشام يبدأ منها.", label: "افتح صندوق أفكاري", action: { open: "inbox" } },
    lab: { message: "غيّر حاجة صغيرة هنا وشوف اللي هيحصل. متقلقش، مفيش حاجة هتبوظ.", label: "ورّيني التجارب", action: { point: "experiment" } },
    inbox: { message: "افتح أي فكرة تقراها تاني، أو ادمج فكرتين وابعتهم لهشام.", label: "ورّيني فكرة محفوظة", action: { point: "idea" } },
    emptyInbox: { message: "أي فكرة تحفظها هتلاقيها هنا. جرّب تطبع بطاقة من آلة الأفكار وتحفظها.", label: "جرّب آلة الأفكار", action: { open: "pop" } },
    contact: { message: "اكتب سطرين بس: مين هيستخدم الموقع، وعايز تسهّل عليهم إيه؟", label: "أبدأ منين؟", action: { point: "description" } },
    settings: { message: "اختار خلفية، ظبّط الحركة، أو خبّيني لو حابب سطح مكتب أهدى.", label: "ورّيني الخلفيات", action: { point: "wallpaper" } },
  },
};

export const pixelPaths = [
  { id: "work", icon: "work" },
  { id: "pop", icon: "pop" },
  { id: "contact", icon: "contact" },
] as const;
