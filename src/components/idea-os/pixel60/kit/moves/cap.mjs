// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// cap: he takes the brim, and bows with it.
import { through } from "../tool/through.mjs";
import { keySheet } from "../tool/keys.mjs";

const [[, , first], [, , takes]] = keySheet.cap;
export const move = {
  name: "cap", from: "free", to: "free",
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("cap", {
    late: { hip: 0, chest: 1, head: 2, near: 2, far: 0, things: 0 }, hold: 6,
    more: [[86, { ...takes, hip: [2, -9], lean: 0, tilt: 0, far: { ...takes.far } }], [119, first]],
    add: (d) => ({ hip: [1.2 * Math.sin(d / 40 * 2 * Math.PI) * Math.sin(Math.PI * d / 119), 0] }),
  }),
};
