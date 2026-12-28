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
export function lab() {
  const hy = S.H / 2 - S.cyOff - S.F * Math.tan(Math.asin(Math.max(-0.95, Math.min(0.95, S.pose.b[2]))));
  const two = S.ch === 2;
  const wall = g.createLinearGradient(0, hy - S.H * 0.7, 0, hy + S.F * 0.2);
  wall.addColorStop(0, two ? '#ffe08a' : '#a9dcee');
  wall.addColorStop(1, two ? '#fff4cf' : '#eaf8f3');
  g.fillStyle = wall;
  g.fillRect(0, 0, S.W, S.H);
  const fy = hy + S.F * 0.17;
  const fl = g.createLinearGradient(0, fy, 0, S.H);
  fl.addColorStop(0, two ? '#f5bf7a' : '#ecc089');
  fl.addColorStop(1, two ? '#e39a55' : '#d99a5e');
  g.fillStyle = fl;
  g.fillRect(0, fy, S.W, S.H);
  for (const [p, c] of props) poly(p, (two && TEAL[c]) || c);
}
