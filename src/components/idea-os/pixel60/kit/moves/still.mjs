// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// still: he stands and breathes. The website moves his eyes and his mouth, so they stay quiet here.
import { through } from "../tool/through.mjs";

export const move = {
  name: "still", loop: true, planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("still", {
    late: { hip: 0, chest: 2, head: 7, near: 9, far: 12 },
    // His weight goes from one foot to the other while he breathes, so no breath is the same way back.
    add: (d) => ({ hip: [1.5 * Math.sin((d / 120 + .3) * 2 * Math.PI), 0], tilt: .7 * Math.sin((d / 120 + .55) * 2 * Math.PI) }),
  }),
};
