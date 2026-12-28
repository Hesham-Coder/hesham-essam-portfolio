// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// book: he reads, line after line, and finds a good part.
import { breath, through } from "../tool/through.mjs";

export const move = {
  name: "book", loop: true,
  planted: [["near", 0, 119], ["far", 0, 119]],
  pose: through("book", {
    late: { hip: 0, chest: 3, head: 6, things: 3 }, hold: 12,
    // His eyes go along the line and jump back.
    more: [[14, { gaze: [-.2, .7] }], [30, { gaze: [.5, .72] }], [38, { gaze: [-.2, .8] }], [54, { gaze: [.5, .8] }]],
    add: (d) => breath(d, 60, .8),
  }),
};
