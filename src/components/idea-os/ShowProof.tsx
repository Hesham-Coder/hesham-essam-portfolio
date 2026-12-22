"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import type { Project } from "@/content/types";
import { withBase } from "@/lib/site";
import { Glyph } from "./icons";
import styles from "./ShowProof.module.css";

type ShowProofProps = {
  lang: "ar" | "en";
  project: Project;
  seconds: number;
  paused: boolean;
  reduced: boolean;
  onExplore: () => void;
  onTouch?: () => void;
};

const centerDesktop = "/images/projects/auto/cancer-center-desktop.jpg";
const centerMobile = "/images/projects/auto/cancer-center-mobile.jpg";
const caperDesktop = "/images/projects/auto/caper-egypt-desktop.jpg";

function ease(seconds: number, start: number, duration: number, reduced: boolean) {
  if (reduced) return Number(seconds >= start);
  const t = Math.min(1, Math.max(0, (seconds - start) / duration));
  return t * t * (3 - 2 * t);
}

function Capture({ src, alt, sizes, className }: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
}) {
  return <Image src={withBase(src)} alt={alt} fill sizes={sizes} className={className || styles.capture} />;
}

function BrowserBar({ host }: { host: string }) {
  return (
    <div className={styles.browserBar} dir="ltr">
      <span className={styles.lights} aria-hidden="true"><i /><i /><i /></span>
      <b>{host}</b>
      <Glyph name="external" />
    </div>
  );
}

function Stage({ ar, kind, category, title, paused, reduced, style, children }: {
  ar: boolean;
  kind: "center" | "caper" | "backend";
  category: string;
  title: string;
  paused: boolean;
  reduced: boolean;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <section className={styles.stage} dir={ar ? "rtl" : "ltr"} data-show-proof={kind}
      data-show-still={paused || reduced} style={style}>
      <header className={styles.heading}>
        <p>{category}</p>
        <h2>{title}</h2>
      </header>
      {children}
      <div data-show-perch className={styles.perch} aria-hidden="true" />
    </section>
  );
}

// The part of the picture that Pixel is waiting for the visitor to press.
function Hotspot({ label, onTouch }: { label: string; onTouch?: () => void }) {
  return onTouch && <button type="button" className={styles.hotspot} data-show-hotspot onClick={onTouch} aria-label={label} />;
}

function Explore({ ar, onExplore }: { ar: boolean; onExplore: () => void }) {
  return (
    <button className={styles.action} type="button" onClick={onExplore}>
      {ar ? "جرّب الموقع" : "Explore site"}<Glyph name="external" />
    </button>
  );
}

function Center({ lang, project, seconds, paused, reduced, onExplore, onTouch }: ShowProofProps) {
  const ar = lang === "ar";
  const focus = ease(seconds, 23.15, .68, reduced);
  const appoint = ease(seconds, 26, .55, reduced);
  const intro = ease(seconds, 18, .65, reduced);
  const step = seconds >= 26 ? 2 : seconds >= 23.15 ? 1 : 0;
  const labels = ar ? ["الصفحة الرئيسية", "الخدمات", "حجز موعد"] : ["Homepage", "Services", "Book an appointment"];
  const still = {
    "--focus": focus,
    "--appointment": appoint,
    "--intro": intro,
  } as CSSProperties;

  return (
    <Stage ar={ar} kind="center" category={ar ? "موقع رعاية صحية" : "Healthcare website"}
      title={ar ? "المركز الطبي المتكامل" : project.title} paused={paused} reduced={reduced} style={still}>
      <div className={styles.centerSet}>
        <div className={styles.centerBrowser} data-show-target={step === 0 ? "" : undefined}>
          <BrowserBar host={project.urlLabel} />
          <div className={styles.viewport}>
            <Capture src={project.screenshots?.desktop ?? centerDesktop}
              alt={project.screenshots?.altDesktop ?? project.title} sizes="(max-width: 600px) 320px, 650px" />
          </div>
        </div>
        <div className={styles.phone} data-show-target={step > 0 ? "" : undefined}>
          <span className={styles.phoneSpeaker} aria-hidden="true" />
          <div className={styles.phoneScreen}>
            <Capture src={project.screenshots?.mobile ?? centerMobile}
              alt={step === 0 ? (project.screenshots?.altMobile ?? labels[0]) : ""} sizes="210px" />
            <Capture src="/images/idea-os/show-center-services.webp" alt={step === 1 ? labels[1] : ""}
              sizes="210px" className={`${styles.capture} ${styles.services}`} />
            <Capture src="/images/idea-os/show-center-appointment.webp" alt={step === 2 ? labels[2] : ""}
              sizes="210px" className={`${styles.capture} ${styles.appointment}`} />
          </div>
          <span className={styles.phoneHome} aria-hidden="true" />
          <Hotspot label={labels[1]} onTouch={onTouch} />
        </div>
      </div>
      <div className={styles.footer}>
        <Explore ar={ar} onExplore={onExplore} />
        <ol className={styles.steps} aria-label={ar ? "صفحات الموقع" : "Website pages"}>
          {labels.map((label, index) => <li key={label} aria-current={index === step ? "step" : undefined}>{label}</li>)}
        </ol>
      </div>
    </Stage>
  );
}

