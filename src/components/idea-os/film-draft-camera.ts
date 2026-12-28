type CameraPoint = readonly [focusX: number, focusY: number, viewWidth: number];
type CameraCue = { at: number; desktop: CameraPoint; portrait: CameraPoint; rest?: boolean };
type CameraProfile = "desktop" | "portrait";
type Bounds = { left: number; top: number; right: number; bottom: number };
type ActorPoint = readonly [x: number, y: number, width: number];
type CardPoint = readonly [x: number, y: number, scale: number, angle: number];
type Contact = { target: readonly [number, number]; grip: readonly [number, number]; weight: number };

// Width is the visible span in world units. Portrait has its own marks for the
// props and faces, independent of the height of the surrounding controls.
const cues: readonly CameraCue[] = [
  { at: 0, desktop: [962, 491, 750], portrait: [965, 497, 469] },
  { at: 2, desktop: [1025, 476, 683], portrait: [1017, 490, 414] },
  { at: 4.2, desktop: [1016, 512, 725], portrait: [1000, 521, 423] },
  { at: 7.7, desktop: [1051, 505, 741], portrait: [1037, 502, 414] },
  { at: 9.4, desktop: [1028, 518, 681], portrait: [1016, 513, 392] },
  { at: 11.5, desktop: [951, 496, 755], portrait: [965, 506, 432] },
  { at: 15, desktop: [804, 520, 682], portrait: [804, 523, 368] },
  { at: 17.6, desktop: [729, 573, 575], portrait: [733, 577, 355] },
  { at: 20.4, desktop: [720, 528, 602], portrait: [725, 534, 363] },
  { at: 22.25, desktop: [699, 521, 555], portrait: [702, 486, 278] },
  { at: 24.05, desktop: [697, 504, 564], portrait: [697, 475, 281] },
  { at: 25.7, desktop: [691, 452, 595], portrait: [695, 432, 301] },
  { at: 27.5, desktop: [693, 425, 680], portrait: [695, 418, 430] },
  { at: 29.75, desktop: [664, 417, 1050], portrait: [700, 424, 798] },
  { at: 31, desktop: [685, 395, 1104], portrait: [717, 432, 917] },
  { at: 32, desktop: [699, 396, 1100], portrait: [709, 408, 764] },
  { at: 33.5, desktop: [709, 449, 999], portrait: [681, 422, 549] },
  { at: 35.4, desktop: [665, 505, 838], portrait: [650, 521, 401] },
  { at: 37, desktop: [561, 528, 844], portrait: [564, 534, 391] },
  { at: 39.5, desktop: [429, 530, 643], portrait: [424, 536, 366] },
  { at: 41, desktop: [412, 528, 564], portrait: [411, 536, 343] },
  { at: 42.25, desktop: [483, 516, 691], portrait: [485, 529, 418] },
  { at: 43.6, desktop: [635, 526, 836], portrait: [620, 530, 430] },
  { at: 45.8, desktop: [671, 522, 793], portrait: [633, 536, 427] },
  { at: 47.5, desktop: [667, 513, 748], portrait: [643, 507, 420] },
  { at: 49.4, desktop: [536, 329, 815], portrait: [533, 332, 439] },
  { at: 50, desktop: [551, 307, 764], portrait: [548, 309, 444] },
  { at: 51.25, desktop: [565, 303, 735], portrait: [557, 304, 443] },
  { at: 52.65, desktop: [583, 306, 725], portrait: [567, 305, 442] },
  { at: 54.1, desktop: [577, 310, 754], portrait: [560, 310, 440] },
  { at: 55.6, desktop: [553, 303, 805], portrait: [554, 306, 448] },
  { at: 57.2, desktop: [585, 287, 898], portrait: [580, 291, 483] },
  { at: 59.8, desktop: [699, 235, 1009], portrait: [703, 228, 541] },
  { at: 62, desktop: [759, 205, 897], portrait: [741, 220, 551] },
  { at: 63.3, desktop: [777, 317, 932], portrait: [777, 285, 493] },
  { at: 64.8, desktop: [879, 365, 768], portrait: [880, 329, 414] },
  { at: 66.8, desktop: [909, 359, 698], portrait: [905, 338, 398] },
  { at: 69, desktop: [1004, 367, 745], portrait: [1017, 347, 490] },
  { at: 71.4, desktop: [1119, 366, 730], portrait: [1115, 350, 409] },
  { at: 73.1, desktop: [1094, 366, 714], portrait: [1083, 369, 477] },
  { at: 74.25, desktop: [977, 334, 607], portrait: [970, 349, 419] },
  { at: 75.7, desktop: [853, 272, 288], portrait: [849, 287, 269] },
  { at: 76.8, desktop: [778, 258, 278], portrait: [778, 279, 262] },
  { at: 77.95, desktop: [756, 262, 321], portrait: [754, 284, 300] },
  // The final 0.8s is a deliberate rest. Its zero derivative also lands the pullback.
  { at: 79.2, desktop: [773, 325, 699], portrait: [757, 349, 407], rest: true },
  { at: 80, desktop: [773, 325, 699], portrait: [757, 349, 407], rest: true },
];

