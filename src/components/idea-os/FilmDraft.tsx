"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { withBase } from "@/lib/site";
import { PixelCharacter } from "./PixelCharacter";
import { bookingCardOpacityAt, FilmDraftWorld, paintFilmDraftWorld } from "./FilmDraftWorld";
import { choreographyEase, filmActionAt, filmContacts, filmFacingAt, filmGrip, filmPaperGripAt } from "./film-choreography";
import { filmStageAt } from "./film-draft-camera";
import { FILM_DURATION, filmDraftBeats, filmDraftKeyframes, filmMouthAt } from "./film-draft-script";
import { Glyph } from "./icons";
import { paintMouth } from "./pixel-mouth-motion";
import { stillMarks } from "./speech-marks";
import { WindowFrame, type WindowEntry } from "./WindowFrame";
import os from "./Desktop.module.css";
import styles from "./FilmDraft.module.css";

const spriteWidth = 240;
const reactionDuration = .46;
const secondsPerDisplayStep = 0.05;
const draftWindow: WindowEntry = { id: "film-draft", placement: "max", minimized: false, offset: 0 };
const keepWindowFixed = () => {};

type Playback = "ready" | "playing" | "paused" | "ended";

const playbackLabel: Record<Playback, string> = {
  ready: "شغّل الفيلم",
  playing: "وقّف مؤقتًا",
  paused: "كمّل الفيلم",
  ended: "شغّل تاني",
};

function frameAt(seconds: number) {
  const nextIndex = filmDraftKeyframes.findIndex((keyframe) => keyframe.at > seconds);
  const endIndex = nextIndex < 0 ? filmDraftKeyframes.length - 1 : nextIndex;
  const start = filmDraftKeyframes[Math.max(0, endIndex - 1)];
  const end = filmDraftKeyframes[endIndex];
  const progress = end.at === start.at ? 0 : Math.min(1, Math.max(0, (seconds - start.at) / (end.at - start.at)));
  const eased = progress * progress * (3 - 2 * progress);
  const interpolate = (from: number, to: number) => from + (to - from) * eased;
  const card = [interpolate(start.card[0], end.card[0]), interpolate(start.card[1], end.card[1]), interpolate(start.card[2], end.card[2]), interpolate(start.card[3], end.card[3])] as const;
  const transit = choreographyEase((seconds - filmContacts.send) / (filmContacts.receive - filmContacts.send));
  const sending = seconds >= filmContacts.send && seconds < filmContacts.receive + .35;
  const drawerRest = seconds >= filmContacts.drawerArrival && seconds < filmContacts.liftPaper;
  return {
    pixel: [interpolate(start.pixel[0], end.pixel[0]), interpolate(start.pixel[1], end.pixel[1]), interpolate(start.pixel[2], end.pixel[2])] as const,
    card: sending ? [552 - transit * 22, 612 - 160 * Math.sin(Math.PI * transit) - 35 * transit, .33 - .05 * transit, -8 + 8 * transit] as const
      : drawerRest ? [726, 625, .51, 3] as const : card,
    digital: choreographyEase((seconds - filmContacts.digitize) / (32.15 - filmContacts.digitize)),
    pulse: choreographyEase((seconds - filmContacts.digitize) / .9) * (1 - choreographyEase((seconds - 32.15) / 2.5)),
  };
}

function reactionAt(seconds: number, start: number) {
  const elapsed = seconds - start;
  return elapsed >= 0 && elapsed < reactionDuration ? Math.sin(elapsed * Math.PI / reactionDuration) : 0;
}

