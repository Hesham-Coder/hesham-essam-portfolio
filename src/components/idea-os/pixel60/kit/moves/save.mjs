// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// save: it falls into both hands, the knees give, and up it goes.
import { through } from "../tool/through.mjs";

export const move = {
  name: "save", loop: true, planted: [["near", 0, 39], ["far", 0, 39]],
  pose: through("save", {
    late: { hip: 0, chest: 1, head: 3, near: 0, far: 1, gaze: -4 },
  }),
};
