"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { contactMessage, filmReply, whatsappLink } from "@/lib/contact";
import { person } from "@/lib/site";
import { Glyph, TileIcon } from "./idea-os/icons";
import styles from "./ContactDock.module.css";

const copy = {
  ar: {
    label: "التواصل مع هشام",
    whatsapp: "كلّمني",
    whatsappLabel: "كلّمني على واتساب",
    reply: "هرد عليك في أقرب وقت",
    alternatives: "طرق تانية",
    phone: "اتصال",
    email: "إيميل",
    copy: "انسخ الرسالة",
    copied: "الرسالة اتنسخت.",
    manual: "حدّد الرسالة وانسخها من جهازك.",
  },
  en: {
    label: "Contact Hesham",
    whatsapp: "Message me",
    whatsappLabel: "Message me on WhatsApp",
    reply: "I’ll get back to you as soon as I can",
    alternatives: "Other options",
    phone: "Call",
    email: "Email",
    copy: "Copy message",
    copied: "Message copied.",
    manual: "Select and copy the message on your device.",
  },
};

const filmCopy = { ...copy.ar, whatsapp: "كلّم هشام", whatsappLabel: "كلّم هشام على واتساب", reply: filmReply.before };

type DockProps = {
  lang: "ar" | "en";
  projectTitle?: string;
  /** «٥:٣٠» only: the message as it stands at this second of the film. */
  filmLines?: string;
  /** The last paper has its own send button, so the dock offers the other ways instead. */
  sendAbove?: boolean;
  /** On the desktop it is a phone shortcut that opens every way to get in touch. */
  shortcut?: boolean;
};

export function ContactDock({ lang, projectTitle, filmLines, sendAbove = false, shortcut = false }: DockProps) {
  const t = filmLines ? filmCopy : copy[lang];
  const message = filmLines ?? contactMessage(lang, projectTitle);
  // Both answers belong to one message. A changed message is neither copied nor opened yet.
  const [copied, setCopied] = useState<{ message: string; result: "copied" | "manual" }>();
  const [opened, setOpened] = useState<string>();
  const copyResult = copied?.message === message ? copied.result : undefined;
  const draft = useRef<HTMLTextAreaElement>(null);
  const summary = useRef<HTMLElement>(null);
  const tile = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (!shortcut) return;
    const leave = (event: PointerEvent) => {
      if (tile.current?.open && !tile.current.contains(event.target as Node)) tile.current.open = false;
    };
    document.addEventListener("pointerdown", leave);
    return () => document.removeEventListener("pointerdown", leave);
  }, [shortcut]);

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied({ message, result: "copied" });
    } catch {
      setCopied({ message, result: "manual" });
      requestAnimationFrame(() => {
        draft.current?.focus();
        draft.current?.select();
      });
    }
  }

  const feedback = copyResult === "copied" ? t.copied : copyResult === "manual" ? t.manual : "";
  const actions = <div className={styles.actions}>
    <a href={`tel:${person.telephone}`}><Glyph name="phone" />{t.phone}</a>
    <a href={`mailto:${person.email}?body=${encodeURIComponent(message)}`}><Glyph name="contact" />{t.email}</a>
    <button type="button" onClick={copyMessage}><Glyph name="copy" />{t.copy}</button>
  </div>;
  const written = copyResult === "manual" && <textarea ref={draft} aria-label={t.copy} value={message} readOnly
    rows={filmLines?.split("\n").length ?? 3} {...(sendAbove && {
      onBlur: () => setCopied(undefined),
      onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => event.key === "Escape" && event.currentTarget.blur(),
    })} />;

  if (sendAbove) return (
    <aside aria-label={t.label} className={styles.dock} data-site-contact-ways>
      <div className={styles.inner}>
        <p className={styles.reply} role="status">{feedback || "واتساب مش عندك؟"}</p>
        {actions}
        {written && <div className={styles.panel}>{written}</div>}
      </div>
    </aside>
  );

  const closeOnEscape = (event: KeyboardEvent<HTMLDetailsElement>) => {
    if (event.key !== "Escape" || !event.currentTarget.open) return;
    event.currentTarget.open = false;
    summary.current?.focus();
  };
  const whatsapp = (text: string) => <a className={styles.whatsapp} href={whatsappLink(message)} target="_blank" rel="noopener noreferrer"
    aria-label={t.whatsappLabel} data-site-whatsapp onClick={() => setOpened(message)}>
    <Glyph name="whatsapp" /> <span>{text}</span>
  </a>;

  if (shortcut) return (
    <aside aria-label={t.label} className={styles.shortcut} data-site-contact-shortcut>
      <details ref={tile} data-site-contact-fallback onKeyDown={closeOnEscape}>
        <summary ref={summary}><TileIcon name="phone" /><span>{t.whatsapp}</span></summary>
        <div className={styles.panel}>
          <p className={styles.head}><strong>{t.label}</strong><span><i />{t.reply}</span></p>
          {whatsapp(t.whatsappLabel)}
          {actions}
          <p role="status">{feedback}</p>
          {written}
        </div>
      </details>
    </aside>
  );

  return (
    <aside aria-label={t.label} className={styles.dock}>
      <div className={styles.inner}>
        {whatsapp(t.whatsapp)}
        <p className={styles.reply} role={filmLines && "status"}>{filmLines && opened === message ? filmReply.opened : t.reply}</p>
        <details className={styles.alternatives} data-site-contact-fallback onKeyDown={closeOnEscape}>
          <summary ref={summary}>{t.alternatives}</summary>
          <div className={styles.panel}>
            {actions}
            <p role="status">{feedback}</p>
            {written}
          </div>
        </details>
      </div>
    </aside>
  );
}
