import { useLayoutEffect, useRef } from "react";
import type { Language } from "./copy";
import { Glyph } from "./icons";
import { PixelCharacter } from "./PixelCharacter";
import type { Reply, Thought } from "./pixel-brain";
import styles from "./Pixel.module.css";

/** Speech sits above Pixel when he is on the page. Elsewhere he pops up from the taskbar with it. */
export function PixelBubble({ thought, lang, costume, onReply, onDismiss, onHold }: {
  thought: Thought;
  lang: Language;
  costume: boolean;
  onReply: (reply: Reply) => void;
  onDismiss: () => void;
  onHold: (held: boolean) => void;
}) {
  const bubble = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = bubble.current;
    if (!node) return;
    let frame = 0;
    /** Rides along above him while he lives on the taskbar. */
    function follow() {
      if (!node) return;
      const box = document.querySelector("[data-pixel-resident][data-visible] [data-part=actor]")?.getBoundingClientRect();
      if (!box) return place();
      frame = requestAnimationFrame(follow);
      const half = node.offsetWidth / 2;
      const middle = box.left + box.width / 2;
      const x = Math.min(window.innerWidth - half - 10, Math.max(half + 10, middle));
      const above = box.top - node.offsetHeight - 6;
      node.setAttribute("data-anchored", "");
      node.toggleAttribute("data-below", above < 66);
      node.style.left = `${x - half}px`;
      node.style.top = `${above < 66 ? box.bottom + 10 : above}px`;
      node.style.setProperty("--tail", `${Math.max(24, Math.min(half * 2 - 24, middle - x + half))}px`);
    }
    function place() {
      if (!node) return;
      const scene = document.querySelector('[data-window="welcome"][data-active="true"] [data-pixel-scene] [data-size="scene"]');
      const box = scene?.getBoundingClientRect();
      const clip = scene?.closest("[data-window-body]")?.getBoundingClientRect();
      const home = !!box?.width && !!clip && box.top >= clip.top && box.bottom <= clip.bottom + 4;
      node.toggleAttribute("data-anchored", home);
      if (!home) { node.style.cssText = ""; return; }
      const half = node.offsetWidth / 2;
      const x = Math.min(window.innerWidth - half - 10, Math.max(half + 10, box.left + box.width / 2));
      node.style.left = `${x - half}px`;
      node.style.top = `${Math.max(70, box.top - box.height * .03 - node.offsetHeight)}px`;
      node.style.setProperty("--tail", `${Math.max(24, Math.min(half * 2 - 24, box.left + box.width / 2 - x + half))}px`);
    }
    if (document.querySelector("[data-pixel-resident]")) {
      follow();
      return () => cancelAnimationFrame(frame);
    }
    place();
    const listeners = new AbortController();
    window.addEventListener("resize", place, { signal: listeners.signal });
    document.addEventListener("scroll", place, { capture: true, passive: true, signal: listeners.signal });
    return () => listeners.abort();
  }, [thought]);

  return <div ref={bubble} className={styles.bubble} data-pixel-bubble={thought.kind} dir={lang === "ar" ? "rtl" : "ltr"}
    onPointerEnter={() => onHold(true)} onPointerLeave={() => onHold(false)}
    onFocus={() => onHold(true)} onBlur={() => onHold(false)}>
    <span className={styles.bubblePixel}><PixelCharacter key={thought.text} size="roam" pose={thought.pose} costume={costume} /></span>
    <div className={styles.bubbleText}>
      <p role="status">{thought.text}</p>
      {thought.replies && <div>
        {thought.replies.map((reply) => <button key={reply.label} type="button" onClick={() => onReply(reply)}>{reply.label}</button>)}
      </div>}
    </div>
    {thought.kind !== "react" && <button type="button" className={styles.bubbleClose} onClick={onDismiss} aria-label={lang === "ar" ? "سيبني دلوقتي" : "Not now"}><Glyph name="close" /></button>}
  </div>;
}
