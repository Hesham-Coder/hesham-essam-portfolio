import cues from "./pixel-viseme-cues.json";

export type MouthShape = "closed" | "bilabial" | "bite" | "open" | "spread" | "round" | "half";
type MouthCue = readonly [milliseconds: number, shape: MouthShape];
export type MouthFrame = { shape: MouthShape; to: MouthShape; blend: number };
export type VoiceFrame = { clip: string; seconds: number; level: number; accent: number; pointAt?: number };

// The offline generator writes these pairs as JSON arrays. TypeScript widens them when importing JSON.
const tracks = cues as unknown as Record<string, readonly MouthCue[] | undefined>;

export function sampleMouth(clip: string, seconds: number): MouthFrame | undefined {
  const track = tracks[clip];
  const at = seconds * 1000;
  if (!track?.length || !Number.isFinite(at) || at < track[0][0]) return;

  let lo = 0;
  let hi = track.length;
  while (hi - lo > 1) {
    const middle = (lo + hi) >>> 1;
    if (track[middle][0] <= at) lo = middle;
    else hi = middle;
  }

  const [start, shape] = track[lo];
  const next = track[hi];
  if (!next) return { shape, to: shape, blend: 0 };

  const [target, to] = next;
  // Get to the new shape on the audio boundary and keep at least half of
  // each cue at its full shape, including the short consonant closures.
  const travel = Math.min(to === "closed" ? 32 : 44, (target - start) / 2);
  const progress = Math.max(0, 1 - (target - at) / travel);
  return { shape, to, blend: progress * progress * (3 - 2 * progress) };
}

export function playingVoiceTime(audio: HTMLAudioElement) {
  if (!audio.paused && !audio.ended && !audio.seeking && !audio.muted && audio.volume > 0 &&
    audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) return audio.currentTime;
}

// Interpolate between the voice levels measured every 40 ms for body emphasis.
export function voiceEnvelopeLevel(levels: string, at: number) {
  const index = Math.floor(at);
  const now = parseInt(levels[index] ?? "0", 16) / 15;
  const next = parseInt(levels[index + 1] ?? "0", 16) / 15;
  return now + (next - now) * (at - index);
}
