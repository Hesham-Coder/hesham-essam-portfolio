// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// edge: he looks out from behind the edge. Both hands hold it; only his body comes out and goes back.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "edge", loop: true, planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("edge", {
    hold: 20, late: { hip: 0, chest: 3, head: 7 },
    add: (d) => breath(d),
  }),
};
