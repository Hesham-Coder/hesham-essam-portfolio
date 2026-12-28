// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// polish: off with the glasses, out with the cloth, and like new.
import { through } from "../tool/through.mjs";
import { keySheet } from "../tool/keys.mjs";

const [, [, , looks], [, , pocket], [, , wipes], , [, , puts], [, , proud]] = keySheet.polish;
const rub = (x, y) => ({ ...wipes.near, x: wipes.near.x + x, y: wipes.near.y + y, grab: ["near rim", 1, -11 + x, 12 + y] });
export const move = {
  name: "polish",
  planted: [["near", 0, 213], ["far", 0, 213]],
  pose: through("polish", {
    late: { hip: 0, chest: 1, head: 3, near: 0, far: 2, things: 0 }, hold: 2,
    more: [
      // The glasses come off forwards and then down, never through his shoulder.
      [37, { specs: [1, 100, -208, -4] }],
      // The cloth comes out of his pocket with his hand, goes round the glass twice, and goes back.
      [80, { cloth: [12, -10, 0, 1], near: { ...pocket.near, x: -4, y: -106, a: 26 } }], [88, { near: rub(-6, 6) }], [98, { near: rub(8, -5) }], [105, { near: rub(-5, 5) }],
      [113, { cloth: [12, -10, 0, 1], near: { ...pocket.near, x: -2, y: -103, a: 30 } }],
      // The hand comes back to the glasses in front of him, and they go up together.
      [138, { specs: [1, 100, -206, -4], near: { ...looks.near } }],
      // Both hands let go before they go their own ways.
      [167, { near: { ...puts.near, x: -56, y: -200, a: 20, grab: ["near rim", 0, -16, 14] }, far: { ...puts.far, x: 124, y: -208, a: -110, grab: ["far rim", 0, 20, 14] } }],
      [188, { ...proud, shine: .4 }],
    ],
    add: (d) => { const k = Math.min(1, d / 20, (213 - d) / 20); return { hip: [1.4 * k * Math.sin(d / 50 * 2 * Math.PI), 0], tilt: .8 * k * Math.sin((d / 50 - .2) * 2 * Math.PI) }; },
  }),
};
