// Draws one frame.
import { g } from './dom.js';
import { S } from './state.js';
import { lab } from './room.js';
import { ring } from './paint.js';
import { drawShards, drawOrrery, drawMachine, drawPortal } from './chapter1-scenes.js';
import { drawTwo } from './chapter2-scenes.js';

export function draw(t) {
  g.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
  g.clearRect(0, 0, S.W, S.H);
  if (!S.cam) lab();
  if (S.lens) {
    g.fillStyle = '#1f7a70b8';
    g.fillRect(0, 0, S.W, S.H);
  }
  ring(0.55, '#d08416', 3);
  ring(0.68, '#d0841688', 1.5);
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
