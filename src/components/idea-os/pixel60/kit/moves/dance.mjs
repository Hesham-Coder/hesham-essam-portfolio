// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// The two low beats are short. Stay light on the toes for a little longer.
// Wrap the control points too, so the last drawing leads into the first.
import { arm, curve, foot, roll, stand } from "../tool/motion.mjs";

export const move = {
  name:"dance", loop:true,
  planted:[["near",0,27],["far",18,49],["near",46,59]],
  pose(t) {
    const f=60*t;
    const cycle=(...points)=>curve(f,[...points.map(([i,v])=>[i-60,v]),...points,...points.map(([i,v])=>[i+60,v])]);
    const body={
      hip:[cycle([2,-12],[8,-13],[19,-4],[23,2],[29,14],[38,15],[42,13],[47,5],[53,0],[56,-5]),
        cycle([1,-19],[8,6],[13,-3],[23,-24],[30,-20],[38,6],[43,-3],[53,-23])],
      lean:cycle([2,-3],[8,-9],[11,-10],[23,0],[31,6],[38,10],[41,11],[53,0]),
      stretch:cycle([3,1.015],[8,.965],[18,1.018],[23,1.04],[33,1.01],[38,.965],[48,1.02],[53,1.04]),
    };
    const near=cycle([1,94],[8,52],[10,49],[23,150],[27,162],[38,214],[41,217],[46,190],[53,120]);
    const far=cycle([1,25],[8,-14],[10,-17],[23,40],[28,63],[38,96],[40,98],[53,36]);
    // The forward heel taps at 8. It returns under him before the other foot leaves.
    const heel=roll(60,-20);
    const front=f>=18 && f<=49
      ? roll(28,curve(f,[[18,0],[23,16],[28,0],[41,0],[46,9],[49,6]]))
      : foot(cycle([8,heel.x],[18,28],[49,roll(28,6).x],[53,40],[59,47]),
        cycle([3,-11],[8,0],[13,-12],[18,0],[49,0],[53,-14],[57,-17]),
        cycle([8,-20],[18,0],[49,6],[53,6],[57,-4]));
    const back=f>27 && f<46
      ? foot(curve(f,[[27,-30],[38,-56],[46,-30]]),curve(f,[[27,0],[38,-38],[46,0]]),
        curve(f,[[27,0],[38,-44],[46,0]]),-1)
      : roll(-30,cycle([3,0],[12,0],[23,26],[27,0],[46,0],[53,18]),-1);
    return {
      ...stand(), ...body, front, back,
      gaze:[cycle([4,.72],[8,.6],[23,.4],[34,.12],[38,.2],[53,.4]),
        cycle([4,.18],[8,0],[19,-.35],[23,-.2],[34,.13],[38,0],[49,-.33],[53,-.2])],
      nod:[cycle([8,-2],[23,0],[38,2],[53,0]),cycle([8,3],[10,4],[23,-2],[38,3],[40,4],[53,-2])],
      tilt:cycle([8,7],[10,9],[23,-3],[38,-8],[40,-9],[53,1]),
      lids:cycle([8,.15],[13,0],[23,0],[38,.15],[43,0],[53,0]),
      face:{joy:1}, talk:cycle([8,.5],[23,.8],[26,.88],[38,.5],[53,.8],[56,.88]),
      near:arm(body,"near",near,cycle([8,46],[23,62],[32,66],[38,69],[44,65],[53,58]),
        f>=30 && f<48?"open":"fist",{front:true,bend:cycle([8,1],[23,.6],[38,-.6],[53,1])}),
      far:arm(body,"far",far,cycle([8,70],[23,56],[38,46],[46,62],[53,60]),
        f>=6 && f<34?"open":"fist",{bend:cycle([8,-.4],[23,-1],[38,-1],[53,-1])}),
    };
  },
};
