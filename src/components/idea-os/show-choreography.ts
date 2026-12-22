import type { Pose } from "./PixelCharacter";

export type Point = { x: number; y: number };
type Anchor = "rim" | "perch";
type Mark = readonly [anchor: Anchor, x?: number, y?: number, scale?: number, angle?: number, mask?: number];
type Beat = {
  at: number;
  pose: Pose;
  mark: Mark;
  to?: Mark;
  until?: number;
  arc?: number;
  locked?: boolean;
  handoff?: boolean;
  faceTravel?: boolean;
  effect?: "knock" | "slip" | "dust" | "glint";
};

export const perch: Mark = ["perch"];
// One step closer to the subject, still on the same ground.
const beside: Mark = ["perch", .12];

export const beats: readonly Beat[] = [
  { at: 0, pose: "edge", mark: ["rim", 0, .36, .84, -8, 57], to: ["rim", 0, .28, .84, -5, 48], until: .9, locked: true, effect: "knock" },
  { at: 1, pose: "peek", mark: ["rim", 0, .28, .84, -5, 48], to: ["rim", -.07, .11, .95, -3, 29], until: 2.15, locked: true },
  { at: 2.35, pose: "climb", mark: ["rim", -.07, .11, .95, -3, 29], to: ["rim", -.26, -.02], until: 4.2, arc: .08, locked: true },
  { at: 4.2, pose: "balance", mark: ["rim", -.26, -.02], locked: true },
  { at: 4.85, pose: "startled", mark: ["rim", -.26, -.02], to: ["rim", -.43, .15, .96, -16], until: 5.21, locked: true, effect: "slip" },
  { at: 5.21, pose: "leap", mark: ["rim", -.43, .15, .96, -16], to: perch, until: 6.1, arc: .08, locked: true },
  { at: 6.1, pose: "land", mark: ["perch", 0, 0, .93], to: perch, until: 6.5, locked: true, effect: "dust" },
  { at: 6.55, pose: "suspicious", mark: perch, locked: true },
  { at: 8.1, pose: "wink", mark: perch, locked: true, effect: "glint" },

  // From here he keeps his feet on his mark. He only moves toward what he is
  // talking about, points on the words that name it, and faces the visitor otherwise.
  { at: 9, pose: "wave", mark: perch, to: perch, until: 9.7, handoff: true },
  { at: 10.9, pose: "watch", mark: perch },
  { at: 13.9, pose: "point", mark: perch },
  { at: 15.6, pose: "walk", mark: perch, to: beside, until: 16.3, locked: true },
  { at: 16.3, pose: "point", mark: beside },

  { at: 18, pose: "walk", mark: perch, to: perch, until: 18.7, handoff: true, faceTravel: true, locked: true },
  { at: 18.7, pose: "think", mark: perch },
  { at: 20.6, pose: "watch", mark: perch },
  { at: 23.15, pose: "point", mark: perch },
  { at: 25, pose: "watch", mark: perch },
  { at: 26, pose: "point", mark: perch },
  { at: 27.4, pose: "watch", mark: perch },
  { at: 28.05, pose: "point", mark: perch },
  { at: 30, pose: "wink", mark: perch, effect: "glint" },

  { at: 31, pose: "walk", mark: perch, to: perch, until: 31.7, handoff: true, faceTravel: true, locked: true },
  { at: 31.7, pose: "point", mark: perch },
  { at: 32.6, pose: "watch", mark: perch },
  { at: 35.7, pose: "point", mark: perch },
  { at: 37.6, pose: "watch", mark: perch },
  { at: 40.35, pose: "point", mark: perch },
  { at: 42.4, pose: "wink", mark: perch, effect: "glint" },

  { at: 43.5, pose: "walk", mark: perch, to: perch, until: 44.1, handoff: true, faceTravel: true, locked: true },
  { at: 44.1, pose: "think", mark: perch },
  { at: 45.3, pose: "watch", mark: perch },
  { at: 46.2, pose: "point", mark: perch },
  { at: 46.8, pose: "push", mark: perch, to: beside, until: 48, locked: true },
  { at: 48, pose: "point", mark: beside },
  { at: 50, pose: "watch", mark: beside },
  { at: 50.7, pose: "point", mark: beside },
  { at: 52.3, pose: "cool", mark: beside, effect: "glint" },

  { at: 54, pose: "walk", mark: perch, to: perch, until: 54.7, handoff: true, faceTravel: true, locked: true },
  { at: 54.7, pose: "watch", mark: perch },
  { at: 56, pose: "walk", mark: perch, to: beside, until: 56.7, locked: true },
  { at: 56.7, pose: "point", mark: beside },
  { at: 57.65, pose: "startled", mark: beside, locked: true },
  { at: 58.6, pose: "suspicious", mark: beside },
  { at: 59.9, pose: "cheer", mark: beside, effect: "glint" },
  { at: 60.85, pose: "point", mark: beside },

  { at: 65, pose: "leap", mark: perch, to: perch, until: 65.83, arc: .11, handoff: true, faceTravel: true, locked: true },
  { at: 65.83, pose: "sit", mark: perch },
  { at: 71.7, pose: "tea", mark: perch, effect: "glint" },
  { at: 74.5, pose: "wink", mark: perch, locked: true },
];

