"use client";

import type { CSSProperties } from "react";
import { playgroundCopy, type PlaygroundLanguage } from "./Playground.copy";
import shared from "./Playground.module.css";
import styles from "./StressDemo.module.css";

export const stressKeys = ["longName", "bigText", "smallPhone", "slowNetwork", "sunlight", "keyboard"] as const;
const builds = ["ordinary", "careful"] as const;

export type Stress = {
  build: (typeof builds)[number];
  on: (typeof stressKeys)[number][];
};

export default function StressDemo({ lang, name, theme, siteStyle, stress, onChange }: {
  lang: PlaygroundLanguage;
  name: string;
  theme: string;
  siteStyle: CSSProperties;
  stress: Stress;
  onChange: (stress: Stress) => void;
}) {
  const labels = playgroundCopy[lang].stress;
  const has = (key: Stress["on"][number]) => stress.on.includes(key);
  const shownName = has("longName") ? labels.longName : name;
  const flags = Object.fromEntries(stressKeys.map((key) => [`data-${key.toLowerCase()}`, has(key) || undefined]));

  return (
    <div className={shared.workbench}>
      <div className={shared.tools} role="group" aria-label={labels.controls}>
        {stressKeys.map((key) => (
          <button
            key={key}
            type="button"
            className={styles.challenge}
            aria-pressed={has(key)}
            onClick={() => onChange({ ...stress, on: stressKeys.filter((other) => (other === key ? !has(key) : has(other))) })}
          >
            {labels.challenges[key].label}
          </button>
        ))}
      </div>
      <div className={shared.preview}>
        <div className={shared.previewHeader}>
          <span className={shared.previewLabel}>{labels.preview}</span>
          <div className={`${shared.segments} ${styles.builds}`} role="group" aria-label={labels.build}>
            {builds.map((build) => (
              <button key={build} type="button" aria-pressed={stress.build === build} onClick={() => onChange({ ...stress, build })}>{labels.builds[build]}</button>
            ))}
          </div>
        </div>
        <div className={shared.siteStage}>
          {/* A picture of a page: its "buttons" are plain text, so nothing here can be pressed. */}
          <section className={`${shared.site} ${styles.page}`} style={siteStyle} data-theme={theme} data-build={stress.build} {...flags} aria-label={labels.previewFor(shownName)}>
            <div className={styles.canvas}>
              <div className={styles.nav}>
                <strong dir="auto">{shownName}</strong>
                <span className={styles.action}>{labels.book}</span>
              </div>
              <div className={styles.body}>
                <p>{playgroundCopy[lang].design.category}</p>
                <h4>{playgroundCopy[lang].design.headline}</h4>
                <div className={styles.picture}>{has("slowNetwork") && <span>{labels.loading}</span>}</div>
                <span className={`${styles.action} ${styles.main}`}>{labels.bookNow}</span>
              </div>
            </div>
          </section>
        </div>
        <ul className={styles.results} data-build={stress.build} aria-live="polite">
          {stress.on.length === 0 && <li>{labels.idle}</li>}
          {stress.on.map((key) => (
            <li key={key}>
              <span aria-hidden>{stress.build === "careful" ? "✓" : "✕"}</span>
              {labels.challenges[key][stress.build]}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
