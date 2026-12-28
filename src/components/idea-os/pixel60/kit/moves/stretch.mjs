// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// stretch: he stretches with everything he has, and lets go a little.
import { through } from "../tool/through.mjs";

export const move = {
  name: "stretch", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("stretch", {
    hold: 12, late: { hip: 0, chest: 2, head: 6, near: 4, far: 7 },
    // At the end of the stretch he trembles a little.
    add: (d) => { const k = Math.max(0, Math.cos(d / 120 * 2 * Math.PI)) ** 2; return { near: [.7 * k * Math.sin(d / 8 * 2 * Math.PI), 0], far: [.7 * k * Math.sin((d / 8 + .3) * 2 * Math.PI), 0] }; },
  }),
};
