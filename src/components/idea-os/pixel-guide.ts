import type { Language } from "./copy";

export type PixelAction =
  | { open: "work" | "pop" | "inbox" | "contact" | `project-${string}` }
  | { point: "card" | "note" | "project-contact" | "services" | "dispense" | "save" | "experiment" | "idea" | "description" | "wallpaper" };

export type PixelContext =
  | "welcome" | "about" | "work" | "project" | "diagram" | "explored"
  | "pop" | "ticket" | "saved" | "lab" | "inbox" | "emptyInbox" | "contact" | "settings";

export type PixelHint = { message: string; label: string; action: PixelAction };

export const pixelHints: Record<Language, Record<PixelContext, PixelHint>> = {
  en: {
    welcome: { message: "Hi, I’m Pixel! Take your time. I’ve got a few projects up my sleeve when you’re ready.", label: "Show me the projects", action: { open: "work" } },
    about: { message: "Here’s what Hesham builds. Pick a service to see how you could get started.", label: "Find the services", action: { point: "services" } },
    work: { message: "See a project you like? Select its image to explore a larger preview.", label: "Point out a project", action: { point: "card" } },
    project: { message: "Several pots of tea went into this one. Pick a number on the image to see why Hesham made that design choice.", label: "Show me a design note", action: { point: "note" } },
    diagram: { message: "Pick a step to see how CareLink manages roles, controls data access, or handles booking conflicts.", label: "Show me a step", action: { point: "note" } },
    explored: { message: "You found how that part works. If it fits what you have in mind, you can attach this project to a message for Hesham.", label: "Show me how to use this project", action: { point: "project-contact" } },
    pop: { message: "Choose a goal, then print a card. You’ll get a project idea and a first step to try.", label: "Show me the print button", action: { point: "dispense" } },
    ticket: { message: "Card printed! You’ve got an idea and a first step. If it feels like a good fit, save it for later.", label: "Where do I save it?", action: { point: "save" } },
    saved: { message: "Nice, your idea’s in the inbox! Once you have two, you can compare them or turn them into one project brief.", label: "Open my inbox", action: { open: "inbox" } },
    lab: { message: "Try one small change and see what happens. You can edit a landing page, try an interaction, or run a sample workflow.", label: "Find the experiments", action: { point: "experiment" } },
    inbox: { message: "Open an idea to read it again. You can also combine two into a brief and bring it to Contact.", label: "Show me a saved idea", action: { point: "idea" } },
    emptyInbox: { message: "Your saved ideas will show up here. Try printing a card in Idea POP and saving it.", label: "Try Idea POP", action: { open: "pop" } },
    contact: { message: "A rough idea is enough. Tell Hesham what you’d like to build. I’ll give you room to write.", label: "Where do I start?", action: { point: "description" } },
    settings: { message: "Pick a wallpaper, adjust the motion, or hide me for a quieter desktop.", label: "Show me the wallpapers", action: { point: "wallpaper" } },
  },
  ar: {
    welcome: { message: "أهلًا، أنا بيكسل! بص هنا كده، فيه مشروع عايز أفرّجهولك.", label: "ورّيني المشاريع", action: { open: "work" } },
    about: { message: "هنا هتلاقي الخدمات اللي هشام بيقدّمها. اختار اللي يناسبك وشوف ممكن تبدأ منين.", label: "ورّيني الخدمات", action: { point: "services" } },
    work: { message: "في مشروع لفت نظرك؟ دوس على صورته عشان تشوفها أكبر وتتفرّج على التفاصيل.", label: "ورّيني مشروع", action: { point: "card" } },
    project: { message: "المشروع ده أخد مننا شاي كتير! دوس على أي رقم في الصورة عشان تعرف حكاية التصميم.", label: "ورّيني نقطة شرح", action: { point: "note" } },
    diagram: { message: "اختار خطوة وشوف إزاي CareLink بينظّم صلاحيات الحسابات والوصول للبيانات وبيحلّ تعارض الحجوزات.", label: "ورّيني أول خطوة", action: { point: "note" } },
    explored: { message: "كده عرفت القرار اللي ورا الجزء ده. لو المشروع قريب من فكرتك، تقدر ترفقه برسالتك لهشام عشان يبقى عندكم نقطة بداية واضحة.", label: "أرفق المشروع إزاي؟", action: { point: "project-contact" } },
    pop: { message: "اختار هدفك واطبع بطاقة. هتلاقي فيها فكرة مشروع وأول خطوة تجرّبها.", label: "فين زر الطباعة؟", action: { point: "dispense" } },
    ticket: { message: "بطاقتك اتطبعت! كده معاك فكرة وعارف تبدأ منين. لو عجبتك، احفظها عشان ترجع لها بعدين.", label: "أحفظها منين؟", action: { point: "save" } },
    saved: { message: "حلو، فكرتك اتحفظت في الصندوق! لما يبقى عندك فكرتين، تقدر تقارن بينهم أو تدمجهم في ملخّص مشروع واحد.", label: "افتح صندوق أفكاري", action: { open: "inbox" } },
    lab: { message: "جرّب تغيّر حاجة بسيطة وشوف الفرق. ممكن تعدّل تصميم صفحة، تجرّب حركة في الواجهة، أو تشغّل مثال للأتمتة.", label: "ورّيني التجارب", action: { point: "experiment" } },
    inbox: { message: "افتح أي فكرة عشان تقراها تاني. ولو عندك فكرتين، تقدر تدمجهم في ملخّص وتاخده معاك لصفحة التواصل.", label: "ورّيني فكرة محفوظة", action: { point: "idea" } },
    emptyInbox: { message: "أي فكرة تحفظها هتلاقيها هنا. جرّب تطبع بطاقة من آلة الأفكار وتحفظها.", label: "جرّب آلة الأفكار", action: { open: "pop" } },
    contact: { message: "احكي لهشام فكرتك في سطرين. أنا هقعد هنا لحد ما تخلّص براحتك.", label: "أبدأ منين؟", action: { point: "description" } },
    settings: { message: "اختار خلفية، ظبّط الحركة، أو خبّيني لو حابب سطح مكتب أهدى.", label: "ورّيني الخلفيات", action: { point: "wallpaper" } },
  },
};

export const pixelPaths = [
  { id: "work", icon: "work" },
  { id: "pop", icon: "pop" },
  { id: "contact", icon: "contact" },
] as const;
