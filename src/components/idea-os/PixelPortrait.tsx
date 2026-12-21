"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { withBase } from "@/lib/site";
import { Glyph } from "./icons";
import styles from "./PixelPortrait.module.css";

const atlas = withBase("/images/idea-os/pixel-classic.webp");
const poses = { wave: 0, wink: 2, fly: 3 } as const;
const poseOptions = ["wave", "wink", "fly"] as const;
const sides = ["left", "right"] as const;
type Pose = keyof typeof poses;
type Side = (typeof sides)[number];
type Issue = "photoError" | "pixelError" | "saveError";

const copy = {
  en: {
    title: "Photo with Pixel", back: "Back to play", preview: "Portrait preview with Pixel",
    empty: "Leave a little room for Pixel.", choose: "Add a photo", replace: "Change photo",
    pose: "Pose", wave: "Wave", wink: "Wink", fly: "Fly", side: "Side", left: "Left", right: "Right",
    save: "Save PNG", saving: "Saving…", loading: "Opening photo…", ready: "Photo ready",
    privacy: "Your photo stays on this device.",
    photoError: "Couldn’t open that photo. Try a JPEG, PNG, or WebP.",
    pixelError: "Pixel couldn’t get into the frame. Reopen the booth to try again.",
    saveError: "Couldn’t save the portrait. Please try again.",
  },
  ar: {
    title: "صورة مع بيكسل", back: "رجوع للعب", preview: "معاينة الصورة مع بيكسل",
    empty: "سيب حتّة لبيكسل في الصورة.", choose: "ضيف صورة", replace: "غيّر الصورة",
    pose: "الحركة", wave: "سلام", wink: "غمزة", fly: "طيران", side: "المكان", left: "شمال", right: "يمين",
    save: "احفظ PNG", saving: "جاري الحفظ…", loading: "بنفتح الصورة…", ready: "الصورة جاهزة",
    privacy: "صورتك بتفضل على جهازك.",
    photoError: "معرفناش نفتح الصورة. جرّب JPEG أو PNG أو WebP.",
    pixelError: "بيكسل معرفش يدخل الكادر. افتح التصوير تاني وحاول.",
    saveError: "معرفناش نحفظ الصورة. جرّب تاني.",
  },
} as const;

