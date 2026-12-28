// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// knock: twice on the ledge that he hides behind. The fist falls, stops at the wood, and jumps back by itself.
import { through } from "../tool/through.mjs";

const almost = (x, y, a, hip, lean) => ({ hip, lean, stretch: 1, far: { x, y, kind: "fist", a, bend: 1, swung: true } });

export const move = {
  name: "knock", from: "free", to: "free", planted: [["near", 0, 59], ["far", 0, 59]],
  pose: through("knock", {
    late: { hip: 0, chest: 1, head: 2, far: 0 },
    // Just above the wood he is at his fastest: that is what makes it a knock.
    more: [[19, almost(98, -207, -26, [6, -2.5], 9.5)], [39, almost(103, -193, -28, [6, -1.8], 9.2)]],
  }),
};
