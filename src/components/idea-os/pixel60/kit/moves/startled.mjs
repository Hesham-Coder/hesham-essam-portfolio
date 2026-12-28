// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// startled: he throws himself back, and shakes.
import { through } from "../tool/through.mjs";

export const move = {
  name: "startled", loop: true,
  planted: [["far", 0, 59]],
  pose: through("startled", {
    late: { hip: 0, chest: 2, head: 4, near: 2, far: 5 },
    add: (d) => ({ hip: [.8 * Math.sin(d / 10 * 2 * Math.PI), 0], tilt: .7 * Math.sin((d / 10 - .2) * 2 * Math.PI), near: [1.6 * Math.sin((d / 10 - .3) * 2 * Math.PI), 0, 0], far: [1.6 * Math.sin((d / 10 - .45) * 2 * Math.PI), 0, 0] }),
  }),
};
