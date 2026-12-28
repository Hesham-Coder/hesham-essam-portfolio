// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// fly: the hero. He rides the wind: up a little, down a little, and the cape says how fast.
import { through } from "../tool/through.mjs";

export const move = {
  name: "fly", loop: true,
  pose: through("fly", {
    late: { hip: 0, chest: 4, head: 8, near: 12, far: 5 }, hold: 6,
    // One eye shuts quickly and opens quickly.
    more: [[45, { wink: 0 }], [54, { wink: 1 }], [76, { wink: 1 }], [85, { wink: 0 }]],
    add: (d) => ({ hip: [2.5 * Math.sin((d / 60 + .2) * 2 * Math.PI), 1.6 * Math.sin((d / 60 + .45) * 2 * Math.PI)], tilt: .8 * Math.sin((d / 60 + .3) * 2 * Math.PI), far: [1.2 * Math.sin((d / 40) * 2 * Math.PI), 0] }),
  }),
};
