import { writeFileSync } from "node:fs";

const output = process.argv[2];
if (!output) throw new Error("Usage: node scripts/teaser/live-audio.mjs effects.wav");

const sampleRate = 48_000;
const frames = 75 * sampleRate;
const samples = new Float32Array(frames * 2);
const cycle = 2 * Math.PI;
let seed = 0x70697865;

function noise() {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return (seed >>> 0) / 2_147_483_648 - 1;
}

function filterCoefficient(hertz) {
  return 1 - Math.exp(-cycle * hertz / sampleRate);
}

function noiseBand(low, high) {
  let lower = 0;
  let upper = 0;
  const lowerCoefficient = filterCoefficient(low);
  const upperCoefficient = filterCoefficient(high);
  return (coefficient = upperCoefficient) => {
    const sample = noise();
    lower += (sample - lower) * lowerCoefficient;
    upper += (sample - upper) * coefficient;
    return upper - lower;
  };
}

function rise(position) {
  const bounded = Math.max(0, Math.min(1, position));
  return Math.sin(bounded * Math.PI / 2) ** 2;
}

function add(start, duration, gain, pan, endPan, source) {
  const offset = Math.round(start * sampleRate);
  const length = Math.round(duration * sampleRate);
  if (offset < 0 || offset + length > frames) throw new Error(`Effect out of range at ${start}s`);
  for (let i = 0; i < length; i += 1) {
    const position = i / (length - 1);
    const angle = (1 + pan + (endPan - pan) * position) * Math.PI / 4;
    const sample = gain * source(i / sampleRate, position);
    const index = (i + offset) * 2;
    samples[index] += sample * Math.cos(angle);
    samples[index + 1] += sample * Math.sin(angle);
  }
}

function tap(start, gain, pan, texture = 3900, duration = 0.045) {
  const grain = noiseBand(texture / 5, texture);
  add(start, duration, gain, pan, pan, (time, position) =>
    grain() * rise(time / 0.0009) * Math.exp(-position * 7) * rise((1 - position) / 0.17));
}

function thump(start, gain, pan, pitch) {
  const contact = noiseBand(170, 1450);
  add(start, 0.16, gain, pan, pan, (time, position) => {
    const body = Math.sin(cycle * pitch * time * (1 - 1.5 * time)) * Math.exp(-time * 56);
    const resonance = Math.sin(cycle * pitch * 1.69 * time) * Math.exp(-time * 100);
    return (body * 0.65 + resonance * 0.19 + contact() * Math.exp(-time * 86)) *
      rise(time / 0.0018) * rise((1 - position) / 0.3);
  });
}

function sweep(start, duration, gain, pan, endPan, low, high, attack) {
  const air = noiseBand(low * 0.42, high);
  const ratio = high / low;
  add(start, duration, gain, pan, endPan, (time, position) => {
    const envelope = rise(position / attack) * rise((1 - position) / (1 - attack));
    return air(filterCoefficient(low * ratio ** position)) * envelope;
  });
}

function ruffle(start, duration, gain, pan, endPan) {
  const fibers = noiseBand(520, 4300);
  add(start, duration, gain, pan, endPan, (time, position) => {
    const flutter = 0.59 + 0.24 * Math.sin(cycle * 23 * time) + 0.16 * Math.sin(cycle * 58.7 * time);
    return fibers() * flutter * rise(position / 0.12) * rise((1 - position) / 0.4);
  });
  tap(start + duration * 0.19, gain * 0.55, pan, 5600, 0.025);
  tap(start + duration * 0.68, gain * 0.47, endPan, 4000, 0.035);
}

function spring(start, gain, pan, pitch) {
  tap(start, gain * 0.62, pan, 4900, 0.034);
  add(start, 0.135, gain, pan, pan, (time, position) => {
    const pulse = Math.sin(cycle * pitch * (time - 2.4 * time * time));
    return pulse * rise(time / 0.002) * Math.exp(-time * 43) * rise((1 - position) / 0.26);
  });
}

function clink(start, gain, pan, pitch, duration) {
  tap(start, gain * 0.72, pan, 6100, 0.029);
  add(start, duration, gain, pan, pan, (time, position) => {
    const fundamental = Math.sin(cycle * pitch * time) * Math.exp(-position * 5);
    const overtone = Math.sin(cycle * pitch * 1.83 * time) * Math.exp(-position * 11);
    return (fundamental + overtone * 0.37) * rise(time / 0.0018) * rise((1 - position) / 0.33);
  });
}

