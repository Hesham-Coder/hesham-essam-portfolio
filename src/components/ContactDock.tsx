"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { contactMessage, filmReply, whatsappLink } from "@/lib/contact";
import { person, withBase } from "@/lib/site";
import { playUi } from "@/lib/ui-sound";
import { Glyph } from "./idea-os/icons";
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
    name: "هشام عصام",
    close: "إغلاق",
  },
  en: {
    label: "Contact Hesham",
    whatsapp: "Message me",
    whatsappLabel: "Message me on WhatsApp",
    reply: "I’ll get back to you as soon as I can",
    alternatives: "Other options",
    phone: "Call",
    email: "Email",
    name: "Hesham Essam",
    close: "Close",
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
  // A changed message has not been opened yet.
  const [opened, setOpened] = useState<string>();
  const summary = useRef<HTMLElement>(null);
  const tile = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    // An open panel lies over the page, so a press anywhere else puts it away.
    const leave = (event: PointerEvent) => {
      if (tile.current?.open && !tile.current.contains(event.target as Node)) tile.current.open = false;
    };
    document.addEventListener("pointerdown", leave);
    return () => document.removeEventListener("pointerdown", leave);
  }, []);

  const actions = <div className={styles.actions}>
    <a href={`tel:${person.telephone}`}><Glyph name="phone" />{t.phone}</a>
    <a href={`mailto:${person.email}?body=${encodeURIComponent(message)}`}><Glyph name="contact" />{t.email}</a>
  </div>;
  const closeOnEscape = (event: KeyboardEvent<HTMLDetailsElement>) => {
    if (event.key !== "Escape" || !event.currentTarget.open) return;
    event.currentTarget.open = false;
    summary.current?.focus();
  };
  const face = <span className={styles.face} aria-hidden="true" style={{ backgroundImage: `url(${withBase("/portrait.jpg")})` }} />;
  const whatsapp = (text: string) => <a className={styles.whatsapp} href={whatsappLink(message)} target="_blank" rel="noopener noreferrer"
    aria-label={t.whatsappLabel} data-site-whatsapp onClick={() => setOpened(message)}>
    <Glyph name="whatsapp" /> <span>{text}</span>
  </a>;

  if (sendAbove) return (
    <aside aria-label={t.label} className={styles.dock} data-cinema data-site-contact-ways>
      <div className={styles.inner}>
        {face}
        <p className={styles.reply}>واتساب مش عندك؟</p>
        {actions}
      </div>
    </aside>
  );

  if (shortcut) return (
    <aside aria-label={t.label} className={styles.shortcut} data-site-contact-shortcut>
      <details ref={tile} data-site-contact-fallback onKeyDown={closeOnEscape} onToggle={(event) => playUi(event.currentTarget.open ? "call" : "close")}>
        <summary ref={summary}><span className={styles.ring} data-icon="phone"><Glyph name="phone" /></span><span>{t.whatsapp}</span></summary>
        <div className={styles.panel}>
          <div className={styles.head}>
            {face}
            <p><strong>{t.name}</strong><span><i />{t.reply}</span></p>
          </div>
          <div className={styles.body}>
            {whatsapp(t.whatsappLabel)}
            {actions}
          </div>
          <button type="button" className={styles.close} aria-label={t.close} onClick={() => {
            if (tile.current) tile.current.open = false;
            summary.current?.focus();
          }}><Glyph name="close" /></button>
        </div>
      </details>
    </aside>
  );

  return (
    <aside aria-label={t.label} className={styles.dock} data-cinema={filmLines ? true : undefined}>
      <div className={styles.inner}>
        {filmLines && face}
        {whatsapp(t.whatsapp)}
        <p className={styles.reply} role={filmLines && "status"}>{filmLines && opened === message ? filmReply.opened : t.reply}</p>
        <details ref={tile} className={styles.alternatives} data-site-contact-fallback onKeyDown={closeOnEscape}>
          <summary ref={summary}>{t.alternatives}</summary>
          <div className={styles.panel}>
            {actions}
          </div>
        </details>
      </div>
    </aside>
  );
}
