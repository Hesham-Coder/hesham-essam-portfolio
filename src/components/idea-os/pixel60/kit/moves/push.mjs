// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// Both palms belong to the window. Let the back heel, hips and shoulders
// take turns loading the contact and catching it when the pane moves.
import { curve, hand, roll, stand, windowGive } from "../tool/motion.mjs";

export const move = {
  name:"push", loop:true, straight:true,
  planted:[["near",0,59],["far",0,59]],
  rests:[["near",0,59],["far",0,59]],
  pose(t) {
    const f=60*t, give=windowGive(t);
    const cycle=(...points)=>curve(f,[...points.map(([i,v])=>[i-60,v]),...points,...points.map(([i,v])=>[i+60,v])]);
    const heel=cycle([6,12],[15,8],[25,20],[29,28],[34,32],[38,30],[46,17],[56,14]);
    return {
      ...stand(),
      back:roll(-44,heel,-1), front:roll(30,0),
      hip:[cycle([6,3],[15,1],[25,0],[33,9],[38,10],[48,5],[55,4]),
        cycle([6,1],[15,5],[25,13],[27,12],[32,1],[35,-3],[38,-2],[46,4],[55,0])],
      lean:cycle([6,21],[14,22],[25,25],[29,26],[34,25],[38,22],[44,21],[51,22.5]),
      stretch:cycle([6,.985],[25,.965],[30,.97],[38,1.01],[46,.985],[55,.995]),
      tilt:cycle([6,-14],[17,-12],[25,-13],[31,-15],[38,-14],[42,-12],[51,-15.5]),
      nod:[cycle([6,0],[17,-1],[25,0],[32,2],[38,0],[46,-1],[54,1]),
        cycle([6,1],[18,2],[25,6],[32,6],[38,0],[41,-2],[49,3])],
      gaze:[cycle([6,.95],[19,1],[25,.9],[33,1],[38,.95],[50,.79]),
        cycle([6,0],[15,.26],[25,.1],[32,-.18],[38,0],[51,.12])],
      lids:cycle([6,0],[16,.16],[25,.5],[29,.58],[35,.02],[38,.08],[47,.23],[55,0]),
      face:{found:cycle([6,.5],[21,0],[31,0],[38,.7],[43,.85],[52,.27]),
        strain:cycle([6,.3],[25,1],[30,1],[38,.3],[44,.12],[51,.48])},
      near:hand(70+give,-138,"open",-58,{bend:1,front:true,swung:true}),
      far:hand(77+give,-188,"open",-60,{bend:-1,swung:true}),
    };
  },
};
