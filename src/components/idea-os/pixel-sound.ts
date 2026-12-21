import { useCallback, useEffect, useRef } from "react";

// Frequency, start offset and duration in seconds. No samples or audio permission needed.
const tones = {
  talk: [[440, 0, .07], [580, .085, .06]],
  cheer: [[523, 0, .12], [659, .09, .13], [784, .18, .18]],
  step: [[142, 0, .06], [185, .16, .055], [142, .32, .06]],
  drop: [[330, 0, .13], [165, .08, .16], [96, .16, .09]],
  snore: [[94, 0, .45], [118, .2, .32], [83, .57, .33]],
} as const;
export type PixelSound = keyof typeof tones;

export function usePixelSound(enabled: boolean) {
  const audio = useRef<AudioContext | null>(null);
  const last = useRef(-Infinity);
  useEffect(() => () => {
    void audio.current?.close().catch(() => {});
    audio.current = null;
  }, [enabled]);

  return useCallback((sound: PixelSound) => {
    if (!enabled || document.hidden || !window.AudioContext || performance.now() - last.current < 130) return;
    // Idle reactions must never initiate playback.
    if (sound === "snore" && audio.current?.state !== "running") return;
    try {
      const context = audio.current ??= new AudioContext();
      if (context.state === "suspended") void context.resume().catch(() => {});
      last.current = performance.now();
      for (const [hz, offset, length] of tones[sound]) {
        const wave = context.createOscillator();
        const gain = context.createGain();
        const start = context.currentTime + offset;
        wave.type = sound === "snore" ? "triangle" : "sine";
        wave.frequency.value = hz;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(.045, start + .012);
        gain.gain.exponentialRampToValueAtTime(.0001, start + length);
        wave.connect(gain).connect(context.destination);
        wave.start(start);
        wave.stop(start + length + .01);
      }
    } catch { /* Playback may be disabled by the browser. */ }
  }, [enabled]);
}
