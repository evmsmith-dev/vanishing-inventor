// Chapter 5 objects: the block machine and its plan, gears, the pattern machine, helpers, and the control panel.
import { g, calm } from './dom.js';
import { S } from './state.js';
import { dot } from './puzzles.js';
import { BLOCKS, COLS, HELPERS, panelRight, sentence, spin, unpackPanel } from './invention-rules.js';
import { DARK, disc, poly, word } from './paint.js';
import { balloon, critter, duck, pal } from './chapter3-scenes.js';
import { flower, frog } from './chapter4-scenes.js';
import { inventor } from './chapter1-scenes.js';

// Front, side and top shade of each block color
export const PAINT = [
  ['#ec5a5f', '#c9444c', '#f98a86'],
  ['#f59342', '#d47628', '#ffb574'],
  ['#ffd04a', '#dfae28', '#ffe48b'],
  ['#4db67a', '#36955f', '#83d6a3'],
  ['#4b8fe0', '#3572bd', '#86b8f5'],
];
const GOLD = '#d08416',
  TOP = 60;
const mid = () => [S.W / 2, S.H / 2 - S.cyOff];
const STEP = 0.108;
const pegAt = (i) => {
  const [x, y] = mid(),
    r = (i / COLS) | 0;
  return [x + ((i % COLS) + (r % 2) / 2 - 2.25) * S.F * STEP, y + (r - 1.5) * S.F * STEP * 0.866 - S.F * 0.02];
};
const PANEL = {
  lamp: [0.13, -0.165],
  lever: [0.13, -0.055],
  tens: [0.085, 0.055],
  ones: [0.175, 0.055],
  seat: [0.13, 0.165],
};

export function targetsFive() {
  const F = S.F,
    [x, y] = mid();
  if (S.stage === 42) return S.G.pegs.map((id) => ({ id, x: pegAt(id)[0], y: pegAt(id)[1], r: F * 0.054 }));
  if (S.stage === 43)
    return [1, 2, 3, 4, 5].map((id) => ({ id, x: x + (id - 3) * F * 0.118, y: y + F * 0.235, r: F * 0.058 }));
  if (S.stage === 44)
    return Array.from({ length: S.G.boxes }, (_, i) => ({
      id: i + 1,
      x: x + (i - (S.G.boxes - 1) / 2) * F * 0.103,
      y: y + F * 0.255,
      r: F * 0.056,
    }));
  if (S.stage === 45)
    return [
      ...Object.entries(PANEL).map(([id, [dx, dy]]) => ({
        id,
        x: x + dx * F,
        y: y + (dy - 0.05) * F,
        r: F * (id === 'tens' || id === 'ones' ? 0.047 : 0.052),
      })),
      { id: 'go', x, y: y + F * 0.27, r: F * 0.085 },
    ];
  return [];
}
function slab(x, y, w, h, r, fill, stroke = DARK, lw = 3) {
  g.beginPath();
  g.roundRect(x - w / 2, y - h / 2, w, h, r);
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.stroke();
  }
}
function text(t, x, y, size, color = DARK, align = 'left') {
  g.fillStyle = color;
  g.font = `600 ${size}px 'Josefin Sans',sans-serif`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(t, x, y);
}
export function ladybug(x, y, u) {
  disc([x + u * 0.8, y], u * 0.5, DARK);
  disc([x, y], u, '#e8434b');
  g.beginPath();
  g.moveTo(x - u, y);
  g.lineTo(x + u * 0.9, y);
  g.strokeStyle = DARK;
  g.lineWidth = u * 0.12;
  g.stroke();
  for (const [a, b] of [
    [-0.45, -0.45],
    [0.3, -0.5],
    [-0.45, 0.45],
    [0.3, 0.5],
  ])
    disc([x + a * u, y + b * u], u * 0.19, DARK);
  disc([x + u * 0.98, y - u * 0.18], u * 0.12, '#fffaf0');
  disc([x + u * 0.98, y + u * 0.18], u * 0.12, '#fffaf0');
}
export function helper(i, x, y, u, t = 0) {
  if (i < 3) return pal([7, 4, 2][i], x, y, u, t);
  if (i === 4) return duck(x - u * 0.12, y + u * 0.12, u * 0.33);
  disc([x, y], u * 0.5, '#ffb52e44');
  for (const s of [-1, 1]) disc([x + s * u * 0.26, y - u * 0.26], u * 0.17, '#ffffff');
  disc([x, y], u * 0.31, DARK);
  disc([x, y], u * 0.27, '#fff07a');
  for (const s of [-1, 1]) disc([x + s * u * 0.1, y - u * 0.05], u * 0.045, DARK);
  g.beginPath();
  g.arc(x, y + u * 0.03, u * 0.11, 0.3, 2.84);
  g.strokeStyle = DARK;
  g.lineWidth = u * 0.045;
  g.stroke();
}
function turnArrow(x, y, r, way, color, lw = 5) {
  const from = way > 0 ? -2.5 : -0.64,
    to = way > 0 ? 0.5 : -3.64;
  g.beginPath();
  g.arc(x, y, r, from, to, way < 0);
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.lineCap = 'round';
  g.stroke();
  const px = x + Math.cos(to) * r,
    py = y + Math.sin(to) * r;
  g.beginPath();
  g.moveTo(px - lw * 2, py - lw);
  g.lineTo(px + lw * 2, py - lw);
  g.lineTo(px - way * lw * 0.4, py + lw * 2.2);
  g.fillStyle = color;
  g.fill();
}

