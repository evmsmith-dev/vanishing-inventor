// Buttons, keypads, taps and swipes during a game.
import { $, svg, cv } from './dom.js';
import { say, closePanels, finish, spend, advance } from './game.js';
import { save } from './saves.js';
import { S } from './state.js';
import { tone, playTune, oops, buzz, chord, strike } from './sound.js';
import { can, share } from './partner.js';
import { deep, facing } from './paint.js';
import { bellP, lampP, RR } from './chapter2-scenes.js';
import { enc } from './puzzles.js';
import { proj } from './camera.js';
import { tapThree } from './chapter3.js';
import { picture, tapFour } from './chapter4.js';
import { checkSide, tapFive } from './chapter5.js';
import { ANIMAL } from './garden-rules.js';
import { swP } from './chapter1-scenes.js';

$('book').onclick = () => {
  const open = $('journal').hidden;
  closePanels();
  $('journal').hidden = !open;
  say('');
};
$('leave').onclick = () => {
  save();
  closePanels();
  $('hud').hidden = $('tools').hidden = true;
  say('');
  $('menu').onclick();
};
$('bookX').onclick = $('codeX').onclick = closePanels;
$('lens').onclick = () => {
  S.lens = !S.lens;
  $('lens').ariaPressed = S.lens;
  tone(S.lens ? 880 : 660, 0, 0.2, 0.06);
  if (S.lens && S.stage === 4 && !S.G.seen) {
    S.G.seen = 1;
    say(
      can('k')
        ? 'Threads appear in the air. Tap a switch to flip it.'
        : 'Threads appear in the air. Describe them to your partner, who can flip the switches.',
    );
  }
};
$('act').onclick = () => {
  if (S.stage === 11) return playTune();
  if (S.stage === 14) {
    S.flyT = performance.now();
    say('Watch closely…', 2500);
    return;
  }
  if (S.stage === 41) return checkSide();
  closePanels();
  say('');
  S.typed = '';
  S.entry =
    S.stage === 15
      ? 'time'
      : [2, 12, 22, 43].includes(S.stage)
        ? 'num'
        : S.stage === 5 || S.stage === 34
          ? 'name'
          : S.stage === 32
            ? 'animal'
            : 'sign';
  $('codeTitle').textContent = {
    time: 'Set the great clock',
    num: { 2: 'Open the safe', 12: 'Open the box', 22: 'Open the party door', 43: 'What comes out?' }[S.stage],
    name: S.stage === 34 ? 'What does it say?' : 'What is her name?',
    animal: 'Which animal is it?',
    sign: 'Send which sign?',
  }[S.entry];
  $('keys').className = S.entry === 'sign' || S.entry === 'animal' ? 'signs' : S.entry === 'time' ? 'time' : '';
  $('keys').innerHTML =
    S.entry === 'time'
      ? [
          ['h-', 'Short hand −'],
          ['h+', 'Short hand +'],
          ['m-', 'Long hand −'],
          ['m+', 'Long hand +'],
        ]
          .map(([k, l]) => `<button data-k="${k}" style="font-size:17px">${l}</button>`)
          .join('') + '<button class="main" data-k="go">Start the clock</button>'
      : S.entry === 'animal'
        ? Object.keys(ANIMAL)
            .map((n) => `<button data-k="${n}">${picture(n)}</button>`)
            .join('')
        : S.entry === 'sign'
          ? S.G.names.map((n) => `<button data-k="${n}">${svg(n)}</button>`).join('')
          : (S.entry === 'num' ? [...'1234567890'] : S.stage === 34 ? S.G.letters4 : S.G.letters)
              .map((n) => `<button data-k="${n}">${n}</button>`)
              .join('');
  $('slots').hidden = S.entry === 'sign' || S.entry === 'animal' || S.entry === 'time';
  slots();
  $('code').hidden = false;
};
export const want = () =>
  S.entry === 'num'
    ? { 2: S.G.code, 12: S.G.code4, 22: S.G.door, 43: String(S.G.made) }[S.stage]
    : S.stage === 34
      ? S.G.word
      : S.G.name;
