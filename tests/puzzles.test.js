// Checks the puzzle rules over thousands of random games.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import {
  makeAdventure,
  scatter,
  seeded,
  SIGN,
  LETTER,
  D,
  axes,
  dot,
  enc,
  dec,
  FRIENDS,
  NUMBER,
  STONES,
  seatings,
  clueText,
  clockSpot,
  encSeats,
  decSeats,
} from '../js/puzzles.js';

import { ANIMAL, BEAM, FLOWERS, PIPES, flood, shiftWord, shine, turned } from '../js/garden-rules.js';

import {
  boxesThatFit,
  chains,
  flipped,
  isTrue,
  packPanel,
  panelRight,
  sentence,
  sideView,
  spin,
  unpackPanel,
} from '../js/invention-rules.js';

const GAMES = 1500;
const each = (easy, check) => {
  for (let seed = 1; seed <= GAMES; seed++) check(makeAdventure({ easy, R: seeded(seed) }), seed);
};
const both = (check) => {
  each(true, check);
  each(false, check);
};
const unique = (list) => new Set(list).size === list.length;

test('the same seed always builds the same game', () => {
  assert.deepEqual(makeAdventure({ R: seeded(42) }), makeAdventure({ R: seeded(42) }));
  assert.notDeepEqual(makeAdventure({ R: seeded(42) }), makeAdventure({ R: seeded(43) }));
});

test('chapter 1: planets are easy to tell apart', () =>
  both((g, seed) => {
    assert.equal(g.orrery.length, 4);
    assert.ok(unique(g.orrery.map((p) => p.moons)), `two planets share a moon count (seed ${seed})`);
    assert.ok(unique(g.orrery.map((p) => p.n)), `two planets share a sign (seed ${seed})`);
    const heights = g.orrery.map((p) => p.h).sort((a, b) => a - b);
    for (let i = 1; i < 4; i++)
      assert.ok(heights[i] - heights[i - 1] > 0.3, `planets too close in height (seed ${seed})`);
  }));

test('chapter 1: the safe code is the moon counts, lowest planet first', () =>
  both((g, seed) => {
    let code = '';
    for (const p of [...g.orrery].sort((a, b) => a.h - b.h)) if (p.n !== g.odd) code += p.moons;
    assert.equal(g.code, code, `seed ${seed}`);
  }));

test('chapter 1: the portal sign is the one planet the shards left out', () =>
  both((g) => {
    const used = g.used.map((p) => p.n);
    assert.deepEqual(
      g.orrery.map((p) => p.n).filter((n) => !used.includes(n)),
      [g.odd],
    );
    assert.ok(g.names.includes(g.odd));
  }));

test('chapter 1: switches go from longest thread to shortest', () =>
  both((g) => {
    const lengths = g.order.map((i) => g.wires[i].len);
    for (let i = 1; i < 4; i++) assert.ok(lengths[i - 1] - lengths[i] > 0.2);
    assert.ok(unique(g.wires.map((w) => w.side)));
  }));

test('chapter 1: her name can be typed, and backward is never the same word', () =>
  both((g) => {
    for (const l of g.name) {
      assert.ok(g.letters.includes(l));
      assert.ok(LETTER[l], `no shape for ${l}`);
    }
    assert.ok(unique(g.letters));
    assert.notEqual([...g.name].reverse().join(''), g.name);
  }));

test('chapter 2: the tune sings every bell, and is shorter on Explorer', () => {
  each(true, (g) => assert.equal(g.tune.length, 4));
  each(false, (g) => assert.equal(g.tune.length, 5));
  both((g) => assert.deepEqual([...new Set(g.tune)], g.perm));
});

test('chapter 2: the box code is the hours in tune order', () =>
  both((g) => {
    assert.ok(unique(g.hours));
    assert.ok(g.hours.every((h) => h >= 1 && h <= 9));
    assert.equal(g.code4, g.perm.map((i) => g.hours[i]).join(''));
  }));

