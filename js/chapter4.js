// Chapter 4: what each lock says, what taps do, and its hints.
import { S } from './state.js';
import { rad } from './puzzles.js';
import { ANIMAL, FLOWER_NAME, PIPES, flood, shine, turnsOf } from './garden-rules.js';
import { act, finish, page, say } from './game.js';
import { chord, tone } from './sound.js';
import { save } from './saves.js';
import { good, hitTarget, next, tapCritter, wrongTap } from './chapter3.js';
import { shadowOff, starOrder, targetsFour } from './chapter4-scenes.js';

// A small picture of an animal, with a dot at every star when asked
export const picture = (name, dots) => {
  const line = (l, close) => `<poly${close ? 'gon' : 'line'} points="${l.map(([x, y]) => `${x},${-y}`).join(' ')}"/>`;
  const { edge, more } = ANIMAL[name];
  return `<svg class="sign animal" role="img" aria-label="${name}" viewBox="-1.25 -1.25 2.5 2.5">${line(edge, true)}${more
    .map((l) => line(l))
    .join('')}${dots ? edge.map(([x, y]) => `<circle cx="${x}" cy="${-y}" r=".07"/>`).join('') : ''}</svg>`;
};
const beamTarget = () => S.G.beds[0].kind;

export function stageFour(n) {
  const g = S.G;
  if (n === 31) {
    g.flips = g.start;
    page(
      `“My garden dozes off when its lanterns go out. Turn the mirrors to send the light to the <b>${FLOWER_NAME[beamTarget()]}</b>. It always wakes first.”`,
    );
    act('');
    say('The firefly needs help! The garden is fast asleep. Tap a mirror to turn it.', 9000);
  }
  if (n === 32) {
    page(
      '“The first flower lit up my bead sculpture. It looks like nonsense, but <b>watch its shadow on the moon</b>. Walk around it until the shadow is an animal.”',
    );
    act('Name the animal');
    say('A tangle of beads! Circle it and watch the shadow on the moon.', 9000);
  }
  if (n === 33) {
    page(
      `The shadow was a <b>${g.animal}</b>!<br>${picture(g.animal)}<br>“Now draw it in the sky. Start at the <b>big bright star</b> and follow the edge, one star at a time. A few stars don’t belong.${g.tilt ? ' The sky may be tilted.' : ''}”`,
    );
    act('');
    say('The sky opens. Tap the stars in order to draw your animal.', 9000);
  }
  if (n === 34) {
    page(`Your star picture:<br>${picture(g.animal, true)}${S.easy ? `<br>You joined <b>${g.shift} stars</b>.` : ''}`);
    page(
      '“My messages are in secret letters. Start with <b>A under A</b>. Turn the <b>small ring</b> clockwise, <b>one step for every star</b> in your picture. Then find each message letter on the <b>big ring</b>, and read the letter under it on the small ring.”',
    );
    act('Say the word');
    say('A letter wheel, and a secret message. Tap the arrows to turn the small ring.', 9000);
  }
  if (n === 35) {
    g.flips = g.turns0;
    page(
      `The secret word was <b>${g.word}</b>. “That’s the flower bed that is thirsty. Turn the pipes until the water gets there, and the whole garden will wake up.”`,
    );
    act('');
    say('Tap a pipe to turn it. Bring water to the right flower bed!', 9000);
  }
}
export function tickFour(dt) {
  if (S.stage !== 32 || S.G.flips) return;
  S.hold = shadowOff() < (S.easy ? 8 : 4.5) ? S.hold + dt : 0;
  if (S.hold > 0.7) {
    S.G.flips = 1;
    chord();
    say('That’s an animal! Tap the button to name it.', 5000);
    save();
  }
}
const solved = () =>
  ({
    31: () => shine(S.G, S.G.flips).hit === beamTarget(),
    33: () => S.G.flips % 16 === S.G.shift,
    35: () => flood(S.G, S.G.flips).reached.includes(S.G.word),
  })[S.stage]?.();
