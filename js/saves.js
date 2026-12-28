// Saved games: one per chapter, kept only on this device.
import { S, LIMIT } from './state.js';
import { say, lockNo, setStage, advance } from './game.js';
import { dec } from './puzzles.js';

// ---- Saved games: one per chapter, kept only on this device ----
export const SAVE = 'vanishing-inventor',
  CHAPTERS = { 1: [1, 4, 5, 6], 2: [11, 12, 13, 14, 15] };
export function readSaves() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE)) || {};
    for (const c of Object.keys(CHAPTERS)) {
      const v = d.saves?.[c];
      if (
        v &&
        CHAPTERS[c].includes(v.stage === 2 ? 1 : v.stage) &&
        [v.seed, v.flips, v.left].every(Number.isInteger) &&
        v.left >= 0 &&
        v.left <= LIMIT &&
        v.flips >= 0 &&
        v.flips < 1728
      )
        S.saves[c] = { seed: v.seed, stage: v.stage, flips: v.flips, left: v.left, easy: v.easy !== false };
      if (d.done?.[c] === true) S.done[c] = true;
    }
    return { ch: d.ch, easy: d.easy };
  } catch {
    return {};
  }
}
export function writeSaves() {
  try {
    localStorage.setItem(SAVE, JSON.stringify({ saves: S.saves, done: S.done, ch: S.ch, easy: S.easy }));
  } catch {}
}
export function save() {
  if (S.duo || S.phase !== 'play') return;
  S.savedAt = performance.now();
  S.saves[S.ch] = { seed: S.seed, stage: S.stage, flips: S.G.flips, left: Math.ceil(S.left), easy: S.easy };
  writeSaves();
}
export function restore(v) {
  // replay the finished locks so the journal fills up again
  for (const n of [2, 3, 5, 6, 12, 13, 14, 15]) if (n > S.stage && n <= v.stage) setStage(n);
  S.G.flips = v.flips;
  S.left = v.left;
  if (S.stage === 4) {
    S.G.wires.forEach((w) => (w.on = S.G.order.indexOf(w.i) < S.G.flips));
    if (S.G.flips > 3) advance(5);
  }
  if (S.stage === 13) S.G.ring = dec(S.G.flips);
  if ((S.stage === 11 && S.G.flips >= S.G.tune.length) || (S.stage === 14 && S.G.flips >= S.G.path.length))
    advance(S.stage + 1);
  say('Welcome back! You’re on lock ' + lockNo(S.stage) + '. Your clues are in the journal.');
}
addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) save();
});
