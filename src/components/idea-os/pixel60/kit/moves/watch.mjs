// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// watch: he looks at what you do, and leans in to see it better.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "watch", loop: true, planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("watch", {
    hold: 14, late: { hip: 0, chest: 3, head: 7, near: 10, far: 13 },
    add: (d) => breath(d, 120, 1.2, .2),
  }),
};
