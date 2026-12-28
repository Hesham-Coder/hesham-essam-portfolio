import type { ReactNode } from "react";
import styles from "./Desktop.module.css";

const artwork = {
  logo: <><rect x="3" y="3" width="7" height="7" rx="1" fill="currentColor" stroke="none" /><rect x="14" y="3" width="7" height="7" rx="1" fill="currentColor" stroke="none" /><rect x="3" y="14" width="7" height="7" rx="1" fill="currentColor" stroke="none" /><path d="M17.5 12.5v10m-5-5h10" strokeWidth="2.5" /></>,
  welcome: <><path d="M3.5 5.5h17v11h-17zM8 20h8m-4-3.5V20"/><path d="m9 11 2 2 4-4"/></>,
  profile: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8.5" cy="10" r="2" /><path d="M5.5 16a3 3 0 0 1 6 0m3-6h4m-4 4h4" /></>,
  work: <><path d="M3 7.5a1.5 1.5 0 0 1 1.5-1.5H9l2.2 2H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/><path d="M3 11h18m-11 3.5h4"/></>,
  pop: <><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 6.5h8v6H8zm0 10h4m3 0h1m-5-10v6"/></>,
  lab: <><path d="M9 3h6m-5 0v7l-5.5 8a1.8 1.8 0 0 0 1.5 3h12a1.8 1.8 0 0 0 1.5-3L14 10V3M7 15h10"/><path d="M11 17.5h.1m3 1h.1"/></>,
  games: <><rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M8 10.5v4m-2-2h4"/><path d="M15.5 11.5h.01M17.5 14h.01"/></>,
  inbox: <><path d="M3 13 6 5h12l3 8v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 13h6l1.4 2h3.2l1.4-2h6m-9-6v4m-2-2h4"/></>,
  contact: <><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m4 7 8 6 8-6"/></>,
  settings: <><path d="M4 6h16M4 12h16M4 18h16"/><path d="M8 4v4m8 2v4m-5 2v4" strokeWidth="3"/></>,
  file: <><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h4M9 12h6m-6 4h6"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  external: <path d="M7 17 17 7M7 7h10v10"/>,
  minus: <path d="M6 12h12"/>,
  maximize: <rect x="6" y="6" width="12" height="12" rx="1"/>,
  restore: <><path d="M9 6h9v9"/><rect x="5" y="10" width="9" height="9" rx="1"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  more: <><circle cx="6" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="18" cy="12" r="1" /></>,
  chevron: <path d="m7 10 5 5 5-5"/>,
  spark: <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>,
  desktop: <><rect x="3" y="4" width="18" height="15" rx="2"/><path d="M3 8h18m-15 7h4"/></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></>,
  sound: <><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6m2.5-8.5a7.8 7.8 0 0 1 0 11"/></>,
  mute: <><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5m0-5-5 5"/></>,
  phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/>,
  whatsapp: <><path d="m3.5 20.5 1.2-4.2a8.5 8.5 0 1 1 3.2 3.1z"/><path d="M9 8.2c-.6.5-.7 1.4-.3 2.4.8 2 2.6 3.8 4.7 4.6 1 .4 1.9.3 2.4-.4l.3-1-2-1.1-.9.9c-1.1-.5-2-1.4-2.6-2.5l.9-.9-1-2z"/></>,
  github: <><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5a4.9 4.9 0 0 0-1-3.5c.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5a4.8 4.8 0 0 0-1 3.5v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></>,
  linkedin: <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z"/><path d="M2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof artwork;

export function Glyph({ name }: { name: IconName }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" data-glyph={name} aria-hidden="true">{artwork[name]}</svg>;
}

export function TileIcon({ name }: { name: IconName }) {
  return <span className={styles.tileIcon} data-icon={name}><Glyph name={name} /></span>;
}


