// Chapter 4 objects: mirrors, the bead sculpture and its shadow, star pictures, the letter wheel and pipes.
import { g, calm } from './dom.js';
import { S } from './state.js';
import { axes, dot, norm, rad } from './puzzles.js';
import { ANIMAL, BEAM, FLOWER_NAME, PIPES, flood, shine, turned, turnsOf } from './garden-rules.js';
import { proj } from './camera.js';
import { DARK, disc, word } from './paint.js';
import { critter } from './chapter3-scenes.js';

const PETAL = { ROSES: '#e0506a', TULIP: '#ff9340', DAISY: '#ffffff', LILAC: '#a98be0', POPPY: '#ef4b3a' };
const CELL = 0.122,
  PIPE = 0.142;
// The pipes sit a little higher, so messages never cover the flower beds
const mid = () => [S.W / 2, S.H / 2 - S.cyOff - (S.stage === 35 ? S.F * 0.05 : 0)];
const TOP = 60; // keep clear of the timer and hint button
const at = (i, n, size) => {
  const [x, y] = mid();
  return [x + ((i % n) - (n - 1) / 2) * S.F * size, y + (((i / n) | 0) - (n - 1) / 2) * S.F * size];
};
const starAt = ({ x, y }) => [mid()[0] + x * S.F * 0.255, mid()[1] - y * S.F * 0.255];

export function targetsFour() {
  const F = S.F,
    [x, y] = mid();
  if (S.stage === 31)
    return S.G.mirrors.map((c, id) => ({ id, x: at(c, BEAM, CELL)[0], y: at(c, BEAM, CELL)[1], r: F * 0.062 }));
  if (S.stage === 33) return S.G.stars.map((s, id) => ({ id, x: starAt(s)[0], y: starAt(s)[1], r: F * 0.05 }));
  if (S.stage === 34)
    return [
      { id: 'left', x: x - F * 0.1, y: y + F * 0.045, r: F * 0.12 },
      { id: 'right', x: x + F * 0.1, y: y + F * 0.045, r: F * 0.12 },
      { id: 'reset', x, y: y + F * 0.136, r: F * 0.06 },
    ];
  if (S.stage === 35)
    return S.G.pipes.map((_, id) => ({ id, x: at(id, PIPES, PIPE)[0], y: at(id, PIPES, PIPE)[1], r: F * 0.073 }));
  return [];
}
function tile(x, y, w, fill, stroke, r = 8) {
  g.beginPath();
  g.roundRect(x - w / 2, y - w / 2, w, w, r);
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 2;
    g.stroke();
  }
}
export function flower(kind, x, y, u, awake, t = 0) {
  const k = awake ? 1 : 0.62,
    sway = calm || !awake ? 0 : Math.sin(t / 500 + x) * u * 0.06;
  g.strokeStyle = '#3f8f58';
  g.lineWidth = u * 0.14;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y + u);
  g.quadraticCurveTo(x, y + u * 0.4, x + sway, y - u * 0.2);
  g.stroke();
  const cx = x + sway,
    cy = y - u * 0.25,
    petal = (a, d, rx, ry) => {
      g.beginPath();
      g.ellipse(cx + Math.cos(a) * d * k, cy + Math.sin(a) * d * k, rx * k, ry * k, a, 0, 7);
      g.fillStyle = PETAL[kind];
      g.fill();
      g.strokeStyle = '#4a243344';
      g.lineWidth = 1;
      g.stroke();
    };
  if (kind === 'TULIP') for (const a of [-2.1, -1.05, -1.57]) petal(a, u * 0.25, u * 0.42, u * 0.24);
  else if (kind === 'LILAC')
    for (let i = 0; i < 9; i++) petal(i * 2.4, u * 0.13 * Math.sqrt(i + 0.5) * 1.3, u * 0.19, u * 0.19);
  else {
    const n = { ROSES: 5, DAISY: 9, POPPY: 4 }[kind];
    for (let i = 0; i < n; i++)
      petal(
        (i * 2 * Math.PI) / n - 1.57,
        u * 0.36,
        u * (kind === 'DAISY' ? 0.32 : 0.34),
        u * { ROSES: 0.3, DAISY: 0.13, POPPY: 0.38 }[kind],
      );
    disc([cx, cy], u * 0.19 * k, { ROSES: '#b52f4c', DAISY: '#ffc93c', POPPY: DARK }[kind]);
  }
}
export function frog(x, y, u) {
  disc([x, y], u, '#58b368');
  for (const s of [-1, 1]) {
    disc([x + s * u * 0.55, y - u * 0.75], u * 0.38, '#58b368');
    disc([x + s * u * 0.55, y - u * 0.78], u * 0.24, '#fffaf0');
    disc([x + s * u * 0.55, y - u * 0.78], u * 0.12, DARK);
    disc([x + s * u * 0.9, y + u * 0.7], u * 0.35, '#46985a');
  }
  g.beginPath();
  g.arc(x, y - u * 0.05, u * 0.5, 0.3, 2.84);
  g.strokeStyle = DARK;
  g.lineWidth = u * 0.1;
  g.stroke();
}
function path(points, color, width, close) {
  g.beginPath();
  points.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y));
  if (close) g.closePath();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = g.lineJoin = 'round';
  g.stroke();
}

