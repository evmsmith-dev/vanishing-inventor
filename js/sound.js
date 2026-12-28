// Every sound is made here, so there are no audio files.
import { S } from './state.js';
import { say } from './game.js';
import { confetti } from './effects.js';

export function tone(f, at = 0, len = 0.5, vol = 0.12) {
  if (!S.ac || S.quiet) return;
  const o = S.ac.createOscillator(),
    v = S.ac.createGain(),
    t = S.ac.currentTime + at;
  o.type = 'triangle';
  o.frequency.value = f;
  v.gain.setValueAtTime(0, t);
  v.gain.linearRampToValueAtTime(vol, t + 0.02);
  v.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(v).connect(S.ac.destination);
  o.start(t);
  o.stop(t + len);
}
export const oops = () => {
  tone(494, 0, 0.16, 0.06);
  tone(415, 0.13, 0.28, 0.06);
};
export const buzz = (p) => {
  try {
    navigator.vibrate?.(p);
  } catch {}
};
export const chord = () => {
  confetti();
  [392, 523, 659].forEach((f, i) => tone(f, i * 0.12, 0.6));
  buzz([50, 50, 90]);
};
export function strike(i) {
  S.struck[i] = performance.now();
  const f = S.G.pitch[i];
  tone(f, 0, 1.1, 0.16);
  tone(f * 2.76, 0, 0.35, 0.04);
}
export function playTune() {
  S.tuneT.forEach(clearTimeout);
  sound();
  S.tuneT = S.G.tune.map((b, i) => {
    const f = S.G.pitch[b];
    tone(f, 0.15 + i * (S.easy ? 0.8 : 0.6), 0.9, 0.16);
    tone(f * 2.76, 0.15 + i * (S.easy ? 0.8 : 0.6), 0.3, 0.04);
    return 0;
  });
  say('Listen…', 3200);
}
export const sound = () => {
  try {
    S.ac ??= new AudioContext();
    S.ac.resume();
  } catch {}
};
