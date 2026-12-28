// Written by docs/pixel-60/tool/install.mjs. Change it there, not here.
// A sleepy nod, a startled glance, then the knees drive the jump.
// The shoulders lag the push and the open hands stay up into the descent.
import { arm, bump, clamp, curve, fly, jump, keys, roll, stand } from "../tool/motion.mjs";

const at = f => f/59;
const air = { off:at(14), down:at(31), height:21 * 289 / 288 };
const lift = (f,start,end,degrees) => degrees * clamp((f-start)/(end-start)) ** 2;

export const move = {
  name: "wake", from: "free",
  planted: [["near",0,14],["far",0,14],["near",31,59],["far",31,59]],
  air: [14,31],
  pose(t) {
    const f = 59*t, flying = t > air.off && t < air.down;
    const path = (...points) => curve(f,points);
    const body = {
      hip: [path([0,3],[8,5],[14,-2],[23,-6],[31,-2],[37,3],[46,1],[53,-1],[59,0]),
        jump(t,{...air,start:6,gather:[at(8.5),13],high:-20,sink:[at(37),12],back:[at(50),-11]})],
      lean: path([0,11],[7,14],[10,12],[16,-3],[23,-9],[27,-8],[32,-2],[37,8],[40,9],[50,-2],[59,0]),
      stretch: path([0,.97],[9,.94],[15,1.055],[23,1.03],[30,1.04],[37,.955],[48,1.014],[59,1]),
    };
    const near = path([0,92],[7,88],[10,84],[17,160],[23,206],[26,211],[31,195],[37,146],[42,126],[51,101],[59,108]);
    const far = path([0,84],[8,90],[11,98],[18,20],[23,-34],[27,-41],[32,-21],[37,34],[44,63],[52,78],[59,72]);
    const nearToes = f<=14 ? lift(f,9,14,18) : lift(f,36,31,12);
    const farToes = f<=14 ? lift(f,9.5,14,16) : lift(f,36.5,31,11);
    return {
      ...stand(), ...body,
      nod: [path([0,4],[6,5],[12,1],[23,-3],[31,-2],[37,2],[45,4],[55,-1],[59,0]),
        path([0,9],[6,13],[10,7],[15,9],[23,-4],[31,-3],[37,5],[39,6],[49,-2],[59,0])],
      tilt: path([0,13],[6,18],[11,3],[17,-4],[23,-7],[30,-5],[37,5],[43,-5],[48,-3],[54,2],[59,0]),
      gaze: [keys(f,[[0,.1],[6,.1],[9,.58,"fast"],[23,.3],[37,.4],[40,1,"fast"],[46,.9],[55,0]]),
        keys(f,[[0,.5],[6,.5],[9,-.54,"fast"],[23,-.2],[30,.45],[37,0],[41,-.16],[54,0]])],
      lids: keys(f,[[0,1],[6,1],[9,0,"fast"]])+.1*bump(f,32,37,40)+.58*bump(f,48,50,53),
      face: { sad:keys(f,[[0,.5],[6,.65],[10,0]]), gasp:path([0,0],[6,0],[10,.85],[23,1],[30,.8],[37,0]),
        watch:path([0,0],[30,0],[37,1],[45,.9],[58,0]) },
      near: arm(body,"near",near,path([0,62],[9,55],[19,69],[23,66],[29,68],[37,60],[47,64],[59,63.1]),
        f>11 && f<38?"open":"relax",{front:true,bend:path([0,1],[15,1],[23,-.4],[27,-.7],[37,1])}),
      far: arm(body,"far",far,path([0,62],[10,51],[20,69],[23,66],[31,69],[37,60],[49,64],[59,63.2]),
        f<=13 || f>=48?"relax":f<34?"wave":"open",{bend:path([0,-1],[15,-1],[23,.5],[27,.75],[37,-1])}),
      back: flying ? fly(t,air,roll(-30,18,-1),roll(-30,12,-1),[at(23),-42,3,14]) : roll(-30,nearToes,-1),
      front: flying ? fly(t,air,roll(28,16),roll(28,11),[at(23),42,7,-14]) : roll(28,farToes),
    };
  },
};
