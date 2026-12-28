// The rules of chapter 5's puzzles, with no drawing, so the tests can check them.
export const BLOCKS = ['red', 'orange', 'yellow', 'green', 'blue'];
export const HELPERS = ['Seven', 'Four', 'Two', 'the firefly', 'the duck'];

// ---- 1. A machine of blocks, 3 by 3 by 3, kept as cubes[x][y][z] = color or null ----
// What someone sees when they stand on one of its four sides: rows from the top, colors or null
export function sideView(cubes, side) {
  const rows = [];
  for (let z = 2; z >= 0; z--)
    rows.push(
      [0, 1, 2].map((c) => {
        for (let d = 0; d < 3; d++) {
          const near = 2 - d,
            [x, y] = [
              [near, c],
              [2 - c, near],
              [d, 2 - c],
              [c, d],
            ][side];
          if (cubes[x][y][z] !== null) return cubes[x][y][z];
        }
        return null;
      }),
    );
  return rows;
}
export const flipped = (view) => view.map((row) => [...row].reverse());

// ---- 2. Gears on a honeycomb of pegs. Touching gears turn opposite ways. ----
export const ROWS = 4,
  COLS = 5;
export const beside = (i) => {
  const r = (i / COLS) | 0,
    c = i % COLS,
    s = r % 2;
  return [
    [r, c - 1],
    [r, c + 1],
    [r - 1, c - 1 + s],
    [r - 1, c + s],
    [r + 1, c - 1 + s],
    [r + 1, c + s],
  ]
    .filter(([a, b]) => a >= 0 && b >= 0 && a < ROWS && b < COLS)
    .map(([a, b]) => a * COLS + b);
};
// Follow the turning out from the motor. 1 is clockwise, -1 the other way.
export function spin(g, mask) {
  const on = (i) => i === g.motor || i === g.wheel || !!(mask & (1 << i)),
    way = { [g.motor]: 1 },
    todo = [g.motor];
  let jammed = false;
  while (todo.length) {
    const i = todo.shift();
    for (const j of beside(i)) {
      if (!on(j)) continue;
      if (way[j] === undefined) {
        way[j] = -way[i];
        todo.push(j);
      } else if (way[j] === way[i]) jammed = true;
    }
  }
  return { way, jammed, works: !jammed && way[g.wheel] === g.want };
}
// Every tidy chain from motor to wheel, where gears only touch the ones before and after them
export function chains(g) {
  const found = [],
    walk = (list) => {
      const i = list.at(-1);
      if (i === g.wheel) return found.push(list.slice(1, -1));
      for (const j of beside(i))
        if (
          (g.pegs.includes(j) || j === g.wheel) &&
          !list.includes(j) &&
          !list.slice(0, -1).some((k) => beside(k).includes(j))
        )
          walk([...list, j]);
    };
  walk([g.motor]);
  return found;
}

// ---- 4. Helpers talk about the boxes. Exactly one of them is mixed up. ----
export const SAYS = {
  odd: [(b) => b % 2 === 1, () => 'It’s in an odd box.'],
  even: [(b) => b % 2 === 0, () => 'It’s in an even box.'],
  over: [(b, k) => b > k, (k) => `It’s higher than ${k}.`],
  under: [(b, k) => b < k, (k) => `It’s lower than ${k}.`],
  not: [(b, k) => b !== k, (k) => `It’s not in box ${k}.`],
  next: [(b, k) => Math.abs(b - k) === 1, (k) => `It’s right next to box ${k}.`],
  either: [(b, k) => b === k[0] || b === k[1], (k) => `It’s in box ${k[0]} or ${k[1]}.`],
};
export const isTrue = ([kind, k], box) => SAYS[kind][0](box, k);
export const sentence = ([kind, k]) => SAYS[kind][1](k);
export const boxesThatFit = (says, boxes) =>
  Array.from({ length: boxes }, (_, i) => i + 1).filter(
    (b) => says.filter((s) => isTrue(s, b)).length === says.length - 1,
  );

