import { useEffect, useRef, useState } from "react";
import { trialMessage, whatsappLink } from "@/lib/contact";
import { playUi } from "@/lib/ui-sound";
import type { Language } from "./copy";
import { Glyph } from "./icons";
import { businessKinds as kinds, type BusinessKind as Kind } from "./idea-kinds";
import styles from "./TryIt.module.css";

/* The visitor's own name on a small booking system, played from both sides: they book on the phone, the booking
   turns up at reception, they confirm it there and the phone knows. An example, drawn here: nothing is stored or sent. */

type Step = "pick" | "sending" | "arrived" | "returning" | "done";
const TRAVEL = 750;

const copy = {
  ar: {
    title: "جرّبها باسمك", intro: "اكتب اسم منشأتك، واحجز فيها أول ميعاد بنفسك.", skip: "شوف المشاريع على طول",
    name: "اسم منشأتك", placeholder: "مثلًا: عيادة النور", kind: "نوعها", example: "مثال توضيحي",
    kinds: { clinic: "عيادة", lab: "معمل", centre: "مركز طبي", company: "شركة" },
    yours: { clinic: "عيادتك", lab: "معملك", centre: "مركزك الطبي", company: "شركتك" },
    mine: { clinic: "عيادتي", lab: "معملي", centre: "مركزي الطبي", company: "شركتي" },
    services: { clinic: ["كشف", "متابعة"], lab: ["سحب عينة", "استلام نتيجة"], centre: ["كشف", "أشعة"], company: ["اجتماع", "عرض سعر"] },
    phone: "موبايل العميل", desk: "شاشة الاستقبال", service: "محتاج إيه؟", time: "الميعاد", times: ["٤:٠٠", "٥:٣٠", "٧:١٥"],
    book: "احجز الميعاد", sending: "الحجز في الطريق…", waiting: "وصل للاستقبال، ومستني التأكيد.", booked: "ميعادك اتأكد", again: "جرّب تاني",
    today: "مواعيد النهارده", empty: "أول حجز هيظهر هنا.", you: "إنت", others: [["سارة", "١٢:٣٠"], ["كريم", "٢:٠٠"]], fresh: "جديد", confirm: "أكّد", confirmed: "مؤكد",
    hints: { pick: "١ · احجز من الموبايل", sending: "بيوصل…", arrived: "٢ · أكّده من الاستقبال", returning: "التأكيد راجع…", done: "٣ · الاتنين عرفوا في نفس اللحظة" },
    end: "من غير ورقة تقع، ولا مكالمة تتنسي.", want: (name: string) => `عايزها لـ${name}`, real: "المشاريع اللي تحت حقيقية.",
  },
  en: {
    title: "Try it with your name", intro: "Type your organization’s name and book its first appointment yourself.", skip: "Go straight to the projects",
    name: "Your organization", placeholder: "For example: Bright Clinic", kind: "Type", example: "Illustrative example",
    kinds: { clinic: "Clinic", lab: "Lab", centre: "Medical centre", company: "Company" },
    yours: { clinic: "Your clinic", lab: "Your lab", centre: "Your medical centre", company: "Your company" },
    mine: { clinic: "my clinic", lab: "my lab", centre: "my medical centre", company: "my company" },
    services: { clinic: ["Check-up", "Follow-up"], lab: ["Sample", "Results"], centre: ["Check-up", "Imaging"], company: ["Meeting", "Quote"] },
    phone: "Customer’s phone", desk: "Reception screen", service: "What do you need?", time: "Time", times: ["4:00", "5:30", "7:15"],
    book: "Book it", sending: "On its way…", waiting: "Reception has it. Waiting for a yes.", booked: "You are booked", again: "Try again",
    today: "Today", empty: "The first booking will show up here.", you: "You", others: [["Sara", "12:30"], ["Karim", "2:00"]], fresh: "New", confirm: "Confirm", confirmed: "Confirmed",
    hints: { pick: "1 · Book from the phone", sending: "Arriving…", arrived: "2 · Confirm it at reception", returning: "The answer is on its way…", done: "3 · Both knew at the same moment" },
    end: "No slip to fall, no call to forget.", want: (name: string) => `I want this for ${name}`, real: "The projects below are real.",
  },
};

// On a phone the two screens lie one under the other. Both should be in view while something goes between them.
function show(node: HTMLElement | null, block: ScrollLogicalPosition) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  node?.scrollIntoView({ block, behavior: calm ? "auto" : "smooth" });
}

