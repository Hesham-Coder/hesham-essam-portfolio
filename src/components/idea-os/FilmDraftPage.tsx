import { ContactDock } from "@/components/ContactDock";
import type { Language } from "./copy";
import FilmDraft from "./FilmDraft";

// This copy travels only with the lazy-loaded film.
const message = {
  ar: "أهلًا هشام، شوفت فيلم بيكسل وحابب أتكلم معاك عن التحول الرقمي لمنشأتي.",
  en: "Hi Hesham, I watched the Pixel film and would like to discuss digital transformation for my organization.",
};

export default function FilmDraftPage({ lang }: { lang: Language }) {
  return <>
    <FilmDraft />
    <ContactDock lang={lang} draftMessage={message[lang]} />
  </>;
}
