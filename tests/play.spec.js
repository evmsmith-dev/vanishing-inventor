// Opens the real game and solves it from start to finish.
import { test, expect } from '@playwright/test';

const state = page => page.evaluate(() => window.lab.state());
const look = async (page, az, el = 0.2) => { await page.evaluate(([a, e]) => window.lab.look(a, e), [az, el]); await page.waitForTimeout(120); };
const lineUp = async page => { const { secret } = await state(page); await look(page, secret.az, secret.el); };
const lock = (page, n) => expect(page.locator('#step')).toHaveText(`Lock ${n} of 5`, { timeout: 12_000 });
const enter = async (page, keys) => { for (const k of keys) await page.click(`#keys button[data-k="${k}"]`); };
const tapObject = async (page, kind, i, az) => {
  await look(page, az);
  const [x, y] = await page.evaluate(([k, n]) => window.lab[k](n), [kind, i]);
  await page.mouse.click(x, y);
};

test.beforeEach(async ({ page }) => {
  page.on('pageerror', e => { throw e; });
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
    for (const i of G.order) await tapObject(page, 'lever', i, G.wires[i].side * Math.PI / 2 + 0.2);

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
    for (const i of G.tune) await tapObject(page, 'bell', i, i * Math.PI / 2 + 0.4);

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
    for (const i of [...G.path].reverse()) await tapObject(page, 'lamp', i, i * Math.PI / 3);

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
  await page.evaluate(() => setInterval(() => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 40, beta: 75, gamma: 0 })), 30));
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
  page.on('request', r => { if (new URL(r.url()).protocol.startsWith('http') && new URL(r.url()).hostname !== 'localhost') outside.push(r.url()); });
  await page.reload();
  const manifest = await (await request.get('/manifest.webmanifest')).json();
  expect(manifest.display).toBe('standalone');
  for (const icon of manifest.icons) expect((await request.get('/' + icon.src)).ok()).toBe(true);
  expect(outside).toEqual([]);
});
