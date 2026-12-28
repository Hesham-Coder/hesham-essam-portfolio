// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// breakfast: good morning, and a sip.
import { breath, through } from "../tool/through.mjs";
import { keySheet } from "../tool/keys.mjs";

const [, , sip] = keySheet.breakfast[1];
export const move = {
  name: "breakfast", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("breakfast", {
    late: { hip: 0, chest: 2, head: 5, near: 7, far: 0 },
    // He stays with the cup for a moment, and it leaves his mouth before the head comes up.
    more: [[50, { hip: [1, -8], lean: 0, tilt: -4, near: { ...sip.near }, far: { ...sip.far, x: 74, y: -190, a: -12 } }], [78, { hip: [1, -8], lean: 1, tilt: -6, near: { ...sip.near }, far: { ...sip.far, x: 73, y: -192, a: -13 } }]],
    add: (d) => breath(d, 60, .7),
  }),
};
