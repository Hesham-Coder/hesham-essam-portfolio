// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// night: a yawn behind his hand, and his eyes fall closed.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "night", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("night", {
    hold: 12, late: { hip: 0, chest: 3, head: 7, near: 4, far: 9 },
    add: (d) => breath(d, 120, 1.2, .3),
  }),
};
