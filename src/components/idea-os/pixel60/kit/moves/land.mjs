// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// Match the open arms and extended shoes of leap. Catch the ground with the
// near foot, load both knees, and let the arms swing past the recovering chest.
import { arm, bump, curve, foot, keys, roll, stand } from "../tool/motion.mjs";

export const move = {
  name:"land", from:"free", site:[-1,2],
  planted:[["near",3,59],["far",4,59]],
  pose(t) {
    const f=59*t, path=(...points)=>curve(f,points);
    const body={
      hip:[path([0,0],[6,4],[11,6],[17,4],[34,0],[44,-1.5],[59,0]),
        path([0,-21],[3,-14],[7,10],[11,21],[15,18],[27,-9],[34,-13],[45,-7],[54,-9.5],[59,-9])],
      lean:path([0,3],[4,6],[11,19],[13,20],[23,8],[34,-2],[38,-2.5],[48,1.5],[59,0]),
      stretch:path([0,1.03],[4,1],[11,.91],[14,.925],[29,1.019],[34,1.01],[46,.99],[59,1]),
    };
    const near=path([0,198],[3,201],[11,128],[15,110],[23,97],[34,112],[39,116],[50,105],[59,108]);
    const far=path([0,-10],[5,-14],[8,1],[11,34],[17,72],[22,81],[34,66],[41,63],[52,75],[59,72]);
    return {
      ...stand(), ...body,
      gaze:[keys(f,[[0,.7],[6,.64],[11,.6],[19,.53],[34,.3],[55,0]]),
        keys(f,[[0,.8],[4,.82],[11,.4],[19,-.2,"fast"],[34,0],[45,.09],[56,0]])],
      nod:[path([0,1],[11,4],[15,5],[26,1],[34,0],[46,-1],[59,0]),
        path([0,-1],[4,-2],[11,7],[14,9],[28,0],[34,-1],[40,-2],[48,1],[59,0])],
      tilt:path([0,1],[4,-1],[11,5],[15,8],[27,-2],[34,-3],[47,1],[59,0]),
      lids:.4*bump(f,4,11,17)+.24*bump(f,41,44,48),
      face:{watch:path([0,1],[11,0]),strain:path([0,0],[11,.7],[24,0]),proud:path([0,0],[15,0],[34,.8],[40,.7],[58,0])},
      talk:path([0,.1],[11,0],[18,.24],[34,0]),
      near:arm(body,"near",near,path([0,68],[5,69],[11,62],[16,52],[26,65],[34,62],[48,64],[59,63.1]),
        f<13?"open":"relax",{front:true,bend:path([0,0],[4,.14],[11,1])}),
      far:arm(body,"far",far,path([0,70],[5,71],[11,60],[17,54],[27,64],[34,62],[49,65],[59,63.2]),
        f<18?"open":"relax",{bend:path([0,0],[5,-.35],[11,-1])}),
      back:f<3 ? foot(path([0,-32],[3,roll(-30,4,-1).x]),path([0,-3],[3,0]),path([0,-10],[3,-4]),-1)
        : roll(-30,path([3,4],[7,0]),-1),
      front:f<4 ? foot(path([0,34],[4,28]),path([0,-4],[4,0]),path([0,-12],[4,0])) : roll(28,0),
    };
  },
};
