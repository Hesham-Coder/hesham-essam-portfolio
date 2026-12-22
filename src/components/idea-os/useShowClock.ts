import { useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { actAt, holds, showLength, type Hold } from "./show-script";

// The drawing loop reads time every frame. The desktop and captions only need
// a new render on a new film frame or a cut to another window.
export function useShowClock(sound: boolean, stopped: boolean, onCut: (index: number) => void, onHold: (id: Hold) => void, onEnd: () => void, start = 0) {
  const audio = useRef<HTMLAudioElement>(null);
  const time = useRef(start);
  const origin = useRef(0);
  const [seconds, setSeconds] = useState(start);
  const [audible, setAudible] = useState(sound);
  const [waiting, setWaiting] = useState(sound);
  const cut = useEffectEvent(onCut);
  const wait = useEffectEvent(onHold);
  const finish = useEffectEvent(onEnd);

  useLayoutEffect(() => {
    const player = audio.current;
    if (!player || stopped) return;
    let disposed = false;
    let frame = 0;
    let tick = -1;
    let timeout: number | undefined;
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    const silent = () => {
      if (disposed) return;
      setAudible(false);
      setWaiting(false);
    };
    const pending = () => {
      setWaiting(true);
      window.clearTimeout(timeout);
      timeout = window.setTimeout(silent, 8000);
    };
    const ready = () => {
      if (player.seeking || player.readyState < 2) return;
      window.clearTimeout(timeout);
      setWaiting(false);
    };
    if (audible) {
      // Seek once on launch/unmute, never chase the animation by skipping audio.
      // Some browsers discard seeks before the file's metadata is available.
      const align = () => {
        if (Math.abs(player.currentTime - time.current) > .016) player.currentTime = time.current;
      };
      if (player.readyState) align();
      else player.addEventListener("loadedmetadata", align, options);
      player.addEventListener("waiting", pending, options);
      player.addEventListener("seeking", pending, options);
      player.addEventListener("playing", ready, options);
      player.addEventListener("seeked", ready, options);
      player.addEventListener("error", silent, options);
      timeout = window.setTimeout(silent, 8000);
      player.play().then(() => { if (!disposed) ready(); }, silent);
    } else {
      // Browsers may refuse audible autoplay. Continue with the same animation
      // and captions, counting only foreground time until the visitor opts in.
      origin.current = performance.now() - time.current * 1000;
    }

    function update(now: number) {
      const clock = audible
        ? player!.ended ? showLength : player!.seeking || player!.readyState < 2 ? time.current : player!.currentTime
        : (now - origin.current) / 1000;
      const hold = holds.find(({ at }) => at > time.current && clock >= at);
      const current = hold?.at ?? clock;
      const before = actAt(time.current);
      if (current >= showLength - .001) { finish(); return; }
      // A frame already queued before a seek must not undo the new position.
      time.current = Math.max(time.current, current);
      const after = actAt(time.current);
      if (before !== after) cut(after);
      if (hold) {
        setSeconds(hold.at);
        wait(hold.id);
        return;
      }
      const sample = Math.floor(time.current * 25);
      if (sample !== tick || before !== after) {
        tick = sample;
        setSeconds(time.current);
      }
      frame = requestAnimationFrame(update);
    }
    frame = requestAnimationFrame(update);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
      listeners.abort();
      if (audible) player.pause();
    };
  }, [audible, stopped]);

  function seek(to: number) {
    time.current = to;
    setSeconds(to);
    origin.current = performance.now() - to * 1000;
    const player = audio.current;
    if (audible && player?.readyState) player.currentTime = to;
  }

  function toggleSound() {
    setWaiting(!audible);
    setAudible(!audible);
  }

  return { audio, time, seconds, seek, audible, toggleSound, buffering: audible && waiting };
}
