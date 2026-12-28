// Opens the real game and solves it from start to finish.
import { readFileSync, writeFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const state = (page) => page.evaluate(() => window.lab.state());
const look = async (page, az, el = 0.2) => {
  await page.evaluate(([a, e]) => window.lab.look(a, e), [az, el]);
  await page.waitForTimeout(120);
};
const lineUp = async (page) => {
  const { secret } = await state(page);
  await look(page, secret.az, secret.el);
};
const lock = (page, n) => expect(page.locator('#step')).toHaveText(`Lock ${n} of 5`, { timeout: 12_000 });
const enter = async (page, keys) => {
  for (const k of keys) await page.click(`#keys button[data-k="${k}"]`);
};
const tapObject = async (page, kind, i, az) => {
  await look(page, az);
  const [x, y] = await page.evaluate(([k, n]) => window.lab[k](n), [kind, i]);
  await page.mouse.click(x, y);
};

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (e) => {
    throw e;
  });
  await page.goto('/');
});

for (const level of ['Explorer', 'Expert']) {
  test(`chapter 1 can be finished on ${level}`, async ({ page }) => {
    await page.click(`#lvl >> text=${level}`);
    await page.click('#swipe');
    await lock(page, 1);
    await lineUp(page);

    await lock(page, 2);
    const { G } = await state(page);
    await page.click('#act');
    await enter(page, G.code[1] + G.code[0] + G.code[2]);
    await expect(page.locator('#codeTitle')).toHaveText('Right numbers, wrong order');
    await enter(page, G.code);

    await lock(page, 3);
    await page.click('#lens');
    for (const i of G.order) await tapObject(page, 'lever', i, (G.wires[i].side * Math.PI) / 2 + 0.2);

    await lock(page, 4);
    await page.click('#lens');
    await lineUp(page);
    await page.click('#act');
    await enter(page, G.name);

    await lock(page, 5);
    await page.click('#act');
    await enter(page, [G.odd]);
    await expect(page.locator('#endTitle')).toHaveText('She’s home');
  });

  test(`chapter 2 can be finished on ${level}`, async ({ page }) => {
    await page.click('[data-c="2"]');
    await page.click(`#lvl >> text=${level}`);
    await page.click('#swipe');
    await lock(page, 1);
    const { G } = await state(page);
    for (const i of G.tune) await tapObject(page, 'bell', i, (i * Math.PI) / 2 + 0.4);

    await lock(page, 2);
    await page.click('#act');
    await enter(page, G.code4);

    await lock(page, 3);
    await page.waitForTimeout(800);
    for (const [ring, size] of [0.1, 0.165, 0.23].entries()) {
      for (let turns = 0; turns < 12; turns++) {
        const s = await state(page);
        if (s.G.ring[ring] === G.goal[ring]) break;
        await page.mouse.click(s.W / 2, s.H / 2 - s.cyOff + s.F * size);
      }
    }

    await lock(page, 4);
    for (const i of [...G.path].reverse()) await tapObject(page, 'lamp', i, (i * Math.PI) / 3);

    await lock(page, 5);
    await page.click('#act');
    await enter(page, [...Array(G.goal[2]).fill('h+'), ...Array(G.goal[0]).fill('m+'), 'go']);
    await expect(page.locator('#endTitle')).toHaveText('Time starts again');
  });
}

test('hints are free on Explorer', async ({ page }) => {
  await page.click('#swipe');
  await expect(page.locator('#hint')).toHaveText('Hint');
  await page.click('#hint');
  await expect(page.locator('#say')).toBeVisible();
});

test('camera mode starts when the phone has a camera and motion', async ({ page }) => {
  await page.evaluate(() =>
    setInterval(
      () => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 40, beta: 75, gamma: 0 })),
      30,
    ),
  );
  await page.click('#ar');
  await expect(page.locator('#cam')).toBeVisible();
  await lock(page, 1);
});

test('the game still opens with no internet', async ({ page, context }) => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await page.click('#swipe');
  await lock(page, 1);
});

