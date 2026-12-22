import { useCallback, useEffect, useRef, useState } from "react";
import { withBase } from "@/lib/site";
import type { Language } from "./copy";
import { promptLevel, promptWords, type Prompt } from "./show-script";

/** Speaks Pixel's directions while the show waits, and once more if the visitor lingers. */
export function useShowPrompt({ ask, guarding, audible, stopped, lang }: {
  ask?: Prompt; guarding: boolean; audible: boolean; stopped: boolean; lang: Language;
}) {
  const [late, setLate] = useState<Prompt>();
  // Words of the direction heard so far, all of them once it is over.
  const [heard, setHeard] = useState<{ name: Prompt; words: number }>();
  const reassured = useRef(false);
  const playing = useRef<{ name: Prompt; player: HTMLAudioElement } | undefined>(undefined);
  const resting = !!ask && late === ask;
  const spoken = !ask ? undefined : guarding ? "guard" : resting ? "nudge" : ask;

  useEffect(() => {
    if (!ask || stopped) return;
    const timer = window.setTimeout(() => setLate(ask), 15000);
    return () => { clearTimeout(timer); setLate(undefined); };
  }, [ask, stopped]);

  useEffect(() => {
    if (!spoken || !audible || stopped) return;
    // Reassure once. After that the caption is enough.
    if (spoken === "nudge") {
      if (reassured.current) {
        const timer = window.setTimeout(() => setHeard({ name: spoken, words: Infinity }));
        return () => clearTimeout(timer);
      }
      reassured.current = true;
    }
    const player = new Audio(withBase(`/media/show/${lang}-${spoken}.mp3`));
    let frame = 0;
    const follow = () => {
      const words = promptWords(player.currentTime, lang, spoken);
      setHeard((last) => last?.name === spoken && last.words === words ? last : { name: spoken, words });
      frame = requestAnimationFrame(follow);
    };
    const silent = () => { cancelAnimationFrame(frame); setHeard({ name: spoken, words: Infinity }); playing.current = undefined; };
    const timer = window.setTimeout(() => {
      playing.current = { name: spoken, player };
      player.play().then(() => { if (!player.paused) follow(); }, silent);
    }, 220);
    player.onended = player.onerror = silent;
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      player.pause();
      playing.current = undefined;
    };
  }, [spoken, audible, stopped, lang]);

  const level = useCallback(() => {
    const now = playing.current;
    return now && promptLevel(now.player.currentTime, lang, now.name);
  }, [lang]);

  return { spoken, resting, level, heard: !audible || stopped ? undefined : heard?.name === spoken ? heard?.words : 0 };
}
