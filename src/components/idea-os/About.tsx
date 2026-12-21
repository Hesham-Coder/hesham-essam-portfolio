import type { SiteContent } from "@/content/types";
import { person, withBase } from "@/lib/site";
import { copy, type Language } from "./copy";
import { Glyph, TileIcon, type IconName } from "./icons";
import styles from "./Desktop.module.css";

export default function About({
  lang, profile, onContact, onServices,
}: {
  lang: Language;
  profile: SiteContent["origin"];
  onContact: (context: string) => void;
  onServices: (node: HTMLElement | null) => void;
}) {
  const t = copy[lang];
  const serviceIcons = ["welcome", "work", "lab"] as const satisfies readonly IconName[];
  return (
    <article className={styles.aboutApp}>
      <header className={styles.profileHeader}>
        {/* The static portfolio already ships this compressed portrait. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={withBase("/portrait.jpg")} alt={profile.portraitAlt} width={180} height={180} />
        <div>
          <p className={styles.profileRole}>{t.welcome.role}</p>
          <h2>{t.about.heading}</h2>
          <p className={styles.profileLocation}>{profile.facts[0]?.value}</p>
          <div className={styles.heroActions}>
            <a className={styles.secondary} href={withBase("/resume.pdf")} target="_blank" rel="noreferrer">{t.desktop.resume} <Glyph name="external" /></a>
            <a className={styles.secondary} href={person.github} target="_blank" rel="noreferrer">{t.about.profile} <Glyph name="external" /></a>
          </div>
        </div>
      </header>
      <p className={styles.profileBio}>{t.about.bio}</p>
      <section ref={onServices} aria-labelledby="idea-services-heading">
        <h3 id="idea-services-heading">{t.about.services}</h3>
        <div className={styles.serviceGrid}>
          {t.about.offers.map(([service, details], index) => <div className={styles.serviceCard} key={service}>
            <TileIcon name={serviceIcons[index]} />
            <h4>{service}</h4>
            <p>{details}</p>
            <button data-pixel-target="services" onClick={() => onContact(t.about.request(service))}>{t.about.discuss} <Glyph name="arrow" /></button>
          </div>)}
        </div>
      </section>
      <section aria-labelledby="idea-experience-heading">
        <h3 id="idea-experience-heading">{t.about.experience}</h3>
        <ul className={styles.experienceList}>
          {profile.items.map((item) => <li key={item.org}>
            <bdi>{item.period}</bdi>
            <div><strong>{item.role} · <bdi>{item.org}</bdi></strong><p>{item.bullets[0]}</p></div>
          </li>)}
          <li><bdi>{profile.education.period}</bdi><div><strong>{profile.education.degree}</strong><p>{profile.education.org}</p></div></li>
        </ul>
      </section>
    </article>
  );
}