function drawPortrait(canvas: HTMLCanvasElement, photo: HTMLImageElement, sprite: HTMLImageElement, pose: Pose, side: Side) {
  const scale = Math.min(1, 2400 / Math.max(photo.naturalWidth, photo.naturalHeight));
  const width = Math.max(1, Math.round(photo.naturalWidth * scale));
  const height = Math.max(1, Math.round(photo.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) return false;

  canvas.width = width;
  canvas.height = height;
  context.imageSmoothingQuality = "high";
  context.drawImage(photo, 0, 0, width, height);

  const cellWidth = sprite.naturalWidth / 3;
  const cellHeight = sprite.naturalHeight / 3;
  const index = poses[pose];
  const size = Math.min(width, height) * 0.53;
  const inset = Math.min(width, height) * 0.015;
  const x = side === "left" ? inset : width - size - inset;
  context.drawImage(sprite, (index % 3) * cellWidth, Math.floor(index / 3) * cellHeight,
    cellWidth, cellHeight, x, height - size - inset, size, size);
  return true;
}

export function PixelPortrait({ lang, onBack }: { lang: "ar" | "en"; onBack: () => void }) {
  const t = copy[lang];
  const id = useId();
  const back = useRef<HTMLButtonElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photoRequest = useRef(0);
  const mounted = useRef(false);
  const [sprite, setSprite] = useState<HTMLImageElement>();
  const [spriteFailed, setSpriteFailed] = useState(false);
  const [photo, setPhoto] = useState<HTMLImageElement>();
  const [pose, setPose] = useState<Pose>("wave");
  const [side, setSide] = useState<Side>("right");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [issue, setIssue] = useState<Issue>();
  const ready = Boolean(photo && sprite);
  const error = spriteFailed ? "pixelError" : issue;
  const index = poses[pose];

  useEffect(() => {
    mounted.current = true;
    back.current?.focus({ preventScroll: true });
    const image = new Image();
    image.onload = () => setSprite(image);
    image.onerror = () => setSpriteFailed(true);
    image.src = atlas;
    return () => {
      mounted.current = false;
      photoRequest.current += 1;
      image.onload = null;
      image.onerror = null;
    };
  }, []);

  useEffect(() => {
    if (canvas.current && photo && sprite) drawPortrait(canvas.current, photo, sprite, pose, side);
  }, [photo, pose, side, sprite]);

  async function openPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    const request = ++photoRequest.current;
    setIssue(undefined);
    setLoading(true);
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (!image.naturalWidth || !image.naturalHeight) throw new Error("Empty image");
      if (request === photoRequest.current) setPhoto(image);
    } catch {
      if (request === photoRequest.current) setIssue("photoError");
    } finally {
      URL.revokeObjectURL(url);
      if (request === photoRequest.current) setLoading(false);
    }
  }

  async function savePortrait() {
    if (!canvas.current || !photo || !sprite) return;
    setSaving(true);
    setIssue(undefined);
    try {
      const output = canvas.current;
      if (!drawPortrait(output, photo, sprite, pose, side)) throw new Error("Canvas unavailable");
      const blob = await new Promise<Blob | null>((resolve) => output.toBlob(resolve, "image/png"));
      if (!mounted.current) return;
      if (!blob) throw new Error("PNG unavailable");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "photo-with-pixel.png";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      if (mounted.current) setIssue("saveError");
    } finally {
      if (mounted.current) setSaving(false);
    }
  }

  return (
    <section className={styles.panel} aria-labelledby={`${id}-title`} dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className={styles.heading}>
        <h2 id={`${id}-title`}>{t.title}</h2>
        <button type="button" className={styles.back} ref={back} onClick={onBack}><Glyph name="arrow" />{t.back}</button>
      </div>

      <div className={styles.preview} data-ready={ready}>
        {ready ? (
          <canvas className={styles.photo} ref={canvas} role="img" aria-label={t.preview} />
        ) : (
          <div className={styles.scene}>
            <span className={styles.empty}><Glyph name="profile" />{t.empty}</span>
            <span className={styles.sprite} aria-hidden="true" data-side={side} style={{
              backgroundImage: `url(${atlas})`,
              backgroundPosition: `${index % 3 * 50}% ${Math.floor(index / 3) * 50}%`,
            }} />
          </div>
        )}
      </div>

      <div className={styles.options}>
        <fieldset>
          <legend>{t.pose}</legend>
          <div className={styles.choices}>
            {poseOptions.map((option) => (
              <label key={option}>
                <input className={styles.hidden} type="radio" name={`${id}-pose`} checked={pose === option} onChange={() => setPose(option)} />
                <span>{t[option]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>{t.side}</legend>
          <div className={styles.choices} dir="ltr">
            {sides.map((option) => (
              <label key={option}>
                <input className={styles.hidden} type="radio" name={`${id}-side`} checked={side === option} onChange={() => setSide(option)} />
                <span>{t[option]}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <input type="file" accept="image/*" hidden ref={picker} onChange={openPhoto} />
      <div className={styles.actions}>
        <button type="button" className={photo ? undefined : styles.primary} onClick={() => picker.current?.click()}>
          <Glyph name="profile" />{photo ? t.replace : t.choose}
        </button>
        <button type="button" className={photo ? styles.primary : undefined} disabled={!ready || loading || saving} onClick={savePortrait}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" /></svg>
          {saving ? t.saving : t.save}
        </button>
      </div>

      <p className={styles.privacy}>{t.privacy}</p>
      <p className={styles.hidden} role="status">{loading ? t.loading : ready ? t.ready : ""}</p>
      {error && <p className={styles.error} role="alert">{t[error]}</p>}
    </section>
  );
}