test('it can be installed, and contacts no other website', async ({ page, request }) => {
  const outside = [];
  page.on('request', (r) => {
    if (new URL(r.url()).protocol.startsWith('http') && new URL(r.url()).hostname !== 'localhost')
      outside.push(r.url());
  });
  await page.reload();
  const manifest = await (await request.get('/manifest.webmanifest')).json();
  expect(manifest.display).toBe('standalone');
  expect(manifest.name).toBe('The Vanishing Inventor');
  expect(manifest.short_name).toBe('The Vanishing Inventor'); // the label under the icon
  for (const icon of manifest.icons) expect((await request.get('/' + icon.src)).ok()).toBe(true);
  expect(outside).toEqual([]);
});

test('a saved game picks up at the same lock with the same answers', async ({ page, context }) => {
  await page.click('#lvl >> text=Expert');
  await page.click('#swipe');
  await lineUp(page);
  await lock(page, 2);
  const before = (await state(page)).G;
  await page.click('#act');
  await enter(page, before.code);
  await lock(page, 3);
  const first = before.order[0];
  await tapObject(page, 'lever', first, (before.wires[first].side * Math.PI) / 2 + 0.2);
  await page.close();

  const later = await context.newPage();
  await later.goto('/');
  await expect(later.locator('#cont')).toContainText('Continue lock 3');
  await later.click('#swipe');
  await lock(later, 3);
  const after = (await state(later)).G;
  expect(after.order).toEqual(before.order);
  expect(after.name).toBe(before.name);
  expect(after.flips).toBe(1);
  await expect(later.locator('#hint')).toHaveText('Hint −20s');
  await later.click('#book');
  await expect(later.locator('#pages')).toContainText('The shards showed these signs');
  await expect(later.locator('#pages')).toContainText('Longest first');
});

test('finishing chapter 1 opens on chapter 2 next time', async ({ page }) => {
  await page.click('#swipe');
  await lineUp(page);
  await lock(page, 2);
  const { G } = await state(page);
  await page.click('#act');
  await enter(page, G.code);
  await lock(page, 3);
  for (const i of G.order) await tapObject(page, 'lever', i, (G.wires[i].side * Math.PI) / 2 + 0.2);
  await lock(page, 4);
  await page.click('#act');
  await enter(page, G.name);
  await lock(page, 5);
  await page.click('#act');
  await enter(page, [G.odd]);
  await page.click('#menu');
  await page.reload();
  await expect(page.locator('[data-c="1"]')).toHaveText('Chapter 1 ✓');
  await expect(page.locator('[data-c="2"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#cont')).toBeHidden();
});

test('save and leave returns to the menu, and start over makes a new game', async ({ page }) => {
  await page.click('[data-c="2"]');
  await page.click('#swipe');
  const { G } = await state(page);
  for (const i of G.tune) await tapObject(page, 'bell', i, (i * Math.PI) / 2 + 0.4);
  await lock(page, 2);
  await page.click('#book');
  await page.click('#leave');
  await expect(page.locator('#cont')).toContainText('Continue lock 2');
  await page.click('text=Start over');
  await page.click('#swipe');
  await lock(page, 1);
});

test('a damaged save never stops the game from opening', async ({ page }) => {
  for (const bad of ['{oops', '{"saves":{"1":{"stage":99,"seed":"x"}}}', 'null']) {
    await page.evaluate((v) => localStorage.setItem('vanishing-inventor', v), bad);
    await page.reload();
    await expect(page.locator('#cont')).toBeHidden();
    await page.click('#swipe');
    await lock(page, 1);
    await page.click('#book');
    await page.click('#leave');
    await expect(page.locator('#cont')).toBeVisible(); // the menu has finished saving
  }
});

const touch = async (page, id) => {
  const spot = await page.evaluate((i) => window.lab.targets().find((t) => t.id === i), id);
  await page.mouse.click(spot.x, spot.y);
  await page.waitForTimeout(80);
};
const findDuck = async (page) => {
  for (let a = 0; a < 6.3; a += 0.3) {
    await look(page, a, 0.2);
    const d = await page.evaluate(() => window.lab.duck());
    if (d && d.x > 20 && d.x < 370) return page.mouse.click(d.x, d.y);
  }
  throw new Error('no duck found');
};

