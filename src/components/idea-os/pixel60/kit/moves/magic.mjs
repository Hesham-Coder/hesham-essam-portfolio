// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// magic: he winds up, and the wand does it. Ta-da.
import { through } from "../tool/through.mjs";
import { keySheet } from "../tool/keys.mjs";

const [, , ready] = keySheet.magic[0];
export const move = {
  name: "magic", from: "free", to: "free",
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("magic", {
    late: { hip: -1, chest: 0, head: 2, near: 5, far: 0, things: 2, gaze: -5 }, hold: 3,
    more: [[119, { ...ready, spark: 0 }]],
  }),
};
