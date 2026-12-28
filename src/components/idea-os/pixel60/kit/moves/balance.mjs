// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// balance: on an edge that shakes. Each foot saves him in turn, and the arms go against the fall.
import { through } from "../tool/through.mjs";

export const move = {
  name: "balance", loop: true,
  planted: [["near", 32, 59], ["near", 0, 4], ["far", 0, 34]],
  pose: through("balance", {
    late: { hip: 0, chest: 2, head: 4, near: -2, far: 1 },
    down: [["near", 32, 64], ["far", 0, 34]], lift: { near: [22, 10], far: [16, -6] },
    more: [[30, { near: [190, 58, "open", -.1], far: [-18, 60, "open", .1] }], [0, { near: [186, 75, "open", -.1], far: [-12, 74, "open", .1] }]],
  }),
};