const zoomRate = Math.log(2) / 2;
const zoomEase = .15;

function zoomTrack(profile: CameraProfile) {
  let area = 0;
  const points = cues.map(({ at, rest, [profile]: [, , width] }) => ({
    at: rest && at < 80 ? at - zoomEase : at,
    logWidth: Math.log(width),
  }));

  return points.map(({ at }) => {
    // Widen any framing that would require an abrupt push or pull elsewhere.
    const logWidth = Math.max(...points.map((point) => point.logWidth - zoomRate * Math.abs(point.at - at)));
    return { at, logWidth };
  }).map((point, index, track) => {
    const previous = track[index - 1];
    if (previous) area += (point.at - previous.at) * (point.logWidth + previous.logWidth) / 2;
    return { at: point.at, logWidth: point.logWidth, area };
  });
}

const zoomTracks = { desktop: zoomTrack("desktop"), portrait: zoomTrack("portrait") };

function zoomAt(seconds: number, profile: CameraProfile) {
  const track = zoomTracks[profile];

  function integral(at: number) {
    const next = track.findIndex((point) => point.at > at);
    const point = track[next === -1 ? track.length - 1 : Math.max(0, next - 1)];
    const duration = at - point.at;
    const following = next > 0 ? track[next] : undefined;
    const slope = following ? (following.logWidth - point.logWidth) / (following.at - point.at) : 0;
    return point.area + duration * (point.logWidth + duration * slope / 2);
  }

  // Averaging log width rounds each join without changing the maximum rate.
  return Math.exp((integral(seconds + zoomEase) - integral(seconds - zoomEase)) / (2 * zoomEase));
}

export function filmCameraAt(seconds: number, portrait: boolean): CameraPoint {
  const profile = portrait ? "portrait" : "desktop";
  const next = cues.findIndex((cue) => cue.at > seconds);
  if (next === -1) return cues[cues.length - 1][profile];
  if (next === 0) return cues[0][profile];

  const start = cues[next - 1];
  const end = cues[next];
  if (start.rest && end.rest) return start[profile];
  const before = cues[Math.max(0, next - 2)];
  const after = cues[Math.min(cues.length - 1, next + 1)];
  const duration = end.at - start.at;
  const t = (seconds - start.at) / duration;
  const t2 = t * t;
  const t3 = t2 * t;

  function sample(axis: 0 | 1) {
    const value = (cue: CameraCue) => cue[profile][axis];
    const rate = (left: CameraCue, right: CameraCue) => (value(right) - value(left)) / (right.at - left.at);
    // Each knot uses the same velocity on both sides, in world units per second.
    const startVelocity = start.rest ? 0 : rate(before, end);
    const endVelocity = end.rest ? 0 : rate(start, after);
    return (2 * t3 - 3 * t2 + 1) * value(start)
      + (t3 - 2 * t2 + t) * duration * startVelocity
      + (-2 * t3 + 3 * t2) * value(end)
      + (t3 - t2) * duration * endVelocity;
  }

  return [sample(0), sample(1), zoomAt(seconds, profile)];
}

