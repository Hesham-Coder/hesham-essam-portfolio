import type { MouthFrame, MouthShape } from "./pixel-mouth";

// All contours use the same four cubic segments, in the sprite's local mouth
// coordinates. The original per-cel transform and skin cover stay in place.
type Drawing = { outline: number[]; teeth: number; tongue: number; tongueHeight?: number };

const drawings: Record<MouthShape, Drawing> = {
  closed: { outline: [1, 1, 9, 5, 17, 7, 25, 7, 33, 6, 41, 3, 47, 1, 40, 7, 32, 10, 25, 11, 16, 11, 7, 7, 1, 1], teeth: 0, tongue: 0 },
  bilabial: { outline: [7, 7, 13, 6, 19, 8, 25, 8, 31, 8, 38, 6, 43, 7, 37, 11, 31, 13, 25, 13, 19, 13, 12, 10, 7, 7], teeth: 0, tongue: 0 },
  spread: { outline: [1, 1, 9, 4, 17, 6, 25, 6, 33, 5, 41, 3, 47, 1, 43, 10, 34, 17, 25, 18, 15, 18, 6, 11, 1, 1], teeth: .84, tongue: 0 },
  bite: { outline: [3, 3, 11, 6, 18, 7, 25, 7, 32, 7, 39, 5, 45, 3, 40, 9, 32, 12, 25, 11, 17, 10, 9, 11, 3, 3], teeth: 1, tongue: 0 },
  round: { outline: [14, 14, 14, 7, 18, 1, 25, 1, 32, 1, 36, 7, 36, 14, 36, 21, 32, 27, 25, 27, 18, 27, 14, 21, 14, 14], teeth: 0, tongue: .85, tongueHeight: .82 },
  half: { outline: [5, 5, 11, 4, 18, 6, 25, 6, 32, 6, 39, 4, 45, 4, 41, 13, 34, 22, 25, 23, 16, 22, 9, 15, 5, 5], teeth: .55, tongue: .55, tongueHeight: .78 },
  open: { outline: [1, 1, 9, 4, 17, 6, 25, 6, 33, 5, 41, 3, 47, 1, 44, 16, 37, 31, 25, 32, 13, 32, 4, 16, 1, 1], teeth: 1, tongue: 1 },
};

function mouthProperties({ shape, to, blend }: MouthFrame) {
  const a = drawings[shape];
  const b = drawings[to];
  const interpolate = (start: number, end: number) => start + (end - start) * blend;
  const points = a.outline.map((point, index) => interpolate(point, b.outline[index]).toFixed(2));
  const outline = `M${points.slice(0, 2).join(" ")}C${points.slice(2, 8).join(" ")}C${points.slice(8, 14).join(" ")}C${points.slice(14, 20).join(" ")}C${points.slice(20).join(" ")}Z`;
  return {
    "--pixel-mouth-outline": `path("${outline}")`,
    "--pixel-mouth-teeth": interpolate(a.teeth, b.teeth).toFixed(2),
    "--pixel-mouth-tongue": interpolate(a.tongue, b.tongue).toFixed(2),
    "--pixel-mouth-tongue-height": interpolate(a.tongueHeight ?? 1, b.tongueHeight ?? 1).toFixed(3),
  };
}

const lastPaint = new WeakMap<HTMLElement, MouthFrame>();
/** The mouth that was last painted here, for a face that is drawn in another way. */
export const mouthOf = (node: HTMLElement) => lastPaint.get(node);

export function paintMouth(node: HTMLElement, frame?: MouthFrame) {
  const shape = frame?.shape ?? "closed";
  if (node.dataset.mouth !== shape) node.dataset.mouth = shape;

  if (!frame) {
    if (node.hasAttribute("data-mouth-morph")) node.removeAttribute("data-mouth-morph");
    lastPaint.delete(node);
    return;
  }

  const previous = lastPaint.get(node);
  if (previous?.shape === shape && previous.blend === frame.blend &&
    (frame.blend === 0 || previous.to === frame.to)) return;
  lastPaint.set(node, frame);
  for (const [name, value] of Object.entries(mouthProperties(frame))) {
    if (node.style.getPropertyValue(name) !== value) node.style.setProperty(name, value);
  }
  if (!node.hasAttribute("data-mouth-morph")) node.setAttribute("data-mouth-morph", "");
}
