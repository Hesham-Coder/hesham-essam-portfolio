/* The desktop's small sounds, made in the browser so that nothing is downloaded. All of them are short and quiet. */

export const SOUND_KEY = "idea-os:sound";
export function soundOn() {
  try { return localStorage.getItem(SOUND_KEY) !== "off"; } catch { return true; }
}

// A note: from one pitch to another, starting `at` seconds in and dying away over `length`.
type Note = [from: number, to: number, at: number, length: number, level: number, wave?: OscillatorType];
export const uiSounds = {
  tap: [[520, 380, 0, .05, .07, "triangle"]],
  open: [[330, 520, 0, .09, .07], [660, 880, .05, .12, .05]],
  close: [[520, 300, 0, .1, .07], [260, 180, .05, .1, .05]],
  minimize: [[700, 240, 0, .16, .05]],
  menu: [[440, 560, 0, .06, .06, "triangle"], [660, 740, .045, .07, .045, "triangle"]],
  pin: [[1900, 900, 0, .035, .07, "square"], [190, 110, .005, .09, .12, "triangle"]],
  tink: [[1500, 1350, 0, .07, .05, "triangle"]],
  cheer: [[523, 523, 0, .09, .06], [659, 659, .08, .09, .06], [784, 784, .16, .09, .06], [1046, 1046, .24, .24, .06]],
  call: [[660, 660, 0, .11, .07], [880, 880, .09, .2, .06]],
} satisfies Record<string, Note[]>;

let audio: AudioContext | undefined;

export function playUi(name: keyof typeof uiSounds) {
  // A browser allows sound only after a press, and a visitor who muted the site hears nothing.
  if (!soundOn() || !window.AudioContext || navigator.userActivation?.hasBeenActive === false) return;
  const context = audio ??= new AudioContext();
  if (context.state === "suspended") void context.resume().catch(() => undefined);
  for (const [from, to, at, length, level, wave = "sine"] of uiSounds[name] as Note[]) {
    const start = context.currentTime + at, tone = context.createOscillator(), gain = context.createGain();
    tone.type = wave;
    tone.frequency.setValueAtTime(from, start);
    tone.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(level, start + .008);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    tone.connect(gain).connect(context.destination);
    tone.start(start);
    tone.stop(start + length + .02);
  }
}