for (const [level, door] of [
  ['Explorer', 'balloon'],
  ['Expert', 'garden'],
]) {
  test(`chapter 3 can be finished on ${level} through the ${door} door`, async ({ page }) => {
    await page.click('[data-c="3"]');
    await page.click(`#lvl >> text=${level}`);
    await page.click('#swipe');
    await lock(page, 1);
    const { G } = await state(page);
    await findDuck(page);
    await expect(page.locator('#say')).toContainText('1 of 3');
    await look(page, 0.5, 0.7);
    await touch(
      page,
      G.pots.findIndex((p) => !p.who),
    );
    await expect(page.locator('#say')).toContainText('sleepy duck');
    for (const n of [7, 4, 2]) {
      const i = G.pots.findIndex((p) => p.who === n);
      await look(page, (i * Math.PI) / 3, 0.7);
      await touch(page, i);
    }

    await lock(page, 2);
    await findDuck(page);
    for (const i of [0, 1]) {
      const { secret } = (await state(page)).G.clouds[i];
      await look(page, secret.az, secret.el);
      await page.waitForTimeout(1500);
    }
    await expect(page.locator('#say')).toContainText('both halves');
    await page.click('#act');
    await enter(page, G.door.slice(2) + G.door.slice(0, 2));
    await expect(page.locator('#codeTitle')).toHaveText('So close! Which half is bigger?');
    await enter(page, G.door);

    await lock(page, 3);
    await findDuck(page);
    await page.waitForTimeout(700);
    for (let i = 0; i < 5; i++) {
      const sit = (await state(page)).G.sit;
      if (sit[i] === G.seats[i]) continue;
      await touch(page, i);
      await touch(page, sit.indexOf(G.seats[i]));
    }

    await lock(page, 4);
    await touch(page, door);
    if (door === 'balloon') {
      const mask = [...Array(32).keys()].find(
        (m) => [1, 2, 4, 8, 5].reduce((s, v, i) => s + (m & (1 << i) ? v : 0), 0) === G.weight,
      );
      for (let i = 0; i < 5; i++) if (mask & (1 << i)) await touch(page, i);
    } else for (const v of G.hops) await touch(page, G.tiles.indexOf(v));

    await lock(page, 5);
    await page.waitForTimeout(700);
    for (const n of [7, 4, 2]) await touch(page, (G.turn + (G.backward ? 12 - n : n)) % 12);
    await expect(page.locator('#endTitle')).toHaveText('The numbers are home');
    await expect(page.locator('#endText')).toContainText('all three secret ducks');
  });
}

test('chapter 3 saves the chosen door, the seats and the ducks', async ({ page }) => {
  await page.evaluate(() =>
    localStorage.setItem(
      'vanishing-inventor',
      JSON.stringify({
        ch: 3,
        saves: { 3: { seed: 5, stage: 24, flips: 2002, left: 500, easy: true, ducks: 5, took: 'garden' } },
      }),
    ),
  );
  await page.reload();
  await expect(page.locator('#cont')).toContainText('Continue lock 4');
  await page.click('#swipe');
  await lock(page, 4);
  const { G } = await state(page);
  expect(G.ducks.map((d) => d.found)).toEqual([true, false, true]);
  await touch(page, G.tiles.indexOf(G.hops[2]));
  expect((await state(page)).G.flips).toBe(2003);
});

test('sound can be switched off, and stays off', async ({ page }) => {
  await page.click('#swipe');
  await page.click('#book');
  await page.click('#journal .sound');
  await expect(page.locator('#journal .sound')).toHaveText('Sound is off');
  await page.reload();
  await expect(page.locator('#journal .sound')).toHaveText('Sound is off');
});

