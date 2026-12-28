// Hints: a nudge first, then something more direct.
import { S } from './state.js';
import { rad, WIRE, hr } from './puzzles.js';
import { $ } from './dom.js';
import { hintThree } from './chapter3.js';
import { hintFour } from './chapter4.js';
import { hintFive } from './chapter5.js';
import { can, together } from './partner.js';
import { say, spend } from './game.js';

// Hints: a nudge first, then something more direct
export function where() {
  const cur = Math.atan2(S.pose.b[1], S.pose.b[0]),
    dA = Math.atan2(Math.sin(S.secret.az - cur), Math.cos(S.secret.az - cur)) / rad,
    dE = S.secret.el / rad - Math.asin(S.pose.b[2]) / rad,
    m = [];
  if (Math.abs(dA) > 3)
    m.push(
      `circle ${Math.abs(dA) > 50 ? 'a long way ' : Math.abs(dA) < 15 ? 'a little ' : ''}to your ${dA > 0 ? 'right' : 'left'}` +
        (S.mode === 'gyro' ? '' : ` (swipe ${dA > 0 ? 'left' : 'right'})`),
    );
  if (Math.abs(dE) > 3) m.push(dE > 0 ? 'look from higher up' : 'look from lower down');
  const s = m.join(', then ');
  return s ? s[0].toUpperCase() + s.slice(1) + '.' : 'Almost there. Hold still.';
}
$('hint').onclick = () => {
  S.stuck = 0;
  if (S.phase !== 'play') return;
  let m;
  const k = S.hintN++;
  if (S.stage === 1)
    m = !S.fuse
      ? where()
      : together()
        ? 'You have yours. Your partner is still looking.'
        : 'You have the signs. Watch what happens next.';
  if (S.stage === 2) {
    const s = [...S.G.used].sort((a, b) => a.h - b.h);
    m = [
      'One planet’s sign wasn’t in the shards. Ignore it, and count the small moons on the other three.',
      'Order matters: start with whichever of the three hangs lowest.',
      `Lowest to highest, the signs are ${s.map((p) => p.n).join(', ')}.`,
      `The ${s[0].n} has ${s[0].moons} moons.`,
    ][Math.min(k, 3)];
  }
  if (S.stage === 4)
    m =
      !can('s') && !k
        ? 'Your partner’s lens shows threads. Ask which one is longest.'
        : can('s') && !S.lens
          ? 'Try looking at the machine through the lens.'
          : [
              'Compare thread length, not how low each one hangs. They start at different heights.',
              'Each thread’s weight matches a switch. The four switches are on four different sides.',
              `Next: the ${S.G.wires[S.G.order[S.G.flips]].n}.`,
            ][Math.min(k, 2)];
  if (S.stage === 5)
    m = !can('s')
      ? k
        ? 'She signs backward. Read the letters from right to left.'
        : 'Your partner can find her name with the lens. You know how she signs.'
      : S.fuse && !can('k')
        ? 'Read out the letters. Your partner’s journal says how she signs.'
        : S.fuse
          ? 'She signs backward. Read the letters from right to left.'
          : !S.lens
            ? 'Something is hanging in the air. Use the lens.'
            : where();
  if (S.stage === 6)
    m = [
      'Remember the planet model. How many planets did it have, and how many signs did the shards show?',
      `It isn’t the ${S.G.names.filter((n) => !S.G.orrery.some((p) => p.n === n)).join(' or the ')}. Those were never on the planet model.`,
      `It’s the ${S.G.odd}.`,
    ][Math.min(k, 2)];
  if (S.stage === 11) {
    const o = S.G.tune.map((i) => WIRE[i].n);
    m = [
      can('s')
        ? 'Tap each bell once to learn its note, then hear the tune again.'
        : 'Ring each bell once so your partner can compare the notes.',
      S.easy
        ? 'The tune has four notes, and every bell sings once.'
        : 'The tune has five notes, and one bell sings twice.',
      `It starts with the ${o[0]}, then the ${o[1]}.`,
      `The full tune: ${o.join(', ')}.`,
    ][Math.min(k, 3)];
  }
  if (S.stage === 12)
    m =
      !can('s') && !k
        ? 'Ask your partner which hour is behind each shape, then use your journal’s order.'
        : [
            'Each keyhole glows brighter as you get close to its angle. Move sideways, then higher or lower.',
            'Every keyhole hides a clock. Note its shape and its hour.',
            `Behind the ${WIRE[S.G.perm[0]].n} it is ${S.G.hours[S.G.perm[0]]} o’clock, and that comes first.`,
          ][Math.min(k, 2)];
  if (S.stage === 13)
    m = [
      'Start with the sun, on the inner ring. The first hour that opened the box is where it goes.',
      'Straight across a clock is six hours away.',
      `The sun goes to ${hr(S.G.goal[0])} and the moon to ${hr(S.G.goal[1])}.`,
      `The star goes to ${hr(S.G.goal[2])}.`,
    ][Math.min(k, 3)];
  if (S.stage === 14) {
    const o = [...S.G.path].reverse().map((i) => S.G.lamps[i]);
    m = [
      `The firefly touches ${S.G.path.length} lanterns. Start with the last one.`,
      `Start with the ${o[0]}, then the ${o[1]}.`,
      `The whole order: ${o.join(', ')}.`,
    ][Math.min(k, 2)];
  }
  if (S.stage === 15)
    m = [
      'Think back to the dial. Where did the star and the sun end up?',
      `The sun was at ${hr(S.G.goal[0])}, so the long hand points there.`,
      `The star was at ${hr(S.G.goal[2])}, so that is the hour.`,
    ][Math.min(k, 2)];
  if (S.stage > 40) m = hintFive(k);
  else if (S.stage > 30) m = hintFour(k);
  else if (S.stage > 20) m = hintThree(k);
  spend(20);
  say(m, 9000);
};