export function slots() {
  if (S.entry === 'num' || S.entry === 'name')
    $('slots').innerHTML = [...want()].map((_, i) => `<span>${S.typed[i] || ''}</span>`).join('');
}
export function wrong(m) {
  S.typed = '';
  slots();
  oops();
  buzz(35);
  $('code').classList.add('bad');
  setTimeout(() => $('code').classList.remove('bad'), 400);
  $('codeTitle').textContent = m;
}
export function safeSays() {
  if (S.stage === 43)
    return +S.typed === S.G.times * S.G.feed ? 'Close! It does one more thing' : 'Not quite. Test a few numbers';
  if (S.stage === 22)
    return S.typed === [...S.G.halves].sort((a, b) => a - b).join('')
      ? 'So close! Which half is bigger?'
      : 'Not quite. Look at both halves again';
  if (S.stage === 12)
    return [...S.typed].sort().join('') === [...S.G.code4].sort().join('')
      ? 'Right hours, wrong order'
      : 'Not quite. Check each keyhole again';
  const odd = String(S.G.orrery.find((p) => p.n === S.G.odd).moons);
  if ([...S.typed].sort().join('') === [...S.G.code].sort().join('')) return 'Right numbers, wrong order';
  if (S.typed.includes(odd)) return 'One of those planets wasn’t in the shards';
  return 'Not quite. Count the moons again';
}
export function press(k) {
  if (S.phase !== 'play' || !S.entry) return;
  if (S.entry === 'time') {
    if (k === 'go') {
      if (S.G.hand[0] % 12 === S.G.goal[2] && S.G.hand[1] === S.G.goal[0]) {
        finish();
        if (S.duo) {
          S.net.won = true;
          share(1);
        }
      } else {
        spend(30);
        wrong('It snores. Try another time');
      }
    } else {
      const i = k[0] === 'h' ? 0 : 1;
      S.G.hand[i] = (S.G.hand[i] + (k[1] === '+' ? 1 : 11)) % 12;
      tone(i ? 700 : 520, 0, 0.07, 0.06);
    }
    return;
  }
  if (S.entry === 'animal') {
    if (k === S.G.animal) {
      chord();
      advance(33);
    } else {
      spend(30);
      wrong(S.easy ? 'Good try! Look at the shadow again' : 'Not that one. −30s');
    }
    return;
  }
  if (S.entry === 'sign') {
    if (k === S.G.odd) {
      finish();
      if (S.duo) {
        S.net.won = true;
        share(1);
      }
    } else {
      spend(30);
      wrong(S.easy ? 'Good try! Pick another' : 'Not that one. −30s');
    }
    return;
  }
  const w = want();
  if (S.typed.length >= w.length) return;
  S.typed += k;
  slots();
  tone(330 + S.typed.length * 60, 0, 0.12, 0.07);
  if (S.typed.length === w.length)
    setTimeout(() => {
      if (S.phase !== 'play' || !S.entry) return;
      if (S.typed === w) {
        chord();
        advance({ 2: 3, 12: 13, 22: 23, 34: 35, 43: 44 }[S.stage] || 6);
      } else if (S.entry === 'num') wrong(safeSays());
      else
        wrong(
          S.entry === 'name' && S.typed === [...S.G.name].reverse().join('')
            ? 'Close. Check the journal'
            : S.stage === 34
              ? S.typed === S.G.coded
                ? 'That’s still in code. Use the wheel'
                : 'Not quite. Check each letter'
              : 'It doesn’t move',
        );
    }, 300);
}
$('keys').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) press(b.dataset.k);
};
export function near2(n, f, x, y) {
  let b = -1,
    d = 1e9;
  for (const { i, p } of deep(n, f)) {
    const q = Math.hypot(p[0] - x, p[1] - y);
    if (q < Math.max(38, (S.F * 0.16) / p[2]) && q < d) {
      d = q;
      b = i;
    }
  }
  return b;
}
export function tapTwo(x, y) {
  if (S.stage === 13) {
    if (!can('s')) {
      say('The rings won’t move for you. Your partner turns them.', 3500);
      return;
    }
    const q = Math.hypot(x - S.W / 2, y - S.H / 2 + S.cyOff) / S.F,
      i = RR.findIndex((v) => Math.abs(v - q) <= 0.0335);
    if (i < 0) return;
    S.G.ring[i] = (S.G.ring[i] + 1) % 12;
    S.G.flips = enc(S.G.ring);
    tone(440 + i * 90, 0, 0.1, 0.08);
    if (S.duo) share(1);
    const now = S.G.flips;
    if (now === enc(S.G.goal))
      setTimeout(() => {
        if (S.phase === 'play' && S.stage === 13 && S.G.flips === now) {
          chord();
          advance(14);
        }
      }, 900);
    return;
  }
  const i = S.stage === 11 ? near2(4, bellP, x, y) : S.stage === 14 ? near2(6, lampP, x, y) : -1;
  if (i < 0) return;
  if (!can('k')) {
    say(
      S.stage === 11
        ? 'The bells stay silent for you. Your partner has to ring them.'
        : 'The lanterns won’t light for you. Your partner has to.',
      3500,
    );
    return;
  }
  const goal = S.stage === 11 ? S.G.tune : [...S.G.path].reverse();
  if (S.G.flips >= goal.length) return;
  if (S.stage === 11) strike(i);
  if (goal[S.G.flips] === i) {
    S.G.flips++;
    if (S.stage === 14) tone(330 * 1.15 ** S.G.flips, 0, 0.5);
    buzz(30);
    if (S.G.flips === goal.length) {
      const at = S.stage;
      setTimeout(() => {
        if (S.phase === 'play' && S.stage === at) {
          chord();
          advance(at + 1);
        }
      }, 1100);
    }
  } else {
    const had = S.G.flips;
    S.G.flips = 0;
    if (S.stage === 11) {
      if (goal[0] === i) S.G.flips = 1;
      if (had > 1) say('Oops, not quite. Start the tune again from the first note.', 3500);
    } else {
      oops();
      buzz(35);
      say('Oops! The lanterns reset. Try again.', 3500);
    }
  }
  if (S.duo) share(1);
}
export function tap(x, y) {
  if (S.phase === 'play' && S.stage > 40) return tapFive(x, y);
  if (S.phase === 'play' && S.stage > 30) return tapFour(x, y);
  if (S.phase === 'play' && S.stage > 20) return tapThree(x, y);
  if (S.phase === 'play' && S.stage > 10) return tapTwo(x, y);
  if (S.phase !== 'play' || S.stage !== 4) return;
  if (!can('k')) {
    say('The switches won’t move for you. Your partner has to flip them.', 3500);
    return;
  }
  for (const w of S.G.wires) {
    if (!facing(w.side, 0.21)) continue;
    const p = proj(swP(w));
    if (!p || Math.hypot(p[0] - x, p[1] - y) > Math.max(44, (S.F * 0.17) / p[2])) continue;
    if (w.on) return;
    if (S.G.order[S.G.flips] === w.i) {
      w.on = true;
      S.G.flips++;
      tone(330 * 1.2 ** S.G.flips, 0, 0.5);
      buzz(40);
      if (S.G.flips === 4) {
        chord();
        say('All four hold.', 1500);
        setTimeout(() => {
          if (S.phase === 'play' && S.stage === 4) advance(5);
        }, 1300);
      }
    } else {
      S.G.flips = 0;
      S.G.wires.forEach((v) => (v.on = false));
      oops();
      buzz(35);
      say('Oops! The switches pop back up. Try again.', 3500);
    }
    if (S.duo) share(1);
    return;
  }
}
cv.onpointerdown = (e) => {
  S.ptr = [e.clientX, e.clientY];
  S.moved = 0;
  try {
    cv.setPointerCapture(e.pointerId);
  } catch {}
};
cv.onpointermove = (e) => {
  if (!S.ptr) return;
  const dx = e.clientX - S.ptr[0],
    dy = e.clientY - S.ptr[1];
  S.moved += Math.hypot(dx, dy);
  S.ptr = [e.clientX, e.clientY];
  if (S.mode === 'gyro' || S.phase !== 'play') return;
  S.az -= dx * 0.006;
  S.el = Math.max(-0.15, Math.min(0.9, S.el + dy * 0.004));
};
cv.onpointerup = (e) => {
  if (S.ptr && S.moved < 12) tap(e.clientX, e.clientY);
  S.ptr = null;
};
cv.onpointercancel = () => (S.ptr = null);
addEventListener('keydown', (e) => {
  const k = e.key.toUpperCase();
  if (
    (S.entry === 'num' && /^\d$/.test(k)) ||
    (S.entry === 'name' && (S.stage === 34 ? S.G.letters4 : S.G.letters).includes(k))
  )
    press(k);
  if (e.key === 'Escape') closePanels();
  if (S.phase === 'play' && S.mode !== 'gyro') {
    const d = { ArrowLeft: [-0.03, 0], ArrowRight: [0.03, 0], ArrowUp: [0, 0.02], ArrowDown: [0, -0.02] }[e.key];
    if (d) {
      S.az += d[0];
      S.el = Math.max(-0.15, Math.min(0.9, S.el + d[1]));
    }
  }
});
