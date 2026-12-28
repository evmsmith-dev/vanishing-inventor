// The rules of every puzzle, with no drawing or page code, so the tests can check them.
export const D = 2.4,
  rad = Math.PI / 180;
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a) => {
  const l = Math.hypot(...a) || 1;
  return a.map((v) => v / l);
};
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// Camera axes when looking at the centre from azimuth az, elevation el
export const axes = (az, el) => {
  const b = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)],
    r = [-Math.sin(az), Math.cos(az), 0];
  return { b, r, u: cross(b, r) };
};

// ---- Shapes, drawn as strokes in a box from -1 to 1 ----
export const arc = (x, y, r, a, b, n = 10) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = (a + ((b - a) * i) / n) * rad;
    return [x + r * Math.cos(t), y + r * Math.sin(t)];
  });
export const SIGN = {
  moon: [[...arc(0, 0, 1, 60, 300, 10), ...arc(0.62, 0, 0.89, 257, 103, 7)]],
  star: [
    Array.from({ length: 11 }, (_, i) => {
      const r = i % 2 ? 0.42 : 1,
        a = (90 + i * 36) * rad;
      return [r * Math.cos(a), r * Math.sin(a)];
    }),
  ],
  bolt: [
    [
      [0.35, 1],
      [-0.6, -0.1],
      [0.05, -0.1],
      [-0.3, -1],
      [0.65, 0.25],
      [0, 0.25],
      [0.35, 1],
    ],
  ],
  eye: [[...arc(0, -0.75, 1.25, 143, 37, 7), ...arc(0, 0.75, 1.25, -37, -143, 7)], arc(0, 0, 0.27, 0, 360, 6)],
  hourglass: [
    [
      [-0.7, 1],
      [0.7, 1],
      [-0.7, -1],
      [0.7, -1],
      [-0.7, 1],
    ],
  ],
  key: [
    arc(0, 0.55, 0.42, 0, 360, 8),
    [
      [0, 0.13],
      [0, -1],
    ],
    [
      [0, -0.95],
      [0.45, -0.95],
    ],
    [
      [0, -0.55],
      [0.35, -0.55],
    ],
  ],
};
export const LETTER = {
  A: [
    [
      [-0.7, -1],
      [0, 1],
      [0.7, -1],
    ],
    [
      [-0.4, -0.25],
      [0.4, -0.25],
    ],
  ],
  C: [arc(0.1, 0, 0.95, 50, 310, 8)],
  D: [
    [
      [-0.6, 1],
      [-0.6, -1],
      [0.1, -1],
      [0.65, -0.45],
      [0.65, 0.45],
      [0.1, 1],
      [-0.6, 1],
    ],
  ],
  E: [
    [
      [0.6, 1],
      [-0.6, 1],
      [-0.6, -1],
      [0.6, -1],
    ],
    [
      [-0.6, 0],
      [0.4, 0],
    ],
  ],
  H: [
    [
      [-0.65, 1],
      [-0.65, -1],
    ],
    [
      [0.65, 1],
      [0.65, -1],
    ],
    [
      [-0.65, 0],
      [0.65, 0],
    ],
  ],
  I: [
    [
      [0, 1],
      [0, -1],
    ],
  ],
  L: [
    [
      [-0.55, 1],
      [-0.55, -1],
      [0.6, -1],
    ],
  ],
  N: [
    [
      [-0.65, -1],
      [-0.65, 1],
      [0.65, -1],
      [0.65, 1],
    ],
  ],
  O: [arc(0, 0, 0.9, 0, 360, 10)],
  R: [
    [
      [-0.6, -1],
      [-0.6, 1],
      [0.3, 1],
      [0.6, 0.75],
      [0.6, 0.3],
      [0.3, 0.05],
      [-0.6, 0.05],
    ],
    [
      [0, 0.05],
      [0.65, -1],
    ],
  ],
  T: [
    [
      [-0.7, 1],
      [0.7, 1],
    ],
    [
      [0, 1],
      [0, -1],
    ],
  ],
  U: [
    [
      [-0.65, 1],
      [-0.65, -0.5],
      [-0.3, -1],
      [0.3, -1],
      [0.65, -0.5],
      [0.65, 1],
    ],
  ],
  V: [
    [
      [-0.7, 1],
      [0, -1],
      [0.7, 1],
    ],
  ],
};

