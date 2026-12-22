import type { MouseEvent } from "react";
import { copy, type Language } from "./copy";
import { Glyph, TileIcon, type IconName } from "./icons";
import type { PixelBuddy } from "./usePixel";
import { PixelScene } from "./Pixel";
import styles from "./Desktop.module.css";

const quickApps: { id: "about" | "pop" | "lab"; icon: IconName }[] = [
  { id: "about", icon: "profile" },
  { id: "pop", icon: "pop" },
  { id: "lab", icon: "lab" },
];

export default function Welcome({
  lang, onOpen, pixel, onShow,
}: {
  lang: Language;
  onShow?: (event: MouseEvent<HTMLButtonElement>) => void;
  onOpen: (id: string) => void;
  pixel?: { buddy: PixelBuddy; open: boolean; onAsk: (event: MouseEvent<HTMLButtonElement>) => void };
}) {
  const t = copy[lang];

  return (
    <div className={styles.welcome}>
      <div className={styles.welcomeHero} data-pixel-visible={Boolean(pixel)}>
        <div className={styles.welcomeCopy}>
          <button className={styles.nameplate} onClick={() => onOpen("about")} title={t.welcome.about}>
            <span /> {t.welcome.name} <span className={styles.nameDivider}>/</span> {t.welcome.role}
          </button>
          <h1>{t.welcome.heading} <em>{t.welcome.accent}</em></h1>
          <p>{t.welcome.intro}</p>
          <div className={styles.heroActions}>
            <button data-pixel-target="explore" className={styles.primary} onClick={() => onOpen("work")}>{t.desktop.explore} <Glyph name="arrow" /></button>
            <button data-pixel-target="collaborate" className={styles.secondary} onClick={() => onOpen("contact")}>{t.desktop.collaborate} <Glyph name="external" /></button>
          </div>
          <div className={styles.mediaActions}>
            {onShow && <button type="button" className={styles.playLink} data-start-show onClick={onShow}>
              <span className={styles.playIcon} aria-hidden="true"><Glyph name="spark" /></span>
              {lang === "ar" ? "عرض بيكسل التفاعلي" : "Pixel’s live show"}
            </button>}
          </div>
        </div>
        {pixel && <PixelScene buddy={pixel.buddy} lang={lang} open={pixel.open} onAsk={pixel.onAsk} />}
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
