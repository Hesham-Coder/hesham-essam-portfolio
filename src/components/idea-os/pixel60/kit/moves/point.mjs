// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// point: his sign: this way! He pushes it twice.
import { through } from "../tool/through.mjs";

const up = (x, y, a) => ({ x, y, kind: "fist", bend: -1, a, swung: true, front: true }), up2 = (x, y, a) => ({ x, y, kind: "fist", bend: 1, a, swung: true });
export const move = {
  name: "point", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("point", {
    late: { hip: 0, chest: 1, head: 4, near: 2, far: 0 },
    more: [[52, { hip: [3, 3], lean: 1, stretch: 1, nod: [1, 3], tilt: 2, back: ["roll", -48, 2], near: up(-66, -258, -94), far: up2(78, -257, -82) }], [72, { hip: [8, -2], lean: 4, stretch: 1.012, nod: [2, 1], tilt: 0, back: ["roll", -48, 7], near: up(-54, -267, -91), far: up2(88, -261, -78) }]],
  }),
};
