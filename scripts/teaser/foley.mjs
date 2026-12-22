import { writeFileSync } from 'node:fs';

const outputPath = process.argv[2];
if (!outputPath) {
  console.error('Usage: node scripts/teaser/foley.mjs output.wav');
  process.exit(1);
}

const sampleRate = 48_000;
const frames = sampleRate * 36;
const left = new Float64Array(frames);
const right = new Float64Array(frames);
const twoPi = Math.PI * 2;
let seed = 0x50797865;

function noise() {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return (seed >>> 0) / 2_147_483_648 - 1;
}

function onePole(hz) {
  return 1 - Math.exp(-twoPi * hz / sampleRate);
}

function ramp(progress) {
  const bounded = Math.min(1, Math.max(0, progress));
  return Math.sin(bounded * Math.PI / 2) ** 2;
}

function layer(at, duration, gain, startPan, endPan, source) {
  const startFrame = Math.round(at * sampleRate);
  const length = Math.round(duration * sampleRate);
  for (let i = 0; i < length && startFrame + i < frames; i += 1) {
    const progress = i / (length - 1);
    const position = startPan + (endPan - startPan) * progress;
    const angle = (position + 1) * Math.PI / 4;
    const sample = source(i / sampleRate, progress) * gain;
    left[startFrame + i] += sample * Math.cos(angle);
    right[startFrame + i] += sample * Math.sin(angle);
  }
}

function bandNoise(low, high) {
  let upper = 0;
  let lower = 0;
  const lowerCoefficient = onePole(low);
  const fixedUpperCoefficient = onePole(high);

  return (upperCoefficient = fixedUpperCoefficient) => {
    const white = noise();
    upper += (white - upper) * upperCoefficient;
    lower += (upper - lower) * lowerCoefficient;
    return upper - lower;
  };
}

function click(at, gain, pan, texture = 3100, duration = 0.026) {
  const grain = bandNoise(texture / 5, texture);
  layer(at, duration, gain, pan, pan, (t, progress) => {
    const envelope = ramp(t / 0.0012) * Math.exp(-progress * 7) * ramp((1 - progress) / 0.12);
    return grain() * envelope;
  });
}

function impact(at, gain, pan, weight = 133, texture = 1200) {
  const body = bandNoise(72, 420);
  const contact = bandNoise(210, texture);
  // A few heavily damped pressure cycles give the collision weight.
  layer(at, 0.133, gain, pan, pan, (t, progress) => {
    const knock = Math.sin(twoPi * weight * t * (1 - 1.4 * t)) * Math.exp(-t * 58);
    const material = body() * Math.exp(-t * 30) + contact() * Math.exp(-t * 95);
    return (knock * 0.62 + material * 0.75) * ramp(t / 0.002) * ramp((1 - progress) / 0.25);
  });
}

function sweep(at, duration, gain, startPan, endPan, startCutoff, endCutoff, attack = 0.4) {
  const air = bandNoise(285, endCutoff);
  const ratio = endCutoff / startCutoff;
  layer(at, duration, gain, startPan, endPan, (_, progress) => {
    const cutoff = startCutoff * ratio ** progress;
    const envelope = ramp(progress / attack) * ramp((1 - progress) / (1 - attack));
    return air(onePole(cutoff)) * envelope;
  });
}

function paper(at, duration, gain, startPan, endPan) {
  sweep(at, duration, gain, startPan, endPan, 1100, 4600, 0.26);
  click(at + duration * 0.17, gain * 0.44, startPan, 5300, 0.018);
  click(at + duration * 0.63, gain * 0.35, endPan, 3900, 0.022);
}

// Window, pointer, and Pixel's entrance.
impact(0.12, 0.33, -0.07, 203, 2200);
click(0.134, 0.27, 0.04, 4000);
click(1.6, 0.37, 0.25, 3900);
click(1.654, 0.19, 0.25, 2300);
sweep(3.65, 0.43, 0.19, -0.57, 0.33, 950, 3450);
impact(4.12, 0.44, 0.11, 126, 2000);
paper(4.142, 0.095, 0.089, 0.14, 0.35);
impact(6.2, 0.54, -0.025, 112, 950);
click(6.204, 0.21, -0.02, 3150, 0.037);

