import { useEffect, useEffectEvent, useRef } from "react";
import { withBase } from "@/lib/site";
import { film530At, gates530 } from "./timeline";

type Heard = { answered: boolean; watched: boolean };
type Clip = { file: string; at: number; when?: (heard: Heard) => boolean };

// Where each recording starts on the film clock. Nothing after the first gate delays the start of the film.
const clips: readonly Clip[] = [
  { file: "1", at: 0 },
  { file: "2", at: gates530[0].at },
  { file: "answered", at: film530At("08b", 16), when: ({ answered }) => answered },
  { file: "unanswered", at: film530At("08b", 16), when: ({ answered }) => !answered },
  { file: "promise", at: film530At("14", 79.5), when: ({ watched }) => watched },
];
const files = [...clips.map(({ file }) => file), "write"];
/** Two short rings and a rest: the phone goes on like this until somebody picks it up. */
const cadence = 1.5;

type Playing = { gain: GainNode; sources: AudioBufferSourceNode[]; from: number; since: number; heard: Heard };

/** Plays the film's sound at the second the film itself is showing. Without sound the film is unchanged. */
export function useFilmSound({ seconds, moving, ringing, muted, answered, watched, given }: Heard & {
  seconds: number; moving: boolean; ringing: boolean; muted: boolean; /** Opened by the press that led here. */ given?: AudioContext;
}) {
  const audio = useRef<AudioContext>(null);
  const buffers = useRef(new Map<string, AudioBuffer>());
  const first = useRef<Promise<void>>(null);
  const playing = useRef<Playing>(null);

  function add({ file, at, when }: Clip) {
    const context = audio.current, now = playing.current, buffer = buffers.current.get(file);
    if (!context || !now || !buffer || (when && !when(now.heard))) return;
    const position = now.from + context.currentTime - now.since;
    if (position >= at + buffer.duration) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(now.gain);
    source.start(context.currentTime + Math.max(0, at - position), Math.max(0, position - at));
    now.sources.push(source);
  }

  function stop() {
    const context = audio.current, now = playing.current;
    playing.current = null;
    if (!context || !now) return;
    now.gain.gain.setTargetAtTime(0, context.currentTime, .03);
    for (const source of now.sources) source.stop(context.currentTime + .15);
  }

  const begin = useEffectEvent(() => {
    const context = audio.current;
    if (!context) return;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, context.currentTime);
    gain.gain.linearRampToValueAtTime(1, context.currentTime + .015);
    gain.connect(context.destination);
    playing.current = { gain, sources: [], from: seconds, since: context.currentTime, heard: { answered, watched } };
    if (!ringing) return clips.forEach(add);
    const ring = buffers.current.get("1");
    if (!ring) return;
    const source = context.createBufferSource();
    source.buffer = ring;
    source.loop = true;
    source.loopEnd = gates530[0].at;
    source.loopStart = source.loopEnd - cadence;
    source.connect(gain);
    source.start(0, source.loopStart);
    playing.current.sources.push(source);
  });

  useEffect(() => {
    if (muted || !(moving || ringing)) return;
    begin();
    return stop;
  }, [muted, moving, ringing, answered, watched]);

  // A slow frame, a jump or a replay moves the picture. The sound goes to where the picture is.
  useEffect(() => {
    const context = audio.current, now = playing.current;
    if (!moving || !now || context?.state !== "running") return;
    if (Math.abs(now.from + context.currentTime - now.since - seconds) < .09) return;
    stop();
    begin();
  }, [seconds, moving]);

  useEffect(() => {
    // The picture stands still in a hidden tab, so the sound does too.
    const follow = () => void (document.hidden ? audio.current?.suspend() : audio.current?.resume())?.catch(() => undefined);
    document.addEventListener("visibilitychange", follow);
    return () => {
      document.removeEventListener("visibilitychange", follow);
      void audio.current?.close().catch(() => undefined);
      audio.current = null;
    };
  }, []);

  return {
    /** Call from a press: browsers allow sound only then. Settles when the opening can be heard, or soon after without it. */
    load() {
      if (!window.AudioContext) return Promise.resolve();
      const context = audio.current ??= given && given.state !== "closed" ? given : new AudioContext();
      if (context.state === "suspended") void context.resume().catch(() => undefined);
      first.current ??= (async () => {
        const fetched = files.map(async (file) => {
          const response = await fetch(withBase(`/media/film530/${file}.mp3`));
          if (!response.ok) throw new Error(`${response.status}`);
          buffers.current.set(file, await context.decodeAudioData(await response.arrayBuffer()));
          clips.filter((clip) => clip.file === file).forEach(add);
        });
        for (const each of fetched) each.catch(() => undefined);
        await Promise.race([fetched[0].catch(() => undefined), new Promise((resolve) => setTimeout(resolve, 1500))]);
      })();
      return first.current;
    },
    /** The pencil, when the viewer's own answer is written on the paper. */
    write() {
      const context = audio.current, buffer = buffers.current.get("write");
      if (muted || !context || !buffer) return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.start();
    },
  };
}
