import { copy, type Language } from "./copy";
import { Glyph, TileIcon, type IconName } from "./icons";
import styles from "./Desktop.module.css";

const quickApps: { id: "about" | "pop" | "lab"; icon: IconName }[] = [
  { id: "about", icon: "profile" },
  { id: "pop", icon: "pop" },
  { id: "lab", icon: "lab" },
];

export default function Welcome({ lang, onOpen }: { lang: Language; onOpen: (id: string) => void }) {
  const t = copy[lang];

  return (
    <div className={styles.welcome}>
      <div className={styles.welcomeHero}>
        <div className={styles.welcomeCopy}>
          <button className={styles.nameplate} onClick={() => onOpen("about")} title={t.welcome.about}>
            <span /> {t.welcome.name} <span className={styles.nameDivider}>/</span> {t.welcome.role}
          </button>
          <h1>{t.welcome.heading} <em>{t.welcome.accent}</em></h1>
          <p>{t.welcome.intro}</p>
          <div className={styles.heroActions}>
            <button className={styles.primary} onClick={() => onOpen("work")}>{t.desktop.explore} <Glyph name="arrow" /></button>
            <button className={styles.secondary} onClick={() => onOpen("contact")}>{t.desktop.collaborate} <Glyph name="external" /></button>
          </div>
        </div>
      </div>
      <div className={styles.quickRow} aria-label={t.welcome.quickLaunch}>
        {quickApps.map((app) => <button key={app.id} className={styles.quickApp} onClick={() => onOpen(app.id)}>
          <TileIcon name={app.icon} />
          <span><strong>{t.apps[app.id][0]}</strong><small>{t.apps[app.id][2]}</small></span>
          <Glyph name="external" />
        </button>)}
      </div>
    </div>
  );
}