// Portfolio panels and the phone.
sweep(8.34, 0.52, 0.24, -0.52, 0.57, 1350, 3900, 0.53);
paper(8.66, 0.2, 0.10, 0.1, 0.34);
click(10.7, 0.40, 0.15, 2850);
impact(10.716, 0.16, 0.18, 191, 2400);
paper(12.72, 0.31, 0.21, -0.38, 0.14);
paper(12.843, 0.24, 0.14, 0.25, -0.07);
paper(13.04, 0.135, 0.10, 0.02, 0.39);
sweep(15.48, 0.53, 0.22, 0.63, -0.32, 3600, 1270, 0.37);
impact(16.2, 0.34, 0.06, 155, 2250);
click(16.214, 0.17, 0.16, 4000);
click(18.95, 0.26, -0.12, 1800);
sweep(19.03, 0.46, 0.13, -0.15, 0.14, 3200, 1560, 0.31);
click(21, 0.32, 0.21, 2400);
impact(21.005, 0.12, 0.21, 214, 2400);
sweep(22.65, 0.53, 0.22, -0.46, 0.45, 950, 3650);

// Dry graphite strokes and irregular typing.
for (const [offset, duration, pan, gain, roughness] of [
  [0, 0.165, -0.3, 0.19, 3100],
  [0.173, 0.134, -0.14, 0.17, 4100],
  [0.293, 0.16, 0.04, 0.19, 3200],
  [0.469, 0.24, 0.19, 0.20, 2600],
]) {
  const graphite = bandNoise(720, roughness);
  layer(23.6 + offset, duration, gain, pan, pan + 0.12, (t, progress) => {
    const pressure = 0.80 + 0.14 * Math.sin(twoPi * (23 * t + 17 * t * t));
    return graphite() * pressure * ramp(progress / 0.14) * ramp((1 - progress) / 0.28);
  });
}

for (const [offset, pan, strength, texture] of [
  [0, -0.21, 0.32, 2600], [0.059, 0.11, 0.26, 3100], [0.116, -0.07, 0.28, 3100],
  [0.212, 0.25, 0.28, 2900], [0.248, -0.19, 0.24, 2300], [0.326, 0.14, 0.30, 3350],
  [0.467, -0.09, 0.23, 2700], [0.528, 0.03, 0.30, 2550], [0.642, 0.22, 0.34, 2900],
]) {
  click(25.55 + offset, strength, pan, texture);
  click(25.55 + offset + 0.018, strength * 0.33, pan, 1450, 0.022);
}

// Launch and sign-off.
click(27.68, 0.53, 0.05, 3900);
impact(27.702, 0.52, 0, 108, 1850);
sweep(27.72, 0.77, 0.36, -0.52, 0.63, 630, 4900, 0.35);
sweep(27.785, 0.45, 0.16, 0.40, -0.43, 790, 2200, 0.24);
paper(29.9, 0.46, 0.24, 0.46, -0.35);
impact(30.45, 0.50, -0.07, 141, 1550);
click(30.483, 0.18, 0.09, 2050, 0.048);
impact(32.65, 0.33, 0.13, 247, 2700);
paper(32.665, 0.28, 0.19, 0.14, -0.23);
click(34.75, 0.21, 0.23, 6200, 0.039);
sweep(34.752, 0.285, 0.15, 0.13, 0.46, 7800, 3850, 0.10);
click(34.794, 0.14, 0.42, 7200, 0.026);
click(34.859, 0.10, 0.31, 5400, 0.024);

const channels = 2;
const bits = 16;
const frameBytes = channels * bits / 8;
const dataBytes = frames * frameBytes;
const wav = Buffer.alloc(44 + dataBytes);
wav.write('RIFF', 0);
wav.writeUInt32LE(wav.length - 8, 4);
wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(channels, 22);
wav.writeUInt32LE(sampleRate, 24);
wav.writeUInt32LE(sampleRate * frameBytes, 28);
wav.writeUInt16LE(frameBytes, 32);
wav.writeUInt16LE(bits, 34);
wav.write('data', 36);
wav.writeUInt32LE(dataBytes, 40);

let peak = 0;
for (let i = 0; i < frames; i += 1) {
  peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
}
const peakDb = -13;
const pcmScale = 32_767 * 10 ** (peakDb / 20) / peak;
for (let i = 0; i < frames; i += 1) {
  const byteOffset = 44 + i * frameBytes;
  wav.writeInt16LE(Math.round(left[i] * pcmScale), byteOffset);
  wav.writeInt16LE(Math.round(right[i] * pcmScale), byteOffset + 2);
}
writeFileSync(outputPath, wav);
console.log(`Rendered 36 seconds of stereo foley at ${peakDb} dBFS peak to ${outputPath}`);
