// The rules of chapter 4's puzzles, with no drawing, so the tests can check them.
// Its own copy, because puzzles.js needs this file to load first
const rad = Math.PI / 180;

export const FLOWERS = ['ROSES', 'TULIP', 'DAISY', 'LILAC', 'POPPY'];
export const FLOWER_NAME = { ROSES: 'rose', TULIP: 'tulip', DAISY: 'daisy', LILAC: 'lilac', POPPY: 'poppy' };
const circle = (x, y, r) =>
  Array.from({ length: 9 }, (_, i) => [x + r * Math.cos(i * 45 * rad), y + r * Math.sin(i * 45 * rad)]);
// Each animal is an outline to join up, plus a few extra strokes
export const ANIMAL = {
  fish: {
    edge: [
      [-1, 0.6],
      [-0.5, 0.12],
      [0, 0.5],
      [0.6, 0.38],
      [1, 0],
      [0.6, -0.38],
      [0, -0.5],
      [-0.5, -0.12],
      [-1, -0.6],
    ],
    more: [circle(0.58, 0.08, 0.06)],
  },
  cat: {
    edge: [
      [-0.8, 1],
      [-0.35, 0.55],
      [0.35, 0.55],
      [0.8, 1],
      [0.85, -0.1],
      [0.4, -0.8],
      [-0.4, -0.8],
      [-0.85, -0.1],
    ],
    more: [
      circle(-0.35, 0.05, 0.07),
      circle(0.35, 0.05, 0.07),
      [
        [-0.2, -0.32],
        [0, -0.44],
        [0.2, -0.32],
      ],
    ],
  },
  bird: {
    edge: [
      [-1, 0.15],
      [-0.4, 0.1],
      [-0.25, 0.95],
      [0.25, 0.25],
      [0.6, 0.5],
      [1, 0.25],
      [0.65, 0.05],
      [0.25, -0.5],
      [-0.35, -0.45],
    ],
    more: [circle(0.62, 0.27, 0.05)],
  },
  turtle: {
    edge: [
      [-1, -0.25],
      [-0.65, 0.35],
      [-0.15, 0.62],
      [0.4, 0.3],
      [0.62, 0.1],
      [0.8, 0.4],
      [1, 0.1],
      [0.6, -0.25],
    ],
    more: [
      [
        [-0.6, -0.25],
        [-0.6, -0.62],
      ],
      [
        [0.25, -0.25],
        [0.25, -0.62],
      ],
    ],
  },
  whale: {
    edge: [
      [-1, 0.8],
      [-0.65, 0.2],
      [-0.1, 0.4],
      [0.55, 0.42],
      [0.98, 0],
      [0.7, -0.5],
      [-0.1, -0.55],
      [-0.65, -0.15],
    ],
    more: [
      [
        [0.35, 0.5],
        [0.35, 0.95],
      ],
      [
        [0.35, 0.95],
        [0.12, 0.75],
      ],
      [
        [0.35, 0.95],
        [0.58, 0.75],
      ],
      circle(0.65, 0, 0.05),
    ],
  },
  butterfly: {
    edge: [
      [0, 0.2],
      [-0.75, 0.95],
      [-1, 0.15],
      [-0.45, -0.1],
      [-0.7, -0.8],
      [0, -0.35],
      [0.7, -0.8],
      [0.45, -0.1],
      [1, 0.15],
      [0.75, 0.95],
    ],
    more: [
      [
        [0, 0.2],
        [-0.2, 0.75],
      ],
      [
        [0, 0.2],
        [0.2, 0.75],
      ],
    ],
  },
};

