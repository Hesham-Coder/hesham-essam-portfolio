// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// hang: from the edge of a window. His hands stay, his hip swings under them, and his feet come last.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "hang", loop: true,
  pose: through("hang", {
    late: { hip: 0, chest: -4, head: 5, near: 0, far: 0 },
    add: (d) => breath(d, 60, .8),
  }),
};
