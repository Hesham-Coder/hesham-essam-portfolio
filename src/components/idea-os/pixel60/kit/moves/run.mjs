// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// run: the approved run of the study sample, on the spot. The website carries him 196 units a round.
import { arm, stand, tread } from "../tool/motion.mjs";

const wave = (t, late = 0, times = 1) => Math.cos((t - late) * times * 2 * Math.PI);
const foot = tread({ front: 27, stride: 196, stance: .35, ends: [60, 110], turns: [[0, -7], [.06, 0], [.14, 0], [.24, 18], [.35, 52]], swing: [[.46, -50, -77, 90], [.58, -30, -87, 98], [.72, 9, -73, 60], [.86, 40, -56, 10]] });
// Bent arms that swing from the shoulder against the legs; the forearm comes a little later.
const swing = (u, side) => { const up = -13 - side * 43 * wave(u, .015), bend = 84 - side * 5 * wave(u, .07), x = 33 * Math.sin(up * Math.PI / 180) + 31 * Math.sin((up + bend) * Math.PI / 180), y = 33 * Math.cos(up * Math.PI / 180) + 31 * Math.cos((up + bend) * Math.PI / 180); return [Math.atan2(y, x) * 180 / Math.PI, Math.hypot(x, y)]; };

export const move = {
  name: "run", loop: true,
  planted: [["near", 0, 12], ["far", 18, 30]], flies: [[12, 18], [30, 36]],
  pose(t) {
    const bob = 6.6 * wave(t, .13, 2), body = { hip: [1.6 * wave(t, .4, 2), -8.4 + bob], lean: 14 + 2.2 * wave(t, .2, 2), stretch: 1 - .02 * wave(t, .14, 2) };
    return {
      ...stand(), ...body, nod: [5.4, 6 * wave(t, .165, 2) - bob - 1], tilt: .1 + 2.4 * wave(t, .24, 2) + 1.6 * wave(t, .08), gaze: [.6, .05], face: { joy: .6 }, talk: .35 + .06 * wave(t, .2, 2),
      near: arm(body, "near", ...swing(t, 1), "fist", { bend: 1, front: true }), far: arm(body, "far", ...swing(t, -1), "fist", { bend: -1 }),
      back: foot(t), front: foot(t + .5),
    };
  },
};