function Caper({ lang, project, seconds, paused, reduced, onExplore, onTouch }: ShowProofProps) {
  const ar = lang === "ar";
  const opening = ease(seconds, 32.25, 2.1, reduced);
  const reading = ease(seconds, 33.5, 1.15, reduced);
  const intro = ease(seconds, 31, .68, reduced);
  const topics = ar
    ? ["أدلة عن الكشف المبكر", "مواد للتوعية بالعربي والإنجليزي"]
    : ["Early detection guides", "Awareness resources in Arabic and English"];
  const still = {
    "--opening": opening,
    "--reading": reading,
    "--intro": intro,
  } as CSSProperties;

  return (
    <Stage ar={ar} kind="caper" category={ar ? "منصة للتوعية الصحية" : "Health awareness platform"}
      title="CAPER Egypt" paused={paused} reduced={reduced} style={still}>
      <div className={styles.bookSet}>
        <div className={styles.book}>
          <div className={styles.contents} aria-hidden={seconds < 33.5}>
            <div className={styles.contentsTitle}>
              <Glyph name="file" />
              <strong>{ar ? "التوعية تبدأ بالمعلومة" : "Awareness starts with information"}</strong>
            </div>
            <ul>{topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
          </div>
          <div className={styles.bookPage}>
            <div className={styles.pageFrame} data-show-target>
              <BrowserBar host={project.urlLabel} />
              <div className={styles.viewport}>
                <Capture src={project.screenshots?.desktop ?? caperDesktop}
                  alt={project.screenshots?.altDesktop ?? project.title} sizes="(max-width: 600px) 260px, 510px" />
              </div>
            </div>
          </div>
          <div className={styles.cover} aria-hidden={!onTouch}>
            <div className={styles.coverRule} />
            <div className={styles.coverArt}><Glyph name="file" /></div>
            <span className={styles.coverName} dir="ltr">CAPER Egypt</span>
            <span>{ar ? "دليل التوعية" : "Awareness guide"}</span>
            <Hotspot label={ar ? "افتح الكتاب" : "Open the book"} onTouch={onTouch} />
          </div>
        </div>
        <div className={styles.bookmark} aria-hidden="true" />
      </div>
      <div className={styles.footer}><Explore ar={ar} onExplore={onExplore} /></div>
    </Stage>
  );
}

const diagramNodes = [
  { icon: "desktop", en: "Website UI", ar: "واجهة الموقع", tech: "AR / EN" },
  { icon: "server", en: "Server", ar: "الخادم", tech: "Express API" },
  { icon: "database", en: "Database", ar: "قاعدة البيانات", tech: "PostgreSQL" },
  { icon: "work", en: "Dashboard", ar: "لوحة الإدارة", tech: "CMS" },
] as const;

function Backend({ lang, project, seconds, paused, reduced, onTouch }: ShowProofProps) {
  const ar = lang === "ar";
  const open = ease(seconds, 46.8, 1.45, reduced);
  const intro = ease(seconds, 43.5, .65, reduced);
  const node = Math.min(3, Math.floor((seconds - 47.2) / .69));
  const showCv = seconds >= 50.5;
  const still = { "--open": open, "--intro": intro } as CSSProperties;

  return (
    <Stage ar={ar} kind="backend" category={ar ? "تطوير متكامل" : "Full-stack development"}
      title={ar ? "ورا واجهة الموقع" : "Behind the website"} paused={paused} reduced={reduced} style={still}>
      <div className={styles.backendSet}>
        <ol className={styles.diagram} aria-label={ar ? "مكوّنات الموقع" : "Website architecture"}
          aria-hidden={seconds < 46.8} data-show-target={seconds >= 46.8 ? "" : undefined}>
          {diagramNodes.map((item, index) => (
            <li key={item.icon} data-online={index <= node}>
              <span className={styles.nodeIcon} aria-hidden="true">
                {item.icon === "server" || item.icon === "database"
                  ? <i className={styles[item.icon]} />
                  : <Glyph name={item.icon} />}
              </span>
              <strong>{ar ? item.ar : item.en}</strong>
              <bdi>{item.tech}</bdi>
              {index < diagramNodes.length - 1 && <span className={styles.flow} aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <div className={styles.curtain} data-show-target={seconds < 46.8 ? "" : undefined} aria-hidden={seconds >= 46.8}>
          <BrowserBar host={project.urlLabel} />
          <div className={styles.viewport}>
            <Capture src={project.screenshots?.desktop ?? centerDesktop}
              alt={project.screenshots?.altDesktop ?? project.title} sizes="(max-width: 600px) 310px, 610px" />
          </div>
          <Hotspot label={ar ? "شيل الستارة" : "Lift the curtain"} onTouch={onTouch} />
        </div>
      </div>
      {showCv && <div className={styles.footer}>
        <a className={styles.action} href={withBase("/resume.pdf")} target="_blank" rel="noreferrer">
          <Glyph name="file" />{ar ? "اعرض السيرة الذاتية" : "View CV"}<Glyph name="external" />
        </a>
      </div>}
    </Stage>
  );
}

export default function ShowProof(props: ShowProofProps) {
  if (props.seconds < 31) return <Center {...props} />;
  if (props.seconds < 43.5) return <Caper {...props} />;
  return <Backend {...props} />;
}