function FilmPlayer() {
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const camera = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const actor = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const cardHit = useRef<HTMLButtonElement>(null);
  const digital = useRef<HTMLDivElement>(null);
  const pulse = useRef<HTMLDivElement>(null);
  const seekBar = useRef<HTMLInputElement>(null);
  const liveCaption = useRef<HTMLParagraphElement>(null);
  const time = useRef(0);
  const origin = useRef(0);
  const currentBeat = useRef(0);
  const currentPose = useRef(filmDraftBeats[0].pose);
  const currentSpeaking = useRef(false);
  const currentFarewell = useRef(false);
  const currentSample = useRef(-1);
  const bounds = useRef({ width: 0, height: 0 });
  const reduced = useRef(false);
  const muted = useRef(false);
  const reactions = useRef({ pixel: -1, card: -1 });
  const lastDrawing = useRef({ seconds: -1, width: 0, height: 0, reduced: false });
  const [beatIndex, setBeatIndex] = useState(0);
  const [pose, setPose] = useState(filmDraftBeats[0].pose);
  const [speaking, setSpeaking] = useState(false);
  const [farewell, setFarewell] = useState(false);
  const [isMuted, setMuted] = useState(false);
  const [playback, setPlayback] = useState<Playback>("ready");
  const playing = playback === "playing";

  const paint = useCallback((seconds: number, animateSpeech = false) => {
    time.current = seconds;
    const nextBeat = filmDraftBeats.findIndex((beat) => beat.at > seconds);
    const index = (nextBeat === -1 ? filmDraftBeats.length : nextBeat) - 1;
    if (index >= 0 && index !== currentBeat.current) {
      currentBeat.current = index;
      setBeatIndex(index);
    }
    const beat = filmDraftBeats[currentBeat.current];
    if (animateSpeech && liveCaption.current && liveCaption.current.textContent !== beat.dialogue) {
      liveCaption.current.textContent = beat.dialogue;
    }
    const { width, height } = bounds.current;
    const beatEnd = filmDraftBeats[currentBeat.current + 1]?.at ?? FILM_DURATION;
    const drawingTime = reduced.current ? beat.stillAt ?? (beat.at + beatEnd) / 2 : seconds;
    const action = filmActionAt(drawingTime, width / height < 1.2);
    const nextPose = action.pose;
    const showFarewell = seconds >= filmContacts.farewell;
    if (showFarewell !== currentFarewell.current) {
      currentFarewell.current = showFarewell;
      setFarewell(showFarewell);
    }
    if (nextPose !== currentPose.current) {
      currentPose.current = nextPose;
      setPose(nextPose);
    }
    const mouth = animateSpeech && !reduced.current && !muted.current && stillMarks[nextPose] ? filmMouthAt(seconds) : undefined;
    const hasMouth = mouth !== undefined;
    if (hasMouth !== currentSpeaking.current) {
      currentSpeaking.current = hasMouth;
      setSpeaking(hasMouth);
    }
    if (actor.current) {
      paintMouth(actor.current, mouth);
      const waveTime = seconds - filmContacts.farewell;
      actor.current.toggleAttribute("data-film-wave-wink", !reduced.current && nextPose === "wave" && waveTime >= 0.25 && waveTime < 1.1 && Math.floor(waveTime * 4) % 2 === 1);
    }

    const displaySample = Math.floor(seconds / secondsPerDisplayStep + 0.000001);
    if (currentSample.current !== displaySample) {
      currentSample.current = displaySample;
      const displayed = (displaySample * secondsPerDisplayStep).toFixed(2);
      root.current?.setAttribute("data-film-seconds", displayed);
      if (seekBar.current) seekBar.current.value = displayed;
    }

    if (width === 0 || height === 0) return;
    const previous = lastDrawing.current;
    if (previous.seconds === drawingTime && previous.width === width && previous.height === height && previous.reduced === reduced.current) return;
    lastDrawing.current = { seconds: drawingTime, width, height, reduced: reduced.current };

    const frame = frameAt(drawingTime);
    const cardOpacity = bookingCardOpacityAt(drawingTime);
    const paperAction = action.event?.name === "catchPaper" || action.event?.name === "liftPaper";
    const facing = filmFacingAt(drawingTime, frame.pixel[0], frame.card[0], paperAction ? "left" : action.event?.side);
    const grip = filmGrip(nextPose, facing);
    const [authoredCardX, authoredCardY, authoredCardScale, cardAngle] = frame.card;
    const angle = cardAngle * Math.PI / 180;
    const edgeX = Math.cos(angle) * 116 * facing - Math.sin(angle) * 26;
    const edgeY = Math.sin(angle) * 116 * facing + Math.cos(angle) * 26;
    const cardContact = [authoredCardX - edgeX * authoredCardScale, authoredCardY - edgeY * authoredCardScale] as const;
    const target = paperAction ? cardContact : action.target;
    const contact = target ? { target, grip: filmGrip(action.event?.pose ?? nextPose, facing), weight: action.weight } : undefined;
    const { focusX, focusY, viewWidth, scale, x, y, portrait, actorX, actorY, actorWidth } = filmStageAt(drawingTime, width, height, frame.pixel, frame.card, cardOpacity, contact);
    const pixelReaction = !reduced.current ? reactionAt(seconds, reactions.current.pixel) : 0;
    const cardReaction = !reduced.current ? reactionAt(seconds, reactions.current.card) : 0;
    const displayedActorWidth = actorWidth * (1 - pixelReaction * .09);
    const handX = actorX + (grip[0] - .5) * displayedActorWidth;
    const handY = actorY + (grip[1] - .5) * displayedActorWidth * 201 / 240;
    const holding = filmPaperGripAt(drawingTime);
    const halfCardX = Math.abs(Math.cos(angle)) * 117 + Math.abs(Math.sin(angle)) * 73;
    const halfCardY = Math.abs(Math.sin(angle)) * 117 + Math.abs(Math.cos(angle)) * 73;
    const gripScale = Math.min(
      authoredCardScale,
      (handX - 7) / scale / Math.max(1, halfCardX - edgeX),
      (width - handX - 7) / scale / Math.max(1, halfCardX + edgeX),
      (handY - 7) / scale / Math.max(1, halfCardY - edgeY),
      (height - handY - 7) / scale / Math.max(1, halfCardY + edgeY),
    );
    const cardScale = Math.max(.12, authoredCardScale + holding * (gripScale - authoredCardScale));
    const projectedCardWidth = halfCardX * cardScale * scale;
    const projectedCardHeight = halfCardY * cardScale * scale;
    const freeCardX = authoredCardX + holding * ((handX - x) / scale + edgeX * cardScale * (1 - cardReaction * .11) - authoredCardX);
    const freeCardY = authoredCardY + holding * ((handY - y) / scale + edgeY * cardScale * (1 - cardReaction * .11) - authoredCardY);
    const cardX = (Math.max(projectedCardWidth, Math.min(width - projectedCardWidth, x + freeCardX * scale)) - x) / scale;
    const cardY = (Math.max(projectedCardHeight, Math.min(height - projectedCardHeight, y + freeCardY * scale)) - y) / scale;

    if (root.current) {
      const marker = root.current.dataset;
      if (action.event) {
        marker.filmContact = action.event.name;
        marker.filmContactTime = String(action.event.at);
        marker.filmContactX = String(target ? x + target[0] * scale : handX);
        marker.filmContactY = String(target ? y + target[1] * scale : handY);
        marker.filmHandX = String(handX);
        marker.filmHandY = String(handY);
      } else {
        delete marker.filmContact;
        delete marker.filmContactTime;
        delete marker.filmContactX;
        delete marker.filmContactY;
        delete marker.filmHandX;
        delete marker.filmHandY;
      }
    }

    if (camera.current) {
      camera.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
      camera.current.dataset.filmFocusX = String(focusX);
      camera.current.dataset.filmFocusY = String(focusY);
      camera.current.dataset.filmViewWidth = String(viewWidth);
      camera.current.dataset.filmScale = String(scale);
      camera.current.dataset.filmCameraProfile = portrait ? "portrait" : "desktop";
      camera.current.dataset.filmDrawingSeconds = String(drawingTime);
    }
    if (actor.current) {
      actor.current.style.transform = `translate3d(${actorX}px, ${actorY}px, 0) scale(${displayedActorWidth / spriteWidth}) translate(-50%, -50%)`;
      actor.current.dataset.filmFacing = String(facing);
      actor.current.dataset.filmCel = String(reduced.current ? 0 : Math.floor(drawingTime * 10) % 12);
      actor.current.toggleAttribute("data-film-reacting", pixelReaction > 0);
    }
    if (card.current) {
      card.current.style.transform = `translate3d(${cardX}px, ${cardY}px, 0) rotate(${cardAngle}deg) scale(${cardScale * (1 - cardReaction * .11)}) translate(-50%, -50%)`;
      card.current.dataset.filmLegible = String(scale * cardScale >= 0.58);
      card.current.toggleAttribute("data-film-reacting", cardReaction > 0);
    }
    if (cardHit.current) {
      const cardCenterX = x + cardX * scale;
      const cardCenterY = y + cardY * scale;
      cardHit.current.style.transform = `translate3d(${cardCenterX}px, ${cardCenterY}px, 0) rotate(${cardAngle}deg) scale(${cardScale * scale * (1 - cardReaction * .11)}) translate(-50%, -50%)`;
      cardHit.current.hidden = cardOpacity <= .2 || cardCenterX < 0 || cardCenterX > width || cardCenterY < 0 || cardCenterY > height;
      cardHit.current.toggleAttribute("data-film-reacting", cardReaction > 0);
    }
    if (world.current) paintFilmDraftWorld(world.current, drawingTime, portrait, reduced.current, scale, width / height > 3);
    if (digital.current) digital.current.style.opacity = String(frame.digital);
    if (pulse.current) {
      pulse.current.style.opacity = String(frame.pulse);
      pulse.current.style.transform = `scale(${0.55 + frame.pulse * 0.45})`;
    }
  }, []);

  useLayoutEffect(() => {
    const stage = viewport.current;
    if (!stage) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => {
      reduced.current = motion.matches;
      root.current?.setAttribute("data-film-reduced", String(motion.matches));
      paint(time.current);
    };
    bounds.current = { width: stage.clientWidth, height: stage.clientHeight };
    updateMotion();
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      bounds.current = { width, height };
      paint(time.current);
    });
    observer.observe(stage);
    motion.addEventListener("change", updateMotion);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", updateMotion);
    };
  }, [paint]);

  useLayoutEffect(() => {
    if (!playing) {
      paint(time.current);
      return;
    }
    origin.current = performance.now() - time.current * 1000;

    function tick(now: number) {
      const seconds = Math.max(0, Math.min((now - origin.current) / 1000, FILM_DURATION));
      paint(seconds, seconds < FILM_DURATION);
      if (seconds === FILM_DURATION) {
        setPlayback("ended");
        return;
      }
      request = requestAnimationFrame(tick);
    }

    let request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [paint, playing]);

  function replay() {
    if (liveCaption.current) liveCaption.current.textContent = "";
    reactions.current = { pixel: -1, card: -1 };
    paint(0);
    origin.current = performance.now();
    setPlayback("playing");
  }

  function togglePlayback() {
    if (playback === "ended") replay();
    else setPlayback(playing ? "paused" : "playing");
  }

  function seek(seconds: number) {
    reactions.current = { pixel: -1, card: -1 };
    paint(seconds);
    setPlayback(seconds === FILM_DURATION ? "ended" : "paused");
  }

  function reactTo(target: keyof typeof reactions.current) {
    if (playing && !reduced.current) reactions.current[target] = time.current;
  }

  function toggleMute() {
    muted.current = !muted.current;
    setMuted(muted.current);
    paint(time.current, playing);
  }

  const beat = filmDraftBeats[beatIndex];
  const ended = playback === "ended";

  return (
    <div ref={root} className={styles.player} data-film-draft data-film-playing={playing} data-film-muted={isMuted}>
      <div ref={viewport} className={styles.viewport} data-film-viewport>
        <div ref={camera} className={styles.camera} data-film-camera>
          <FilmDraftWorld worldRef={world} cardRef={card} digitalRef={digital} pulseRef={pulse} />
        </div>
        <button type="button" ref={cardHit} className={styles.cardHit} aria-label="حرّك بطاقة الحجز" data-film-card-hit hidden
          onClick={() => reactTo("card")} />
        <button type="button" ref={actor} className={styles.actor} aria-label="حرّك بيكسل" data-film-pixel data-film-pixel-hit data-film-speaking={speaking}
          onClick={() => reactTo("pixel")}>
          <PixelCharacter size="roam" pose={pose} speech={speaking} />
        </button>
      </div>
      <div className={styles.captionBox}>
        <p key={beat.at} className={styles.caption} data-film-caption hidden={farewell}>{beat.dialogue}</p>
        <p ref={liveCaption} className={styles.liveCaption} aria-live="polite" aria-atomic="true" />
        <p className={styles.exampleNote} hidden={beat.at < 29 || beat.at >= 57 || farewell}>مثال توضيحي</p>
        {farewell && <div className={styles.actions} data-film-actions>
          <a href={withBase("/ar/#contact")}><Glyph name="contact" /> كلّم هشام</a>
          <a href={withBase("/ar/#work")}><Glyph name="work" /> اتفرج على الأعمال</a>
        </div>}
      </div>
      <div className={styles.controls} aria-label="التحكم في الفيلم">
        <button className={styles.primary} type="button" onClick={togglePlayback} data-film-play>{playbackLabel[playback]}</button>
        <button className={styles.replay} type="button" onClick={replay} data-film-replay disabled={playback === "ready"}>من الأول</button>
        <button type="button" onClick={() => seek(FILM_DURATION)} data-film-skip disabled={ended}>تخطّي</button>
        <button type="button" onClick={toggleMute} data-film-mute aria-label="كتم الصوت" aria-pressed={isMuted}
          title="المعاينة صامتة. زر الكتم بيوقّف حركة الفم.">كتم</button>
        <input ref={seekBar} type="range" min="0" max={FILM_DURATION} step={secondsPerDisplayStep} defaultValue="0" dir="ltr" data-film-seek
          aria-label="موضع التشغيل بالثواني" onChange={(event) => seek(event.currentTarget.valueAsNumber)} />
      </div>
    </div>
  );
}

export default function FilmDraft() {
  const stage = useRef<HTMLDivElement>(null);

  function closeDraft() {
    const url = new URL(window.location.href);
    url.searchParams.delete("film");
    window.location.replace(url.href);
  }

  return (
    <main className={`${os.shell} ${styles.shell}`} dir="rtl" lang="ar" data-film-shell>
      <header className={os.topBar}>
        <span className={os.brand}>
          <span className={os.brandMark}><Glyph name="logo" /></span>
          <strong lang="en" dir="ltr">IDEA<span> OS</span></strong>
        </span>
      </header>
      <div className={os.workspace}>
        <div ref={stage} className={styles.windowStage}>
          <WindowFrame lang="ar" entry={draftWindow} index={0} title="فيلم بيكسل" icon="spark"
            size={{ width: 1280, height: 660 }} active stage={stage} onFocus={keepWindowFixed}
            onLayout={keepWindowFixed} onMinimize={keepWindowFixed} onClose={closeDraft}>
            <FilmPlayer />
          </WindowFrame>
        </div>
      </div>
    </main>
  );
}
