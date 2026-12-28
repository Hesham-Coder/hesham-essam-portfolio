// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// net: wide legs, the net over his shoulder, and a swipe.
import { through } from "../tool/through.mjs";
import { keySheet } from "../tool/keys.mjs";

const [, , ready] = keySheet.net[0];
export const move = {
  name: "net", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("net", {
    late: { hip: -2, chest: 0, head: 2, near: 1, far: 3, things: 6, gaze: -6 },
    // One eye shut while he aims.
    more: [[14, { wink: 1 }], [22, { wink: 0 }], [98, { wink: 0 }], [106, { wink: 1 }], [24, { hip: [-11, 11], lean: 0, tilt: 7, near: { ...ready.near, x: -45, y: -126, a: -26 }, far: { ...ready.far, x: 36, y: -160, a: -36 }, sway: .2 }], [56, { hip: [9, 15], lean: 14, tilt: 3, near: { ...ready.near, x: -8, y: -134, a: 16 }, far: { ...ready.far, x: 70, y: -120, a: 20 }, sway: .15 }], [90, { hip: [-2, 14], lean: 7, tilt: 5, sway: -.1 }]],
  }),
};
