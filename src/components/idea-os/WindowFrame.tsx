"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";
import { Glyph, type IconName } from "./icons";
import { copy, type Language } from "./copy";
import styles from "./Desktop.module.css";

type Bounds = { width: number; height: number };
export type Rect = Bounds & { x: number; y: number };
export type Placement = "left" | "right" | "max";
export type WindowEntry = {
  id: string;
  minimized: boolean;
  rect?: Rect;
  placement?: Placement;
  offset: number;
};

type Interaction = {
  kind: "move" | "resize";
  start: Rect;
  next: Rect;
  bounds: Bounds;
  x: number;
  y: number;
  pointer: number;
  frame: number;
};

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

function placeInside(rect: Rect, bounds: Bounds) {
  const width = clamp(rect.width, Math.min(350, bounds.width), bounds.width);
  const height = clamp(rect.height, Math.min(260, bounds.height), bounds.height);
  return {
    x: clamp(rect.x, 0, bounds.width - width),
    y: clamp(rect.y, 0, bounds.height - height),
    width,
    height,
  };
}

function adjustRect(rect: Rect, bounds: Bounds, kind: Interaction["kind"], dx: number, dy: number, rtl: boolean): Rect {
  if (kind === "move") return placeInside({ ...rect, x: rect.x + dx, y: rect.y + dy }, bounds);
  const horizontalLimit = rtl ? rect.x + rect.width : bounds.width - rect.x;
  const width = clamp(rect.width + (rtl ? -dx : dx), Math.min(350, bounds.width), horizontalLimit);
  return {
    ...rect,
    x: rtl ? rect.x + rect.width - width : rect.x,
    width,
    height: clamp(rect.height + dy, Math.min(260, bounds.height), bounds.height - rect.y),
  };
}

