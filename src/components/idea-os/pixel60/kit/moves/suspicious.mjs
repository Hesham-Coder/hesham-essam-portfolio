// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// suspicious: he was leaving, and he keeps an eye on you.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "suspicious", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("suspicious", {
    hold: 18, late: { hip: 0, chest: 4, head: 8, near: 11, far: 13, gaze: -8 },
    add: (d) => breath(d, 60, .8),
  }),
};
