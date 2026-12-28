// Starts the game.
import './hints.js';
import './controls.js';
import { S } from './state.js';
import { startUpdates } from './updates.js';
import { readSaves } from './saves.js';
import { offer, chapter, level, quiet } from './menu.js';
import { newGame, frame } from './game.js';
import { targetsFive } from './chapter5-scenes.js';
import { targetsFour } from './chapter4-scenes.js';
import { critter, targets } from './chapter3-scenes.js';
import { proj } from './camera.js';
import { swP } from './chapter1-scenes.js';
import { bellP, lampP } from './chapter2-scenes.js';

{
  const d = readSaves();
  S.ch = [1, 2, 3, 4, 5].includes(d.ch) ? d.ch : 1;
  S.easy = d.easy !== false;
  chapter(S.ch);
  level(S.easy);
  quiet(d.quiet);
  offer();
}
newGame();
requestAnimationFrame(frame);
startUpdates();
// Lets the automatic tests play the game. Off everywhere except a developer's own computer.
if (location.hostname === 'localhost')
  window.lab = {
    state: () => ({ G: S.G, secret: S.secret, stage: S.stage, phase: S.phase, W: S.W, H: S.H, F: S.F, cyOff: S.cyOff }),
    look: (a, e) => {
      S.az = a;
      S.el = e;
    },
    bell: (i) => proj(bellP(i)),
    lamp: (i) => proj(lampP(i)),
    targets: () => (S.ch === 5 ? targetsFive() : S.ch === 4 ? targetsFour() : targets()),
    duck: critter,
    lever: (i) => proj(swP(S.G.wires[i])),
  };
