// Finishing touches: confetti, objects popping in, and soft background music.
import { g, calm } from './dom.js';
import { S } from './state.js';
import { tone } from './sound.js';

const COLORS = ['#ef6f6c', '#ffd257', '#3fa99b', '#7f7bd6', '#e0245e', '#ff9a5c'];
export function confetti(count = 40) {
  if (calm) return;
  const t = performance.now();
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2,
      v = 0.18 + Math.random() * 0.4;
    S.confetti.push({
      t,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 0.35,
      c: COLORS[i % 6],
      s: 5 + Math.random() * 6,
      spin: Math.random() * 9,
    });
  }
}
export function drawConfetti(now) {
  S.confetti = S.confetti.filter((p) => now - p.t < 1900);
  for (const p of S.confetti) {
    const k = Math.max(0, now - p.t);
    g.save();
    g.globalAlpha = Math.min(1, (1900 - k) / 500);
    g.translate(S.W / 2 + p.vx * k, S.H / 2 - S.cyOff + p.vy * k + 0.00042 * k * k);
    g.rotate(p.spin + k / 180);
    g.fillStyle = p.c;
    g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
    g.restore();
  }
}
// New objects grow into place with a small bounce
export function popIn(now) {
  const k = Math.max(0, Math.min(1, (now - S.popT) / 480));
  if (calm || k >= 1 || S.phase !== 'play') return;
  const c = k - 1,
    s = 0.72 + 0.28 * (1 + 2.7 * c ** 3 + 1.7 * c ** 2),
    x = S.W / 2,
    y = S.H / 2 - S.cyOff;
  g.translate(x, y);
  g.scale(s, s);
  g.translate(-x, -y);
}
// A quiet music box. It rests during the bell puzzle so the tune is easy to hear.
const NOTES = [262, 294, 330, 392, 440, 523, 587, 659];
export function music(now) {
  if (S.phase !== 'play' || S.stage === 11 || now < S.nextNote) return;
  S.nextNote = now + 620 + (Math.random() < 0.3 ? 620 : 0);
  if (Math.random() < 0.2) return;
  S.noteAt = Math.max(0, Math.min(7, S.noteAt + [-2, -1, -1, 1, 1, 2][(Math.random() * 6) | 0]));
  tone(NOTES[S.noteAt], 0, 1.8, 0.016);
  if (Math.random() < 0.25) tone(NOTES[S.noteAt % 3] / 2, 0, 2.4, 0.018);
}
