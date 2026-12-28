// Small drawing helpers used by every scene.
import { g } from './dom.js';
import { proj } from './camera.js';
import { S } from './state.js';
import { dot, D, rad } from './puzzles.js';

export function poly(ps, fill, stroke, lw) {
  const q = ps.map(proj);
  if (q.some((a) => !a)) return;
  g.beginPath();
  q.forEach((a, i) => (i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1])));
  g.closePath();
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.stroke();
  }
}
export const FL = -1.05;
export function ring(r, color, lw) {
  const ps = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    ps.push([Math.cos(a) * r, Math.sin(a) * r, FL]);
  }
  poly(ps, null, color, lw);
}
export const HAZE = 'rgba(255,118,87,';
export function strokes(lines, p, size, color, lw) {
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.lineJoin = g.lineCap = 'round';
  for (const l of lines) {
    g.beginPath();
    l.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](p[0] + x * size, p[1] - y * size));
    g.stroke();
  }
}
export function disc(p, r, fill) {
  g.beginPath();
  g.arc(p[0], p[1], r, 0, 7);
  g.fillStyle = fill;
  g.fill();
}
export function badge(p, r, w) {
  g.beginPath();
  if (!w.k) g.arc(p[0], p[1], r, 0, 7);
  else {
    const n = w.k === 3 ? 3 : 4,
      o = w.k === 4 ? Math.PI / 4 : Math.PI / 2;
    for (let i = 0; i < n; i++) {
      const a = o + (i * 2 * Math.PI) / n;
      g.lineTo(p[0] + Math.cos(a) * r * 1.2, p[1] - Math.sin(a) * r * 1.2);
    }
    g.closePath();
  }
  g.fillStyle = w.c;
  g.fill();
  g.strokeStyle = '#210910';
  g.lineWidth = 2;
  g.stroke();
}
export function line(a, b, c, w) {
  a = proj(a);
  b = proj(b);
  if (!a || !b) return;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke();
}
export const faceN = (i) => [Math.round(Math.cos((i * Math.PI) / 2)), Math.round(Math.sin((i * Math.PI) / 2)), 0];
export const faceP = (i, h, x, z) => {
  const n = faceN(i);
  return [n[0] * h - n[1] * x, n[1] * h + n[0] * x, z];
};
export const facing = (i, h) => dot(faceN(i), S.pose.b) * D > h;
export function box(h, z0, z1, cols, top) {
  for (let i = 0; i < 4; i++)
    if (facing(i, h))
      poly(
        [faceP(i, h, -h, z0), faceP(i, h, h, z0), faceP(i, h, h, z1), faceP(i, h, -h, z1)],
        cols[i % 2],
        '#d08416',
        2,
      );
  if (S.pose.b[2] * D > z1)
    poly([faceP(0, h, -h, z1), faceP(0, h, h, z1), faceP(2, h, -h, z1), faceP(2, h, h, z1)], top, '#d08416', 2);
}
// ---- Chapter 2 objects ----
export const DARK = '#173f45';
// A soft shadow on the floor under each object
export function shadow() {
  for (const [r, a] of [
    [0.5, 0.07],
    [0.38, 0.07],
    [0.26, 0.08],
  ])
    poly(
      Array.from({ length: 32 }, (_, i) => [Math.cos((i * Math.PI) / 16) * r, Math.sin((i * Math.PI) / 16) * r, FL]),
      `rgba(74,36,51,${a})`,
    );
}
export const deep = (n, f) =>
  Array.from({ length: n }, (_, i) => ({ i, p: proj(f(i)) }))
    .filter((o) => o.p)
    .sort((a, b) => b.p[2] - a.p[2]);
export function word(t, x, y, size, c) {
  g.fillStyle = c;
  g.font = `400 ${size}px Limelight,serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(t, x, y);
}
export function clockFace(x, y, R, h, m, light) {
  disc([x, y], R, light ? '#fff0c8' : '#ead9ae');
  g.strokeStyle = '#d08416';
  g.lineWidth = R * 0.07;
  g.beginPath();
  g.arc(x, y, R, 0, 7);
  g.stroke();
  for (let i = 1; i <= 12; i++) {
    const a = i * 30 * rad;
    word(i, x + Math.sin(a) * R * 0.78, y - Math.cos(a) * R * 0.78 + R * 0.02, R * 0.19, DARK);
  }
  const hand = (a, l, w, c) => {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.stroke();
  };
  hand((h % 12) * 30 * rad, R * 0.42, R * 0.09, '#b5452f');
  if (m != null) hand(m * 30 * rad, R * 0.62, R * 0.05, DARK);
  disc([x, y], R * 0.07, DARK);
}
