// What the page knows about the move he is in, for whoever draws him. It is light, so everything that carries him can use it.

/**
 * The rounds he has gone, the drawing itself, or a stretch of drawings and the time there is for it. `rate`: how much faster than drawn.
 * @typedef {{ name: string, phase?: number, at?: number, from?: number, to?: number, since?: number, ms?: number, rate?: number }} Drive
 */

/** @type {WeakMap<object, Drive>} */
const drives = new WeakMap();
/** @param {object} host @param {Drive | null} now */
export function drive(host, now) {
  if (now) drives.set(host, now);
  else drives.delete(host);
}
/** @param {object} host */
export const driveOf = (host) => drives.get(host);

/** One of his own units, as a part of his height on the page. */
export const unitOf = 1.3 * .75 / 360;
/** How far one round of a move takes him, in his own units. */
export const strides = { walk: 146, run: 196, sneak: 104, climb: 172, scramble: 176 };
/** The most rounds a second that still look like steps. */
export const quickest = { walk: 2.5, run: 3.9, sneak: 1.9, climb: 2.6, scramble: 3 };
/** Where he touches the page, in the same units: how high from the floor under him, or how far in front of him. */
export const touches = { sit: 64, parachute: 62, hang: 256, wall: 94, head: 300 };
/** How far down his box he is held when the visitor carries him about. */
export const grip = () => alive ? "27.6%" : "12%";

let alive = false;
/** True while he is drawn live. His first drawings have other measures. */
export const isAlive = () => alive;
/** @param {boolean} on */
export const setAlive = (on) => { alive = on; };
