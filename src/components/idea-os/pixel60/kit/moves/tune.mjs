// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// tune: a finger on the rim of his glasses, and he pushes them up.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "tune", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("tune", {
    hold: 14, late: { hip: 0, chest: 3, head: 5, near: 8, far: 0 },
    add: (d) => breath(d, 60, .7),
  }),
};
