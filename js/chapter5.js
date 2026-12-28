// Chapter 5, the finale: what each lock says, what taps do, and its hints.
import { rad } from './puzzles.js';
import { S } from './state.js';
import { isTrue, packPanel, panelRight, sentence, spin, unpackPanel } from './invention-rules.js';
import { act, advance, finish, page, say } from './game.js';
import { chord, tone } from './sound.js';
import { save } from './saves.js';
import { good, hitTarget, next, tapCritter, wrongTap } from './chapter3.js';
import { PAINT, colorName, helperName, sideFacing, targetsFive } from './chapter5-scenes.js';

const Cap = (s) => s[0].toUpperCase() + s.slice(1);
const plan = () =>
  `<svg class="plan" role="img" aria-label="The plan" viewBox="0 0 34 34"><rect width="34" height="34" rx="3" fill="#2f5f9e"/>${S.G.plan
    .flatMap((row, r) =>
      row.map((c, k) =>
        c === null
          ? ''
          : `<rect x="${2.5 + k * 10}" y="${2.5 + r * 10}" width="9" height="9" rx="1" fill="${PAINT[c][0]}" stroke="#fffaf0" stroke-width=".6"/>`,
      ),
    )
    .join('')}</svg>`;
const wheelWay = () => (S.G.want > 0 ? 'clockwise ↻' : 'counterclockwise ↺');