test('chapter 2: the ring riddle matches the answer', () =>
  both((g, seed) => {
    const [sun, moon, star] = g.goal;
    assert.equal(sun, Number(g.code4[0]));
    assert.equal((sun + 6) % 12, moon);
    assert.equal((moon + (g.starAfter ? g.starK : 12 - g.starK)) % 12, star);
    assert.ok(unique(g.goal), `two marks share an hour (seed ${seed})`);
    g.ring0.forEach((v, i) => assert.notEqual(v, g.goal[i], `a ring starts solved (seed ${seed})`));
    assert.deepEqual(dec(enc(g.ring0)), g.ring0);
  }));

test('chapter 2: the firefly visits different lanterns, fewer on Explorer', () => {
  each(true, (g) => assert.equal(g.path.length, 4));
  each(false, (g) => assert.equal(g.path.length, 5));
  both((g) => {
    assert.ok(unique(g.path));
    assert.ok(unique(g.lamps));
  });
});

test('chapter 2: every keyhole can be reached and faces its own side', () =>
  both((g) =>
    g.peep.forEach((v, i) => {
      const side = axes((i * Math.PI) / 2, 0).b;
      assert.ok(dot(v, side) * D > 0.36, 'keyhole angle is behind the box');
      const height = (Math.asin(v[2]) * 180) / Math.PI;
      assert.ok(height >= 0 && height <= 30);
    }),
  ));

test('shards line up perfectly from the secret spot, and not from the start', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const g = makeAdventure({ R: seeded(seed) });
    const { secret, shards } = scatter(
      g.used.map((p) => SIGN[p.n]),
      0.2,
      0.5,
      0,
      seeded(seed),
    );
    const eye = secret.b.map((v) => v * D);
    const project = (p, cam) => {
      const v = p.map((a, i) => a - cam.b[i] * D),
        z = -dot(v, cam.b);
      return [dot(v, cam.r) / z, dot(v, cam.u) / z];
    };
    let drift = 0;
    for (const shard of shards)
      for (const [x, y] of shard.pts) {
        const flat = secret.r.map((r, i) => r * x + secret.u[i] * y);
        const placed = eye.map((e, i) => e + shard.s * (flat[i] - e));
        const seen = project(placed, secret);
        assert.ok(Math.abs(seen[0] - x / D) < 1e-9 && Math.abs(seen[1] - y / D) < 1e-9);
        const a = project(placed, axes(0, 0.25)),
          b = project(flat, axes(0, 0.25));
        drift = Math.max(drift, Math.hypot(a[0] - b[0], a[1] - b[1]));
      }
    assert.ok(drift > 0.1, `shards already look solved at the start (seed ${seed})`);
  }
});

test('a changed game gets a new offline cache, and a rebuild of the same game does not', () => {
  const stage = (run) => {
    execFileSync('node', ['scripts/stage.js'], { env: { ...process.env, GITHUB_RUN_NUMBER: run } });
    return readFileSync('_site/sw.js', 'utf8');
  };
  const worker = stage('42');
  assert.match(worker, /const BUILD = '[0-9a-f]{10}'/);
  for (const file of readdirSync('js')) assert.ok(worker.includes(`"js/${file}"`), `js/${file} is missing`);
  assert.ok(readFileSync('_site/index.html', 'utf8').includes('Build 42'));
  assert.equal(stage('43'), worker);
});

test('chapter 3: exactly one fresh trail leads to each friend', () =>
  both((g, seed) => {
    assert.equal(g.pots.length, 6);
    for (const n of FRIENDS) {
      const match = g.pots.filter((p) => p.shoe === g.shoes[n] && !p.back);
      assert.deepEqual(
        match.map((p) => p.who),
        [n],
        `seed ${seed}`,
      );
    }
    assert.ok(unique(Object.values(g.hats)));
  }));

test('chapter 3: the door code is the bigger half, then the smaller', () =>
  both((g) => {
    const [a, b] = g.halves;
    assert.notEqual(a, b);
    assert.equal(g.door, `${Math.max(a, b)}${Math.min(a, b)}`);
    for (const d of g.door) assert.ok(NUMBER[d], `no shape for ${d}`);
  }));

