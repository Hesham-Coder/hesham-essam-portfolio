import { useEffect, useEffectEvent, useRef } from "react";
import type { PixelTrip } from "./PixelFlight";

type RoamOptions = {
  paused: boolean;
  /** Only Mischievous mode wanders. Otherwise he moves when there is something to show. */
  playful: boolean;
  trip?: PixelTrip;
  onTrip: (trip?: PixelTrip) => void;
};

function occupied() {
  return document.hidden
    || !!document.activeElement?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
    || !!document.querySelector('dialog[open], [aria-modal="true"]:not([hidden]), [data-window-heading] details[open]');
}

export function usePixelRoam({ paused, playful, trip, onTrip }: RoamOptions) {
  const turn = useRef(0);
  const begin = useEffectEvent(() => {
    if (paused || !playful || trip || occupied()) return;
    const legs = 3;
    onTrip({ kind: "roam", turn: turn.current, legs });
    turn.current += legs;
  });

  useEffect(() => {
    if (paused || !playful || (trip && trip.kind !== "roam")) return;
    let timer = 0;
    function sync() {
      if (occupied()) {
        clearTimeout(timer);
        timer = 0;
        if (trip?.kind === "roam") onTrip(undefined);
      } else if (!trip && !timer) {
        timer = window.setTimeout(() => {
          timer = 0;
          begin();
        }, 950);
      }
    }

    const listeners = new AbortController();
    const options = { capture: true, signal: listeners.signal };
    document.addEventListener("focusin", sync, options);
    document.addEventListener("focusout", () => queueMicrotask(() => {
      if (!listeners.signal.aborted) sync();
    }), options);
    document.addEventListener("toggle", sync, options);
    document.addEventListener("visibilitychange", sync, options);
    sync();
    return () => {
      clearTimeout(timer);
      listeners.abort();
    };
  }, [paused, playful, trip, onTrip]);
}
