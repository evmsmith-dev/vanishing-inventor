// Chapter 3: what each lock says, what taps do, and its hints.
import { S } from './state.js';
import { rad, dot, FRIENDS, NAMES, NUMBER, STONES, scatter, encSeats, clueText, clockSpot } from './puzzles.js';
import { act, advance, finish, page, say } from './game.js';
import { buzz, chord, oops, tone } from './sound.js';
import { save } from './saves.js';
import { where } from './hints.js';
import { critter, critterNo, critters, doorOf, targets } from './chapter3-scenes.js';

export function stageThree(n) {
  const g = S.G;
  if (n === 21) {
    page(
      `“Three numbers tumbled off my clock and hid in the flowerpots! <b>Seven</b> wears ${g.shoes[7]} shoes, <b>Four</b> wears ${g.shoes[4]} shoes and <b>Two</b> wears ${g.shoes[2]} shoes. Their toes point the way they walked, so a trail with toes toward the middle is an old one.”`,
    );
    act('');
    say('Knock, knock! Three lost numbers are hiding. Read the journal, then follow the footprints.', 9000);
  }
  if (n === 22) {
    page(`You found them! ${FRIENDS.map((f) => `<b>${NAMES[f]}</b> has a ${g.hats[f]} hat`).join(', ')}.`);
    page(
      '“The party is behind a door with four digits. I floated half in <b>pink</b> and half in <b>green</b>, and each half reads from its own spot. <b>The bigger half goes first.</b>”',
    );
    act('Open door');
    const from = Math.atan2(S.pose.b[1], S.pose.b[0]);
    g.clouds = g.halves.map((v, i) => ({
      ...scatter(
        [...String(v)].map((d) => NUMBER[d]),
        0.26,
        0.5,
        from + i * 1.9,
        S.R,
      ),
      fuse: 0,
      near: 0,
      hold: 0,
    }));
    say('All three are found! Now for the party door. Find both halves of its number.', 9000);
  }
  if (n === 23) {
    g.sit = [...g.seats0];
    g.flips = encSeats(g.sit);
    page(
      '“Everyone has a favorite chair:<br>' +
        g.clues.map((c, i) => '• ' + clueText(c, g.hats, !S.easy || !i)).join('<br>') +
        '”',
    );
    act('');
    say('A number party! Tap two guests to swap their chairs. The clues are in the journal.', 9000);
  }
  if (n === 24) {
    page('Everyone sat down: ' + g.seats.map((v) => `<b>${v}</b>`).join(', ') + '.');
    page(
      () =>
        ({
          balloon:
            '“The balloon lifts off when the scale is level. The present weighs as much as the guests in the <b>first, middle and last</b> chairs added together.”',
          garden:
            '“Cross the garden on the stones. Start on the number of the guest in the <b>middle chair</b>, then add that same number again for every hop. Five hops!”',
        })[doorOf()] || '“Two ways home! Pick the one you like. You can try the other next time.”',
    );
    act('');
    say('Two doors lead home. Tap the one you like best.', 9000);
  }
  if (n === 25) {
    page(
      '“Oh dear, my clock is hanging crooked! The <b>star</b> is where twelve goes. ' +
        (g.backward
          ? 'This clock runs <b>backward</b>, so count the other way around.”'
          : 'Count around from there, the usual way.”'),
    );
    act('');
    say('Home at last! Tap the spot on the clock where each friend belongs.', 9000);
  }
}
// Shards that read from two different spots
export function tickThree(dt) {
  if (S.stage !== 22) return;
  S.G.clouds.forEach((c, i) => {
    const off = Math.acos(Math.min(1, dot(S.pose.b, c.secret.b))) / rad;
    if (c.fuse) c.fuse = Math.min(1, c.fuse + dt * 1.3);
    else {
      c.near = Math.max(0, 1 - off / (S.easy ? 26 : 14));
      c.hold = off < (S.easy ? 6.5 : 3.8) ? c.hold + dt : 0;
      if (c.hold > 0.7) {
        c.fuse = 0.001;
        c.near = 1;
        chord();
        const both = S.G.clouds.every((k) => k.fuse);
        say(
          both
            ? 'You have both halves! Which one goes first?'
            : `That’s the ${i ? 'green' : 'pink'} half. Now find the other.`,
          5000,
        );
      }
    }
  });
}
export const next = (n, wait = 1100) => {
  const at = S.stage,
    flips = S.G.flips;
  setTimeout(() => {
    if (S.phase === 'play' && S.stage === at && S.G.flips === flips) {
      chord();
      advance(n);
    }
  }, wait);
};
export const good = (k) => {
  tone(330 * 1.15 ** k, 0, 0.45);
  buzz(30);
};
export const wrongTap = (m) => {
  oops();
  buzz(35);
  say(m, 3500);
};
export function tapCritter(x, y) {
  const d = critter();
  if (!d || Math.hypot(d.x - x, d.y - y) >= d.r) return false;
  const all = critters(),
    [noise, name] = { 4: ['Ribbit', 'frog'], 5: ['Hello', 'ladybug'] }[S.ch] || ['Quack', 'duck'];
  all[critterNo()].found = true;
  const n = all.filter((k) => k.found).length;
  [784, 988, 1175].forEach((f, i) => tone(f, i * 0.08, 0.2));
  say(
    n === 3 ? `${noise}! That’s all three secret ${name}s!` : `${noise}! You found a secret ${name}. ${n} of 3.`,
    4000,
  );
  save();
  return true;
}
export function hitTarget(list, x, y) {
  let hit = null,
    best = 1e9;
  for (const t of list) {
    const q = Math.hypot(t.x - x, t.y - y);
    if (q < t.r && q < best) {
      hit = t.id;
      best = q;
    }
  }
  return hit;
}
export function tapThree(x, y) {
  if (tapCritter(x, y)) return;
  const g = S.G,
    hit = hitTarget(targets(), x, y);
  if (hit === null) return;
  if (S.stage === 21) {
    const who = g.pots[hit].who,
      bit = 1 << FRIENDS.indexOf(who);
    if (!who) {
      g.peeked = [...(g.peeked || []), hit];
      return wrongTap('Only a sleepy duck in this one! Check the shoes and the toes.');
    }
    if (g.flips & bit) return;
    g.flips |= bit;
    good([...g.flips.toString(2)].filter((b) => b === '1').length);
    say(`You found ${NAMES[who]}, in a ${g.hats[who]} hat!`, 4000);
    if (g.flips === 7) next(22, 1800);
  }
  if (S.stage === 23) {
    if (g.flips === encSeats(g.seats)) return;
    if (g.pick == null) g.pick = hit;
    else {
      [g.sit[g.pick], g.sit[hit]] = [g.sit[hit], g.sit[g.pick]];
      g.pick = null;
      g.flips = encSeats(g.sit);
      if (g.flips === encSeats(g.seats)) {
        say('Everyone is happy! Remember who sits where.', 2500);
        next(24, 2200);
      }
    }
    tone(g.pick == null ? 520 : 440, 0, 0.12, 0.07);
  }
  if (S.stage === 24 && !doorOf()) {
    g.took = hit;
    g.flips = hit === 'garden' ? 2000 : 1000;
    good(2);
    S.popT = performance.now();
    say(
      hit === 'garden'
        ? 'A garden of numbered stones. The journal knows the way across.'
        : 'A balloon, tied to a wobbly scale. Tap stones to load it.',
      7000,
    );
    return save();
  }
  if (S.stage === 24 && doorOf() === 'balloon') {
    const sum = () => STONES.reduce((a, v, i) => a + ((g.flips - 1000) & (1 << i) ? v : 0), 0);
    if (sum() === g.weight) return;
    g.flips = 1000 + ((g.flips - 1000) ^ (1 << hit));
    tone(300 + STONES[hit] * 25, 0, 0.18, 0.08);
    if (sum() === g.weight) {
      say('Perfectly level! Up, up and away.', 2500);
      next(25, 2000);
    }
  } else if (S.stage === 24) {
    const k = g.flips - 2000,
      v = g.tiles[hit];
    if (k >= 5 || (g.hops.indexOf(v) < k && g.hops.includes(v))) return;
    if (v !== g.hops[k]) {
      if (!S.easy) g.flips = 2000;
      wrongTap(S.easy ? 'Splash! Try a different stone.' : 'Splash! Back to the start.');
    } else {
      g.flips++;
      good(k + 1);
      if (k === 4) next(25);
    }
  }
  if (S.stage === 25) {
    if (g.flips > 2) return;
    if (hit !== clockSpot(g, FRIENDS[g.flips])) return wrongTap('Not quite. Count around from the star.');
    g.flips++;
    good(g.flips);
    if (g.flips === 3)
      setTimeout(() => {
        if (S.phase === 'play' && S.stage === 25) finish();
      }, 1100);
  }
  save();
}
export function hintThree(k) {
  const g = S.G,
    pick = (...m) => m[Math.min(k, m.length - 1)];
  if (S.stage === 21) {
    const left = FRIENDS.find((f, i) => !(g.flips & (1 << i))) ?? 7;
    return pick(
      'Look down from higher up to see the prints. The little toes point the way each one walked.',
      `${NAMES[left]} wears ${g.shoes[left]} shoes. Find that shape with toes pointing at a flowerpot.`,
      'Orange prints belong to ducks, so skip those.',
    );
  }
  if (S.stage === 22) {
    const c = g.clouds.find((q) => !q.fuse);
    if (!c)
      return pick('Compare the two halves. The bigger one goes first.', `The bigger half is ${Math.max(...g.halves)}.`);
    S.secret = c.secret;
    return `For the ${c === g.clouds[0] ? 'pink' : 'green'} half: ${where()}`;
  }
  if (S.stage === 23)
    return pick(
      'Start with a clue about an end or the middle, or two guests who sit side by side.',
      'Forgot who has which hat? It’s written in the journal.',
      `${NAMES[g.seats[2]]} sits in the middle.`,
      `${NAMES[g.seats[0]]} sits in chair 1, and ${NAMES[g.seats[4]]} in chair 5.`,
    );
  if (S.stage === 24) {
    if (!doorOf()) return 'There’s no wrong door. Pick the one you like!';
    if (doorOf() === 'balloon')
      return pick(
        'The journal says who sat in each chair. Add up chairs 1, 3 and 5.',
        `${g.seats[0]} plus ${g.seats[2]} plus ${g.seats[4]} makes ${g.weight}.`,
      );
    return pick(
      'The journal says who sat in the middle chair. Count up by that number.',
      `Count by ${g.hop}s: ${g.hops.slice(0, 3).join(', ')}, and keep going.`,
    );
  }
  return pick(
    `The star is twelve. ${g.backward ? 'Count backward around the clock' : 'Count around the usual way'} until you reach ${FRIENDS[Math.min(2, g.flips)]}.`,
    'Each dot is one hour. The dot right after the star is one.',
  );
}
