import type { Pose } from "./PixelCharacter";

// Seconds on the film clock. Scene changes and actor cues read this same table.
export const filmContacts = {
  catchPaper: 2,
  releasePaper: 5.65,
  ring: 8.4,
  drawerArrival: 20.7,
  drawerLook: 21.8,
  liftPaper: 24.9,
  digitize: 29.5,
  send: 34.55,
  receive: 38.65,
  confirm: 41.25,
  confirmedOnPhone: 43.35,
  appointmentAlert: 46.8,
  appointmentPoint: 48.05,
  managerSeat: 51,
  managerOwner: 55.5,
  signClinic: 58.2,
  signCenter: 60,
  signLab: 62,
  signCompany: 64,
  centerPoint: 66.2,
  caperHeart: 69.8,
  caperPoint: 72.2,
  farewell: 77.85,
} as const;

export type FilmContact = keyof typeof filmContacts;
type Point = readonly [x: number, y: number];
type Target = Point | ((portrait: boolean) => Point);
type ContactDirection = "left" | "right";
type Action = {
  pose: Pose;
  target?: Target;
  side?: ContactDirection;
  arrival?: number;
  hold?: number;
  leave?: number;
};

// Points in the same 1400×850 space as the illustrated world. "side" is the
// approach side. A label is touched from its edge, outside its type.
const actions: Record<FilmContact, Action> = {
  catchPaper: { pose: "net", arrival: .65, hold: .22, leave: .65 },
  releasePaper: { pose: "sneak" },
  ring: { pose: "startled", hold: .4 },
  drawerArrival: { pose: "climb" },
  drawerLook: { pose: "edge", target: [678, 615], side: "left", hold: .7 },
  liftPaper: { pose: "push", arrival: .72, hold: .22 },
  digitize: { pose: "magic", arrival: .6, hold: .19 },
  send: { pose: "push", target: [596, 611], side: "left", arrival: .76, hold: .22 },
  receive: { pose: "walk", target: [505, 450], side: "left", arrival: .72 },
  confirm: { pose: "push", target: [525, 598], side: "right", arrival: .79, hold: .23 },
  confirmedOnPhone: { pose: "cheer", hold: .38 },
  appointmentAlert: { pose: "startled", hold: .35 },
  appointmentPoint: { pose: "point", target: [594, 625], side: "left", arrival: .55, hold: .7 },
  managerSeat: { pose: "sit", target: [581, 224], side: "right", arrival: .9, hold: 3.9 },
  managerOwner: { pose: "oneEye", target: [589, 368], side: "right", arrival: .4, hold: .82 },
  signClinic: { pose: "ladder", target: [889, 177], side: "left", arrival: .68, hold: .18 },
  signCenter: { pose: "ladder", target: [777, 177], side: "left", arrival: .68, hold: .18 },
  signLab: { pose: "ladder", target: [665, 177], side: "left", arrival: .68, hold: .18 },
  signCompany: { pose: "ladder", target: [553, 177], side: "left", arrival: .68, hold: .18 },
  centerPoint: { pose: "point", target: (portrait) => [793, portrait ? 362 : 376], side: "left", arrival: .72, hold: 1.44 },
  caperHeart: { pose: "heart", target: (portrait) => [1017, portrait ? 275 : 289], side: "left", arrival: .58, hold: 1 },
  caperPoint: { pose: "point", target: (portrait) => [1013, portrait ? 355 : 369], side: "left", arrival: .64, hold: .76 },
  farewell: { pose: "wave" },
};

const events = (Object.keys(filmContacts) as FilmContact[]).map((name) => ({
  name, at: filmContacts[name], ...actions[name],
}));

// The long beats follow the action. Contact poses are held across a short
// settle after the event, then the performance returns to the next beat.
const poses: readonly (readonly [number, Pose])[] = [
  [0, "leap"], [filmContacts.catchPaper - .22, "net"], [2.65, "land"],
  [5, "sneak"], [filmContacts.ring - .16, "startled"], [9.05, "suspicious"],
  [15, "run"], [18.05, "climb"], [21, "edge"], [22.55, "think"],
  [24, "push"], [25.22, "talk"], [29, "magic"],
  [filmContacts.send - .3, "push"], [34.96, "cheer"], [36, "walk"],
  [39, "suspicious"], [filmContacts.confirm - .32, "push"], [41.65, "watch"],
  [filmContacts.confirmedOnPhone - .02, "cheer"], [46, "watch"],
  [filmContacts.appointmentAlert - .02, "startled"], [filmContacts.appointmentPoint - .25, "point"],
  [50, "sit"], [filmContacts.managerOwner - .3, "oneEye"], [57, "ladder"],
  [65, "point"], [69, "heart"], [filmContacts.caperPoint - .3, "point"],
  [74, "talk"], [filmContacts.farewell, "wave"],
];

export function choreographyEase(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

export function filmActionAt(seconds: number, portrait: boolean) {
  const index = poses.findIndex(([at]) => at > seconds);
  const pose = poses[index < 0 ? poses.length - 1 : Math.max(0, index - 1)][1];
  const active = events.filter((cue) => {
    const start = cue.at - (cue.arrival ?? .32);
    return seconds >= start && seconds <= cue.at + (cue.hold ?? .18) + (cue.leave ?? .47);
  });
  const event = active[active.length - 1];
  if (!event) return { pose, event: undefined, target: undefined, weight: 0 };
  const target = typeof event.target === "function" ? event.target(portrait) : event.target;
  const weight = choreographyEase((seconds - event.at + (event.arrival ?? .32)) / (event.arrival ?? .32))
    * (1 - choreographyEase((seconds - event.at - (event.hold ?? .18)) / (event.leave ?? .47)));
  return { pose, event, target, weight };
}

const grips: Partial<Record<Pose, Point>> = {
  net: [.76, .46], push: [.78, .40], magic: [.72, .30],
  edge: [.69, .64], point: [.73, .20], ladder: [.50, .11],
  heart: [.68, .33], sit: [.87, .65], oneEye: [.68, .54],
  talk: [.74, .23], land: [.68, .68], sneak: [.71, .48], walk: [.80, .91],
};

export function filmGrip(pose: Pose, facing: number): Point {
  const [x, y] = grips[pose] ?? [.70, .48];
  return [facing === -1 ? 1 - x : x, y];
}

export function filmPaperGripAt(seconds: number) {
  if (seconds >= filmContacts.catchPaper && seconds < filmContacts.releasePaper + .62) {
    return 1 - choreographyEase((seconds - filmContacts.releasePaper) / .62);
  }
  if (seconds >= filmContacts.liftPaper && seconds < filmContacts.digitize + 1.15) {
    return 1 - choreographyEase((seconds - filmContacts.digitize) / 1.15);
  }
  return 0;
}

export function filmFacingAt(seconds: number, actorX: number, cardX: number, side?: ContactDirection) {
  if (side) return side === "right" ? -1 : 1;
  if (seconds < 8 || (seconds >= 15 && seconds < 24) || (seconds >= 36 && seconds < 39)) {
    return cardX < actorX ? -1 : 1;
  }
  if ((seconds >= 34 && seconds < 36) || (seconds >= 50 && seconds < 57)) return -1;
  return 1;
}