// ---- 5. The control panel, packed into one number for saving ----
export const packPanel = (p) => p.lamp + 5 * p.lever + 10 * p.tens + 100 * p.ones + 1000 * p.seat;
export const unpackPanel = (n) => ({
  lamp: n % 5,
  lever: ((n / 5) | 0) % 2,
  tens: ((n / 10) | 0) % 10,
  ones: ((n / 100) | 0) % 10,
  seat: ((n / 1000) | 0) % 5,
});
export const panelRight = (g, p) => ({
  lamp: p.lamp === g.topColor,
  lever: (p.lever ? 1 : -1) === g.want,
  counter: p.tens * 10 + p.ones === g.made,
  seat: p.seat === g.mixed,
});

export function chapterFive(easy, R) {
  const int = (n) => (R() * n) | 0;
  const shuffle = (a) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // Blocks: stacks of one or two, with a single block on the very top
  let machine;
  for (;;) {
    const cubes = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => [null, null, null])),
      topColor = int(5),
      others = [0, 1, 2, 3, 4].filter((c) => c !== topColor),
      peak = int(9);
    for (let i = 0; i < 9; i++) {
      const tall = i === peak ? 3 : int(3);
      for (let z = 0; z < tall; z++) cubes[(i / 3) | 0][i % 3][z] = z === 2 ? topColor : others[int(4)];
    }
    const views = [0, 1, 2, 3].map((s) => sideView(cubes, s)),
      side = 1 + int(3),
      plan = easy ? views[side] : flipped(views[side]),
      seen = plan.flat().filter((c) => c !== null).length,
      keys = views.map((v) => JSON.stringify(v));
    if (new Set(keys).size < 4 || seen < 5 || seen > 8) continue;
    if (!easy && keys.includes(JSON.stringify(plan))) continue; // a mirrored plan must not match any side as it is
    machine = { cubes, topColor, side, plan, seen };
    break;
  }
  // Gears: the shortest chain turns the big wheel the wrong way, so a longer one is needed
  let gears;
  for (;;) {
    const motor = int(ROWS) * COLS,
      wheel = int(ROWS) * COLS + COLS - 1,
      spots = shuffle(Array.from({ length: ROWS * COLS }, (_, i) => i).filter((i) => i !== motor && i !== wheel)),
      g = { motor, wheel, pegs: spots.slice(0, easy ? 13 : 15), want: 1 },
      all = chains(g).sort((a, b) => a.length - b.length);
    if (!all.length) continue;
    const short = all[0].length,
      other = all.find((c) => (c.length - short) % 2);
    if (!other || other.length > (easy ? 6 : 8)) continue;
    g.want = other.length % 2 ? 1 : -1;
    gears = { ...g, chain: other };
    break;
  }
  // Pattern machine: times something, plus or minus something
  const times = 2 + int(easy ? 2 : 3),
    plus = easy ? 1 + int(5) : R() < 0.4 ? -(1 + int(times - 1)) : 1 + int(5), // never low enough to reach zero
    feed = machine.seen * (easy ? 1 : 2),
    made = feed * times + plus;
  // Boxes: keep trying until only one box leaves exactly one helper mixed up
  const boxes = easy ? 5 : 6;
  let talk;
  for (;;) {
    const box = 1 + int(boxes),
      n = () => 1 + int(boxes),
      pool = shuffle([
        ['odd'],
        ['even'],
        ['over', 1 + int(boxes - 1)],
        ['under', 2 + int(boxes - 1)],
        ['not', n()],
        ['not', n()],
        ['next', n()],
        ['either', [n(), n()].sort((a, b) => a - b)],
      ]).filter((s) => s[0] !== 'either' || s[1][0] !== s[1][1]),
      says = pool.slice(0, 5);
    if (new Set(says.map(sentence)).size < 5) continue;
    if (says.some((s) => s[0] === 'odd') && says.some((s) => s[0] === 'even')) continue; // too easy to spot
    const fit = boxesThatFit(says, boxes);
    if (fit.length !== 1 || fit[0] !== box) continue;
    talk = { box, says, mixed: says.findIndex((s) => !isTrue(s, box)) };
    break;
  }
  return {
    ...machine,
    ...gears,
    times,
    plus,
    feed,
    made,
    boxes,
    ...talk,
    bugs: [0, 1, 2].map(() => ({ a: ((80 + R() * 200) * Math.PI) / 180, z: -0.75 + R() * 0.3 })),
  };
}
