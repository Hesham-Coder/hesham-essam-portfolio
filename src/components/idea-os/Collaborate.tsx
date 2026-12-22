"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { person, withBase } from "@/lib/site";
import { Glyph, type IconName } from "./icons";
import type { Brief } from "./PixelChat";
import base from "./Portfolio.module.css";
import styles from "./Collaborate.module.css";

const whatsapp = `https://wa.me/${person.telephone.replace(/\D/g, "")}`;
const phoneLabel = "+20 155 676 6477";
const bare = (url: string) => url.replace(/^https:\/\/(www\.)?|\/$/g, "");

const copy = {
  en: {
    title: "Collaborate",
    intro: "Tell me what you’d like to build or discuss.",
    name: "Name",
    contact: "Preferred contact",
    contactPlaceholder: "Email or phone number",
    topic: "Topic",
    topics: ["Start a project", "Improve an existing site", "Discuss a role", "Something else"],
    description: "Description",
    descriptionPlaceholder: "What’s the problem, and what would success look like?",
    descriptionError: "Enter a brief description.",
    budget: "Budget",
    timeline: "Timeline",
    optional: "(optional)",
    included: "Included references",
    editRef: (index: number) => `Edit reference ${index}`,
    removeRef: (index: number) => `Remove reference ${index}`,
    remove: "Remove",
    viaWhatsApp: "Send on WhatsApp",
    viaEmail: "Send by email",
    ready: "Your message is ready",
    howToSend: "Finish sending it in the app that just opened. If nothing opened, copy the message and send it yourself.",
    fullDraft: "Full message",
    copyDraft: "Copy message",
    copied: "Message copied.",
    selected: "Message selected. Use your device’s copy command.",
    available: "Available for projects",
    direct: "Reach me directly",
    formTitle: "Tell me about it",
    formHint: "Choose how to send it. You can review the message before it goes.",
    whatsApp: "WhatsApp",
    whatsAppHint: "Start a chat",
    email: "Email",
    phone: "Call",
    linkedIn: "LinkedIn",
    gitHub: "GitHub",
    resume: "Résumé (PDF)",
    copyEmail: "Copy email",
    emailCopied: "Email copied.",
    emailManual: "Couldn’t copy. Select the address to copy it manually.",
    references: "Project and idea references",
    to: "To",
    subject: "Subject",
  },
  ar: {
    title: "نشتغل سوا",
    intro: "احكيلي عايز تبني إيه، أو إيه اللي حابب نتكلم فيه.",
    name: "الاسم",
    contact: "وسيلة التواصل",
    contactPlaceholder: "الإيميل أو رقم الموبايل",
    topic: "الموضوع",
    topics: ["مشروع جديد", "تحسين موقع موجود", "فرصة شغل", "موضوع تاني"],
    description: "التفاصيل",
    descriptionPlaceholder: "إيه المشكلة اللي عايز تحلّها؟ وإيه النتيجة اللي نفسك توصلها؟",
    descriptionError: "اكتب نبذة بسيطة عن طلبك.",
    budget: "الميزانية",
    timeline: "الوقت المتوقع",
    optional: "(اختياري)",
    included: "المراجع اللي اخترتها",
    editRef: (index: number) => `تعديل المرجع ${index.toLocaleString("ar-EG")}`,
    removeRef: (index: number) => `شيل المرجع ${index.toLocaleString("ar-EG")}`,
    remove: "شيل",
    viaWhatsApp: "ابعت على واتساب",
    viaEmail: "ابعت بالإيميل",
    ready: "رسالتك جاهزة",
    howToSend: "كمّل الإرسال من التطبيق اللي اتفتح. لو مافتحش حاجة، انسخ الرسالة وابعتها بنفسك.",
    fullDraft: "نص الرسالة كامل",
    copyDraft: "انسخ الرسالة",
    copied: "الرسالة اتنسخت.",
    selected: "الرسالة متحددة، انسخه من جهازك.",
    available: "متاح لمشاريع جديدة",
    direct: "كلّمني مباشرة",
    formTitle: "احكيلي عن مشروعك",
    formHint: "اختار تبعتها إزاي، وهتقدر تراجع الرسالة قبل ما تتبعت.",
    whatsApp: "واتساب",
    whatsAppHint: "ابدأ محادثة",
    email: "الإيميل",
    phone: "اتصال",
    linkedIn: "لينكدإن",
    gitHub: "GitHub",
    resume: "السيرة الذاتية (PDF)",
    copyEmail: "انسخ الإيميل",
    emailCopied: "الإيميل اتنسخ.",
    emailManual: "النسخ مانفعش. حدّد الإيميل وانسخه بنفسك.",
    references: "مراجع المشاريع والأفكار",
    to: "إلى",
    subject: "الموضوع",
  },
};