// Knock, slide off the desk and straighten the glasses.
thump(0.35, 0.26, -0.24, 172);
thump(0.70, 0.24, -0.22, 161);
sweep(4.90, 0.73, 0.25, -0.41, 0.35, 1100, 3800, 0.66);
add(4.96, 0.36, 0.064, -0.41, 0.29, (time, position) => {
  const bend = Math.sin(cycle * (920 * time + 2350 * time ** 2 - 2300 * time ** 3));
  return bend * rise(position / 0.21) * rise((1 - position) / 0.47);
});
thump(6.1, 0.45, 0.20, 114);
tap(6.111, 0.29, 0.24, 2700);
clink(6.55, 0.12, 0.16, 1870, 0.13);
clink(6.608, 0.075, 0.25, 2390, 0.10);
ruffle(9, 0.26, 0.17, -0.09, 0.16);

// Folders and their contents.
spring(14, 0.23, -0.34, 278);
spring(14.4, 0.25, 0.01, 425);
spring(14.8, 0.22, 0.31, 338);
tap(18, 0.42, 0.25);
tap(18.05, 0.26, 0.25, 2600);
sweep(24, 0.42, 0.19, 0.25, -0.27, 930, 3100, 0.35);
ruffle(31, 0.37, 0.28, -0.31, 0.23);
ruffle(31.16, 0.29, 0.20, -0.14, 0.32);
ruffle(31.36, 0.22, 0.14, -0.05, 0.29);
clink(32.60, 0.07, 0.30, 2070, 0.16);
tap(32.646, 0.14, 0.31, 6100, 0.032);

// The desk opens to the building sequence.
sweep(46.8, 0.71, 0.33, -0.40, 0.44, 390, 2500, 0.45);
ruffle(46.86, 0.56, 0.15, -0.32, 0.30);
for (const [offset, pan, strength, texture] of [
  [0, -0.21, 0.35, 3000], [0.062, 0.09, 0.25, 3200], [0.125, -0.09, 0.32, 2800],
  [0.211, 0.23, 0.29, 2900], [0.265, -0.21, 0.24, 2850], [0.360, 0.15, 0.36, 3500],
  [0.481, 0.03, 0.22, 2700], [0.547, -0.16, 0.30, 2900], [0.617, 0.15, 0.35, 3200],
  [0.764, 0.21, 0.37, 2400],
]) {
  tap(48 + offset, strength, pan, texture);
  tap(48.019 + offset, strength * 0.36, pan, 1600, 0.025);
}
spring(52, 0.30, 0.12, 370);

// The last folder, empty sheet and tea.
ruffle(54, 0.52, 0.30, -0.28, 0.19);
thump(54.12, 0.12, -0.15, 224);
tap(54.34, 0.21, 0.07, 2800);
sweep(58, 0.39, 0.28, 0.37, -0.15, 1200, 4150, 0.48);
ruffle(58.29, 0.19, 0.28, -0.15, -0.17);
tap(58.46, 0.17, -0.17, 2300, 0.055);
ruffle(63.7, 0.43, 0.37, -0.28, 0.13);
ruffle(64.04, 0.33, 0.27, 0.13, 0.31);
tap(64.24, 0.25, 0.22, 5900, 0.075);
clink(71.60, 0.21, 0.26, 1380, 0.31);
clink(71.66, 0.088, 0.29, 2160, 0.21);
thump(71.68, 0.105, 0.26, 233);
sweep(74.20, 0.49, 0.35, 0.29, 0.13, 690, 3200, 0.2);

const bytesPerFrame = 4;
const dataBytes = frames * bytesPerFrame;
const wav = Buffer.alloc(44 + dataBytes);
wav.write("RIFF", 0);
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(sampleRate, 24);
wav.writeUInt32LE(sampleRate * bytesPerFrame, 28);
wav.writeUInt16LE(bytesPerFrame, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(dataBytes, 40);
samples.forEach((sample, i) => wav.writeInt16LE(Math.round(sample * 32_767), 44 + 2 * i));
writeFileSync(output, wav);