const actorAspect = 201 / 240;
const safeTop = 15;
const gutter = 14;
const propGap = 11;

function blend(from: number, to: number, progress: number) {
  return from + (to - from) * progress;
}

function ramp(seconds: number, from: number, to: number) {
  const progress = Math.max(0, Math.min(1, (seconds - from) / (to - from)));
  return progress * progress * (3 - 2 * progress);
}

function reserve(seconds: number, enter: number, exit: number) {
  return ramp(seconds, enter - .75, enter) * (1 - ramp(seconds, exit, exit + .75));
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function fittedFocus(focus: number, start: number, end: number, viewRadius: number) {
  const min = end - viewRadius;
  const max = start + viewRadius;
  return min <= max ? clamp(focus, min, max) : (start + end) / 2;
}

export function filmStageAt(seconds: number, width: number, height: number, pixel: ActorPoint, card: CardPoint, cardOpacity: number, contact?: Contact) {
  const aspect = width / height;
  const portrait = aspect < 1.2;
  const sideStage = aspect > 3;
  const [authoredX, authoredY, authoredWidth] = filmCameraAt(seconds, portrait);
  // The camera needs a minimum vertical span on wider, shallower screens.
  const scale = Math.min(width, height * 2) / authoredWidth;
  const viewWidth = width / scale;
  const [cardX, cardY, cardScale, cardAngle] = card;
  const angle = cardAngle * Math.PI / 180;
  const sin = Math.abs(Math.sin(angle));
  const cos = Math.abs(Math.cos(angle));
  const cardHalfWidth = (117 * cos + 73 * sin) * cardScale;
  const cardHalfHeight = (117 * sin + 73 * cos) * cardScale;
  const followCard = ramp(cardOpacity, 0, .08);
  const cardFocusX = blend(authoredX, fittedFocus(authoredX, cardX - cardHalfWidth, cardX + cardHalfWidth, (width / 2 - gutter) / scale), followCard);
  const cardFocusY = blend(authoredY, fittedFocus(authoredY, cardY - cardHalfHeight, cardY + cardHalfHeight, (height / 2 - gutter) / scale), followCard);
  const clinicProof = reserve(seconds, 63.3, 69.65);
  const caperProof = reserve(seconds, 68.1, 74.4);
  const caperFloor = ramp(seconds, 67.35, 68.1) * (1 - ramp(seconds, 74, 74.25));
  const clinicBottom = portrait ? 440 : 453;
  const caperBottom = portrait ? 419 : 436;
  const patientCross = ramp(seconds, 48.4, 48.65) * (1 - ramp(seconds, 49.5, 49.9));
  const patientFocus = Math.min(cardFocusY, 369 + (height / 2 - safeTop - propGap - 62 * actorAspect) / scale);
  const floorClearance = (height / 2 - gutter - propGap - 62 * actorAspect) / scale;
  const clinicFocus = blend(cardFocusY, Math.max(cardFocusY, clinicBottom - floorClearance), clinicProof);
  const caperFocus = blend(cardFocusY, Math.max(cardFocusY, caperBottom - floorClearance), caperFloor);
  const stagedFocusY = sideStage ? blend(cardFocusY, patientFocus, patientCross) : Math.max(clinicFocus, caperFocus);
  const safe = { left: gutter, right: width - gutter, top: safeTop, bottom: height - gutter };
  const maximumActorWidth = Math.min(safe.right - safe.left, (safe.bottom - safe.top) / actorAspect, width * (portrait ? .57 : .35), pixel[2] * scale);
  const weight = contact?.weight ?? 0;
  const fitContact = (focus: number, target: number, grip: number, span: number, before: number, after: number) =>
    clamp(focus, target + ((1 - grip) * span - after) / scale, target + (before - grip * span) / scale);
  const contactFocusX = contact
    ? blend(cardFocusX, fitContact(cardFocusX, contact.target[0], contact.grip[0], maximumActorWidth, width / 2 - safe.left, safe.right - width / 2), weight)
    : cardFocusX;
  const contactFocusY = contact
    ? blend(stagedFocusY, fitContact(stagedFocusY, contact.target[1], contact.grip[1], maximumActorWidth * actorAspect, height / 2 - safe.top, safe.bottom - height / 2), weight)
    : stagedFocusY;
  const managerFraming = reserve(seconds, 50, 57);
  const focusX = blend(contactFocusX, fittedFocus(contactFocusX, 364, 606, (width / 2 - 5) / scale), managerFraming);
  const focusY = blend(contactFocusY, fittedFocus(contactFocusY, 148, 458, (height / 2 - 5) / scale), managerFraming);
  const x = width / 2 - focusX * scale;
  const y = height / 2 - focusY * scale;
  const worldX = (value: number) => x + value * scale;
  const worldY = (value: number) => y + value * scale;
  const room: Bounds = { ...safe };

  function above(top: number, weight: number) {
    room.bottom = Math.min(room.bottom, blend(safe.bottom, worldY(top) - propGap, weight));
  }

  function below(bottom: number, weight: number) {
    room.top = Math.max(room.top, blend(safe.top, worldY(bottom) + propGap, weight));
  }

  function leftOf(left: number, weight: number) {
    room.right = Math.min(room.right, blend(safe.right, worldX(left) - propGap, weight));
  }

  const paperScene = (1 - ramp(seconds, 32.6, 33.05)) * followCard;
  const queueScene = reserve(seconds, 0, 15.7);
  const confirmLane = sideStage ? reserve(seconds, 39.5, 42.1) : 0;
  const receptionScene = reserve(seconds, 36.2, 44.1) * (1 - confirmLane);
  leftOf(570, reserve(seconds, sideStage ? 32.72 : 33.2, 48.55) * (1 - confirmLane));
  room.left = Math.max(room.left, blend(safe.left, worldX(518), confirmLane));
  room.left = Math.max(room.left, blend(safe.left, worldX(588) + propGap, reserve(seconds, 49.35, 57.55)));
  below(189, reserve(seconds, 56.85, 65));

  // Shallow frames leave room for Pixel beside the props. Standard frames
  // use the space over the counter and the floor below the proof windows.
  if (sideStage) {
    leftOf(cardX - cardHalfWidth, paperScene);
    leftOf(887, queueScene);
    leftOf(257, receptionScene);
    above(369, patientCross);
    leftOf(792, clinicProof);
    leftOf(1012, caperProof);
  } else {
    above(cardY - cardHalfHeight, paperScene);
    above(440, queueScene);
    above(369, reserve(seconds, 32.72, 33.2));
    above(472, receptionScene);
    below(clinicBottom, clinicProof);
    below(caperBottom, caperFloor);
    leftOf(1012, reserve(seconds, 74, 74.4));
  }

  const reservedWidth = Math.max(1, Math.min(
    room.right - room.left,
    (room.bottom - room.top) / actorAspect,
    width * (portrait ? .57 : .35),
    pixel[2] * scale,
  ));
  const reservedHalfWidth = reservedWidth / 2;
  const reservedHalfHeight = reservedHalfWidth * actorAspect;
  const reservedX = clamp(worldX(pixel[0]), room.left + reservedHalfWidth, room.right - reservedHalfWidth);
  const reservedY = clamp(worldY(pixel[1]), room.top + reservedHalfHeight, room.bottom - reservedHalfHeight);
  const actorWidth = blend(reservedWidth, maximumActorWidth, weight);
  const halfWidth = actorWidth / 2;
  const halfHeight = halfWidth * actorAspect;
  const alignedX = contact ? worldX(contact.target[0]) + (.5 - contact.grip[0]) * actorWidth : reservedX;
  const alignedY = contact ? worldY(contact.target[1]) + (.5 - contact.grip[1]) * actorWidth * actorAspect : reservedY;
  const actorX = clamp(blend(reservedX, alignedX, weight), safe.left + halfWidth, safe.right - halfWidth);
  const actorY = clamp(blend(reservedY, alignedY, weight), safe.top + halfHeight, safe.bottom - halfHeight);

  return { focusX, focusY, viewWidth, scale, x, y, portrait, actorX, actorY, actorWidth };
}
