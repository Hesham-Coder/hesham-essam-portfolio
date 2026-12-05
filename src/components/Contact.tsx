"use client";

import { useState } from "react";
import type { SiteContent } from "@/content/types";
import { person, withBase } from "@/lib/site";
import { Section } from "./Section";
import { Reveal } from "./Motion";

// Mailto composer — no backend exists on a static export, so the form
// validates locally, then opens the visitor's mail client with a
// pre-filled subject and body. Nothing is stored, nothing faked: if
// the mail client never opens, the direct channels below still work.

export function Contact({ c }: { c: SiteContent }) {
  const [values, setValues] = useState({ name: "", email: "", topic: c.contact.form.topics[0], message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (k: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: "" }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const f = c.contact.form;
    const next: Record<string, string> = {};
    if (!values.name.trim()) next.name = f.validation.name;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = f.validation.email;
    if (values.message.trim().length < 10) next.message = f.validation.message;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const name = values.name.trim();
    const email = values.email.trim();
    const message = values.message.trim();
    const subject =
      c.lang === "en" ? `[Portfolio] ${values.topic}` : `[الموقع الشخصي] ${values.topic}`;
    const body = `${message}\n\n– ${name} (${email})`;
    window.location.href = `mailto:${person.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const field =
    "w-full rounded-lg border bg-surface px-4 py-3 text-[15px] text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-accent";

  return (
    <Section
      id="contact"
      index={c.contact.index}
      label={c.contact.label}
      title={
        <>
          {c.contact.title} <span className="text-accent">{c.contact.titleAccent}</span>
        </>
      }
      note={c.contact.lead}
      wide
      alt
    >
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <Reveal>
          <form onSubmit={submit} noValidate className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="cf-name" className="label block pb-2">
                  {c.contact.form.name}
                </label>
                <input
                  id="cf-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={values.name}
                  onChange={set("name")}
                  placeholder={c.contact.form.namePlaceholder}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "cf-name-err" : undefined}
                  className={`${field} ${errors.name ? "border-red-600" : "border-line"}`}
                />
                {errors.name && (
                  <p id="cf-name-err" role="alert" className="pt-1.5 text-[13px] text-red-700 dark:text-red-400">
                    {errors.name}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="cf-email" className="label block pb-2">
                  {c.contact.form.email}
                </label>
                <input
                  id="cf-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={set("email")}
                  placeholder={c.contact.form.emailPlaceholder}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "cf-email-err" : undefined}
                  className={`${field} ${errors.email ? "border-red-600" : "border-line"}`}
                />
                {errors.email && (
                  <p id="cf-email-err" role="alert" className="pt-1.5 text-[13px] text-red-700 dark:text-red-400">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="cf-topic" className="label block pb-2">
                {c.contact.form.topic}
              </label>
              <select
                id="cf-topic"
                name="topic"
                value={values.topic}
                onChange={set("topic")}
                className={`${field} border-line`}
              >
                {c.contact.form.topics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="cf-message" className="label block pb-2">
                {c.contact.form.message}
              </label>
              <textarea
                id="cf-message"
                name="message"
                rows={5}
                value={values.message}
                onChange={set("message")}
                placeholder={c.contact.form.messagePlaceholder}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "cf-message-err" : undefined}
                className={`${field} resize-y ${errors.message ? "border-red-600" : "border-line"}`}
              />
              {errors.message && (
                <p id="cf-message-err" role="alert" className="pt-1.5 text-[13px] text-red-700 dark:text-red-400">
                  {errors.message}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" className="btn btn-primary">
                {c.contact.form.submit}
                <span aria-hidden>↗</span>
              </button>
              <a href={withBase("/resume.pdf")} className="btn btn-ghost">
                {c.contact.resumeCta}
              </a>
            </div>
            <p className="font-mono text-[12.5px] text-muted">{c.contact.form.privacyNote}</p>
          </form>
        </Reveal>

        {/* Direct channels — always reachable regardless of the form */}
        <Reveal delay={0.1}>
          <div className="panel p-6 sm:p-7">
            <span className="label">{c.contact.directLabel}</span>
            <ul className="mt-5 divide-y divide-line">
              {c.contact.channels.map((ch) => (
                <li key={ch.label} className="py-3.5">
                  <a
                    href={ch.href}
                    target={ch.external ? "_blank" : undefined}
                    rel={ch.external ? "noopener noreferrer" : undefined}
                    className="group flex items-baseline justify-between gap-4"
                  >
                    <span className="text-[13px] text-muted">{ch.label}</span>
                    <span className="truncate font-mono text-[14px] font-medium text-ink transition-colors group-hover:text-accent">
                      {ch.value}
                      {ch.external && (
                        <span aria-hidden className="ms-1 text-[10px] text-muted">
                          ↗
                        </span>
                      )}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
