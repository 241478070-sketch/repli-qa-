import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const audioDir = path.join(root, 'assets', 'audio');
const catalog = JSON.parse(readFileSync(path.join(root, 'catalog.json'), 'utf8'));
const sampleRate = 22050;
const twoPi = Math.PI * 2;

function writeWave(filePath, samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((sample, index) => data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(sample * 32767))), index * 2));
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  writeFileSync(filePath, Buffer.concat([header, data]));
}

function chime(seed, duration = 1.15, soft = false) {
  const count = Math.floor(sampleRate * duration);
  const notes = soft ? [392, 494, 587, 494] : [523 + (seed % 8) * 16, 659 + (seed % 5) * 13, 784 + (seed % 4) * 11];
  const samples = new Array(count);
  for (let i = 0; i < count; i += 1) {
    const t = i / sampleRate;
    const segment = Math.min(notes.length - 1, Math.floor(t / (duration / notes.length)));
    const localT = t - segment * (duration / notes.length);
    const attack = Math.min(1, localT / 0.025);
    const release = Math.min(1, Math.max(0, (duration / notes.length - localT) / 0.09));
    const env = attack * release * (soft ? 0.13 : 0.22);
    const fundamental = Math.sin(twoPi * notes[segment] * t);
    const overtone = Math.sin(twoPi * notes[segment] * 2.01 * t) * 0.18;
    const pulse = soft ? 0.72 + 0.28 * Math.sin(twoPi * 1.4 * t) : 1;
    samples[i] = (fundamental + overtone) * env * pulse;
  }
  return samples;
}

mkdirSync(audioDir, { recursive: true });
catalog.forEach((clip, index) => {
  const target = path.resolve(root, clip.audio);
  if (!target.startsWith(`${audioDir}${path.sep}`)) throw new Error(`Audio path outside catalog: ${clip.audio}`);
  writeWave(target, chime(index));
  console.log(`WAV cue generated: ${clip.id}`);
});
writeWave(path.join(audioDir, 'waiting-loop.wav'), chime(0, 1.8, true));
console.log('WAV cue generated: waiting-loop');
