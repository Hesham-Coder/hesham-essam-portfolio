// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// exercise: press-ups. Down is slow, up is a push, and the head stays proud.
import { through } from "../tool/through.mjs";

export const move = {
  name: "exercise", loop: true,
  pose: through("exercise", {
    late: { hip: 0, chest: 0, head: 3, near: 0, far: 0 },
    more: [[44, { spin: 81, stretch: 1.015, tilt: -60, face: { strain: 1 } }]],
  }),
};