// Random numbers that repeat for the same seed
export const seeded = (n) => () => {
  n = (n + 0x6d2b79f5) | 0;
  let t = Math.imul(n ^ (n >>> 15), 1 | n);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Cut strokes into shards that only line up from one secret spot
export function scatter(glyphs, scale, gap, fromAz, R = Math.random) {
  const rnd = (a, b) => a + R() * (b - a); // cut strokes into shards, slide each along its line of sight
  const a = fromAz + (R() < 0.5 ? -1 : 1) * rnd(75, 165) * rad,
    e = rnd(4, 32) * rad;
  const secret = { az: a, el: e, ...axes(a, e) },
    shards = [];
  glyphs.forEach((gl, i) => {
    const ox = (i - (glyphs.length - 1) / 2) * gap;
    for (const line of gl)
      for (let k = 1; k < line.length; k++) {
        const p = line[k - 1].map((v) => v * scale),
          q = line[k].map((v) => v * scale),
          len = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (len < 0.004) continue;
        const n = Math.ceil(len / 0.13),
          t = 0.017,
          nx = (-(q[1] - p[1]) / len) * t,
          ny = ((q[0] - p[0]) / len) * t;
        for (let j = 0; j < n; j++) {
          const A = mix(p, q, (j + 0.04) / n),
            B = mix(p, q, (j + 0.96) / n);
          shards.push({
            pts: [
              [A[0] + nx, A[1] + ny],
              [A[0] - nx, A[1] - ny],
              [B[0] - nx, B[1] - ny],
              [B[0] + nx, B[1] + ny],
            ].map(([x, y]) => [x + ox, y]),
            s: R() < 0.5 ? rnd(0.55, 0.85) : rnd(1.15, 1.6),
            ph: R() * 6,
            g: i,
          });
        }
      }
  });
  return { secret, shards };
}

export const WIRE = [
  { n: 'coral circle', c: '#ff7657', k: 0 },
  { n: 'gold square', c: '#ffd257', k: 4 },
  { n: 'mint triangle', c: '#8ff0d8', k: 3 },
  { n: 'white diamond', c: '#ffffff', k: 5 },
];
export const PITCH = [262, 330, 392, 523],
  SUN = [
    arc(0, 0, 0.5, 0, 360, 10),
    ...Array.from({ length: 8 }, (_, i) => {
      const a = i * 45 * rad;
      return [
        [Math.cos(a) * 0.72, Math.sin(a) * 0.72],
        [Math.cos(a), Math.sin(a)],
      ];
    }),
  ];
export const MARKS = [SUN, SIGN.moon, SIGN.star],
  enc = (a) => a[0] + a[1] * 12 + a[2] * 144,
  dec = (n) => [n % 12, ((n / 12) | 0) % 12, (n / 144) | 0],
  hr = (n) => n || 12;

// Build one adventure: every answer feeds the next
export function makeAdventure({ easy = true, R = Math.random } = {}) {
  const shuffle = (a) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = (R() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const rnd = (a, b) => a + R() * (b - a);
  function chapterTwo() {
    const perm = shuffle([0, 1, 2, 3]),
      hours = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4),
      sun = hours[perm[0]],
      moon = (sun + 6) % 12,
      k = 2 + ((R() * 3) | 0),
      after = R() < 0.5,
      star = (moon + (after ? k : 12 - k)) % 12;
    const goal = [sun % 12, moon, star],
      ring0 = goal.map((v) => (v + 2 + ((R() * 8) | 0)) % 12);
    return {
      perm,
      tune: easy ? [...perm] : [...perm, perm[(R() * 2) | 0]],
      hours,
      code4: perm.map((i) => hours[i]).join(''),
      pitch: shuffle(PITCH),
      peep: [0, 1, 2, 3].map(
        (i) => axes((i * Math.PI) / 2 + (R() < 0.5 ? -1 : 1) * rnd(8, 26) * rad, rnd(1, 26) * rad).b,
      ),
      goal,
      ring0,
      ring: [...ring0],
      starK: k,
      starAfter: after,
      lamps: shuffle(Object.keys(SIGN)),
      path: shuffle([0, 1, 2, 3, 4, 5]).slice(0, easy ? 4 : 5),
      hand: [12, 0],
    };
  }
  const names = shuffle(Object.keys(SIGN)),
    planets = names.slice(0, 4),
    moons = shuffle([2, 3, 4, 5, 6, 7]),
    hts = shuffle([-0.46, -0.14, 0.18, 0.5]);
  const orrery = planets.map((n, i) => ({
    n,
    moons: moons[i],
    h: hts[i],
    a: (i * Math.PI) / 2 + rnd(-0.25, 0.25),
    r: rnd(0.36, 0.46),
  }));
  const used = shuffle(orrery.slice(0, 3)),
    code = [...used]
      .sort((a, b) => a.h - b.h)
      .map((p) => p.moons)
      .join('');
  const len = shuffle([0.32, 0.54, 0.76, 0.98]),
    top = shuffle([0.42, 0.56, 0.7, 0.84]),
    side = shuffle([0, 1, 2, 3]);
  const wires = WIRE.map((w, i) => ({
    ...w,
    i,
    len: len[i],
    top: top[i],
    side: side[i],
    a: ((i + 0.5) * Math.PI) / 2,
    on: false,
  }));
  const name = shuffle(['VERA', 'CLEO', 'ENID', 'THEA', 'RUTH'])[0];
  const letters = shuffle([...new Set([...name, ...shuffle([...'ACDEHILNORTUV'])])].slice(0, 10));
  return {
    flips: 0,
    names: shuffle(names),
    orrery,
    used,
    odd: planets[3],
    code,
    wires,
    order: [...wires].sort((a, b) => b.len - a.len).map((w) => w.i),
    name,
    letters,
    pages: [],
    ...chapterTwo(),
  };
}