// ---- 1. Mirrors on a 5 by 5 grid. The light enters from the left. ----
export const BEAM = 5;
const STEP = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
]; // up, right, down, left as [row, column]
const TURN = [
  [1, 0, 3, 2], // a mirror like /
  [3, 2, 1, 0], // a mirror like \\
];
export function shine(g, mask) {
  let r = g.lampRow,
    c = 0,
    d = 1;
  const path = [[r, -1]];
  for (let n = 0; n < 80; n++) {
    if (r < 0 || c < 0 || r >= BEAM || c >= BEAM) return { path: [...path, [r, c]], hit: null };
    path.push([r, c]);
    const cell = r * BEAM + c,
      flower = g.beds.find((b) => b.cell === cell);
    if (flower) return { path, hit: flower.kind };
    const m = g.mirrors.indexOf(cell);
    if (m >= 0) d = TURN[(mask >> m) & 1][d];
    r += STEP[d][0];
    c += STEP[d][1];
  }
  return { path, hit: null };
}

// ---- 5. Pipes on a 4 by 4 grid. Openings: 1 up, 2 right, 4 down, 8 left. ----
export const PIPES = 4;
export const turned = (shape, n) => {
  for (; n > 0; n--) shape = ((shape << 1) | (shape >> 3)) & 15;
  return shape;
};
export const turnsOf = (flips) => Array.from({ length: PIPES * PIPES }, (_, i) => Math.floor(flips / 4 ** i) % 4);
export function flood(g, flips) {
  const turns = turnsOf(flips),
    open = g.pipes.map((s, i) => turned(s, turns[i])),
    wet = new Set(),
    todo = open[g.tap] & 1 ? [g.tap] : [];
  while (todo.length) {
    const i = todo.pop();
    if (wet.has(i)) continue;
    wet.add(i);
    STEP.forEach(([dr, dc], d) => {
      const r = ((i / PIPES) | 0) + dr,
        c = (i % PIPES) + dc;
      if (r < 0 || c < 0 || r >= PIPES || c >= PIPES || !(open[i] & (1 << d))) return;
      if (open[r * PIPES + c] & (1 << ((d + 2) % 4))) todo.push(r * PIPES + c);
    });
  }
  const last = PIPES * (PIPES - 1);
  return { wet, reached: g.plots.filter((p) => wet.has(last + p.col) && open[last + p.col] & 4).map((p) => p.kind) };
}
export const shiftWord = (w, n) =>
  [...w].map((l) => String.fromCharCode(65 + ((l.charCodeAt(0) - 65 + n + 26) % 26))).join('');