// ---- 1. The light beam ----
function drawMirrors(t) {
  const F = S.F,
    [x, y] = mid(),
    { path: way, hit } = shine(S.G, S.G.flips),
    w = F * CELL;
  tile(x, y, w * BEAM + 14, '#fff8e6ee', '#d08416', 18);
  for (let i = 0; i < BEAM * BEAM; i++) tile(...at(i, BEAM, CELL), w * 0.94, '#e3efd9');
  const lamp = [x - w * 2.5 - F * 0.004, at(S.G.lampRow * BEAM, BEAM, CELL)[1]];
  const line = way.map(([r, c]) => [
    x + (Math.max(-0.55, Math.min(BEAM - 0.45, c)) - 2) * w,
    y + (Math.max(-0.55, Math.min(BEAM - 0.45, r)) - 2) * w,
  ]);
  path(line, '#ffb52e66', 15);
  path(line, '#ffc93c', 6);
  path(line, '#ffffff', 2);
  S.G.beds.forEach((b) => flower(b.kind, ...at(b.cell, BEAM, CELL), w * 0.4, hit === b.kind, t));
  S.G.mirrors.forEach((c, i) => {
    const [mx, my] = at(c, BEAM, CELL),
      s = (S.G.flips >> i) & 1 ? 1 : -1,
      u = w * 0.32;
    path(
      [
        [mx - u, my - s * u],
        [mx + u, my + s * u],
      ],
      DARK,
      10,
    );
    path(
      [
        [mx - u, my - s * u],
        [mx + u, my + s * u],
      ],
      '#bfe9f7',
      6,
    );
  });
  disc(lamp, F * 0.024, DARK);
  disc(lamp, F * 0.018, '#ffe27a');
}
// ---- 2. The shadow ----
// The player's side of the room decides where the lantern stands: a quarter turn around from them
export const lightFrom = (b) => axes(Math.atan2(b[1], b[0]) + Math.PI / 2, Math.asin(Math.max(-1, Math.min(1, b[2]))));
function drawShadow() {
  const F = S.F,
    size = 0.31,
    home = lightFrom(axes(S.G.view.az, S.G.view.el).b),
    light = S.G.flips ? home : lightFrom(S.pose.b),
    beads = S.G.beads.map(({ x, y, d }) => home.b.map((v, i) => size * (home.r[i] * x + home.u[i] * y + v * d)));
  // the sculpture
  const seen = beads.map((p) => proj([p[0], p[1], p[2] - 0.32])).filter(Boolean);
  for (const p of seen.sort((a, b) => b[2] - a[2])) {
    const r = (F * 0.027) / p[2];
    disc(p, r + 1.5, DARK);
    disc(p, r, '#f0a65a');
    disc([p[0] - r * 0.3, p[1] - r * 0.35], r * 0.3, '#fff3dc');
  }
  // the moon it casts its shadow on
  const x = S.W / 2,
    R = F * 0.185,
    y = Math.max(TOP + R, S.H / 2 - S.cyOff - F * 0.285),
    k = (R * 0.8) / size;
  disc([x, y], R + 9, '#ffe9a855');
  disc([x, y], R, '#fff6cf');
  g.save();
  g.beginPath();
  g.arc(x, y, R, 0, 7);
  g.clip();
  for (const p of beads)
    disc([x + dot(p, light.r) * k, y - dot(p, light.u) * k], R * 0.075, S.G.flips ? '#3b2a63' : '#6a5a90');
  g.restore();
  g.strokeStyle = '#d08416';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(x, y, R, 0, 7);
  g.stroke();
}
export const shadowOff = () => {
  const goal = axes(S.G.view.az, S.G.view.el).b;
  return Math.acos(Math.min(1, dot(norm(S.pose.b), goal))) / rad;
};
// ---- 3. The star picture ----
export const starOrder = (g) => {
  const n = g.shift,
    count = g.flips % 16,
    back = g.flips >= 16;
  return Array.from({ length: count }, (_, j) => (back ? (n - j) % n : j));
};
function drawStars(t) {
  const F = S.F,
    [x, y] = mid(),
    joined = starOrder(S.G),
    spot = (k) => starAt(S.G.stars[k]);
  tile(x, y, F * 0.63, '#34306b', '#d08416', 24);
  if (joined.length > 1) path(joined.map(spot), '#ffe27a', 4, joined.length === S.G.shift);
  if (joined.length === S.G.shift) {
    const c = Math.cos(S.G.tilt) * S.G.size,
      s = Math.sin(S.G.tilt) * S.G.size;
    for (const l of ANIMAL[S.G.animal].more)
      path(
        l.map(([a, b]) => starAt({ x: a * c - b * s, y: a * s + b * c })),
        '#ffe27a',
        3,
      );
  }
  S.G.stars.forEach((star) => {
    const [sx, sy] = starAt(star),
      on = joined.includes(star.k),
      big = star.k === 0,
      r = F * (big ? 0.034 : 0.021) * (calm ? 1 : 1 + 0.08 * Math.sin(t / 300 + sx));
    if (big) disc([sx, sy], r * 1.5, '#ffe27a44');
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * 36 - 90) * rad,
        q = i % 2 ? r * 0.48 : r;
      g.lineTo(sx + Math.cos(a) * q, sy + Math.sin(a) * q);
    }
    g.closePath();
    g.fillStyle = on || big ? '#ffd84a' : '#fffaf0';
    g.fill();
  });
}
// ---- 4. The letter wheel ----
function drawWheel() {
  const F = S.F,
    x = S.W / 2,
    y = Math.max(TOP + F * 0.32, mid()[1]),
    s = S.G.flips;
  disc([x, y], F * 0.318, '#d08416');
  disc([x, y], F * 0.31, '#fff8e6');
  disc([x, y], F * 0.247, '#58a889');
  disc([x, y], F * 0.185, '#fff8e6');
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2,
      sx = Math.sin(a),
      sy = -Math.cos(a);
    word(String.fromCharCode(65 + i), x + sx * F * 0.279, y + sy * F * 0.279, F * 0.04, DARK);
    word(String.fromCharCode(65 + ((i - s + 26) % 26)), x + sx * F * 0.216, y + sy * F * 0.216, F * 0.033, '#fffaf0');
  }
  word('Message', x, y - F * 0.115, F * 0.03, '#75495a');
  word([...S.G.coded].join(' '), x, y - F * 0.055, F * 0.056, '#c23a6b');
  word(s, x, y + F * 0.04, F * 0.058, DARK);
  word(s === 1 ? 'step' : 'steps', x, y + F * 0.08, F * 0.022, '#75495a');
  g.beginPath();
  g.roundRect(x - F * 0.075, y + F * 0.111, F * 0.15, F * 0.05, F * 0.025);
  g.fillStyle = '#d3ecd5';
  g.fill();
  g.strokeStyle = '#58a889';
  g.lineWidth = 2;
  g.stroke();
  word('Reset', x, y + F * 0.138, F * 0.031, DARK);
  for (const d of [-1, 1]) {
    const ax = x + d * F * 0.1,
      ay = y + F * 0.045,
      r = F * 0.03,
      from = d > 0 ? -2.6 : -0.54,
      to = d > 0 ? 0.6 : -3.74;
    disc([ax, ay], F * 0.053, '#f5b041');
    g.beginPath();
    g.arc(ax, ay, r, from, to, d < 0);
    g.strokeStyle = DARK;
    g.lineWidth = 4;
    g.stroke();
    const px = ax + Math.cos(to) * r,
      py = ay + Math.sin(to) * r;
    g.beginPath();
    g.moveTo(px - F * 0.016, py - F * 0.008);
    g.lineTo(px + F * 0.016, py - F * 0.008);
    g.lineTo(px - d * F * 0.004, py + F * 0.018);
    g.fillStyle = DARK;
    g.fill();
  }
}
// ---- 5. The pipes ----
function drawPipes(t) {
  const F = S.F,
    [x, y] = mid(),
    w = F * PIPE,
    turns = turnsOf(S.G.flips),
    { wet, reached } = flood(S.G, S.G.flips),
    tapX = at(S.G.tap, PIPES, PIPE)[0],
    top = y - w * 2;
  tile(x, y, w * PIPES + 12, '#c9a06f', '#7a5230', 14);
  S.G.pipes.forEach((shape, i) => {
    const [px, py] = at(i, PIPES, PIPE),
      open = turned(shape, turns[i]),
      ends = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
      ].filter((_, d) => open & (1 << d));
    tile(px, py, w * 0.95, '#f3e3c4');
    for (const [color, width] of [
      [DARK, 0.36],
      [wet.has(i) ? '#39aee6' : '#b9c4cc', 0.27],
    ]) {
      for (const [dx, dy] of ends) {
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px + dx * w * 0.475, py + dy * w * 0.475);
        g.strokeStyle = color;
        g.lineWidth = w * width;
        g.lineCap = 'butt';
        g.stroke();
      }
      disc([px, py], (w * width) / 2, color);
    }
  });
  path(
    [
      [tapX, top - F * 0.045],
      [tapX, top + 2],
    ],
    DARK,
    w * 0.36,
  );
  path(
    [
      [tapX, top - F * 0.045],
      [tapX, top + 2],
    ],
    '#39aee6',
    w * 0.27,
  );
  disc([tapX, top - F * 0.055], F * 0.03, '#d08416');
  for (const { kind, col } of S.G.plots) {
    const px = at(col, PIPES, PIPE)[0],
      py = y + w * 2 + F * 0.055;
    flower(kind, px, py, F * 0.042, reached.includes(kind), t);
    g.beginPath();
    g.roundRect(px - F * 0.055, py + F * 0.035, F * 0.11, F * 0.036, 6);
    g.fillStyle = '#fffaf0';
    g.fill();
    word(FLOWER_NAME[kind], px, py + F * 0.055, F * 0.029, DARK);
  }
}
function drawEnding(t) {
  const F = S.F,
    [x, y] = mid(),
    k = S.opened,
    kinds = ['ROSES', 'TULIP', 'DAISY', 'LILAC', 'POPPY'];
  disc([x, y - F * 0.12], F * 0.17 * k, '#fff6cf');
  path(
    ANIMAL[S.G.animal].edge.map(([a, b]) => [x + a * F * 0.11 * k, y - F * 0.12 - b * F * 0.11 * k]),
    '#d08416',
    4,
    true,
  );
  for (let i = 0; i < 9; i++)
    flower(kinds[i % 5], x + (i - 4) * F * 0.072, y + F * (0.16 + (i % 2) * 0.05), F * 0.055 * k, true, t);
  for (let i = 0; i < 12; i++) {
    const a = calm ? i : t / 1400 + i * 1.7,
      px = x + Math.sin(a) * F * (0.12 + (i % 4) * 0.055),
      py = y - F * 0.05 + Math.cos(a * 1.3) * F * 0.17;
    disc([px, py], 9, '#ffe27a55');
    disc([px, py], 3.5, '#fff07a');
  }
  S.G.frogs.filter((f) => f.found).forEach((_, i) => frog(x + (i - 1) * F * 0.16, y + F * 0.27, F * 0.026));
}
export function drawFour(t) {
  if (S.phase === 'end') return drawEnding(t);
  if (S.stage === 31) drawMirrors(t);
  if (S.stage === 32) drawShadow();
  if (S.stage === 33) drawStars(t);
  if (S.stage === 34) drawWheel();
  if (S.stage === 35) drawPipes(t);
  const f = critter();
  if (f) frog(f.x, f.y, f.u);
}
