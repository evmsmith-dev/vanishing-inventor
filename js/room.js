// The illustrated workshop, shown when the camera is off.
import { FL, poly } from './paint.js';
import { g } from './dom.js';
import { S } from './state.js';

export const props = [];
// Furniture for the illustrated lab: [azimuth, half width, base, height, colour]
[
  [0, 0.9, 0, 0.95, '#ef8a6b'],
  [0.75, 0.45, 0, 2.3, '#d8785a'],
  [1.6, 1.1, 0, 0.9, '#f7a583'],
  [2.5, 0.55, 0, 2.5, '#d8785a'],
  [3.4, 0.9, 0, 1, '#ef8a6b'],
  [4.2, 0.4, 0, 2.1, '#ee7f66'],
  [5.2, 1, 0, 0.9, '#f7a583'],
].forEach(([a, w, b, h, c], n) => {
  const o = [Math.cos(a) * 4.6, Math.sin(a) * 4.6],
    t = [-Math.sin(a), Math.cos(a)],
    quad = (x0, x1, z0, z1, k = 0) =>
      [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ].map(([x, z]) => [o[0] * (1 - k) + t[0] * x, o[1] * (1 - k) + t[1] * x, FL + z]);
  props.push([quad(-w, w, b, h), c]);
  if (h > 1.5)
    for (let i = 0; i < 4; i++) {
      const z = 0.25 + (i * h) / 4.4;
      props.push([quad(-w * 0.86, w * 0.86, z, z + 0.4), '#9c4f3a']);
      for (let j = 0; j < 3; j++) {
        const x = -w * 0.6 + j * w * 0.6;
        props.push([
          quad(x - 0.06, x + 0.06, z, z + 0.16 + ((i + j + n) % 3) * 0.06),
          ['#d08416', '#ff7657', '#e8d5b4'][(i + j + n) % 3],
        ]);
      }
    }
  else {
    props.push([quad(-w * 1.08, w * 1.08, h, h + 0.08), '#d08416']);
    for (let j = 0; j < 4; j++) {
      const x = -w * 0.75 + j * w * 0.5,
        k = 0.18 + ((j + n) % 3) * 0.14;
      props.push([quad(x - 0.05, x + 0.05, h + 0.08, h + 0.08 + k), ['#e8d5b4', '#ff7657', '#7cc6b4'][(j + n) % 3]]);
      props.push([quad(x - 0.09, x + 0.09, h + 0.08, h + 0.2), ['#e8d5b4', '#ff7657', '#7cc6b4'][(j + n) % 3]]);
    }
  }
});
export const TEAL = {
  '#ef8a6b': '#4fb3a6',
  '#d8785a': '#3b978d',
  '#f7a583': '#7fd0bf',
  '#ee7f66': '#55b5a8',
  '#9c4f3a': '#246b66',
  '#7cc6b4': '#7fb3a4',
};
const PLUM = {
  '#ef8a6b': '#9a96e3',
  '#d8785a': '#7f7bd6',
  '#f7a583': '#b7b3f2',
  '#ee7f66': '#a29eea',
  '#9c4f3a': '#4f4a9c',
};
// Wall top, wall bottom, floor far, floor near, furniture colors
const LEAF = {
  '#ef8a6b': '#7ab38f',
  '#d8785a': '#5b9c78',
  '#f7a583': '#9cccab',
  '#ee7f66': '#8bc09d',
  '#9c4f3a': '#35694f',
};
const SKY = {
  '#ef8a6b': '#6f9fd8',
  '#d8785a': '#4f80bd',
  '#f7a583': '#94bdec',
  '#ee7f66': '#7dabdf',
  '#9c4f3a': '#2f5585',
};
const THEME = {
  1: ['#a9dcee', '#eaf8f3', '#ecc089', '#d99a5e', {}],
  2: ['#ffe08a', '#fff4cf', '#f5bf7a', '#e39a55', TEAL],
  3: ['#ffc2cf', '#fff1ec', '#efc79a', '#dba26b', PLUM],
  4: ['#8f97dc', '#ffd6c4', '#a5cf94', '#74b07d', LEAF],
  5: ['#8fd3ea', '#fff3d6', '#f0bf8e', '#d9935c', SKY],
};
// Sunny windows, on the wall behind the furniture
const windows = [0.38, 1.12, 2.05, 2.95, 3.8, 4.7, 5.75].map((a) => {
  const o = [Math.cos(a) * 5, Math.sin(a) * 5],
    t = [-Math.sin(a), Math.cos(a)];
  return (w0, w1, z0, z1) =>
    [
      [w0, z0],
      [w1, z0],
      [w1, z1],
      [w0, z1],
    ].map(([x, z]) => [o[0] + t[0] * x, o[1] + t[1] * x, z]);
});
export function lab() {
  const hy = S.H / 2 - S.cyOff - S.F * Math.tan(Math.asin(Math.max(-0.95, Math.min(0.95, S.pose.b[2]))));
  const [top, low, far, near, swap] = THEME[S.ch];
  const wall = g.createLinearGradient(0, hy - S.H * 0.7, 0, hy + S.F * 0.2);
  wall.addColorStop(0, top);
  wall.addColorStop(1, low);
  g.fillStyle = wall;
  g.fillRect(0, 0, S.W, S.H);
  const fy = hy + S.F * 0.17;
  const fl = g.createLinearGradient(0, fy, 0, S.H);
  fl.addColorStop(0, far);
  fl.addColorStop(1, near);
  g.fillStyle = fl;
  g.fillRect(0, fy, S.W, S.H * 4);
  for (const q of windows) {
    poly(q(-0.46, 0.46, 0.35, 1.75), '#fffaf0');
    for (const [x, z] of [
      [-0.4, 0.42],
      [0.03, 0.42],
      [-0.4, 1.08],
      [0.03, 1.08],
    ])
      poly(q(x, x + 0.37, z, z + 0.6), '#cdeefa');
    poly(q(-0.54, 0.54, 0.25, 0.35), '#d08416');
  }
  for (const [p, c] of props) poly(p, swap[c] || c);
}
