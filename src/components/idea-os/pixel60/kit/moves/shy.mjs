// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// shy: he hides behind his hands, and looks over them.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "shy", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("shy", {
    hold: 14, late: { hip: 0, chest: 3, head: 6, near: 3, far: 5, gaze: -6 },
    add: (d) => breath(d, 60, .7),
  }),
};
