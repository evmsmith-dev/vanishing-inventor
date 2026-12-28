// Draws one frame.
import { g } from './dom.js';
import { S } from './state.js';
import { lab } from './room.js';
import { ring, shadow } from './paint.js';
import { drawShards, drawOrrery, drawMachine, drawPortal } from './chapter1-scenes.js';
import { drawTwo } from './chapter2-scenes.js';
import { drawThree } from './chapter3-scenes.js';
import { drawFour } from './chapter4-scenes.js';
import { drawFive } from './chapter5-scenes.js';
import { drawConfetti, popIn } from './effects.js';

export function draw(t) {
  scene(t);
  g.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
  drawConfetti(t);
}
function scene(t) {
  g.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
  g.clearRect(0, 0, S.W, S.H);
  if (!S.cam) lab();
  if (S.lens) {
    g.fillStyle = '#1f7a70b8';
    g.fillRect(0, 0, S.W, S.H);
  }
  shadow();
  ring(0.55, '#d08416', 3);
  ring(0.68, '#d0841688', 1.5);
  popIn(t);
  if (S.ch === 5) {
    if (S.stage > 40) drawFive(t);
    else drawShards(t);
    return;
  }
  if (S.ch === 4) {
    if (S.stage > 30) drawFour(t);
    else drawShards(t);
    return;
  }
  if (S.ch === 3) {
    if (S.stage > 20) drawThree(t);
    else drawShards(t);
    return;
  }
  if (S.ch === 2) {
    if (S.stage > 10) drawTwo(t);
    else drawShards(t);
    return;
  }
  if (S.stage < 2) drawShards(t);
  else if (S.stage === 2) drawOrrery(t);
  else if (S.stage < 5) drawMachine();
  if (S.stage === 5 && (S.lens || S.fuse)) drawShards(t);
  if (S.stage === 6) drawPortal(t);
}
