import { useLayoutEffect, useRef, useState } from "react";
import { withBase } from "@/lib/site";
import { currentArt, enter } from "./stage";
import styles from "./Living.module.css";

/** Pixel, drawn live. The page says what he does, the stage draws him. */
export function LivingPixel({ pose, size, costume, cape, speech }: {
  pose: string; size: string; costume: boolean; cape: boolean; speech: boolean;
}) {
  const span = useRef<HTMLSpanElement>(null), canvas = useRef<HTMLCanvasElement>(null), part = useRef<ReturnType<typeof enter>>(null);
  const [poster] = useState(() => currentArt() !== "waiting" ? null : pose === "fly" || pose === "wave" ? pose : "still");
  useLayoutEffect(() => {
    const own = part.current = enter(span.current!, canvas.current!, size, poster);
    return () => { part.current = null; own.leave(); };
  }, [size, poster]);
  useLayoutEffect(() => { part.current?.play(pose, cape, speech); }, [pose, cape, speech, size, poster]);
  return <span ref={span} className={styles.living} data-living data-pose={pose} data-size={size} data-costume={costume || undefined} aria-hidden="true">
    <canvas ref={canvas} className={styles.picture} />
    {poster && <span className={styles.picture} style={{ backgroundImage: `url("${withBase(`/images/idea-os/pixel60/${poster}.webp`)}")` }} />}
  </span>;
}