export function WindowFrame({
  lang, entry, index, title, icon, size, active, stage, children, onFocus, onLayout, onMinimize, onClose,
}: {
  lang: Language;
  entry: WindowEntry;
  index: number;
  title: string;
  icon: IconName;
  size: Bounds;
  active: boolean;
  stage: RefObject<HTMLDivElement | null>;
  children: ReactNode;
  onFocus: () => void;
  onLayout: (rect?: Rect, placement?: Placement) => void;
  onMinimize: () => void;
  onClose: () => void;
}) {
  const t = copy[lang].window;
  const rtl = lang === "ar";
  const panel = useRef<HTMLElement>(null);
  const titleBar = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const gesture = useRef<Interaction | null>(null);
  const [bounds, setBounds] = useState<Bounds>();
  const [keyboardMode, setKeyboardMode] = useState<Interaction["kind"]>();
  const hasRect = entry.rect !== undefined;
  const rect = entry.rect && bounds ? placeInside(entry.rect, bounds) : entry.rect;

  useEffect(() => {
    const target = stage.current;
    if (!target || !hasRect) return;
    const observer = new ResizeObserver(([measurement]) => {
      const { width, height } = measurement.contentRect;
      setBounds({ width, height });
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [stage, hasRect]);

  useEffect(() => () => {
    if (gesture.current) cancelAnimationFrame(gesture.current.frame);
  }, []);

  function measure() {
    const element = panel.current;
    const stageElement = stage.current;
    if (!element || !stageElement) return;
    return {
      start: { x: element.offsetLeft, y: element.offsetTop, width: element.offsetWidth, height: element.offsetHeight },
      bounds: { width: stageElement.clientWidth, height: stageElement.clientHeight },
    };
  }

  function begin(event: PointerEvent<HTMLElement>, kind: Interaction["kind"]) {
    if (event.button !== 0 || !event.isPrimary || entry.placement || window.matchMedia("(max-width: 820px)").matches) return;
    const measured = measure();
    if (!measured) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    if (kind === "move") titleBar.current?.focus({ preventScroll: true });
    const { start } = measured;
    gesture.current = { ...measured, next: start, kind, x: event.clientX, y: event.clientY, pointer: event.pointerId, frame: 0 };
    panel.current?.setAttribute("data-adjusting", kind);
  }

  function move(event: PointerEvent<HTMLElement>) {
    const drag = gesture.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    drag.next = adjustRect(drag.start, drag.bounds, drag.kind, event.clientX - drag.x, event.clientY - drag.y, rtl);
    if (drag.frame) return;
    drag.frame = requestAnimationFrame(() => {
      drag.frame = 0;
      const element = panel.current;
      if (!element) return;
      element.style.translate = `${drag.next.x - drag.start.x}px ${drag.next.y - drag.start.y}px`;
      if (drag.kind === "resize") {
        element.style.width = `${drag.next.width}px`;
        element.style.height = `${drag.next.height}px`;
      }
    });
  }

  function end(event: PointerEvent<HTMLElement>, commit: boolean) {
    const drag = gesture.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    cancelAnimationFrame(drag.frame);
    gesture.current = null;
    const element = panel.current;
    element?.removeAttribute("data-adjusting");
    element?.style.removeProperty("translate");
    element?.style.removeProperty("width");
    element?.style.removeProperty("height");
    if (!commit) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) < 1) return;
    const next = adjustRect(drag.start, drag.bounds, drag.kind, dx, dy, rtl);
    const stageClient = stage.current?.getBoundingClientRect();
    const edge = stageClient && event.clientX - stageClient.left;
    const snap = drag.kind === "move" && stageClient && edge !== undefined && drag.bounds.width >= 720
      ? edge < 18 ? "left" : edge > stageClient.width - 18 ? "right" : undefined
      : undefined;
    onLayout(next, snap);
  }

  function changeLayout(placement?: Placement) {
    if (menu.current) menu.current.open = false;
    setKeyboardMode(undefined);
    onLayout(entry.rect, placement);
    titleBar.current?.focus({ preventScroll: true });
  }

  function startKeyboard(kind: Interaction["kind"]) {
    if (menu.current) menu.current.open = false;
    if (entry.placement) onLayout(entry.rect);
    setKeyboardMode(kind);
    titleBar.current?.focus({ preventScroll: true });
  }

  function keyboardAdjust(event: KeyboardEvent) {
    if (event.key === "Escape" && menu.current?.open) {
      menu.current.open = false;
      titleBar.current?.focus();
      return;
    }
    if (!keyboardMode || event.target !== titleBar.current) return;
    const deltas: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (event.key === "Enter" || event.key === "Escape") {
      event.preventDefault();
      setKeyboardMode(undefined);
      return;
    }
    const delta = deltas[event.key];
    if (!delta) return;
    event.preventDefault();
    const measured = measure();
    if (!measured) return;
    const step = event.shiftKey ? 40 : 12;
    onLayout(adjustRect(measured.start, measured.bounds, keyboardMode, delta[0] * step, delta[1] * step, rtl));
  }

  const style = {
    "--start-w": `${size.width}px`,
    "--start-h": `${size.height}px`,
    "--cascade-x": `${rtl ? -entry.offset : entry.offset}px`,
    "--cascade-y": `${entry.offset / 2}px`,
    "--rect-x": rect && `${rect.x}px`,
    "--rect-y": rect && `${rect.y}px`,
    "--rect-w": rect && `${rect.width}px`,
    "--rect-h": rect && `${rect.height}px`,
    zIndex: index + 1,
  } as CSSProperties;

  const titleId = `idea-title-${entry.id}`;
  const maximizeLabel = entry.placement ? t.restore : t.maximize;
  return (
    <section
      ref={panel}
      aria-labelledby={titleId}
      hidden={entry.minimized}
      className={styles.window}
      data-window={entry.id}
      data-active={active}
      data-placement={entry.placement}
      data-rect={Boolean(entry.rect)}
      style={style}
      onFocus={onFocus}
      onPointerDownCapture={onFocus}
      onKeyDown={keyboardAdjust}
    >
      <div
        ref={titleBar}
        className={styles.titleBar}
        tabIndex={-1}
        data-window-heading
        aria-labelledby={titleId}
        aria-describedby={keyboardMode ? `${titleId}-keyboard` : undefined}
        onBlur={(event) => { if (event.target === event.currentTarget) setKeyboardMode(undefined); }}
      >
        <div
          className={styles.dragArea}
          onDoubleClick={() => {
            if (!window.matchMedia("(max-width: 820px)").matches) changeLayout(entry.placement ? undefined : "max");
          }}
          onPointerDown={(event) => begin(event, "move")}
          onPointerMove={move}
          onPointerUp={(event) => end(event, true)}
          onPointerCancel={(event) => end(event, false)}
          onLostPointerCapture={(event) => end(event, false)}
        >
          <span className={styles.windowIcon}><Glyph name={icon} /></span>
          <span id={titleId}>{title}</span>
          {keyboardMode && <span id={`${titleId}-keyboard`} className={styles.keyboardHint} role="status">
            {keyboardMode === "move" ? t.move : t.resize}. {t.done}
          </span>}
        </div>
        <div className={styles.windowControls}>
          <details className={styles.windowMenu} ref={menu} onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }}>
            <summary aria-label={t.layout} title={t.layout}><Glyph name="more" /></summary>
            <div className={styles.windowMenuPanel}>
              <button onClick={() => startKeyboard("move")}>{t.move}</button>
              <button onClick={() => startKeyboard("resize")}>{t.resize}</button>
              <button onClick={() => changeLayout("left")}>{t.left}</button>
              <button onClick={() => changeLayout("right")}>{t.right}</button>
            </div>
          </details>
          <button aria-label={t.minimize} title={t.minimize} onClick={onMinimize}><Glyph name="minus" /></button>
          <button className={styles.maximize} aria-label={maximizeLabel} title={maximizeLabel} onClick={() => changeLayout(entry.placement ? undefined : "max")}>
            <Glyph name={entry.placement ? "restore" : "maximize"} />
          </button>
          <button className={styles.closeWindow} aria-label={t.close} title={t.close} onClick={onClose}><Glyph name="close" /></button>
        </div>
      </div>
      <div className={styles.windowBody} data-window-body>{children}</div>
      {!entry.placement && <span
        aria-hidden="true"
        className={styles.resizeHandle}
        onPointerDown={(event) => begin(event, "resize")}
        onPointerMove={move}
        onPointerUp={(event) => end(event, true)}
        onPointerCancel={(event) => end(event, false)}
        onLostPointerCapture={(event) => end(event, false)}
      />}
    </section>
  );
}

