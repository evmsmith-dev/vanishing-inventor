// Starts the game.
import './hints.js';
import './controls.js';
import { S } from './state.js';
import { readSaves } from './saves.js';
import { offer, chapter, level } from './menu.js';
import { newGame, frame } from './game.js';
import { proj } from './camera.js';
import { swP } from './chapter1-scenes.js';
import { bellP, lampP } from './chapter2-scenes.js';

{
  const d = readSaves();
  S.ch = d.ch === 2 || (S.done[1] && !S.saves[1] && d.ch !== 1) ? 2 : 1;
  S.easy = d.easy !== false;
  chapter(S.ch);
  level(S.easy);
  offer();
}
newGame();
requestAnimationFrame(frame);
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
    lever: (i) => proj(swP(S.G.wires[i])),
  };
