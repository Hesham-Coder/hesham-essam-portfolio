// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// parachute: he swings under it, and his legs swing after him.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "parachute", loop: true,
  pose: through("parachute", {
    late: { hip: 0, chest: 3, head: 7, near: 2, far: 4 },
    add: (d) => breath(d, 60, .8),
  }),
};
