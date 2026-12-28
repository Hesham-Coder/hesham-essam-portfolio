// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// dizzy: the stars go round, and the floor will not stay still.
import { through } from "../tool/through.mjs";

export const move = {
  name: "dizzy", loop: true,
  planted: [["near", 88, 119], ["near", 0, 30], ["far", 28, 92]],
  pose: through("dizzy", {
    late: { hip: 0, chest: 4, head: 9, near: 5, far: 9 },
    down: [["near", 88, 150], ["far", 28, 92]], lift: { near: [22, 8], far: [16, -8] },
    more: [[22, { near: [170, 52, "open", .5], far: [2, 52, "open", -.3] }], [92, { near: [196, 75, "open", 0], far: [18, 75, "open", -.3] }]],
    add: (d) => ({ tilt: 2.5 * Math.sin((d / 60 + .1) * 2 * Math.PI), nod: [1.5 * Math.cos(d / 60 * 2 * Math.PI), 0] }),
  }),
};
