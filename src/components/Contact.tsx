"use client";

import { useState } from "react";
import type { SiteContent } from "@/content/types";
import { person, withBase } from "@/lib/site";
import { Block } from "./Chapter";
import { Reveal } from "./Motion";

export function Contact({ c }: { c: SiteContent }) {
  const [values, setValues] = useState({
    name: "",
    email: "",
    topic: c.contact.form.topics[0],
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const set =
    (k: keyof typeof values) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setValues((v) => ({ ...v, [k]: e.target.value }));
      setErrors((x) => ({ ...x, [k]: "" }));
    };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = person.email;
      ta.setAttribute("readonly", "");
      ta.style.position = "absolute";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2600);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const f = c.contact.form;
    const next: Record<string, string> = {};
    if (!values.name.trim()) next.name = f.validation.name;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = f.validation.email;
    }
    if (values.message.trim().length < 10) next.message = f.validation.message;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const subject =
      c.lang === "en" ? `[Portfolio] ${values.topic}` : `[الموقع الشخصي] ${values.topic}`;
    const body = `${values.message.trim()}\n\n— ${values.name.trim()} (${values.email.trim()})`;
    window.location.href = `mailto:${person.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
  };

  const field =
    "w-full border border-rule-dark bg-ink-elevated px-4 py-3 text-step-0 text-on-dark outline-none transition-colors placeholder:text-on-dark-muted/60 focus:border-accent-ink";
  const errClass = "border-err-on-ink!";

  return (
    <Block
      id="contact"
      label={c.contact.label}
      title={
        <>
          {c.contact.title} <span className="text-accent-ink">{c.contact.titleAccent}</span>
        </>
      }
      note={c.contact.lead}
    >
      <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr]">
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
                  className={`${field} ${errors.name ? errClass : ""}`}
                />
                {errors.name ? (
                  <p id="cf-name-err" role="alert" className="pt-1.5 text-[13px] text-err-on-ink">
                    {errors.name}
                  </p>
                ) : null}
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
                  className={`${field} ${errors.email ? errClass : ""}`}
                />
                {errors.email ? (
                  <p id="cf-email-err" role="alert" className="pt-1.5 text-[13px] text-err-on-ink">
                    {errors.email}
                  </p>
                ) : null}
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
                className={field}
              >
                {c.contact.form.topics.map((t) => (
                  <option key={t} value={t} className="bg-ink text-on-dark">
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
                rows={4}
                value={values.message}
                onChange={set("message")}
                placeholder={c.contact.form.messagePlaceholder}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "cf-message-err" : undefined}
                className={`${field} resize-y ${errors.message ? errClass : ""}`}
              />
              {errors.message ? (
                <p id="cf-message-err" role="alert" className="pt-1.5 text-[13px] text-err-on-ink">
                  {errors.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" className="btn btn-on-dark">
                {c.contact.form.submit}
                <span aria-hidden="true">↗</span>
              </button>
              <button type="button" onClick={copyEmail} className="btn btn-ghost-dark">
                {c.contact.copyEmailLabel}
              </button>
              <a href={withBase("/resume.pdf")} className="btn btn-ghost-dark">
                {c.contact.resumeCta}
              </a>
            </div>

            <p aria-live="polite" className="min-h-[1.25rem] font-mono text-[12px] text-teal-ink">
              {copied ? c.contact.copiedFeedback : ""}
            </p>
            <p className="font-mono text-[12px] text-on-dark-muted">{c.contact.form.privacyNote}</p>
          </form>
        </Reveal>

        {/* Direct channels */}
        <Reveal delay={0.08}>
          <div>
            <span className="label">{c.contact.directLabel}</span>
            <ul className="mt-5">
              {c.contact.channels.map((ch) => (
                <li key={ch.label} className="border-t border-rule-dark py-3.5 last:border-b">
                  <a
                    href={ch.href}
                    target={ch.external ? "_blank" : undefined}
                    rel={ch.external ? "noopener noreferrer" : undefined}
                    className="group flex items-baseline justify-between gap-4"
                  >
                    <span className="text-[13px] text-on-dark-muted">{ch.label}</span>
                    <span className="truncate font-mono text-[14px] font-medium text-on-dark transition-colors group-hover:text-accent-ink">
                      {ch.value}
                      {ch.external ? (
                        <span aria-hidden="true" className="ms-1 text-[11px] opacity-80">
                          ↗
                        </span>
                      ) : null}
                    </span>
                  </a>
                </li>
              ))}
              <li className="flex items-baseline justify-between gap-4 border-t border-b border-rule-dark py-3.5">
                <span className="text-[13px] text-on-dark-muted">{c.contact.locationLabel}</span>
                <span className="font-mono text-[14px] font-medium text-on-dark">
                  {c.contact.location}
                </span>
              </li>
            </ul>
          </div>
        </Reveal>
      </div>
    </Block>
  );
}