test('a new version waits for the player to tap Update, and keeps their saved game', async ({ page }) => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect(page.locator('#build')).toHaveText(/^Build (local|\d+)$/);
  const before = await page.evaluate(() => caches.keys());
  await page.click('#swipe');
  await lock(page, 1);
  const worker = readFileSync('_site/sw.js', 'utf8'),
    html = readFileSync('_site/index.html', 'utf8');
  try {
    writeFileSync('_site/index.html', html.replace(/Build (local|\d+)/, 'Build 9999'));
    writeFileSync('_site/sw.js', worker.replace(/BUILD = '\w+'/, "BUILD = 'newer'"));
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
    await page.waitForTimeout(1000);
    await lock(page, 1); // still playing
    await page.click('#book');
    await page.click('#leave');
    await page.click('#update');
    await expect(page.locator('#build')).toHaveText('Build 9999');
    await expect(page.locator('#cont')).toContainText('Continue lock 1');
    const after = await page.evaluate(() => caches.keys());
    expect(after).toEqual(['inventor-newer']);
    expect(after).not.toEqual(before);
  } finally {
    writeFileSync('_site/index.html', html);
    writeFileSync('_site/sw.js', worker);
  }
});

for (const level of ['Explorer', 'Expert']) {
  test(`chapter 4 can be finished on ${level}`, async ({ page }) => {
    await page.click('[data-c="4"]');
    await page.click(`#lvl >> text=${level}`);
    await page.click('#swipe');
    await lock(page, 1);
    const { G } = await state(page);
    await findDuck(page);
    await expect(page.locator('#say')).toContainText('secret frog. 1 of 3');
    await page.waitForTimeout(500);
    for (let i = 0; i < G.mirrors.length; i++) if (((G.start ^ G.solution) >> i) & 1) await touch(page, i);

    await lock(page, 2);
    await findDuck(page);
    await look(page, G.view.az, G.view.el);
    await expect(page.locator('#say')).toContainText('That’s an animal');
    await page.click('#act');
    await enter(page, [G.animal]);

    await lock(page, 3);
    await findDuck(page);
    await page.waitForTimeout(500);
    const star = (k) => G.stars.findIndex((s) => s.k === k);
    await touch(page, star(-1));
    await expect(page.locator('#say')).toContainText('Start at the big bright star');
    for (let k = 0; k < G.shift; k++) await touch(page, star(level === 'Expert' ? (G.shift - k) % G.shift : k));

    await lock(page, 4);
    await page.waitForTimeout(500);
    for (const wrong of ['right', 'right', 'left', 'left', 'left']) await touch(page, wrong);
    expect((await state(page)).G.flips).toBe(25);
    await touch(page, 'reset');
    expect((await state(page)).G.flips).toBe(0);
    for (let k = 0; k < G.shift; k++) await touch(page, 'right');
    expect((await state(page)).G.flips).toBe(G.shift);
    await page.click('#act');
    await enter(page, G.word);

    await lock(page, 5);
    await page.waitForTimeout(700);
    for (const [k, i] of G.route.entries()) {
      const side = (j) => ({ [i - 4]: 1, [i + 1]: 2, [i + 4]: 4, [i - 1]: 8 })[j];
      const want = (k ? side(G.route[k - 1]) : 1) | (k < G.route.length - 1 ? side(G.route[k + 1]) : 4);
      for (let n = 0; n < 4; n++) {
        const turns = Math.floor((await state(page)).G.flips / 4 ** i) % 4;
        let shape = G.pipes[i];
        for (let t = 0; t < turns; t++) shape = ((shape << 1) | (shape >> 3)) & 15;
        if (shape === want) break;
        await touch(page, i);
      }
    }
    await expect(page.locator('#endTitle')).toHaveText('The garden is awake');
    await expect(page.locator('#endText')).toContainText('all three secret frogs');
    await expect(page.locator('#next')).toHaveText('Continue to Chapter 5');
  });
}