// Move on once a lock is solved. Also used when a saved game stopped at just that moment.
export function settleFour() {
  if (!solved()) return;
  if (S.stage === 35)
    setTimeout(() => {
      if (S.phase === 'play' && S.stage === 35) finish();
    }, 1500);
  else next(S.stage + 1, 1700);
}
export function tapFour(x, y) {
  if (tapCritter(x, y)) return;
  const g = S.G,
    hit = hitTarget(targetsFour(), x, y);
  if (hit === null || solved()) return;
  if (S.stage === 31) {
    g.flips ^= 1 << hit;
    tone(520, 0, 0.12, 0.07);
    const lit = shine(g, g.flips).hit;
    if (lit === beamTarget()) say(`The ${FLOWER_NAME[lit]} is awake!`, 2500);
    else if (lit) say(`Pretty, but that’s the ${FLOWER_NAME[lit]}. Check the journal.`, 3500);
  }
  if (S.stage === 33) {
    const k = g.stars[hit].k,
      done = starOrder(g),
      n = g.shift,
      count = done.length;
    if (done.includes(k)) return;
    let ok = false;
    if (!count) ok = k === 0;
    else if (count === 1) {
      ok = k === 1 || k === n - 1;
      if (ok && k === n - 1) g.flips += 16;
    } else ok = k === (g.flips >= 16 ? n - count : count);
    if (!ok) {
      if (!S.easy) g.flips = 0;
      wrongTap(
        !count
          ? 'Start at the big bright star.'
          : S.easy
            ? 'Not that one. Look at the picture in the journal.'
            : 'Oops! The lines fade. Start at the bright star again.',
      );
    } else {
      g.flips++;
      good(count / 2);
      if (count + 1 === n) say(`Beautiful! It’s your ${g.animal}.`, 2500);
    }
  }
  if (S.stage === 34) {
    g.flips = hit === 'reset' ? 0 : (g.flips + (hit === 'right' ? 1 : 25)) % 26;
    tone(hit === 'right' ? 560 : 480, 0, 0.08, 0.06);
  }
  if (S.stage === 35) {
    const now = turnsOf(g.flips)[hit];
    g.flips += (((now + 1) % 4) - now) * 4 ** hit;
    tone(400 + (hit % PIPES) * 40, 0, 0.1, 0.07);
    const { reached } = flood(g, g.flips);
    if (reached.includes(g.word)) say('The water is through! Listen, the garden is waking up.', 3000);
    else if (reached.length) say(`That waters the ${FLOWER_NAME[reached[0]]} bed. Which word did you read?`, 3500);
  }
  settleFour();
  save();
}
export function hintFour(k) {
  const g = S.G,
    pick = (...m) => m[Math.min(k, m.length - 1)];
  if (S.stage === 31) {
    const wrong = g.mirrors.findIndex(
      (_, i) =>
        ((g.flips ^ g.solution) >> i) & 1 &&
        shine(g, g.solution).path.some(([r, c]) => r * 5 + c === g.mirrors[i] && c >= 0 && c < 5),
    );
    const cell = g.mirrors[wrong];
    return pick(
      `Look for the ${FLOWER_NAME[beamTarget()]}, then work backward from it. Which mirror could send light there?`,
      'Some mirrors are only there to trick you. You don’t need them all.',
      cell === undefined
        ? 'You’re very close!'
        : `Turn the mirror in row ${((cell / 5) | 0) + 1}, column ${(cell % 5) + 1}.`,
    );
  }
  if (S.stage === 32) {
    if (g.flips) return pick('Look at the shadow on the moon, not the beads.', `It’s a ${g.animal}.`);
    const cur = Math.atan2(S.pose.b[1], S.pose.b[0]),
      a = Math.atan2(Math.sin(g.view.az - cur), Math.cos(g.view.az - cur)) / rad,
      e = g.view.el / rad - Math.asin(S.pose.b[2]) / rad;
    if (Math.abs(a) > 5)
      return `Circle ${Math.abs(a) > 50 ? 'a long way ' : ''}to your ${a > 0 ? 'right' : 'left'}${S.mode === 'gyro' ? '' : ` (swipe ${a > 0 ? 'left' : 'right'})`}.`;
    return Math.abs(e) > 3 ? `Now look from ${e > 0 ? 'higher up' : 'lower down'}.` : 'Almost there. Hold still.';
  }
  if (S.stage === 33)
    return pick(
      'The journal has a picture of your animal. The bright star is one of its corners.',
      'You can go around either way, but don’t skip a corner.',
      `The picture has ${g.shift} corners, so ${g.stars.length - g.shift} stars don’t belong.`,
    );
  if (S.stage === 34)
    return pick(
      `Count the stars in your picture. Tap Reset, then tap the right arrow that many times.`,
      `Your picture has ${g.shift} stars. When the small ring is right, its A sits under the big ${String.fromCharCode(65 + g.shift)}.`,
      `The first letter is ${g.word[0]}, and the word is a kind of flower.`,
    );
  return pick(
    `Find the ${FLOWER_NAME[g.word]} bed, then build the path from the bottom up.`,
    'Start at the tap and turn each pipe so it meets the next. Blue pipes have water in them.',
    `The path uses ${g.route.length} pipes. The first goes from the tap ${g.route[1] === g.route[0] + 4 ? 'down' : g.route[1] > g.route[0] ? 'to the right' : 'to the left'}.`,
  );
}
