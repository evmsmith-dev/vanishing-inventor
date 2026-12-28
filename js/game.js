// The flow of a game: starting, moving between locks, finishing.
import { stageThree, tickThree } from './chapter3.js';
import { stageFour, tickFour } from './chapter4.js';
import { stageFive } from './chapter5.js';
import { allDone } from './certificate.js';
import { critters } from './chapter3-scenes.js';
import { confetti, music } from './effects.js';
import { S, LAST, LIMIT } from './state.js';
import { scatter, makeAdventure, SIGN, LETTER, WIRE, enc, seeded, dot, rad } from './puzzles.js';
import { $, svg, calm } from './dom.js';
import { can, together, share } from './partner.js';
import { save, restore, writeSaves } from './saves.js';
import { level } from './menu.js';
import { tone, buzz, chord } from './sound.js';
import { updatePose } from './camera.js';
import { draw } from './draw.js';

// Shards for the signs or the name, placed around the player
export function placeShards(glyphs, scale, gap, fromAz) {
  ({ secret: S.secret, shards: S.shards } = scatter(glyphs, scale, gap, fromAz, S.R));
}
export function newGame() {
  S.G = makeAdventure({ easy: S.easy, R: S.R });
  placeShards(
    S.G.used.map((q) => SIGN[q.n]),
    0.2,
    0.5,
    0,
  );
}
export function refresh() {
  $('lens').hidden = !(can('s') && (S.stage === 4 || S.stage === 5));
  if ($('lens').hidden) {
    S.lens = false;
    $('lens').ariaPressed = 'false';
  }
  $('act').hidden = !S.actL || !can(S.actR);
  $('act').textContent = S.actL;
  $('book').textContent = can('k') ? 'Journal' : 'My notes';
  $('pages').innerHTML =
    S.G.pages
      .map((f) => f())
      .filter(Boolean)
      .map((p) => `<p>${p}</p>`)
      .join('') || '<p>Nothing yet. Your partner holds the journal.</p>';
  $('journal').querySelector('h2').textContent = can('k') ? 'Her journal' : 'My notes';
}
export const clock = (s) => `${(s / 60) | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export function say(m, ms = 7000) {
  $('say').textContent = m;
  $('say').hidden = !m;
  clearTimeout(S.sayT);
  if (m && ms) S.sayT = setTimeout(() => ($('say').hidden = true), ms);
}
export const page = (h, r = 'k') => S.G.pages.unshift(() => (can(r) ? (typeof h === 'function' ? h() : h) : ''));
export function act(label, r = 'k') {
  S.actL = label;
  S.actR = r;
}
export const spare = () => (S.left ? ` with ${clock(S.left)} to spare` : ' in your own good time');
export const lockNo = (n) =>
  n > 40 ? n - 40 : n > 30 ? n - 30 : n > 20 ? n - 20 : n > 10 ? n - 10 : [0, 1, 2, 3, 3, 4, 5][n];
export function setStage(n) {
  S.stuck = 0;
  S.stage = n;
  S.hintN = 0;
  S.fuse = S.near = S.hold = 0;
  S.popT = performance.now();
  $('step').textContent = `Lock ${lockNo(n)} of 5`;
  closePanels();
  if (n === 1) {
    page(
      '“Oh dear, I dropped my three signs and the pieces floated off. Stand where I stood and they look whole again.”',
    );
    act('');
  }
  if (n === 2) {
    S.G.pages.unshift(
      () =>
        (together() ? 'The shards you saw:<br>' : 'The shards showed these signs:<br>') +
        S.G.used
          .filter((_, i) => !together() || (S.net.role === 'k') === (i === 1))
          .map((p) => svg(p.n))
          .join('') +
        (together() ? '<br>Your partner saw the rest.' : ''),
    );
    page(
      '“My signs are numbers in disguise: count the moons each one keeps. The safe turns from the lowest planet to the highest.”',
    );
    act('Open safe');
    say(
      !together()
        ? 'A model of the planets pops out of a locked safe. New pages have appeared in the journal.'
        : S.net.role === 'k'
          ? 'A model of the planets pops out of a locked safe. Your journal has new pages.'
          : 'A model of the planets pops up, circled by tiny moons. Your partner can’t see the moons.',
    );
  }
  if (n === 3) {
    page(
      'In the safe: a green lens, and a torn note. “Four threads feed the machine, though you won’t see them with bare eyes. <b>Longest first, shortest last.</b>”',
    );
    act('');
    S.stage = 4;
    say(
      !together()
        ? 'Inside the safe: a magic lens and a torn note. A machine rises from the floor.'
        : S.net.role === 'k'
          ? 'You find a torn note for the journal. Your partner gets a magic lens. Only you can flip the switches.'
          : 'You take a magic lens from the safe. Tell your partner what it shows you.',
    );
    $('step').textContent = 'Lock 3 of 5';
  }
  if (n === 5) {
    S.lens = false;
    $('lens').ariaPressed = 'false';
    page(
      'A page slides out of the machine. “It answers only to my name. I left it hanging in the air for eyes that see as I do. I always sign my work backward.”',
    );
    act('Say her name');
    const c = Math.atan2(S.pose.b[1], S.pose.b[0]);
    placeShards(
      [...S.G.name].reverse().map((l) => LETTER[l]),
      0.15,
      0.37,
      c,
    );
    $('step').textContent = 'Lock 4 of 5';
    say(
      can('k')
        ? 'The machine hums and prints a new journal page.'
        : 'The machine hums. Something new may be hiding in the air.',
    );
  }
  if (n === 6) {
    page('The last page. “The portal needs one sign to bring me home: <b>the planet I left out of the safe.</b>”');
    act('Choose a sign', 's');
    say(
      !together()
        ? 'The portal lights up. It is waiting for one last sign.'
        : S.net.role === 'k'
          ? 'The portal lights up. Read the last journal page to your partner.'
          : 'The portal lights up. You choose the sign, but your partner knows which one it needs.',
    );
  }
  const duet = (a, k, s) => say(!together() ? a : S.net.role === 'k' ? k : s, 9000);
  if (n > 10) {
    S.G.flips = 0;
    S.flyT = 0;
    S.struck = [0, 0, 0, 0];
  }
  if (n === 11) {
    page('“My clock was wound by a tune. Ring the four bells just as it sings, and it will open its box.”');
    act('Hear the tune', 's');
    duet(
      'Turn your sound up. Hear the tune, then tap the bells to copy it.',
      'You are the Keeper. Only you can ring the bells, but your partner hears the tune. Sound up!',
      'You are the Seer. Only you can hear the tune. Hum it to your partner, who rings the bells.',
    );
  }
  if (n === 12) {
    page('The order the bells first sang:<br>' + S.G.perm.map((i) => `<b>${WIRE[i].n}</b>`).join(', '));
    page(
      '“Each bell keeps an hour behind its own door. Put your eye to the keyhole. <b>Take the hours in the order the bells first sang.</b>”',
    );
    act('Open box');
    duet(
      'A box rises, with a keyhole on every side. Find the angle where you can see in.',
      'A box rises, with a keyhole on every side. Only your partner can see inside.',
      'A box rises, with a keyhole on every side. Only you can see inside. Find the right angle for each.',
    );
  }
  if (n === 13) {
    S.G.flips = enc(S.G.ring0);
    S.G.ring = [...S.G.ring0];
    page(`The box opened at ${[...S.G.code4].join(', ')}.`);
    page(
      `“The sun stands at the <b>first hour</b> that opened the box. The moon always hides straight across from the sun. The star walks <b>${S.G.starK} hours ${S.G.starAfter ? 'ahead of' : 'behind'}</b> the moon.”`,
    );
    act('');
    duet(
      'Three rings turn on a brass dial. Tap a ring to move it one hour.',
      'A dial of three rings appears. Your journal says where they go. Your partner turns them.',
      'A dial of three rings appears. Tap a ring to move it one hour. Your partner knows where they go.',
    );
  }
  if (n === 14) {
    page('“In this room time runs backward. Whatever the firefly touches, light it <b>last to first.</b>”');
    act('Watch firefly', 's');
    duet(
      'Six lanterns, and a firefly that wants to show you something.',
      'Six lanterns appear. Only you can light them, but your partner sees the firefly.',
      'Six lanterns appear. Only you can see the firefly. Tell your partner where it lands.',
    );
  }
  if (n === 15) {
    page(
      'The last page. “Start my clock again. The <b>short hand</b> points where the star came to rest. The <b>long hand</b> points where the sun stood.”',
    );
    act('Set the clock', 's');
    duet(
      'The great clock is fast asleep. It needs one exact time.',
      'The great clock is fast asleep. Read the last page to your partner.',
      'The great clock is fast asleep. You set it. You turned the rings, so you know where things ended up.',
    );
  }
  if (n > 40) stageFive(n);
  else if (n > 30) stageFour(n);
  else if (n > 20) stageThree(n);
  refresh();
}
export function closePanels() {
  for (const i of ['code', 'journal', 'lobby']) $(i).hidden = true;
  S.entry = null;
}
export function begin() {
  if (S.duo) {
    S.net.ver = 0;
    S.net.aligned = S.net.won = false;
    S.R = seeded(S.net.seed + S.net.round * 7919);
  } else {
    const v = S.resume && S.saves[S.ch];
    if (v) level(v.easy);
    S.seed = v ? v.seed : (Math.random() * 1e9) | 0;
    S.R = seeded(S.seed);
  }
  newGame();
  S.phase = 'play';
  S.left = LIMIT;
  S.yaw0 = null;
  S.az = 0;
  S.el = 0.25;
  S.opened = 0;
  S.lens = false;
  S.warned = false;
  for (const i of ['start', 'end']) $(i).hidden = true;
  $('hud').hidden = $('tools').hidden = false;
  setStage({ 1: 1, 2: 11, 3: 21, 4: 31, 5: 41 }[S.ch]);
  if (S.duo) share();
  if (!S.duo) {
    const v = S.resume && S.saves[S.ch];
    S.resume = false;
    if (v) {
      restore(v);
      save();
      return;
    }
    save();
  }
  if (S.ch > 1) return;
  if (together())
    say(
      `You are the ${S.net.role === 'k' ? 'Keeper. You hold the journal' : 'Seer. You will hold the lens'}. You each see different shards, so tell your partner which signs you find.`,
      12000,
    );
  else
    say(
      S.mode === 'gyro'
        ? 'Hold the phone upright and slowly circle the shards. Find where they become three signs.'
        : 'Swipe to circle the shards. Find where they become three signs.',
      9000,
    );
}
export function finish() {
  S.phase = 'end';
  closePanels();
  if (!S.duo) {
    delete S.saves[S.ch];
    S.done[S.ch] = true;
    writeSaves();
  }
  $('hud').hidden = $('tools').hidden = true;
  say('');
  const nm = S.G.name[0] + S.G.name.slice(1).toLowerCase(),
    found = critters().filter((d) => d.found).length,
    pet = { 4: 'frog', 5: 'ladybug' }[S.ch] || 'duck',
    hidden =
      found === 3
        ? `You even found all three secret ${pet}s!`
        : found
          ? `You found ${found} of 3 secret ${pet}s.`
          : `Psst: three secret ${pet}s are hiding in this chapter.`;
  $('endTitle').textContent = {
    1: 'She’s home',
    2: 'Time starts again',
    3: 'The numbers are home',
    4: 'The garden is awake',
    5: 'The Grand Invention flies',
  }[S.ch];
  $('endText').textContent = {
    1: `${nm} hops into your room, dusts off some cake crumbs and gives you a big wave. You did it${spare()}!`,
    2: `The great clock yawns, stretches and starts to tick. You did it${spare()}! And listen, someone is knocking politely on the portal.`,
    3: `Seven, Four and Two ${S.G.took === 'garden' ? 'crossed the garden' : 'floated home by balloon'}, and the clock shows the right time again. You did it${spare()}! And look, the garden gate is starting to glow. ${hidden}`,
    4: `Every flower opens at once, and the firefly does a happy loop. You did it${spare()}! ${hidden}`,
    5: `It’s a flying tea party! Everyone climbs aboard, and there’s a seat saved for you. You did it${spare()}! ${hidden}${allDone() ? '' : ' Finish every chapter to earn a certificate.'}`,
  }[S.ch];
  $('next').hidden = S.ch === LAST;
  $('cert').hidden = !allDone();
  $('next').textContent = `Continue to Chapter ${S.ch + 1}`;
  $('end').hidden = false;
  $(S.ch < LAST ? 'next' : 'again').focus({ preventScroll: true });
  confetti(110);
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.7));
  buzz([60, 60, 160]);
}
export function spend(s) {
  if (S.easy) return;
  S.left = Math.max(0, S.left - s);
  if (S.duo) share(1);
}
export function advance(n) {
  setStage(n);
  if (S.duo) share(1);
  else save();
}
export function frame(t) {
  const dt = Math.min(0.1, (t - S.last) / 1000);
  S.last = t;
  updatePose();
  if (S.phase === 'menu') {
    if (!calm) S.az += dt * 0.12;
    S.cyOff = S.H * 0.2;
  } else S.cyOff += ((S.entry || S.phase === 'end' ? S.H * 0.22 : 0) - S.cyOff) * 0.15;
  music(t);
  if (S.phase === 'play') {
    tickThree(dt);
    tickFour(dt);
    if (S.stage === 1 || (S.stage === 5 && (S.lens || S.fuse))) {
      const off = Math.acos(Math.min(1, dot(S.pose.b, S.secret.b))) / rad;
      if (!S.fuse) {
        S.near = Math.max(0, 1 - off / (S.easy ? 26 : 14));
        S.hold = off < (S.easy ? 6.5 : 3.8) ? S.hold + dt : 0;
        if (S.hold > 0.8) {
          S.fuse = 0.001;
          S.near = 1;
          chord();
          if (together() && S.stage === 1) {
            S.net.aligned = true;
            share();
          }
          say(
            together()
              ? S.stage === 1
                ? 'You found yours. Tell your partner what you see.'
                : 'Letters. Read them to your partner.'
              : S.stage === 1
                ? 'Three signs. But what do they mean?'
                : 'Letters. But is that how she would say it?',
            5000,
          );
        }
      } else if (S.fuse < 1) S.fuse = Math.min(1, S.fuse + dt * 1.3);
      else if (S.stage === 1) {
        if (!together() || (S.mate && S.mate.round === S.net.round && (S.mate.aligned || S.mate.stage > 1)))
          S.hold += dt;
        if (S.hold > 3.2) advance(2);
      }
    }
    if (S.easy && (S.stuck += dt) > 75 && !S.entry && $('journal').hidden) {
      S.stuck = -150;
      say('Feeling stuck? Hints are free, so tap Hint any time.');
    }
    if (t - S.savedAt > 3000) save();
    S.left = Math.max(0, S.left - dt);
    $('time').textContent = clock(S.left);
    if (!S.left) {
      $('time').textContent = 'No rush';
      if (!S.warned) {
        S.warned = true;
        say('The timer is done, but you’re not! Take as long as you like.');
      }
    }
  }
  if (S.phase === 'end' && [6, 15, 25, 35, 45].includes(S.stage)) S.opened = Math.min(1, S.opened + dt * 0.8);
  draw(t);
  requestAnimationFrame(frame);
}
