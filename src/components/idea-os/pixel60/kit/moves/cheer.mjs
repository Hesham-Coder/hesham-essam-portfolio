// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// cheer: he hears good news, gathers himself, and jumps for joy.
// The worked example. Read how it is timed, then keep to the same order in every move:
// eyes first, then the body gathers the opposite way, then the hip leads, the chest and head follow, the hands come last.
import { arm, clamp, curve, fly, jump, keys, roll, stand } from "../tool/motion.mjs";

const at = (drawing) => drawing / 59; // times are easier to read in drawings
const air = { off: at(18), down: at(43), height: 50 };
const toes = (t, from, to, most) => most * clamp((t - from) / (to - from)) ** 2;

export const move = {
  name: "cheer",
  planted: [["near", 0, 18], ["far", 0, 18], ["near", 43, 59], ["far", 43, 59]],
  air: [18, 43],
  pose(t) {
    const flying = t > air.off && t < air.down, body = {
      hip: [curve(t, [[0, 0], [at(10), -5], [at(20), 0], [at(31), -2], [at(43), -1], [at(50), 2], [1, 0]]),
        jump(t, { ...air, gather: [at(9.5), 15], high: -21, sink: [at(50), 13], back: [at(57), -9.6] })],
      lean: curve(t, [[0, 0], [at(10.5), 12], [at(20), 0], [at(30), -7], [at(42), -3], [at(51), 8], [1, 0]]),
      stretch: curve(t, [[0, 1], [at(10), .95], [at(18), 1.045], [at(29), 1], [at(41), 1.03], [at(49.5), .95], [1, 1]]),
    };
    // Both arms gather in front, then go out and up on a round path. The near one leads by two drawings.
    const near = curve(t, [[0, 108], [at(9.5), 80], [at(23), 214], [at(29), 226], [at(36), 220], [at(43), 217], [at(48.5), 158], [at(54.5), 111], [1, 108]]);
    const far = curve(t, [[0, 72], [at(11), 102], [at(25.5), -44], [at(31), -60], [at(38), -52], [at(44.5), -50], [at(50.5), 12], [at(56), 69], [1, 72]]);
    const nearReach = curve(t, [[0, 63.1], [at(9), 47], [at(19), 69], [at(30), 72], [at(43), 70], [at(49.5), 60], [at(55), 62.6], [1, 63.1]]);
    const farReach = curve(t, [[0, 63.2], [at(10.5), 45], [at(21), 69], [at(32), 71], [at(45), 69], [at(51.5), 59], [at(56), 62.7], [1, 63.2]]);
    const fist = t > at(5) && t < at(54) ? "fist" : "relax";
    // Heels leave first and toes last. On the way down the toes find the floor before the heels.
    const nearOff = roll(-30, 26, -1), farOff = roll(28, 26), nearDown = roll(-30, 15, -1), farDown = roll(28, 17);
    return {
      ...stand(), ...body,
      // The head is late: pressed down on the way up, light at the top, heavy on landing.
      nod: [curve(t, [[0, 0], [at(12), 3], [at(24), 0], [1, 0]]), curve(t, [[0, 0], [at(13.5), 5], [at(22), 2], [at(32), -4], [at(43), -2], [at(51.5), 5], [1, 0]])],
      tilt: curve(t, [[0, 0], [at(5), -3], [at(13), 5], [at(23), 1], [at(32), -7], [at(43), -4], [at(52), 6], [1, 0]]),
      gaze: [keys(t, [[0, 0], [at(3), .55, "fast"], [at(40), .3], [at(46), .45], [at(58), 0]]), keys(t, [[0, 0], [at(3), -.75, "fast"], [at(30), -.45], [at(44), .35], [at(58), 0]])],
      lids: Math.max(.26 * clamp(1 - Math.abs(t - at(11)) * 11), .34 * clamp(1 - Math.abs(t - at(49)) * 10)),
      face: { joy: keys(t, [[0, 0], [at(6), .4], [at(18), 1], [at(47), 1], [1, 0]]) },
      talk: curve(t, [[0, 0], [at(11), .1], [at(21), .8], [at(29), 1], [at(41), .8], [at(49), .5], [at(57), 0], [1, 0]]),
      near: arm(body, "near", near, nearReach, fist, { bend: clamp((190 - near) / 40, -1, 1), front: true }),
      far: arm(body, "far", far, farReach, fist, { bend: clamp((-14 - far) / 40, -1, 1) }),
      back: flying ? fly(t, air, nearOff, nearDown, [at(30), -72, 16, 20]) : t <= air.off ? roll(-30, toes(t, at(11), air.off, 26), -1) : roll(-30, toes(t, at(48), air.down, 15), -1),
      front: flying ? fly(t, air, farOff, farDown, [at(31), 72, 24, -26]) : t <= air.off ? roll(28, toes(t, at(11.5), air.off, 26)) : roll(28, toes(t, at(49), air.down, 17)),
    };
  },
};
