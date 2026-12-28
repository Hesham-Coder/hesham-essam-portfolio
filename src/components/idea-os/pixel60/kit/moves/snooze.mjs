// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// snooze: asleep on his pillow. In, and out.
import { through } from "../tool/through.mjs";

export const move = {
  name: "snooze", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("snooze", {
    late: { hip: 0, chest: 4, head: 9, near: 5, far: 6, things: 5 },
  }),
};
