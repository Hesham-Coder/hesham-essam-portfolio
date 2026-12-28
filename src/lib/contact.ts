import { person } from "./site";

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${person.telephone.replace(/\D/g, "")}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function contactMessage(lang: "ar" | "en", projectTitle?: string) {
  if (lang === "ar") {
    return projectTitle
      ? `أهلًا هشام، شوفت دراسة حالة «${projectTitle}» وحابب أتكلم معاك عن شغل مشابه.`
      : "أهلًا هشام، شوفت موقعك وحابب أتكلم معاك عن التحول الرقمي لمنشأتي.";
  }

  return projectTitle
    ? `Hi Hesham, I read the “${projectTitle}” case study and would like to discuss a similar project.`
    : "Hi Hesham, I saw your portfolio and would like to discuss digital transformation for my organization.";
}

/** In the film Pixel does the talking, so Hesham is named. The site cannot know that a message was sent. */
export const filmReply = {
  before: "هشام هيرد عليك في أقرب وقت",
  opened: "واتساب اتفتح ورسالتك مكتوبة. دوس إرسال.",
};

/** The lines the viewer sends from the last paper. Whatever they left empty is left out. */
export function filmMessage({ watched, facility, problem }: { watched: boolean; facility?: string; problem?: string }) {
  return [
    watched ? "أهلًا هشام، شوفت فيلم «٥:٣٠»." : "أهلًا هشام، شوفت موقعك.",
    ...(facility ? [`منشأتي: ${facility}.`] : []),
    ...(problem ? [`أكتر حاجة بتتوه عندنا: ${problem}.`] : []),
    "ممكن أعرف نبدأ منين؟",
  ];
}
