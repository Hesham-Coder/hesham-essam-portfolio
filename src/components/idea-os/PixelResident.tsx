"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import type { Language } from "./copy";
import { PixelCharacter, type Pose } from "./PixelCharacter";
import { createResident, type ResidentInput } from "./pixel-resident";
import type { PixelBuddy } from "./usePixel";
import styles from "./PixelResident.module.css";

/** Pixel out of his frame: he lives on the taskbar and treats the desktop as his playground. */
export function PixelResident({ buddy, lang, open, calm, onAsk }: {
  buddy: PixelBuddy;
  lang: Language;
  open: boolean;
  calm: boolean;
  onAsk: () => void;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const [pose, setPose] = useState<Pose>("hang");
  const [saying, setSaying] = useState("");
  const { brain, soundFx } = buddy;

  const latest = (): ResidentInput => ({
    lang, open, calm, trip: buddy.trip, held: !!buddy.dragging, playful: buddy.playful,
    gesture: open ? "talk" : brain.thought?.pose ?? buddy.pose,
    mayTalk: brain.mayTalk, isQuiet: brain.isQuiet, onSpoke: brain.spoke, onSound: soundFx,
    onTripEnd: buddy.endTrip, onPose: setPose, onSay: setSaying,
  });
  const input = useRef<ResidentInput>(null as unknown as ResidentInput);
  useLayoutEffect(() => { input.current = latest(); });

  const start = useEffectEvent(() => {
    const part = (name: string) => layer.current!.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
    return createResident({
      layer: layer.current!, actor: part("actor"), body: part("body"), say: part("say"),
      ball: part("ball"), tile: part("tile"), ledge: part("ledge"), burst: part("burst"),
    }, input);
  });
  useEffect(() => {
    let stop = start();
    // A new screen size means new places to stand.
    let timer = 0;
    const resize = () => { clearTimeout(timer); timer = window.setTimeout(() => { stop(); stop = start(); }, 220); };
    window.addEventListener("resize", resize);
    return () => { window.removeEventListener("resize", resize); clearTimeout(timer); stop(); };
  }, []);

  return <div ref={layer} className={styles.layer} data-pixel-resident aria-hidden="true">
    <span data-part="burst" className={styles.burst} hidden />
    <span data-part="ledge" className={styles.ledge} hidden />
    <span data-part="actor" className={styles.actor} data-pixel-track>
      <span data-part="body" className={styles.body}><PixelCharacter size="roam" pose={pose} costume={buddy.costume} /></span>
      <span className={styles.handle} data-pixel-handle data-pixel-runner onMouseDown={(event) => event.preventDefault()} onClick={onAsk} />
    </span>
    <span data-part="ball" className={styles.ball} hidden>
      <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.4" fill="#fffaf0" stroke="#2b1c22" strokeWidth="2.6" />
        <path d="M20 12.5l7 5.2-2.7 8.3h-8.6L13 17.7ZM20 2v10.500M27 17.700l10-3.300M24.300 26l6.200 8.600M15.700 26l-6.200 8.600M13 17.700 3 14.400" fill="#2b1c22" stroke="#2b1c22" strokeWidth="2.2" strokeLinejoin="round" /></svg>
    </span>
    <span data-part="tile" className={styles.tile} hidden />
    <span data-part="say" className={styles.say} data-pixel-say dir={lang === "ar" ? "rtl" : "ltr"}>{saying || buddy.line}</span>
  </div>;
}
