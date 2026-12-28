// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// sleep: deep asleep. The whole body breathes.
import { through } from "../tool/through.mjs";

export const move = {
  name: "sleep", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("sleep", {
    late: { hip: 0, chest: 4, head: 10, near: 5, far: 6, things: 5 },
  }),
};