export function TryIt({ lang, onSkip }: { lang: Language; onSkip: () => void }) {
  const t = copy[lang];
  const [typed, setTyped] = useState("");
  const [kind, setKind] = useState<Kind>("clinic");
  const [service, setService] = useState(0);
  const [time, setTime] = useState(1);
  const [step, setStep] = useState<Step>("pick");
  const stage = useRef<HTMLDivElement>(null), end = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const given = typed.trim(), name = given || t.yours[kind];
  const atDesk = step === "arrived" || step === "returning" || step === "done";

  function send(during: Step, after: Step, sound: "call" | "open") {
    playUi("tap");
    setStep(during);
    timer.current = window.setTimeout(() => {
      setStep(after);
      playUi(sound);
      if (after === "done") requestAnimationFrame(() => show(end.current, "nearest"));
    }, TRAVEL);
  }

  function restart() {
    window.clearTimeout(timer.current);
    setStep("pick");
  }

  return <section className={styles.try} data-try-it={step} aria-labelledby="try-it-title">
    <header className={styles.head}>
      <div><h3 id="try-it-title">{t.title}</h3><p>{t.intro}</p></div>
      <button type="button" className={styles.skip} onClick={onSkip}>{t.skip} <span aria-hidden="true">↓</span></button>
    </header>

    <div className={styles.form}>
      <label className={styles.name}>{t.name}
        <input type="text" dir="auto" maxLength={28} autoComplete="organization" placeholder={t.placeholder} value={typed} onChange={(event) => setTyped(event.currentTarget.value)} onKeyDown={(event) => {
          // Enter goes on to the phone, where the next thing to press is.
          if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
          show(stage.current, "start");
          stage.current?.querySelector("button")?.focus({ preventScroll: true });
        }} />
      </label>
      <fieldset><legend>{t.kind}</legend>
        <div className={styles.kinds}>{kinds.map((each) => <label key={each}>
          <input type="radio" name="try-it-kind" value={each} checked={kind === each} onChange={() => {
            playUi("tap");
            setKind(each);
            setService(0);
            restart();
          }} /><span>{t.kinds[each]}</span>
        </label>)}</div>
      </fieldset>
    </div>

    <div className={styles.play} ref={stage}>
    <p className={styles.hint} role="status">{t.hints[step]}</p>
    <div className={styles.stage}>
      <div className={styles.phone} role="group" aria-label={t.phone}>
        <div className={styles.bar}><i aria-hidden="true" /><strong dir="auto">{name}</strong></div>
        {step === "pick" ? <div className={styles.screen}>
          <p>{t.service}</p>
          <div className={styles.options}>{t.services[kind].map((label, i) => <button type="button" key={label} aria-pressed={service === i} onClick={() => setService(i)}>{label}</button>)}</div>
          <p>{t.time}</p>
          <div className={styles.options}>{t.times.map((label, i) => <button type="button" key={label} aria-pressed={time === i} onClick={() => setTime(i)}>{label}</button>)}</div>
          <button type="button" className={styles.book} data-try-book onClick={() => {
            show(stage.current, "nearest");
            send("sending", "arrived", "call");
          }}>{t.book}</button>
        </div> : <div className={styles.screen} data-state={step === "done" ? "yes" : "wait"}>
          <span className={styles.mark} aria-hidden="true">{step === "done" ? "✓" : "…"}</span>
          <strong>{step === "done" ? t.booked : step === "sending" ? t.sending : t.waiting}</strong>
          <span>{t.services[kind][service]} · {t.times[time]}</span>
        </div>}
      </div>

      <div className={styles.way} aria-hidden="true">{(step === "sending" || step === "returning") && <i key={step} data-back={step === "returning" || undefined}>{t.times[time]}</i>}</div>

      <div className={styles.desk} role="group" aria-label={t.desk}>
        <div className={styles.bar}><i aria-hidden="true" /><strong dir="auto">{name}</strong><span>{t.desk}</span></div>
        <div className={styles.list}>
          <p>{t.today}</p>
          {t.others.map(([who, when]) => <div className={styles.row} key={who}><b>{when}</b><span>{who}</span><em>{t.confirmed}</em></div>)}
          {atDesk ? <div className={styles.row} data-new={step !== "done" || undefined} data-try-row>
            <b>{t.times[time]}</b><span>{t.you} · {t.services[kind][service]}</span>
            {step === "arrived" ? <button type="button" data-try-confirm onClick={() => send("returning", "done", "open")}>{t.confirm}</button> : <em>{t.confirmed}</em>}
          </div> : <div className={styles.empty}>{t.empty}</div>}
        </div>
      </div>
    </div>
    </div>

    {step === "done" && <div className={styles.end} ref={end}>
      <p>{t.end}</p>
      <div>
        <a className={styles.want} data-try-want href={whatsappLink(trialMessage(lang, t.kinds[kind], given))} target="_blank" rel="noopener noreferrer"><Glyph name="whatsapp" /><span>{t.want(given || t.mine[kind])}</span></a>
        <button type="button" className={styles.skip} onClick={restart}>{t.again}</button>
      </div>
    </div>}
    <p className={styles.small}><b>{t.example}</b> · {t.real}</p>
  </section>;
}
