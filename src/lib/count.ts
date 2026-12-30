/* Anonymous counting with GoatCounter: no cookies and nothing that says who somebody is.
   It ignores visits from this computer and from automated browsers. */

declare global {
  interface Window { goatcounter?: { count?: (what: { path: string; title: string; event: true }) => void } }
}

const titles = {
  "slip-press": "ضغط على ورقة الفيلم",
  "film-start": "بدأ الفيلم",
  "film-30s": "كمّل أول ٣٠ ثانية",
  "film-end": "خلّص الفيلم",
  "film-skip": "تخطّى للآخر",
  "contact-whatsapp": "واتساب",
  "contact-call": "اتصال",
  "contact-email": "إيميل",
};

export function count(event: keyof typeof titles) {
  window.goatcounter?.count?.({ path: event, title: titles[event], event: true });
}