export default function Collaborate({
  brief,
  contexts,
  onCopied,
  onRemoveContext,
  lang = "en",
}: {
  brief?: Brief;
  contexts: string[];
  onCopied: () => void;
  onRemoveContext: (context: string) => void;
  lang?: "ar" | "en";
}) {
  const t = copy[lang];
  const id = useId();
  const [contextEdits, setContextEdits] = useState<Record<string, string>>({});
  const [prepared, setPrepared] = useState(false);
  const [details, setDetails] = useState({ subject: "", body: "" });
  const [addressStatus, setAddressStatus] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const preview = useRef<HTMLTextAreaElement>(null);
  const draftHeading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);

  // Pixel's answers become a first draft. Anything already written stays.
  useEffect(() => {
    if (!brief || !form.current) return;
    const text = form.current.elements.namedItem("description");
    if (!(text instanceof HTMLTextAreaElement) || text.value.includes(brief.text)) return;
    const others = text.value.trim();
    text.value = others ? `${others}\n\n${brief.text}` : brief.text;
    const topic = form.current.querySelectorAll<HTMLInputElement>('input[name="topic"]')[brief.topic];
    if (topic) topic.checked = true;
    // On a phone the form sits below the contact list.
    if (form.current.getBoundingClientRect().top > window.innerHeight * .6) form.current.scrollIntoView({ block: "start" });
  }, [brief]);

  useEffect(() => {
    if (prepared) draftHeading.current?.focus();
  }, [prepared]);

  const references = contexts
    .map((context) => (contextEdits[context] ?? context).trim())
    .filter(Boolean);
  const withReferences = (text: string) => references.length
    ? `${text}\n\n${t.references}\n${references.map((reference) => `• ${reference}`).join("\n")}`
    : text;
  const body = withReferences(details.body);
  const recipient = lang === "ar" ? `\u2066${person.email}\u2069` : person.email;
  const fullDraft = `${t.to}: ${recipient}\n${t.subject}: ${details.subject}\n\n${body}`;

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const value = (key: string) => String(values.get(key) ?? "").trim();
    const name = value("name");
    const contact = value("contact");
    const description = value("description");
    const budget = value("budget");
    const timeline = value("timeline");
    const subject = `[IDEA OS] ${value("topic")}`;
    const body = [
      description,
      `${t.name}: ${name}\n${t.contact}: ${contact}`,
      [budget && `${t.budget}: ${budget}`, timeline && `${t.timeline}: ${timeline}`].filter(Boolean).join("\n"),
    ].filter(Boolean).join("\n\n");

    const message = withReferences(body);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    if (submitter instanceof HTMLButtonElement && submitter.value === "email") {
      window.location.href = `mailto:${person.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message.replace(/\r?\n/g, "\r\n"))}`;
    } else {
      window.open(`${whatsapp}?text=${encodeURIComponent(`${subject}\n\n${message}`)}`, "_blank", "noopener,noreferrer");
    }

    setDetails({ subject, body });
    setPrepared(true);
    setCopyStatus("");
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(fullDraft);
      setCopyStatus(t.copied);
      onCopied();
    } catch {
      preview.current?.focus();
      preview.current?.select();
      setCopyStatus(t.selected);
    }
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(person.email);
      setAddressStatus(t.emailCopied);
      onCopied();
    } catch {
      setAddressStatus(t.emailManual);
    }
  }

  const channels: { icon: IconName; label: string; value: string; href: string }[] = [
    { icon: "contact", label: t.email, value: person.email, href: `mailto:${person.email}` },
    { icon: "phone", label: t.phone, value: phoneLabel, href: `tel:${person.telephone}` },
    { icon: "linkedin", label: t.linkedIn, value: bare(person.linkedin).replace("linkedin.com/in/", ""), href: person.linkedin },
    { icon: "github", label: t.gitHub, value: bare(person.github).replace("github.com/", ""), href: person.github },
  ];

  return (
    <section className={`${base.app} ${styles.page}`} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>{t.title}</h2>
          <p>{t.intro}</p>
        </div>
        <span className={styles.available}>{t.available}</span>
      </header>

      <div className={styles.layout}>
        <aside className={styles.direct} aria-labelledby={`${id}-direct`}>
          <h3 id={`${id}-direct`}>{t.direct}</h3>
          <a className={styles.whatsapp} href={whatsapp} target="_blank" rel="noreferrer">
            <Glyph name="whatsapp" />
            <span><strong>{t.whatsApp}</strong><small>{t.whatsAppHint}</small></span>
            <Glyph name="external" />
          </a>
          <ul className={styles.channels}>
            {channels.map(({ icon, label, value, href }) => {
              const web = href.startsWith("https:");
              return (
                <li key={icon}>
                  <a href={href} {...(web ? { target: "_blank", rel: "noreferrer" } : {})}>
                    <span className={styles.channelIcon}><Glyph name={icon} /></span>
                    <span className={styles.channelText}><small>{label}</small><bdi dir="ltr">{value}</bdi></span>
                  </a>
                  {icon === "contact" && (
                    <button type="button" className={styles.copy} aria-label={t.copyEmail} title={t.copyEmail} onClick={copyEmail}>
                      <Glyph name="copy" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p className={styles.addressStatus} role="status">{addressStatus}</p>
          <a className={styles.resume} href={withBase("/resume.pdf")} target="_blank" rel="noreferrer">
            <Glyph name="file" />{t.resume}
          </a>
        </aside>

        <form
          ref={form}
          className={styles.form}
          aria-labelledby={`${id}-form`}
          onSubmit={sendMessage}
          onChange={(event) => {
            if (event.target instanceof HTMLElement && event.target.hasAttribute("name")) setPrepared(false);
            setCopyStatus("");
          }}
        >
          <h3 id={`${id}-form`}>{t.formTitle}</h3>
          <fieldset className={styles.topics}>
            <legend>{t.topic}</legend>
            <div>
              {t.topics.map((topic, index) => (
                <label key={topic}>
                  <input type="radio" name="topic" value={topic} defaultChecked={index === 0} />
                  <span>{topic}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className={styles.fieldGrid}>
            <label className={styles.field}>
              <span>{t.name}</span>
              <input dir="auto" name="name" autoComplete="name" maxLength={100} pattern=".*\S.*" required />
            </label>
            <label className={styles.field}>
              <span>{t.contact}</span>
              <input dir="auto" name="contact" autoComplete="email" placeholder={t.contactPlaceholder} maxLength={200} pattern=".*\S.*" required />
            </label>
          </div>
          <label className={styles.field}>
            <span>{t.description}</span>
            <textarea
              dir="auto"
              name="description"
              data-pixel-target="description"
              rows={4}
              placeholder={t.descriptionPlaceholder}
              maxLength={3000}
              onInput={(event) => event.currentTarget.setCustomValidity(
                event.currentTarget.value && !event.currentTarget.value.trim() ? t.descriptionError : "",
              )}
              required
            />
          </label>
          <div className={styles.fieldGrid}>
            <label className={styles.field}>
              <span>{t.budget} <small>{t.optional}</small></span>
              <input dir="auto" name="budget" maxLength={100} />
            </label>
            <label className={styles.field}>
              <span>{t.timeline} <small>{t.optional}</small></span>
              <input dir="auto" name="timeline" maxLength={100} />
            </label>
          </div>
          {contexts.length > 0 && (
            <fieldset className={styles.references}>
              <legend>{t.included}</legend>
              {contexts.map((context, index) => (
                <div className={styles.reference} key={context}>
                  <textarea
                    dir="auto"
                    aria-label={t.editRef(index + 1)}
                    value={contextEdits[context] ?? context}
                    rows={2}
                    onChange={(event) => {
                      const value = event.target.value;
                      setContextEdits((edits) => ({ ...edits, [context]: value }));
                    }}
                  />
                  <button className={styles.secondary} type="button" aria-label={t.removeRef(index + 1)} onClick={() => {
                    setContextEdits((edits) => {
                      const next = { ...edits };
                      delete next[context];
                      return next;
                    });
                    onRemoveContext(context);
                    setCopyStatus("");
                  }}>{t.remove}</button>
                </div>
              ))}
            </fieldset>
          )}

          <div className={styles.send}>
            <button className={styles.primary} type="submit" value="whatsapp"><Glyph name="whatsapp" />{t.viaWhatsApp}</button>
            <button className={styles.secondary} type="submit" value="email"><Glyph name="contact" />{t.viaEmail}</button>
          </div>
          <p className={styles.hint}>{t.formHint}</p>

          {prepared && (
            <section className={styles.draft} data-message-ready aria-labelledby={`${id}-draft`}>
              <h3 id={`${id}-draft`} ref={draftHeading} tabIndex={-1}>{t.ready}</h3>
              <p>{t.howToSend}</p>
              <textarea dir="auto" ref={preview} rows={6} readOnly value={fullDraft} aria-label={t.fullDraft} />
              <div className={styles.send}>
                <button className={styles.secondary} type="button" onClick={copyDraft}><Glyph name="copy" />{t.copyDraft}</button>
                <span role="status">{copyStatus}</span>
              </div>
            </section>
          )}
        </form>
      </div>
    </section>
  );
}
