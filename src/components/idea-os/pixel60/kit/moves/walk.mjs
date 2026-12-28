// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// walk: the approved walk of the study sample, on the spot. The website carries him 146 units a round.
import { arm, stand, tread } from "../tool/motion.mjs";

const wave = (t, late = 0, times = 1) => Math.cos((t - late) * times * 2 * Math.PI);
const foot = tread({ front: 45, stride: 146, stance: .6, ends: [110, 150], turns: [[0, -22], [.1, 0], [.16, 0], [.34, 0], [.48, 21], [.6, 50]], swing: [[.69, -29, -64, 62], [.79, 10, -59, 34], [.9, 48, -52, -13]] });
// The arm swings against the leg of its side: upper arm, elbow, and the hand a little later still.
const swing = (u, side) => [90 - (-3 - side * 26 * wave(u, .03)) - (27 - side * 15 * wave(u, .09)) * .5, 66.5 - 2.5 * (1 - side * wave(u, .09)) * .5];

export const move = {
  name: "walk", loop: true,
  planted: [["near", 0, 35], ["far", 30, 59], ["far", 0, 5]],
  pose(t) {
    const body = { hip: [.8 * wave(t, .3, 2), -8.9 + 3.6 * wave(t, .085, 2)], lean: 4.2 + 1.3 * wave(t, .13, 2), stretch: 1 - .006 * wave(t, .1, 2) }, bob = 3.6 * wave(t, .085, 2);
    const near = swing(t, 1), far = swing(t, -1);
    return {
      ...stand(), ...body, nod: [1.6, 4 * wave(t, .135, 2) - bob], tilt: 1.5 * wave(t, .2, 2) + 1.2 * wave(t, .08) + .3, gaze: [.4, 0], face: { plain: .4, fond: .6 },
      near: arm(body, "near", ...near, "relax", { bend: 1 }), far: arm(body, "far", far[0], far[1] - 4, "relax", { bend: -1, mirror: true }),
      back: foot(t), front: foot(t + .5),
    };
  },
};
