// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// oneEye: one eye opens and looks around.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "oneEye", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("oneEye", {
    hold: 18, late: { hip: 0, chest: 4, head: 8, near: 5, far: 6, things: 5, gaze: -8 },
    add: (d) => breath(d, 60, .7),
  }),
};
