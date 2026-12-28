// Saved games: one per chapter, kept only on this device.
import { S, LIMIT } from './state.js';
import { refresh, say, lockNo, setStage, advance } from './game.js';
import { critters } from './chapter3-scenes.js';
import { settleFour } from './chapter4.js';
import { settleFive } from './chapter5.js';
import { dec, decSeats, encSeats } from './puzzles.js';

// ---- Saved games: one per chapter, kept only on this device ----
export const SAVE = 'vanishing-inventor',
  CHAPTERS = {
    1: [1, 4, 5, 6],
    2: [11, 12, 13, 14, 15],
    3: [21, 22, 23, 24, 25],
    4: [31, 32, 33, 34, 35],
    5: [41, 42, 43, 44, 45],
  };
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
        v.flips < 4 ** 16
      )
        S.saves[c] = {
          seed: v.seed,
          stage: v.stage,
          flips: v.flips,
          left: v.left,
          easy: v.easy !== false,
          ducks: v.ducks | 0,
          took: v.took,
        };
      if (d.done?.[c] === true) S.done[c] = true;
    }
    return { ch: d.ch, easy: d.easy, quiet: d.quiet };
  } catch {
    return {};
  }
}
export function writeSaves() {
  try {
    localStorage.setItem(
      SAVE,
      JSON.stringify({ saves: S.saves, done: S.done, ch: S.ch, easy: S.easy, quiet: S.quiet }),
    );
  } catch {}
}
export function save() {
  if (S.duo || S.phase !== 'play') return;
  S.savedAt = performance.now();
  S.saves[S.ch] = {
    seed: S.seed,
    stage: S.stage,
    flips: S.G.flips,
    left: Math.ceil(S.left),
    easy: S.easy,
    ducks: critters().reduce((n, d, i) => n + (d.found ? 1 << i : 0), 0),
    took: S.G.took,
  };
  writeSaves();
}
export function restore(v) {
  // replay the finished locks so the journal fills up again
  for (const n of [2, 3, 5, 6, 12, 13, 14, 15, 22, 23, 24, 25, 32, 33, 34, 35, 42, 43, 44, 45])
    if (n > S.stage && n <= v.stage) setStage(n);
  S.G.flips = v.flips;
  S.left = v.left;
  if (S.stage === 4) {
    S.G.wires.forEach((w) => (w.on = S.G.order.indexOf(w.i) < S.G.flips));
    if (S.G.flips > 3) advance(5);
  }
  if (S.stage === 13) S.G.ring = dec(S.G.flips);
  if ((S.stage === 11 && S.G.flips >= S.G.tune.length) || (S.stage === 14 && S.G.flips >= S.G.path.length))
    advance(S.stage + 1);
  critters().forEach((d, i) => (d.found = !!(v.ducks & (1 << i))));
  if (S.ch === 3) S.G.took = v.took === 'garden' ? 'garden' : 'balloon';
  if (S.stage === 21 && S.G.flips === 7) advance(22);
  if (S.stage === 23) {
    S.G.sit = decSeats(S.G.flips);
    if (S.G.flips === encSeats(S.G.seats)) advance(24);
  }
  if (S.stage === 24 && S.G.flips === 2005) advance(25);
  if (S.stage === 25 && S.G.flips > 2) S.G.flips = 2;
  if (S.ch === 4) settleFour();
  if (S.ch === 5) settleFive();
  refresh();
  say('Welcome back! You’re on lock ' + lockNo(S.stage) + '. Your clues are in the journal.');
}
addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) save();
});