export function chapterFour(easy, R) {
  const int = (n) => (R() * n) | 0;
  const shuffle = (a) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const kinds = shuffle(FLOWERS);
  // Mirrors: lay them at random, follow the light, and put the flower where it ends up
  let light;
  for (;;) {
    const cells = shuffle(Array.from({ length: BEAM * BEAM }, (_, i) => i)),
      mirrors = cells.slice(0, easy ? 6 : 9),
      g = { lampRow: int(BEAM), mirrors, beds: [] },
      solution = int(1 << mirrors.length),
      seen = shine(g, solution)
        .path.filter(([r, c]) => r >= 0 && c >= 0 && r < BEAM && c < BEAM)
        .map(([r, c]) => r * BEAM + c),
      used = new Set(seen.filter((c) => mirrors.includes(c))),
      end = seen.at(-1);
    if (used.size < (easy ? 3 : 5) || mirrors.includes(end) || seen.indexOf(end) !== seen.length - 1) continue;
    const spare = cells.filter((c) => !mirrors.includes(c) && !seen.includes(c)).slice(0, 2);
    if (spare.length < 2) continue;
    g.beds = [end, ...spare].map((cell, i) => ({ cell, kind: kinds[i] }));
    const start = int(1 << mirrors.length);
    if (shine(g, start).hit) continue;
    light = { ...g, solution, start };
    break;
  }
  // The sculpture: beads slid along the light, so their shadow is an animal from one side only
  const animal = shuffle(Object.keys(ANIMAL))[0],
    { edge, more } = ANIMAL[animal],
    beads = [];
  for (const l of [[...edge, edge[0]], ...more])
    for (let i = 1; i < l.length; i++) {
      const [x0, y0] = l[i - 1],
        [x1, y1] = l[i],
        n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.13));
      for (let k = 0; k < n; k++)
        beads.push({
          x: x0 + ((x1 - x0) * k) / n,
          y: y0 + ((y1 - y0) * k) / n,
          d: (R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.75),
        });
    }
  const view = { az: (R() < 0.5 ? -1 : 1) * (75 + R() * 80) * rad, el: (6 + R() * 22) * rad };
  // The sky: the animal's corners, with a few extra stars to ignore
  const tilt = easy ? 0 : (R() < 0.5 ? -1 : 1) * (25 + R() * 45) * rad,
    size = tilt ? 0.85 : 1, // a tilted picture needs a little more room
    stars = edge.map(([x, y], k) => ({
      x: (x * Math.cos(tilt) - y * Math.sin(tilt)) * size,
      y: (x * Math.sin(tilt) + y * Math.cos(tilt)) * size,
      k,
    }));
  for (let tries = 0; stars.length < edge.length + (easy ? 3 : 6) && tries < 4000; tries++) {
    const x = R() * 2.2 - 1.1,
      y = R() * 2.2 - 1.1;
    if (stars.every((s) => Math.hypot(s.x - x, s.y - y) > 0.3)) stars.push({ x, y, k: -1 });
  }
  // The secret word names the flower bed that needs water
  const word = kinds[3],
    shift = edge.length,
    extra = shuffle([...'ABCDEGHIKLMNOPRSTUY'].filter((l) => !word.includes(l))),
    letters4 = shuffle([...new Set(word), ...extra].slice(0, 10));
  // Pipes: draw one winding path, then fill the gaps
  let water;
  for (;;) {
    const cols = shuffle([0, 1, 2, 3]).slice(0, 3),
      plots = [word, ...shuffle([kinds[0], kinds[1], kinds[2], kinds[4]]).slice(0, 2)].map((kind, i) => ({
        kind,
        col: cols[i],
      })),
      tap = int(PIPES),
      route = [tap];
    while (route.length < 16) {
      const i = route.at(-1),
        r = (i / PIPES) | 0,
        c = i % PIPES,
        ways = STEP.map(([dr, dc]) => [r + dr, c + dc])
          .filter(([a, b]) => a >= 0 && b >= 0 && a < PIPES && b < PIPES && !route.includes(a * PIPES + b))
          .map(([a, b]) => a * PIPES + b);
      if (!ways.length || (r === PIPES - 1 && c === cols[0] && route.length >= (easy ? 6 : 8))) break;
      route.push(ways[int(ways.length)]);
    }
    if (route.at(-1) !== PIPES * (PIPES - 1) + cols[0] || route.length < (easy ? 6 : 8)) continue;
    const pipes = Array.from({ length: PIPES * PIPES }, () => [3, 5, 3, 7][int(4)]);
    route.forEach((i, k) => {
      const way = (j) => STEP.findIndex(([dr, dc]) => j === i + dr * PIPES + dc);
      const a = k ? way(route[k - 1]) : 0,
        b = k < route.length - 1 ? way(route[k + 1]) : 2;
      pipes[i] = (a + b) % 2 ? 3 : 5;
    });
    const g = { tap, pipes, plots },
      turns0 = pipes.reduce((n, _, i) => n + int(4) * 4 ** i, 0);
    if (flood(g, turns0).reached.length) continue;
    water = { ...g, route, turns0 };
    break;
  }
  return {
    ...light,
    ...water,
    animal,
    beads,
    view,
    stars,
    tilt,
    size,
    word,
    shift,
    coded: shiftWord(word, shift),
    letters4,
    frogs: [0, 1, 2].map(() => ({ a: (80 + R() * 200) * rad, z: -0.75 + R() * 0.3 })),
  };
}
