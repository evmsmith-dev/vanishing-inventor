// The start screen, and asking for the camera.
import { $, video } from './dom.js';
import { S, LAST } from './state.js';
import { allDone } from './certificate.js';
import { lockNo, newGame, begin } from './game.js';
import { writeSaves } from './saves.js';
import { sound } from './sound.js';
import { other } from './partner.js';
import { onOrient } from './camera.js';

// ---- Camera and motion permission ----
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const perms = null; // the browser asks for camera and motion by itself
export const store = (k, v) => {
  try {
    if (v === undefined) return sessionStorage.getItem(k);
    v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v);
  } catch {
    return null;
  }
};
if (store('asked')) {
  $('note').textContent =
    'If you allowed the camera and motion, tap “Play in my room” once more to begin. Clear the floor first.';
  store('asked', null);
}
export const BLURB = {
  1: 'A cheerful inventor got stuck between rooms while testing a gadget. She’s fine, she has snacks. Solve five linked puzzles to help her home.',
  2: 'She’s home, hooray! But her gadget hiccuped, and every clock dozed off. Solve five new puzzles to wake them up.',
  3: 'Knock, knock! Three lost numbers, Seven, Four and Two, fell off the great clock. Help them find their way home.',
  4: 'A glowing gate leads to a twilight garden, but everything in it has dozed off. Help the firefly wake it up.',
  5: 'The inventor is finishing her Grand Invention, and all your friends are here to help. One last adventure!',
};
export function offer(want) {
  // show Continue only when this chapter has a saved game
  const v = !S.duo && S.saves[S.ch];
  S.resume = !!v && want !== false;
  $('cont').hidden = !v;
  if (v) {
    const [a, b] = $('cont').children;
    a.textContent = 'Continue lock ' + lockNo(v.stage);
    a.ariaPressed = String(S.resume);
    b.ariaPressed = String(!S.resume);
    if (S.resume) level(v.easy);
  }
  for (const b of $('chap').children) b.textContent = 'Chapter ' + b.dataset.c + (S.done[b.dataset.c] ? ' ✓' : '');
  $('certMenu').hidden = !allDone();
  whoNote();
}
$('cont').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) offer(b.dataset.n === '1');
};
export function chapter(n) {
  S.ch = n;
  document.body.classList.toggle('two', n === 2);
  document.body.classList.toggle('three', n === 3);
  document.body.classList.toggle('four', n === 4);
  document.body.classList.toggle('five', n === 5);
  for (const b of $('chap').children) b.ariaPressed = String(+b.dataset.c === n);
  $('blurb').textContent = BLURB[n];
  writeSaves();
}
export function level(e) {
  S.easy = e !== false;
  for (const b of $('lvl').children) b.ariaPressed = String((b.dataset.l === '1') === S.easy);
  $('hint').textContent = S.easy ? 'Hint' : 'Hint −20s';
  writeSaves();
}
$('lvl').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) {
    level(b.dataset.l === '1');
    whoNote();
    if (S.saves[S.ch] && S.saves[S.ch].easy !== S.easy) offer(false);
  }
};
$('chap').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) {
    chapter(+b.dataset.c);
    offer();
  }
};
$('next').onclick = () => {
  chapter(S.ch + 1);
  S.resume = !!S.saves[S.ch];
  $('again').onclick();
};
$('menu').onclick = () => {
  if (S.done[S.ch] && !S.saves[S.ch] && S.ch < LAST && !S.done[S.ch + 1]) chapter(S.ch + 1);
  setTimeout(offer);
  S.net?.room.leave().catch(() => {});
  S.net = S.mate = null;
  S.alone = false;
  clearTimeout(S.goneT);
  S.goneT = 0;
  S.phase = 'menu';
  S.stage = 0;
  S.opened = S.fuse = S.near = 0;
  S.lens = false;
  S.R = Math.random;
  newGame();
  $('end').hidden = true;
  $('lobbyX').onclick();
};
$('swipe').onclick = () => {
  S.tries++;
  sound();
  if (S.cam) {
    S.cam = false;
    video.srcObject?.getTracks().forEach((t) => t.stop());
    video.hidden = true;
  }
  S.mode = 'drag';
  go();
};
$('again').onclick = () => {
  if (S.duo) {
    S.net.round++;
    S.net.role = other(S.net.role);
    S.alone = !S.mate;
  }
  begin();
};
export const go = () => {
  if (!S.duo) return begin();
  $('start').hidden = true;
  $('lobby').hidden = false;
};
export function whoNote() {
  $('whoText').textContent =
    (S.easy ? 'Free hints and friendlier puzzles.' : 'Trickier puzzles, and hints cost time.') +
    (S.duo ? ' Two phones with split clues, so talk to each other!' : '');
}
export function who(w) {
  S.duo = w === 'duo';
  store('who', w);
  for (const b of $('who').children) b.ariaPressed = String(b.dataset.w === w);
  whoNote();
}
$('who').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) who(b.dataset.w);
};
$('ar').onclick = async () => {
  const my = ++S.tries;
  sound();
  $('ar').disabled = true;
  $('ar').textContent = 'Asking for camera and motion…';
  const p = await perms;
  if (p) {
    store('asked', '1');
    try {
      await p.request(['camera', 'motion']);
    } catch {}
    store('asked', null);
  }
  let stream = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false,
    });
  } catch {}
  try {
    await DeviceOrientationEvent.requestPermission?.();
  } catch {}
  addEventListener('deviceorientation', onOrient);
  for (let i = 0; i < 15 && !S.raw; i++) await wait(100);
  $('ar').disabled = false;
  $('ar').textContent = 'Play in my room';
  if (my !== S.tries) {
    stream?.getTracks().forEach((t) => t.stop());
    return;
  }
  if (!stream || !S.raw) {
    stream?.getTracks().forEach((t) => t.stop());
    removeEventListener('deviceorientation', onOrient);
    S.raw = null;
    $('note').textContent =
      `${!stream ? 'The camera' : 'Motion sensing'} isn’t available here. Open this page in Chrome on your phone and allow camera and motion, or play by swiping.`;
    return;
  }
  video.srcObject = stream;
  video.hidden = false;
  try {
    await video.play();
  } catch {}
  S.cam = true;
  S.mode = 'gyro';
  go();
};
// Sound on or off, remembered for next time
export function quiet(q) {
  S.quiet = !!q;
  for (const b of document.querySelectorAll('.sound')) {
    b.textContent = S.quiet ? 'Sound is off' : 'Sound is on';
    b.ariaPressed = String(!S.quiet);
  }
  writeSaves();
}
for (const b of document.querySelectorAll('.sound')) b.onclick = () => quiet(!S.quiet);
