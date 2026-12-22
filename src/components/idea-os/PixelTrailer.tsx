import { useId, useLayoutEffect, useRef, useState } from "react";
import { withBase } from "@/lib/site";
import type { Language } from "./copy";
import { Glyph } from "./icons";
import styles from "./PixelTrailer.module.css";

function play(video: HTMLVideoElement) {
  if (!document.hidden) {
    void video.play().catch(() => { /* The native Play control stays available. */ });
  }
}

export default function PixelTrailer({ lang, trigger, onClose, onContact }: {
  lang: Language;
  trigger: HTMLButtonElement;
  onClose: () => void;
  onContact: () => void;
}) {
  const ar = lang === "ar";
  const title = ar ? "العرض التشويقي" : "Portfolio teaser";
  const titleId = useId();
  const media = withBase(`/media/pixel-teaser-${lang}`);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);

  useLayoutEffect(() => {
    const panel = dialog.current!;
    const video = player.current!;
    panel.showModal();
    closeButton.current?.focus({ preventScroll: true });
    play(video);

    function pauseWhenHidden() {
      if (document.hidden) video.pause();
    }
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      document.removeEventListener("visibilitychange", pauseWhenHidden);
      video.pause();
      if (panel.open) panel.close();
    };
  }, []);

  function close(contact = false) {
    player.current?.pause();
    dialog.current?.close();
    if (contact) onContact();
    else {
      trigger.focus({ preventScroll: true });
      onClose();
    }
  }

  function replay() {
    const video = player.current;
    if (!video) return;
    video.currentTime = 0;
    video.focus({ preventScroll: true });
    play(video);
  }

  return (
    <dialog ref={dialog} className={styles.dialog} data-pixel-trailer aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); close(); }}>
      <header className={styles.header}>
        <h2 id={titleId}>{title}</h2>
        <button ref={closeButton} type="button" className={styles.close} onClick={() => close()}
          aria-label={ar ? "إغلاق العرض التشويقي" : "Close teaser"}>
          <Glyph name="close" />
        </button>
      </header>
      <video ref={player} className={styles.video} aria-label={title} dir="ltr" tabIndex={0}
        controls playsInline preload="none" src={`${media}.mp4`} poster={`${media}.jpg`}
        onEnded={() => setEnded(true)} onError={() => setFailed(true)}
        onPlay={(event) => {
          if (document.hidden) event.currentTarget.pause();
          else setEnded(false);
        }}>
        <track kind="captions" srcLang={lang} label={ar ? "العربية" : "English"} src={`${media}.vtt`} default />
      </video>
      <p className={failed ? styles.error : styles.status} role="status">
        {failed ? (ar ? "تعذّر تشغيل الفيديو." : "The teaser couldn’t be played.") : ended && (
          ar ? "انتهى العرض. يمكنك إعادته أو التواصل مع هشام." : "Teaser finished. You can replay it or contact Hesham."
        )}
      </p>
      {ended && <footer className={styles.footer}>
        <p>{ar ? "عندك مشروع في بالك؟" : "Have a project in mind?"}</p>
        <div className={styles.actions}>
          <button className={styles.replay} type="button" onClick={replay}>{ar ? "إعادة العرض" : "Replay"}</button>
          <button className={styles.contact} type="button" onClick={() => close(true)}>
            {ar ? "تواصل مع هشام" : "Contact Hesham"} <Glyph name="arrow" />
          </button>
        </div>
      </footer>}
    </dialog>
  );
}