test('chapter 3: the party clues allow exactly one seating', () =>
  both((g, seed) => {
    const fits = seatings(g.clues);
    assert.equal(fits.length, 1, `seed ${seed}`);
    assert.deepEqual(fits[0], g.seats);
    assert.ok(g.clues.length <= 5, `too many clues (seed ${seed})`);
    assert.notDeepEqual(g.seats0, g.seats, `party starts solved (seed ${seed})`);
    assert.deepEqual(decSeats(encSeats(g.seats0)), g.seats0);
    for (const c of g.clues) assert.ok(!clueText(c, g.hats, true).includes('undefined'));
  }));

test('chapter 3: the scale can always be balanced', () =>
  both((g) => {
    let ways = 0;
    for (let mask = 0; mask < 32; mask++)
      if (STONES.reduce((sum, v, i) => sum + (mask & (1 << i) ? v : 0), 0) === g.weight) ways++;
    assert.ok(ways > 0, `no stones make ${g.weight}`);
  }));

test('chapter 3: every garden hop is there, once', () =>
  both((g) => {
    assert.equal(g.tiles.length, 12);
    assert.ok(unique(g.tiles));
    g.hops.forEach((v, i) => assert.equal(v, g.seats[2] * (i + 1)));
    for (const v of g.hops) assert.ok(g.tiles.includes(v));
  }));

test('chapter 3: friends have their own spots on the crooked clock', () => {
  each(true, (g) => assert.equal(g.backward, false));
  each(false, (g) => assert.equal(g.backward, true));
  both((g) => {
    assert.equal(clockSpot(g, 12), g.turn);
    assert.ok(unique([...FRIENDS, 12].map((n) => clockSpot(g, n))));
    assert.equal(clockSpot(g, 1), (g.turn + (g.backward ? 11 : 1)) % 12);
  });
});

test('chapter 4: the light can reach the right flower, and starts off missing', () =>
  both((g, seed) => {
    assert.equal(shine(g, g.solution).hit, g.beds[0].kind, `seed ${seed}`);
    assert.equal(shine(g, g.start).hit, null, `seed ${seed}`);
    assert.ok(unique([...g.mirrors, ...g.beds.map((b) => b.cell)]), `two things share a square (seed ${seed})`);
    assert.ok(unique(g.beds.map((b) => b.kind)));
    assert.ok(g.lampRow >= 0 && g.lampRow < BEAM);
  }));

test('chapter 4: every animal picture fits the star rules', () => {
  for (const [name, { edge }] of Object.entries(ANIMAL)) {
    assert.ok(edge.length >= 8 && edge.length <= 10, name);
    for (let i = 0; i < edge.length; i++)
      for (let j = 0; j < i; j++)
        assert.ok(Math.hypot(edge[i][0] - edge[j][0], edge[i][1] - edge[j][1]) > 0.2, `${name}: stars too close`);
  }
  both((g, seed) => {
    const n = ANIMAL[g.animal].edge.length;
    assert.deepEqual(
      g.stars.filter((s) => s.k >= 0).map((s) => s.k),
      [...Array(n).keys()],
    );
    assert.ok(g.stars.length >= n + 3, `not enough extra stars (seed ${seed})`);
    assert.equal(g.shift, n);
    for (const { x, y } of g.stars)
      assert.ok(Math.abs(x) < 1.15 && Math.abs(y) < 1.15, `a star is off the sky (seed ${seed})`);
  });
});

test('chapter 4: the message decodes to a flower the player can type', () =>
  both((g) => {
    assert.ok(FLOWERS.includes(g.word));
    assert.equal(shiftWord(g.coded, -g.shift), g.word);
    assert.notEqual(g.coded, g.word);
    assert.ok(unique(g.letters4));
    for (const l of g.word) assert.ok(g.letters4.includes(l), `${l} is missing for ${g.word}`);
  }));