// ---- 1. Blocks and the plan ----
export const sideFacing = () => ((Math.round(Math.atan2(S.pose.b[1], S.pose.b[0]) / (Math.PI / 2)) % 4) + 4) % 4;
function drawBlocks() {
  const F = S.F,
    w = 0.235,
    all = [];
  S.G.cubes.forEach((a, x) => a.forEach((b, y) => b.forEach((c, z) => c !== null && all.push([x, y, z, c]))));
  const at = (x, y, z) => [(x - 1) * w, (y - 1) * w, z * w - 0.62],
    h = w / 2;
  all.sort((p, q) => dot(at(...p), S.pose.b) - dot(at(...q), S.pose.b));
  for (const [x, y, z, c] of all) {
    const p = at(x, y, z),
      full = (a, b, d) => S.G.cubes[a]?.[b]?.[d] != null,
      corner = (i, j, k) => [p[0] + i * h, p[1] + j * h, p[2] + k * h];
    const eye = S.pose.b.map((v, i) => v * 2.4 - p[i]);
    for (const s of [-1, 1]) {
      if (eye[0] * s > h && !full(x + s, y, z))
        poly([corner(s, -1, -1), corner(s, 1, -1), corner(s, 1, 1), corner(s, -1, 1)], PAINT[c][0], DARK, 1.5);
      if (eye[1] * s > h && !full(x, y + s, z))
        poly([corner(-1, s, -1), corner(1, s, -1), corner(1, s, 1), corner(-1, s, 1)], PAINT[c][1], DARK, 1.5);
    }
    if (eye[2] > h && !full(x, y, z + 1))
      poly([corner(-1, -1, 1), corner(1, -1, 1), corner(1, 1, 1), corner(-1, 1, 1)], PAINT[c][2], DARK, 1.5);
  }
  const u = F * 0.072,
    x = S.W / 2,
    y = Math.max(TOP + u * 1.9, S.H / 2 - S.cyOff - F * 0.32);
  slab(x, y, u * 3.7, u * 3.7, 12, '#2f5f9e', '#fffaf0', 4);
  g.strokeStyle = '#ffffff30';
  g.lineWidth = 1;
  for (let i = 0; i <= 3; i++)
    for (const [a, b, c, d] of [
      [-1.5 + i, -1.5, -1.5 + i, 1.5],
      [-1.5, -1.5 + i, 1.5, -1.5 + i],
    ]) {
      g.beginPath();
      g.moveTo(x + a * u, y + b * u);
      g.lineTo(x + c * u, y + d * u);
      g.stroke();
    }
  S.G.plan.forEach((row, r) =>
    row.forEach(
      (c, k) => c !== null && slab(x + (k - 1) * u, y + (r - 1) * u, u * 0.92, u * 0.92, 5, PAINT[c][0], '#fffaf0', 2),
    ),
  );
}
// ---- 2. Gears ----
function gear(x, y, r, angle, color, teeth = 10) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.beginPath();
  for (let i = 0; i < teeth * 4; i++) {
    const a = ((i + 0.5) / (teeth * 4)) * Math.PI * 2,
      q = i % 4 < 2 ? r * 1.08 : r * 0.84;
    g.lineTo(Math.cos(a) * q, Math.sin(a) * q);
  }
  g.closePath();
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = DARK;
  g.lineWidth = 2;
  g.stroke();
  for (let i = 0; i < 4; i++)
    disc([Math.cos(i * 1.571) * r * 0.48, Math.sin(i * 1.571) * r * 0.48], r * 0.14, '#fff3dc');
  g.restore();
  disc([x, y], r * 0.2, DARK);
}
function drawGears(t) {
  const F = S.F,
    [x, y] = mid(),
    { way, jammed } = spin(S.G, S.G.flips),
    r = F * STEP * 0.485;
  slab(x, y - F * 0.005, F * 0.65, F * 0.54, 22, '#fff3dc', GOLD, 5);
  for (const i of S.G.pegs) {
    disc(pegAt(i), F * 0.024, '#e9cf95');
    disc(pegAt(i), F * 0.01, DARK);
  }
  const ids = [S.G.motor, S.G.wheel, ...S.G.pegs.filter((i) => S.G.flips & (1 << i))];
  for (const i of ids) {
    const [px, py] = pegAt(i),
      odd = ((i / COLS) | 0) * 0.5 + i,
      turning = way[i] && !jammed && !calm,
      shake = jammed && way[i] && !calm ? Math.sin(t / 25 + i) * 1.5 : 0;
    gear(
      px + shake,
      py,
      r,
      (turning ? (way[i] * t) / 700 : 0) + (odd % 2) * 0.31,
      jammed && way[i] ? '#e8877f' : i === S.G.motor ? '#ef6f6c' : i === S.G.wheel ? '#7f7bd6' : '#f7b733',
    );
  }
  const [mx, my] = pegAt(S.G.motor),
    [wx, wy] = pegAt(S.G.wheel);
  turnArrow(mx, my, r * 0.62, 1, DARK, 3.5);
  turnArrow(wx, wy, r * 0.62, S.G.want, '#fffaf0', 3.5);
  disc([x - F * 0.23, y + F * 0.218], F * 0.013, '#ef6f6c');
  text('Motor', x - F * 0.205, y + F * 0.221, F * 0.029);
  disc([x + F * 0.02, y + F * 0.218], F * 0.013, '#7f7bd6');
  text('Big wheel', x + F * 0.045, y + F * 0.221, F * 0.029);
}
// ---- 3. The pattern machine ----
function drawPattern(t) {
  const F = S.F,
    [x, y] = mid(),
    busy = t - (S.G.fedAt || -1e9) < 700,
    shake = busy && !calm ? Math.sin(t / 22) * 3 : 0;
  g.beginPath();
  g.moveTo(x - F * 0.13, y - F * 0.31);
  g.lineTo(x + F * 0.13, y - F * 0.31);
  g.lineTo(x + F * 0.055, y - F * 0.21);
  g.lineTo(x - F * 0.055, y - F * 0.21);
  g.closePath();
  g.fillStyle = '#f7b733';
  g.fill();
  g.strokeStyle = DARK;
  g.lineWidth = 3;
  g.stroke();
  slab(x + shake, y - F * 0.03, F * 0.5, F * 0.37, 24, '#4b8fe0');
  slab(x + shake, y - F * 0.03, F * 0.42, F * 0.3, 14, '#fff8e6', DARK, 2);
  const row = (i) => y - F * 0.105 + i * F * 0.045;
  text('In', x - F * 0.13, y - F * 0.152, F * 0.03, '#75495a', 'center');
  text('Out', x + F * 0.13, y - F * 0.152, F * 0.03, '#75495a', 'center');
  for (let i = 1; i <= 5; i++) {
    const known = S.G.flips & (1 << (i - 1));
    word(i, x - F * 0.13, row(i - 1), F * 0.036, known ? DARK : '#c9bba6');
    text('→', x, row(i - 1), F * 0.036, known ? DARK : '#c9bba6', 'center');
    word(
      known ? (busy && S.G.fed === i ? '…' : i * S.G.times + S.G.plus) : '?',
      x + F * 0.13,
      row(i - 1),
      F * 0.036,
      known ? '#c23a6b' : '#c9bba6',
    );
  }
  for (const { id, x: px, y: py } of targetsFive()) {
    slab(px, py, F * 0.1, F * 0.1, 14, S.G.flips & (1 << (id - 1)) ? '#ffe3a1' : '#f7b733');
    word(id, px, py + 2, F * 0.055, DARK);
  }
}
// ---- 4. The helpers ----
function drawHelpers(t) {
  const F = S.F,
    [x, y] = mid();
  S.G.says.forEach((s, i) => {
    const py = y - F * 0.31 + i * F * 0.098;
    helper(i, x - F * 0.26, py, F * 0.082, t);
    g.beginPath();
    g.moveTo(x - F * 0.215, py);
    g.lineTo(x - F * 0.18, py - F * 0.014);
    g.lineTo(x - F * 0.18, py + F * 0.014);
    g.fillStyle = '#fffdf6';
    g.fill();
    slab(x + F * 0.06, py, F * 0.49, F * 0.074, 14, '#fffdf6', null);
    text(sentence(s), x - F * 0.165, py + 2, F * 0.031);
  });
  for (const { id, x: px, y: py } of targetsFive()) {
    const tried = S.G.tried?.includes(id);
    slab(px, py, F * 0.09, F * 0.085, 8, tried ? '#d9cbb2' : '#d96d4b');
    slab(px, py - F * 0.038, F * 0.1, F * 0.026, 5, tried ? '#e8dcc6' : '#ee8a66', DARK, 2);
    word(id, px, py + F * 0.014, F * 0.042, tried ? '#9a8c74' : '#fffaf0');
  }
}
// ---- 5. The control panel ----
function drawPanel(t) {
  const F = S.F,
    [x, y] = mid(),
    p = unpackPanel(S.G.flips),
    right = panelRight(S.G, p),
    at = (k) => [x + PANEL[k][0] * F, y + (PANEL[k][1] - 0.05) * F];
  slab(x, y - F * 0.05, F * 0.61, F * 0.47, 24, '#fff8e6', GOLD, 5);
  for (const [k, label, light] of [
    ['lamp', 'Lamp', 'lamp'],
    ['lever', 'Big wheel', 'lever'],
    ['tens', 'Counter', 'counter'],
    ['seat', 'Front seat', 'seat'],
  ]) {
    const py = at(k)[1];
    text(label, x - F * 0.2, py + 2, F * 0.036);
    const on = S.easy ? right[light] : S.G.checked === S.G.flips && Object.values(right).every(Boolean);
    disc([x - F * 0.25, py], F * 0.019, DARK);
    disc([x - F * 0.25, py], F * 0.014, on ? '#5fd38a' : '#d8cbb4');
  }
  const [lx, ly] = at('lamp');
  disc([lx, ly], F * 0.062, PAINT[p.lamp][0] + '44');
  disc([lx, ly], F * 0.044, DARK);
  disc([lx, ly], F * 0.039, PAINT[p.lamp][0]);
  disc([lx - F * 0.013, ly - F * 0.013], F * 0.01, '#ffffffbb');
  gear(...at('lever'), F * 0.044, calm ? 0 : ((p.lever ? 1 : -1) * t) / 700, '#7f7bd6');
  turnArrow(...at('lever'), F * 0.027, p.lever ? 1 : -1, '#fffaf0', 3.5);
  for (const k of ['tens', 'ones']) {
    slab(...at(k), F * 0.082, F * 0.092, 9, DARK);
    word(p[k], at(k)[0], at(k)[1] + 2, F * 0.06, '#ffe27a');
  }
  helper(p.seat, ...at('seat'), F * 0.09, t);
  const by = y + F * 0.27;
  disc([x, by + 6], F * 0.078, '#9c2f35');
  disc([x, by], F * 0.078, '#ec5a5f');
  word('GO', x, by + 2, F * 0.055, '#fffaf0');
}
function drawFinale(t) {
  const F = S.F,
    [x, y] = mid(),
    k = S.opened,
    float = calm ? 0 : Math.sin(t / 600) * 6;
  for (let i = 0; i < 5; i++)
    balloon(
      x + (i - 2) * F * 0.15,
      y - F * (0.17 + (i % 2) * 0.09) * k + float * (i % 2 ? 1 : -1),
      F * 0.043,
      PAINT[i][0],
    );
  // the Grand Invention: a flying tea party
  const by = y + F * 0.13 + float;
  slab(x, by, F * 0.6 * k, F * 0.09, 26, '#4b8fe0', DARK, 4);
  for (let i = 0; i < 5; i++) disc([x + (i - 2) * F * 0.11 * k, by + 2], F * 0.018, PAINT[(i + 2) % 5][0]);
  inventor(x, y + F * 0.01 + float, F * 0.17 * k);
  [7, 4, 2].forEach((n, i) => pal(n, x + [-0.23, -0.14, 0.15][i] * F, by - F * 0.09, F * 0.095 * k, t));
  duck(x + F * 0.23, by - F * 0.065, F * 0.024 * k);
  helper(3, x + F * 0.26, y - F * 0.1 + float, F * 0.08 * k, t);
  for (const s of [-1, 1]) gear(x + s * F * 0.21, by + F * 0.055, F * 0.04 * k, calm ? 0 : (s * t) / 500, '#f7b733');
  ['ROSES', 'DAISY', 'TULIP', 'LILAC', 'POPPY'].forEach((f, i) =>
    flower(f, x + (i - 2) * F * 0.13, y + F * 0.265, F * 0.036 * k, true, t),
  );
  frog(x - F * 0.19, y + F * 0.285, F * 0.02 * k);
  S.G.bugs
    .filter((b) => b.found)
    .forEach((_, i) => ladybug(x + (i - 1) * F * 0.13 + F * 0.065, y + F * 0.29, F * 0.016));
}
export function drawFive(t) {
  if (S.phase === 'end') return drawFinale(t);
  if (S.stage === 41) drawBlocks();
  if (S.stage === 42) drawGears(t);
  if (S.stage === 43) drawPattern(t);
  if (S.stage === 44) drawHelpers(t);
  if (S.stage === 45) drawPanel(t);
  const b = critter();
  if (b) ladybug(b.x, b.y, b.u);
}
export const colorName = (i) => BLOCKS[i];
export const helperName = (i) => HELPERS[i];
