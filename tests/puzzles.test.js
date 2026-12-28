// Checks the puzzle rules over thousands of random games.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { makeAdventure, scatter, seeded, SIGN, LETTER, D, axes, dot, enc, dec } from '../js/puzzles.js';

const GAMES = 3000;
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

test('offline play includes every game file', () => {
  const worker = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const file of readdirSync(new URL('../js', import.meta.url)))
    assert.ok(worker.includes(`'js/${file}'`), `js/${file} is missing from the list in sw.js`);
});