test('chapter 4: the pipes can reach the right bed, and start off dry', () =>
  both((g, seed) => {
    assert.equal(flood(g, g.turns0).reached.length, 0, `seed ${seed}`);
    assert.equal(g.plots[0].kind, g.word);
    assert.ok(unique(g.plots.map((p) => p.kind)) && unique(g.plots.map((p) => p.col)));
    // turn each pipe on the route to face its neighbors, and the water gets through
    let flips = 0;
    g.route.forEach((i, k) => {
      const side = (j) => ({ [i - PIPES]: 1, [i + 1]: 2, [i + PIPES]: 4, [i - 1]: 8 })[j];
      const want = (k ? side(g.route[k - 1]) : 1) | (k < g.route.length - 1 ? side(g.route[k + 1]) : 4);
      const n = [0, 1, 2, 3].find((t) => turned(g.pipes[i], t) === want);
      assert.notEqual(n, undefined, `a pipe has the wrong shape (seed ${seed})`);
      flips += n * 4 ** i;
    });
    assert.ok(flood(g, flips).reached.includes(g.word), `seed ${seed}`);
  }));

test('chapter 5: the plan matches exactly one side of the blocks', () => {
  const check = (easy) =>
    each(easy, (g, seed) => {
      const plan = easy ? g.plan : flipped(g.plan),
        fits = [0, 1, 2, 3].filter((s) => JSON.stringify(sideView(g.cubes, s)) === JSON.stringify(plan));
      assert.deepEqual(fits, [g.side], `seed ${seed}`);
      assert.notEqual(g.side, 0, 'the blocks start on the right side');
      const top = g.cubes
        .flat()
        .map((stack) => stack[2])
        .filter((c) => c !== null);
      assert.deepEqual(top, [g.topColor], `the top block isn't clear (seed ${seed})`);
      assert.ok(!g.cubes.flat().some((stack) => stack[0] === g.topColor || stack[1] === g.topColor));
      for (const stack of g.cubes.flat()) assert.ok(!(stack[0] === null && stack[1] !== null), 'a block is floating');
    });
  check(true);
  check(false);
});

test('chapter 5: the gears can always turn the big wheel the right way', () =>
  both((g, seed) => {
    const mask = g.chain.reduce((n, i) => n | (1 << i), 0);
    assert.ok(spin(g, mask).works, `seed ${seed}`);
    assert.ok(!spin(g, 0).works);
    const shortest = chains(g).sort((a, b) => a.length - b.length)[0];
    assert.ok(
      !spin(
        g,
        shortest.reduce((n, i) => n | (1 << i), 0),
      ).works,
      `the first try already works (seed ${seed})`,
    );
  }));

test('chapter 5: the pattern machine gives a sensible answer', () => {
  each(true, (g) => assert.equal(g.feed, g.plan.flat().filter((c) => c !== null).length));
  each(false, (g) => assert.equal(g.feed, 2 * g.plan.flat().filter((c) => c !== null).length));
  both((g) => {
    assert.equal(g.made, g.feed * g.times + g.plus);
    assert.ok(g.made > 0 && g.made < 100);
    assert.ok(g.times + g.plus > 0, 'a test number gives zero or less');
  });
});

test('chapter 5: only one box leaves exactly one helper mixed up', () =>
  both((g, seed) => {
    assert.deepEqual(boxesThatFit(g.says, g.boxes), [g.box], `seed ${seed}`);
    assert.deepEqual(
      g.says.map((s, i) => (isTrue(s, g.box) ? -1 : i)).filter((i) => i >= 0),
      [g.mixed],
    );
    assert.ok(unique(g.says.map(sentence)));
  }));

test('chapter 5: the control panel can be set right, and saved', () =>
  both((g) => {
    const p = {
      lamp: g.topColor,
      lever: g.want > 0 ? 1 : 0,
      tens: (g.made / 10) | 0,
      ones: g.made % 10,
      seat: g.mixed,
    };
    assert.ok(Object.values(panelRight(g, p)).every(Boolean));
    assert.deepEqual(unpackPanel(packPanel(p)), p);
  }));