export function stageFive(n) {
  const g = S.G;
  if (n === 41) {
    page(
      `“My Grand Invention, at last! Here is the plan, drawn from <b>one side</b>. Walk around the blocks until they look just like it.${S.easy ? '' : ' Careful: it <b>printed backward</b>, like a picture in a mirror.'}”<br>${plan()}`,
    );
    act('It’s this side!');
    say('The inventor is building something big. Which side of the blocks matches her plan?', 9000);
  }
  if (n === 42) {
    page(
      S.easy
        ? `The block on the very top is <b>${colorName(g.topColor)}</b>.`
        : '“Remember my blocks, especially the one on the <b>very top</b>.”',
    );
    page(
      '“Put gears on the pegs to join the motor to the big wheel. The wheel has to turn <b>the way its arrow points</b>. Gears that touch turn opposite ways, and three that all touch each other get stuck.”',
    );
    act('');
    say('Tap a peg to add a gear, and tap again to take it off.', 9000);
  }
  if (n === 43) {
    page(S.easy ? `The big wheel turns <b>${wheelWay()}</b>.` : '“Remember which way my big wheel turns.”');
    page(
      `“My pattern machine does the same thing to every number. Test it, then work out what comes out when you put in <b>${S.easy ? 'the number of colored squares on my plan' : 'double the number of colored squares on my plan'}</b>.”<br>${plan()}`,
    );
    act('What comes out?');
    say('Tap a number to feed it to the machine. What is the pattern?', 9000);
  }
  if (n === 44) {
    page(S.easy ? `The pattern machine made <b>${g.made}</b>.` : '“Remember what my pattern machine made.”');
    page(
      '“The spark is in one of the boxes, and everyone is trying to help. <b>Exactly one helper is mixed up.</b> The rest are right. Which box is it in?”',
    );
    act('');
    say('Your friends are here to help, but one is mixed up! Tap the box with the spark.', 9000);
  }
  if (n === 45) {
    page(S.easy ? `<b>${Cap(helperName(g.mixed))}</b> was the mixed-up helper.` : '“Remember who was mixed up.”');
    page(
      '“Time to switch it on! Set the <b>lamp</b> to the color of the top block. Turn the <b>big wheel</b> the same way as before. Set the <b>counter</b> to what the pattern machine made. And the helper who was mixed up gets the <b>front seat</b>, to cheer them up!”',
    );
    act('');
    say('The last lock! Tap each control to change it, then press GO.', 9000);
  }
}
export function checkSide() {
  if (sideFacing() === S.G.side) {
    chord();
    advance(42);
  } else
    wrongTap(S.easy ? 'Not this side. Check where each color sits.' : 'Not this side. Remember, the plan is backward.');
}
export function settleFive() {
  if (S.stage === 42 && spin(S.G, S.G.flips).works) next(43, 1900);
}
export function tapFive(x, y) {
  if (tapCritter(x, y)) return;
  const g = S.G,
    hit = hitTarget(targetsFive(), x, y);
  if (hit === null) return;
  if (S.stage === 42) {
    if (spin(g, g.flips).works) return;
    g.flips ^= 1 << hit;
    tone(g.flips & (1 << hit) ? 560 : 420, 0, 0.1, 0.07);
    const { way, jammed, works } = spin(g, g.flips);
    if (works) {
      good(3);
      say('It turns! Remember which way the big wheel goes.', 3000);
    } else if (jammed) say('Stuck! Look for three gears that all touch each other.', 3500);
    else if (way[g.wheel]) say('So close! It turns, but the wrong way. Can you add one more gear to the chain?', 4500);
    settleFive();
  }
  if (S.stage === 43) {
    g.flips |= 1 << (hit - 1);
    g.fed = hit;
    g.fedAt = performance.now();
    [330, 440, 550].forEach((f, i) => tone(f, i * 0.12, 0.12, 0.06));
    tone(700, 0.6, 0.3, 0.07);
  }
  if (S.stage === 44) {
    if (g.tried?.includes(hit)) return;
    if (hit !== g.box) {
      g.tried = [...(g.tried || []), hit];
      const wrongs = g.says.filter((s) => !isTrue(s, hit)).length;
      return wrongTap(
        wrongs
          ? `Empty! If it were in box ${hit}, ${wrongs} helpers would be mixed up, not one.`
          : `Empty! If it were in box ${hit}, nobody would be mixed up.`,
      );
    }
    if (g.solved) return;
    g.solved = true;
    good(3);
    say(`The spark! So ${helperName(g.mixed)} was the mixed-up one.`, 3500);
    next(45, 2600);
  }
  if (S.stage === 45) {
    if (g.won) return;
    if (hit === 'go') {
      const ok = Object.values(panelRight(g, unpackPanel(g.flips))).filter(Boolean).length;
      if (ok < 4)
        return wrongTap(`Pfft! ${ok} of 4 ${ok === 1 ? 'control is' : 'controls are'} right. Check the journal.`);
      g.won = true;
      g.checked = g.flips;
      chord();
      say('It’s working!', 2000);
      setTimeout(() => {
        if (S.phase === 'play' && S.stage === 45) finish();
      }, 1500);
    } else {
      const p = unpackPanel(g.flips),
        size = { lamp: 5, lever: 2, tens: 10, ones: 10, seat: 5 }[hit];
      p[hit] = (p[hit] + 1) % size;
      g.flips = packPanel(p);
      tone(480 + p[hit] * 30, 0, 0.1, 0.07);
    }
  }
  save();
}
export function hintFive(k) {
  const g = S.G,
    pick = (...m) => m[Math.min(k, m.length - 1)];
  if (S.stage === 41) {
    const cur = Math.atan2(S.pose.b[1], S.pose.b[0]) / rad,
      a = ((((g.side * 90 - cur) % 360) + 540) % 360) - 180;
    return pick(
      `Look at the top of the plan. The ${colorName(g.topColor)} block is on the ${['left', 'middle', 'right'][g.plan[0].findIndex((c) => c !== null)]}${S.easy ? '' : ', so on the real blocks it’s mirrored'}.`,
      Math.abs(a) < 40
        ? 'You’re on the right side now! Tap the button.'
        : `Circle to your ${a > 0 ? 'right' : 'left'}.`,
    );
  }
  if (S.stage === 42)
    return pick(
      'Count the gears between the motor and the big wheel. Adding one more to the chain flips which way it turns.',
      'Make a single winding chain. Each gear should only touch the one before it and the one after it.',
      `A chain of ${g.chain.length} gears works. ${g.flips & (1 << g.chain[0]) ? 'Your first one is right.' : 'Start with row ' + (((g.chain[0] / 5) | 0) + 1) + ', next to the motor.'}`,
    );
  if (S.stage === 43)
    return pick(
      'Feed it 1, then 2, then 3. How much does the answer go up each time?',
      `It goes up by ${g.times} each time, so it multiplies by ${g.times} first. What does it do after that?`,
      `The pattern is times ${g.times}, then ${g.plus > 0 ? 'plus' : 'minus'} ${Math.abs(g.plus)}. The number to put in is ${g.feed}.`,
    );
  if (S.stage === 44)
    return pick(
      'Pick a box and check every helper. If exactly one is wrong, that’s the box!',
      `Try box ${(g.box % g.boxes) + 1}. How many helpers would be wrong?`,
      `${Cap(helperName(g.mixed))} is the mixed-up one. Now use what the others say.`,
      `It isn’t true that “${sentence(g.says[g.mixed])}” Look at box ${g.box}.`,
    );
  const right = panelRight(g, unpackPanel(g.flips));
  if (!right.lamp) return `The top block was ${colorName(g.topColor)}.`;
  if (!right.lever) return `The big wheel turned ${wheelWay()}.`;
  if (!right.counter) return `The pattern machine made ${g.made}.`;
  if (!right.seat) return `The mixed-up helper was ${helperName(g.mixed)}.`;
  return 'Everything is set. Press GO!';
}
