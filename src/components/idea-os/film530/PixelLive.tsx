import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { withBase } from "@/lib/site";
import { pixelPose } from "./acting";
import { pixelFrame, type PixelFrame } from "./mood";
import type { pixelLive } from "./pixel-live.mjs";
import { rigImage } from "./PixelRig";
import { take530 } from "./timeline";
import styles from "../Film530.module.css";

type Engine = NonNullable<Awaited<ReturnType<typeof pixelLive>>>;
/** The engine, and how fine a picture this device can paint in time. */
export type Painter = { engine: Engine; most: number };
/** Where he stands in the picture: his feet, and how big one of his own units is on it. */
export type Stand = { x: number; y: number; k: number; face: number };

// Where he cannot be painted live, his first drawings are ready long before his first shot.
function fetchFirstDrawings() {
  const sheet = new Image();
  sheet.src = rigImage;
  void sheet.decode().catch(() => undefined);
}

/** The drawing engine: built while the first picture of the film stands still, dressed once the film has begun.
    `null` until then, and for good where the browser cannot run it. */
export function usePixelLive(begun: boolean) {
  const canvas = useRef<HTMLCanvasElement>(null), build = useRef<() => Promise<void>>(undefined);
  const [built, setBuilt] = useState<Painter | null>(null), [live, setLive] = useState<Painter | null>(null);
  useEffect(() => {
    const target = canvas.current!, soon = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 500)), never = window.cancelIdleCallback ?? window.clearTimeout;
    let gone = false, engine: Engine | null = null, running: Promise<void> | undefined;
    const lost = () => { setBuilt(null); setLive(null); };
    const make = async () => {
      if (document.hidden) await new Promise((seen) => document.addEventListener("visibilitychange", seen, { once: true }));
      const { pixelLive } = await import("./pixel-live.mjs");
      if (gone) return;
      engine = await pixelLive(target);
      if (gone) return engine?.close();
      if (!engine) return fetchFirstDrawings();
      // A phone has less power and a finer screen. The picture gets smaller until it is ready in time.
      const sharp = window.matchMedia("(pointer: coarse)").matches ? 1.5 : 2, motion = take530("13", 69), frame = pixelFrame("13", "d", motion, pixelPose("13", "d", motion)!);
      let pace = Infinity;
      for (let i = 0; i < 4 && pace > 8; i++) pace = Math.min(pace, await engine.pace(frame, 460 * sharp));
      const most = document.hidden ? sharp : sharp * Math.min(1, Math.sqrt(8 / pace));
      if (!gone && most >= .75) return setBuilt({ engine, most });
      engine.close();
      if (!gone) fetchFirstDrawings();
    };
    build.current = () => running ??= make().catch(fetchFirstDrawings);
    const wait = soon(() => void build.current?.(), { timeout: 1200 });
    target.addEventListener("webglcontextlost", lost);
    return () => {
      gone = true;
      never(wait);
      target.removeEventListener("webglcontextlost", lost);
      engine?.close();
    };
  }, []);
  useEffect(() => {
    if (!begun || !built) return;
    let gone = false;
    built.engine.dress(withBase("/images/idea-os/pixel-live")).then(() => { if (!gone) setLive(built); }).catch(() => undefined);
    return () => { gone = true; };
  }, [begun, built]);
  /** Building him holds the picture up for a moment. Whoever presses Play at once waits for that, but never long. */
  const warm = () => Promise.race([build.current?.(), new Promise<void>((go) => window.setTimeout(go, 2000))]);
  return { canvas, live, warm };
}

/** One picture of him, in his own layer between what is behind him and what is in front. */
export function PixelLive({ canvas, live, frame, stand, width, height, detail, style }: {
  canvas: React.RefObject<HTMLCanvasElement | null>; live: Painter | null; frame: PixelFrame | null; stand: Stand | null;
  width: number; height: number; /** The biggest one of his units gets in this shot. */ detail: number; style?: CSSProperties;
}) {
  const room = useRef<HTMLDivElement>(null);
  const [pixels, setPixels] = useState(0);
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setPixels(entry.contentRect.width * window.devicePixelRatio));
    watch.observe(room.current!);
    return () => watch.disconnect();
  }, []);
  const fine = Math.min(live?.most ?? 1, Math.max(.4, Math.ceil(detail * pixels / width * 8) / 8));
  useLayoutEffect(() => {
    if (live && frame && pixels) live.engine.draw(frame, Math.round(460 * fine));
  }, [live, frame, fine, pixels]);
  const tall = frame && (frame.tall || frame.slip !== null), top = tall ? -470 : -352, high = tall ? 564 : 446;
  const place: CSSProperties = frame && stand ? {
    width: `${46000 / width}%`, height: `${high * 100 / height}%`,
    transform: `translate(${(stand.x - 230 * stand.k * stand.face) / 4.6}%, ${(stand.y + top * stand.k) / high * 100}%) scale(${stand.k * stand.face}, ${stand.k})`,
  } : { visibility: "hidden" };
  return <div ref={room} className={`${styles.layer} ${styles.figure}`} style={style}><canvas ref={canvas} data-530-actor={frame ? "live" : undefined} style={place} /></div>;
}