const aspect = 201 / 240;
export const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export type Stage = { anchors: Record<Anchor, Point>; aim: Point; width: number; reserved: boolean; compact: boolean };
export type Placement = Point & { scale: number; angle: number; mask: number; width: number };

export function measureStage(panel: HTMLElement, stage: HTMLElement, direction: number): Stage | undefined {
  const bounds = stage.getBoundingClientRect();
  const frame = panel.getBoundingClientRect();
  const viewport = panel.querySelector<HTMLElement>("[data-window-body]")?.getBoundingClientRect() ?? frame;
  const visibleTop = Math.max(0, viewport.top, bounds.top);
  const visibleBottom = Math.min(viewport.bottom, bounds.bottom, window.innerHeight);
  if (!bounds.width || visibleBottom <= visibleTop) return;

  const ledge = stage.querySelector<HTMLElement>("[data-show-rim]")?.getBoundingClientRect();
  const space = stage.querySelector<HTMLElement>("[data-show-perch]")?.getBoundingClientRect();
  const subjectNode = stage.querySelector<HTMLElement>("[data-show-target]");
  const subject = subjectNode?.getBoundingClientRect();
  const mobile = window.innerWidth <= 820;
  const compact = mobile || bounds.width <= 580 || visibleBottom - visibleTop <= 250;
  const width = space?.width && space.height ? Math.min(space.width, space.height / aspect, mobile ? 126 : 205)
    : clamp(bounds.width * .25, mobile ? 92 : 130, mobile ? 122 : 190);
  const perch = {
    x: space?.width ? space.left + space.width / 2 : direction > 0 ? bounds.left + width * .67 : bounds.right - width * .67,
    y: Math.min(space?.height ? space.bottom : bounds.bottom - 12, visibleBottom),
  };
  const aim = subject?.width && subject.height ? {
    x: subject.left + subject.width / 2,
    y: Math.min(subject.top + subject.height * .68, visibleBottom),
  } : { x: perch.x + direction * width * .58, y: perch.y - width * .26 };
  return {
    width, aim, compact,
    reserved: Boolean(space?.width && space.height >= width * aspect && perch.y - width * aspect > visibleTop - 1 && perch.y >= space.top + width * .5),
    anchors: {
      rim: { x: ledge ? ledge.left + ledge.width / 2 : clamp(perch.x, frame.left + width * .55, frame.right - width * .55), y: ledge?.top ?? frame.top + 3 },
      perch,
    },
  };
}

function locate(mark: Mark, stage: Stage, direction: number): Placement {
  const [anchor, x = 0, y = 0, scale = 1, angle = 0, mask = 0] = mark;
  const base = stage.anchors[anchor];
  return {
    x: base.x + x * stage.width * direction,
    y: base.y + y * stage.width,
    scale,
    width: stage.width,
    angle: angle * direction,
    mask,
  };
}

export function place(beat: Beat, stage: Stage, direction: number, seconds: number, reduced: boolean,
  handoff?: { at: number; position: Placement }) {
  const from = !reduced && beat.handoff && handoff ? handoff.position : locate(reduced ? perch : beat.mark, stage, direction);
  const to = !reduced && beat.to ? locate(beat.to, stage, direction) : from;
  const start = beat.handoff && handoff ? handoff.at : beat.at;
  const fraction = beat.until ? clamp((seconds - start) / Math.max(.01, beat.until - start)) : 0;
  const phase = beat.at === 5.21 ? fraction * fraction : fraction * fraction * (3 - 2 * fraction);
  const width = mix(from.width, to.width, phase);
  const scale = mix(from.scale, to.scale, phase);
  const isIntro = beat.at < 9;
  const margin = width * (isIntro ? 1 : scale) * .5 + 3;
  const arc = Math.sin(Math.PI * fraction) * (beat.arc ?? 0) * width * (stage.compact && !isIntro ? .52 : 1);
  const y = mix(from.y, to.y, phase) - arc;
  const x = mix(from.x, to.x, phase);
  const facing = beat.faceTravel && !reduced && Math.abs(to.x - from.x) > width * .09 ? Math.sign(to.x - from.x) : direction;

  return {
    facing,
    position: {
      x: clamp(x, margin, window.innerWidth - margin),
      y: Math.max(width * (isIntro ? .52 : scale * aspect), y),
      width,
      scale,
      angle: mix(from.angle, to.angle, phase),
      mask: mix(from.mask, to.mask, phase),
    },
  };
}