test('chapter 4 saves half-turned pipes and found frogs', async ({ page }) => {
  await page.click('[data-c="4"]');
  await page.click('#swipe');
  const { G } = await state(page);
  const flips = G.turns0;
  await page.click('#book');
  await page.click('#leave');
  await expect(page.locator('#cont')).toBeVisible(); // the menu has finished saving
  await page.evaluate((f) => {
    const d = JSON.parse(localStorage.getItem('vanishing-inventor'));
    Object.assign(d.saves[4], { stage: 35, flips: f, ducks: 2 });
    localStorage.setItem('vanishing-inventor', JSON.stringify(d));
  }, flips);
  await page.reload();
  await expect(page.locator('#cont')).toContainText('Continue lock 5');
  await page.click('#swipe');
  await lock(page, 5);
  const after = (await state(page)).G;
  expect(after.flips).toBe(flips);
  expect(after.frogs.map((f) => f.found)).toEqual([false, true, false]);
});

for (const level of ['Explorer', 'Expert']) {
  test(`chapter 5 can be finished on ${level}, and earns a certificate`, async ({ page }) => {
    await page.evaluate(() =>
      localStorage.setItem(
        'vanishing-inventor',
        JSON.stringify({ ch: 5, done: { 1: true, 2: true, 3: true, 4: true } }),
      ),
    );
    await page.reload();
    await expect(page.locator('#certMenu')).toBeHidden();
    await page.click(`#lvl >> text=${level}`);
    await page.click('#swipe');
    await lock(page, 1);
    const { G } = await state(page);
    await findDuck(page);
    await expect(page.locator('#say')).toContainText('secret ladybug. 1 of 3');
    await look(page, 0, 0.3);
    await page.click('#act');
    await expect(page.locator('#say')).toContainText('Not this side');
    await look(page, (G.side * Math.PI) / 2 + 0.2, 0.3);
    await page.click('#act');

    await lock(page, 2);
    await page.waitForTimeout(600);
    for (const i of G.chain) await touch(page, i);

    await lock(page, 3);
    await page.waitForTimeout(600);
    for (const n of [1, 2, 3]) await touch(page, n);
    await page.click('#act');
    await enter(page, String(G.made));

    await lock(page, 4);
    await page.waitForTimeout(600);
    await touch(page, (G.box % G.boxes) + 1);
    await expect(page.locator('#say')).toContainText('Empty!');
    await touch(page, G.box);

    await lock(page, 5);
    await page.waitForTimeout(600);
    await touch(page, 'go');
    await expect(page.locator('#say')).toContainText('of 4');
    const set = {
      lamp: G.topColor,
      lever: G.want > 0 ? 1 : 0,
      tens: Math.floor(G.made / 10),
      ones: G.made % 10,
      seat: G.mixed,
    };
    for (const [control, times] of Object.entries(set)) for (let i = 0; i < times; i++) await touch(page, control);
    await touch(page, 'go');
    await expect(page.locator('#endTitle')).toHaveText('The Grand Invention flies');

    await page.click('#cert');
    await page.fill('#kid', 'Sample Name');
    const [file] = await Promise.all([page.waitForEvent('download'), page.click('#keep')]);
    expect(file.suggestedFilename()).toBe('junior-inventor.png');
    await page.click('#awardX');
    expect(await page.evaluate(() => JSON.stringify(localStorage) + JSON.stringify(sessionStorage))).not.toContain(
      'Sample',
    );
    await page.click('#menu');
    await expect(page.locator('#certMenu')).toBeVisible();
  });
}

test('chapter 5 saves the control panel', async ({ page }) => {
  await page.evaluate(() =>
    localStorage.setItem(
      'vanishing-inventor',
      JSON.stringify({ ch: 5, saves: { 5: { seed: 8, stage: 45, flips: 3427, left: 400, easy: true, ducks: 4 } } }),
    ),
  );
  await page.reload();
  await expect(page.locator('#cont')).toContainText('Continue lock 5');
  await page.click('#swipe');
  await lock(page, 5);
  await touch(page, 'seat');
  expect((await state(page)).G.flips).toBe(4427);
});
