export type ProjectPreviewOrigin = {
  src: string;
  frame: DOMRect;
  visible: DOMRect;
};

function visiblePreview(element: HTMLElement, frame: DOMRect) {
  const bounds = element.closest("[data-window-body]")?.getBoundingClientRect();
  const left = Math.max(frame.left, bounds?.left ?? 0, 0);
  const top = Math.max(frame.top, bounds?.top ?? 0, 0);
  const right = Math.min(frame.right, bounds?.right ?? window.innerWidth, window.innerWidth);
  const bottom = Math.min(frame.bottom, bounds?.bottom ?? window.innerHeight, window.innerHeight);
  return new DOMRect(left, top, Math.max(0, right - left), Math.max(0, bottom - top));
}

export function captureProjectPreview(image: HTMLImageElement): ProjectPreviewOrigin | undefined {
  if (!image.complete || !image.naturalWidth || !image.currentSrc) return;
  const frame = image.getBoundingClientRect();
  const visible = visiblePreview(image, frame);
  if (visible.width < 48 || visible.height < 32) return;
  return { src: image.currentSrc, frame, visible };
}

function clipInsets(frame: DOMRect, visible: DOMRect, width: number, height: number, scale: number) {
  return [
    (visible.top - frame.top) / scale,
    width - (visible.right - frame.left) / scale,
    height - (visible.bottom - frame.top) / scale,
    (visible.left - frame.left) / scale,
  ].map((inset) => Math.max(0, inset));
}

export function animateProjectPreview(origin: ProjectPreviewOrigin, target: HTMLImageElement) {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (preference.matches || !target.animate || target.closest('[data-motion="essential"]')) return;

  const destination = target.getBoundingClientRect();
  const visible = visiblePreview(target, destination);
  if (visible.width < 48 || visible.height < 32) return;

  const scale = origin.frame.width / destination.width;
  const width = destination.width;
  const height = Math.max(destination.height, origin.frame.height / scale);
  const x = origin.frame.left - destination.left;
  const y = origin.frame.top - destination.top;
  const startClip = clipInsets(origin.frame, origin.visible, width, height, scale);
  const endClip = clipInsets(destination, visible, width, height, 1);

  const clone = new Image();
  clone.src = origin.src;
  clone.alt = "";
  clone.setAttribute("aria-hidden", "true");
  clone.dataset.projectPreviewFlight = "";
  Object.assign(clone.style, {
    position: "fixed",
    left: `${destination.left}px`,
    top: `${destination.top}px`,
    width: `${width}px`,
    height: `${height}px`,
    maxWidth: "none",
    objectFit: "cover",
    objectPosition: "top center",
    transformOrigin: "top left",
    pointerEvents: "none",
    zIndex: "1000",
  });

  const frame = (progress: number, offset: number): Keyframe => ({
    offset,
    transform: `translate(${x * (1 - progress)}px, ${y * (1 - progress)}px) scale(${scale + (1 - scale) * progress})`,
    clipPath: `inset(${startClip.map((start, index) => `${start + (endClip[index] - start) * progress}px`).join(" ")})`,
  });

  document.body.append(clone);
  target.dataset.previewInFlight = "";
  const animation = clone.animate([frame(0, 0), frame(0.65, 0.48), frame(1, 1)], {
    duration: window.innerWidth <= 820 ? 290 : 370,
    easing: "cubic-bezier(0.22, 0.7, 0.25, 1)",
    fill: "both",
  });

  const listeners = new AbortController();
  function finish() {
    listeners.abort();
    animation.cancel();
    clone.remove();
    delete target.dataset.previewInFlight;
  }

  const options = { capture: true, signal: listeners.signal };
  window.addEventListener("resize", finish, options);
  window.addEventListener("scroll", finish, options);
  window.addEventListener("pointerdown", finish, options);
  window.addEventListener("keydown", finish, options);
  preference.addEventListener("change", finish, options);
  animation.addEventListener("finish", finish, { once: true });
  return finish;
}
