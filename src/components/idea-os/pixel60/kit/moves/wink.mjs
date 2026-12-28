// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// wink: a finger, drawn back and shot at you, and one eye.
import { through } from "../tool/through.mjs";

export const move = {
  name: "wink",
  planted: [["near", 0, 59], ["far", 0, 59]],
  pose: through("wink", {
    late: { hip: 0, chest: 1, head: 3, near: 3, far: 0, face: -3 },
    // The shot stays for a moment, and the hand kicks up a little after it.
    swap: { far: [[7, "point"], [47, "relax"]] },
    more: [[33, { hip: [6, -10], lean: 6, tilt: 7, near: [136, 60, "relax", 1], far: [-18, 67, "point", -.3, -26], wink: 1 }], [41, { hip: [4, -10], lean: 4, tilt: 5, near: [128, 60, "relax", 1], far: [-10, 65, "point", -.4, -16], wink: .9 }], [47, { wink: 0 }]],
  }),
};
