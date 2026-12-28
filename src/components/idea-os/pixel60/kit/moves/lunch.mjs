// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// lunch: a bite, and he chews it with his eyes closed.
import { breath, plus, through } from "../tool/through.mjs";

const chew = (d) => Math.sin(Math.PI * Math.max(0, Math.min(1, (d - 34) / 66))) * Math.sin((d - 34) / 16.5 * 2 * Math.PI);
export const move = {
  name: "lunch", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("lunch", {
    late: { hip: 0, chest: 2, head: 3, things: 1 },
    more: [[24, { held: [62, -172, -2] }], [96, { hip: [1, -9], lean: -1, tilt: -3, lids: .95, talk: 0, held: [47, -166, 0] }]],
    // He chews between drawing 34 and 100: the jaw goes, and the head goes with it.
    add: (d) => plus(breath(d, 60, .6), { tilt: 1.5 * chew(d), nod: [0, 1.1 * chew(d)], talk: .10 * Math.max(0, chew(d)) }),
  }),
};
