// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// photo: one eye closed, the knees bend, and click.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "photo", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("photo", {
    late: { hip: 0, chest: 2, head: 4, things: 2 }, hold: 10,
    more: [[70, { hip: [2, 7], lean: 5, tilt: 5 }]],
    add: (d) => breath(d, 60, .5),
  }),
};
