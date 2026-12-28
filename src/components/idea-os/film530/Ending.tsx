import { useEffect, useEffectEvent, useRef, useState } from "react";
import { filmReply, whatsappLink } from "@/lib/contact";
import styles from "../Film530.module.css";
import { works } from "./board-rooms.mjs";
import { workTimes, type Film530Answer } from "./Rooms";
import type { Film530Format } from "./timeline";

const problems = ["المواعيد", "النتائج والملفات", "الطلبات والموافقات", "المتابعة والتقارير"];
const facilities = ["عيادة", "مركز طبي", "معمل", "شركة"];

/** The two real sites, clickable exactly where they are drawn. */
export function WorkLinks({ format, time }: { format: Film530Format; time: number }) {
  const [width, height] = format === "d" ? [1280, 720] : [720, 960];
  return works.map((work, i) => {
    const [x, y, w] = work.at[format], h = w * .56;
    return time >= workTimes[i] + .62 && time < 73.05 && <a key={work.host} className={styles.work} data-530-work={work.host}
      href={work.url} target="_blank" rel="noopener noreferrer" aria-label={`${work.name}: ${work.line}`}
      style={{ left: `${(x - w / 2) / width * 100}%`, top: `${(y - h / 2 - 44) / height * 100}%`, width: `${w / width * 100}%`, height: `${(h + 134) / height * 100}%` }} />;
  });
}

type PanelProps = {
  answer: Film530Answer;
  message: string;
  folded: boolean;
  folding: boolean;
  waiting: boolean;
  portrait: boolean;
  onChoose: (answer: Pick<Film530Answer, "problem" | "facility">) => void;
  onFold: () => void;
  onEdit: () => void;
};

export function AnswerPanel({ answer, message, folded, folding, waiting, portrait, onChoose, onFold, onEdit }: PanelProps) {
  const { problem, facility } = answer;
  const [other, setOther] = useState(false);
  const [touched, setTouched] = useState(0);
  const [sent, setSent] = useState<string>();
  const opened = sent === message;
  const field = useRef<HTMLInputElement>(null);

  // The paper folds once the answer is complete, or a while after a half answer. It never rushes someone who is typing.
  // The film redraws every frame while it waits, so the timer depends on the answer alone.
  const fold = useEffectEvent(() => {
    if (!field.current || document.activeElement !== field.current) onFold();
  });
  const pause = facility && !other ? 1500 : 6000;
  useEffect(() => {
    if (!waiting || !touched || !problem) return;
    const timer = window.setTimeout(fold, pause);
    return () => window.clearTimeout(timer);
  }, [waiting, touched, problem, pause]);

  const pick = (next: Pick<Film530Answer, "problem" | "facility">) => {
    setTouched((count) => count + 1);
    onChoose({ problem, facility, ...next });
  };

  return <><div className={styles.answer} data-portrait={portrait} data-530-answer={folded ? "message" : "paper"}>
    {folded ? <>
      <p className={styles.steps}>نبدأ بخطوة واحدة · تدريب لفريقك · صيانة ومتابعة</p>
      <button type="button" className={styles.edit} data-530-edit onClick={() => { setTouched(0); setSent(undefined); onEdit(); }}>عدّل</button>
    </> : <div className={styles.choices} inert={folding} data-gone={folding}>
      <div className={styles.problems} role="group" aria-label="إيه أكتر حاجة بتتوه عندك؟">
        {problems.map((name) => <button key={name} type="button" data-530-problem aria-pressed={problem === name}
          onClick={() => pick({ problem: problem === name ? undefined : name })}>{name}</button>)}
      </div>
      <div className={styles.facilities} data-other={other} role="group" aria-label="نوع المنشأة">
        {!other && facilities.map((name) => <button key={name} type="button" data-530-facility aria-pressed={facility === name}
          onClick={() => pick({ facility: facility === name ? undefined : name })}>{name}</button>)}
        <button type="button" data-530-facility aria-pressed={other} onClick={() => {
          setOther(!other);
          pick({ facility: undefined });
        }}>غيرهم</button>
        {other && <input ref={field} type="text" maxLength={28} autoFocus aria-label="نوع منشأتك" placeholder="اكتب نوع منشأتك"
          defaultValue={facility} data-530-other onChange={(event) => pick({ facility: event.currentTarget.value.trim() || undefined })}
          onBlur={() => setTouched((count) => count + 1)} onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()} />}
      </div>
    </div>}
    <a className={styles.send} data-530-send href={whatsappLink(message)} target="_blank" rel="noopener noreferrer"
      onClick={() => setSent(message)}>ابعتها لهشام</a>
    <p className={styles.promise} role="status" data-opened={opened}>{opened ? filmReply.opened : filmReply.before}</p>
  </div>
  {folded && <>
    <div className={styles.message} data-portrait={portrait} data-530-message>{message.split("\n").map((line) => <p key={line}>{line}</p>)}</div>
    <svg className={styles.plane} data-portrait={portrait} data-gone={opened} viewBox="-96 -68 200 140" aria-hidden="true" focusable="false">
      <path d="M-90 10L96-62L30 66L-4 26Z" fill="#fff6da" stroke="#4f3b56" strokeWidth="5" strokeLinejoin="round" />
      <path d="M-4 26L96-62L-30 20L-22 66Z" fill="#eccd97" stroke="#4f3b56" strokeWidth="5" strokeLinejoin="round" />
    </svg>
  </>}</>;
}
