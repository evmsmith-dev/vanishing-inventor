// Chapter 2 objects: bells, keyhole box, rings, lanterns, great clock.
import { g, calm } from './dom.js';
import { S } from './state.js';
import { FL, disc, badge, line, DARK, deep, faceP, facing, box, clockFace, strokes, word } from './paint.js';
import { WIRE, dot, rad, MARKS, SIGN, mix } from './puzzles.js';
import { proj } from './camera.js';
import { can } from './partner.js';

export const bellP = (i) => [
    Math.cos((i * Math.PI) / 2 + 0.4) * 0.52,
    Math.sin((i * Math.PI) / 2 + 0.4) * 0.52,
    i % 2 ? 0.3 : -0.02,
  ],
  lampP = (i) => [
    Math.cos((i * Math.PI) / 3) * 0.56,
    Math.sin((i * Math.PI) / 3) * 0.56,
    [0.38, -0.05, 0.2, -0.24, 0.42, 0.02][i],
  ];
export function drawBells(t) {
  line([0, 0, FL], [0, 0, 0.62], '#d08416', 6);
  for (const { i, p } of deep(4, bellP)) {
    const b = bellP(i);
    line([0, 0, b[2] + 0.24], [b[0], b[1], b[2] + 0.24], '#d08416', 3);
    line([b[0], b[1], b[2] + 0.24], [b[0], b[1], b[2] + 0.14], '#d08416', 2);
    const u = (S.F / p[2]) * 0.15,
      age = (t - S.struck[i]) / 1000,
      ring = S.struck[i] && age < 1.2 ? 1 - age / 1.2 : 0,
      sw = calm ? 0 : Math.sin(age * 18) * ring * 0.25;
    if (ring) {
      g.beginPath();
      g.arc(p[0], p[1], u * (1.3 + age * 1.5), 0, 7);
      g.strokeStyle = `rgba(209,47,91,${ring})`;
      g.lineWidth = 3;
      g.stroke();
    }
    g.save();
    g.translate(p[0], p[1] - u);
    g.rotate(sw);
    disc([0, u * 2], u * 0.22, '#ffe2a3');
    g.beginPath();
    g.moveTo(-u * 0.3, u * 0.1);
    g.quadraticCurveTo(0, -u * 0.25, u * 0.3, u * 0.1);
    g.bezierCurveTo(u * 0.75, u * 0.6, u * 0.55, u * 1.3, u * 1.05, u * 1.8);
    g.lineTo(-u * 1.05, u * 1.8);
    g.bezierCurveTo(-u * 0.55, u * 1.3, -u * 0.75, u * 0.6, -u * 0.3, u * 0.1);
    g.fillStyle = ring ? '#fff0c8' : '#f7b733';
    g.fill();
    g.strokeStyle = DARK;
    g.lineWidth = 2;
    g.stroke();
    badge([0, u * 1.05], u * 0.32, WIRE[i]);
    g.restore();
  }
}
export function drawBox() {
  const h = 0.36;
  line([0, 0, FL], [0, 0, -0.42], '#d08416', 7);
  box(h, -0.42, 0.42, ['#4fb3a6', '#3b978d'], '#7fd0bf');
  S.peepNow = 0;
  let open = null;
  for (let i = 0; i < 4; i++)
    if (facing(i, h)) {
      const b = proj(faceP(i, h, 0, 0.25)),
        p = proj(faceP(i, h, 0, 0));
      badge(b, (S.F * 0.05) / b[2], WIRE[i]);
      const off = Math.acos(Math.min(1, dot(S.pose.b, S.G.peep[i]))) / rad,
        o = can('s') ? Math.max(0, Math.min(1, ((S.easy ? 18 : 13) - off) / 8)) : 0,
        u = S.F / p[2],
        glow = can('s') ? Math.max(0, 1 - off / (S.easy ? 45 : 32)) : 0;
      disc(p, u * 0.085, '#d08416');
      disc(p, u * 0.06, DARK);
      g.beginPath();
      g.moveTo(p[0] - u * 0.02, p[1]);
      g.lineTo(p[0] + u * 0.02, p[1]);
      g.lineTo(p[0] + u * 0.045, p[1] + u * 0.15);
      g.lineTo(p[0] - u * 0.045, p[1] + u * 0.15);
      g.fillStyle = DARK;
      g.fill();
      if (glow) disc(p, u * 0.04, `rgba(255,226,163,${glow})`);
      if (o > 0.02) open = { p, u, o, i };
    }
  if (open) {
    const { p, u, o, i } = open,
      R = u * (0.05 + 0.27 * o);
    S.peepNow = o;
    g.save();
    g.globalAlpha = Math.min(1, o * 1.5);
    g.beginPath();
    g.arc(p[0], p[1], R, 0, 7);
    g.clip();
    disc(p, R, DARK);
    clockFace(p[0], p[1], R * 0.9, S.G.hours[i], null, true);
    g.restore();
    g.beginPath();
    g.arc(p[0], p[1], R, 0, 7);
    g.strokeStyle = '#d08416';
    g.lineWidth = 5;
    g.stroke();
  }
}
export const RR = [0.1, 0.165, 0.23];
export function drawRings() {
  const x = S.W / 2,
    y = S.H / 2 - S.cyOff,
    R = S.F * 0.318;
  disc([x, y], R, '#3b978d');
  g.strokeStyle = '#d08416';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(x, y, R, 0, 7);
  g.stroke();
  for (let i = 1; i <= 12; i++) {
    const a = i * 30 * rad;
    word(i, x + Math.sin(a) * S.F * 0.288, y - Math.cos(a) * S.F * 0.288, S.F * 0.036, '#fff0d6');
  }
  [2, 1, 0].forEach((k) => {
    const q = S.F * RR[k];
    disc([x, y], q + S.F * 0.031, ['#ff9a7d', '#b8dcd2', '#ffd98a'][k]);
    g.strokeStyle = DARK;
    g.lineWidth = 2;
    g.stroke();
    const a = S.G.ring[k] * 30 * rad,
      p = [x + Math.sin(a) * q, y - Math.cos(a) * q];
    disc(p, S.F * 0.028, DARK);
    strokes(MARKS[k], p, S.F * 0.019, '#fff0d6', 2.2);
  });
  disc([x, y], S.F * 0.066, '#d08416');
  disc([x, y], S.F * 0.026, DARK);
}
export function drawLamps(t) {
  line([0, 0, FL], [0, 0, 0.6], '#d08416', 5);
  const lit = S.G.path.slice(S.G.path.length - S.G.flips);
  for (const { i, p } of deep(6, lampP)) {
    const b = lampP(i);
    line([0, 0, b[2] + 0.2], [b[0], b[1], b[2] + 0.2], '#d08416', 2.5);
    line([b[0], b[1], b[2] + 0.2], [b[0], b[1], b[2] + 0.1], '#d08416', 2);
    const u = (S.F / p[2]) * 0.115,
      on = lit.includes(i);
    if (on) disc(p, u * 1.7, 'rgba(255,120,60,.4)');
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k * 60 + 30) * rad;
      g.lineTo(p[0] + Math.cos(a) * u * 1.08, p[1] + Math.sin(a) * u * 1.08);
    }
    g.closePath();
    g.fillStyle = on ? '#fff0c8' : '#4fb3a6';
    g.fill();
    g.strokeStyle = '#d08416';
    g.lineWidth = 3;
    g.stroke();
    strokes(SIGN[S.G.lamps[i]], p, u * 0.55, on ? DARK : '#fff0d6', Math.max(2, u * 0.11));
  }
  if (S.flyT && can('s')) {
    const e = (t - S.flyT) / (S.easy ? 1250 : 950),
      n = Math.floor(e);
    if (e >= S.G.path.length + 1) S.flyT = 0;
    else {
      const at = (k) => (k < 0 || k >= S.G.path.length ? [0, 0, 0.75] : lampP(S.G.path[k])),
        f = e - n,
        m = Math.min(1, f / 0.55),
        q = m * m * (3 - 2 * m),
        w = mix(at(n - 1), at(n), q),
        p = proj(w);
      if (p) {
        const j = calm ? 0 : Math.sin(t / 60) * 3;
        {
          const x = p[0] + j,
            y = p[1] - j;
          disc([x, y], 27, 'rgba(255,150,30,.3)');
          disc([x - 9, y - 10], 7, '#ffffffdd');
          disc([x + 9, y - 10], 7, '#ffffffdd');
          disc([x, y], 13, DARK);
          disc([x, y], 11, '#fff07a');
          disc([x - 4, y - 2], 1.8, DARK);
          disc([x + 4, y - 2], 1.8, DARK);
          g.beginPath();
          g.arc(x, y + 1, 4.5, 0.3, 2.84);
          g.strokeStyle = DARK;
          g.lineWidth = 1.8;
          g.stroke();
        }
      }
    }
  }
}
export function drawTwo(t) {
  if (S.stage === 11) drawBells(t);
  if (S.stage === 12) drawBox();
  if (S.stage === 13) drawRings();
  if (S.stage === 14) drawLamps(t);
  if (S.stage === 15) {
    const x = S.W / 2,
      y = S.H / 2 - S.cyOff,
      R = S.F * 0.25;
    clockFace(x, y, R, S.G.hand[0] + S.opened * 12, S.G.hand[1] + S.opened * 36, true);
    if (S.opened)
      for (let k = 0; k < 3; k++) {
        g.beginPath();
        g.arc(x, y, R * (1.1 + k * 0.1 * S.opened), 0, 7);
        g.strokeStyle = `rgba(255,217,138,${0.8 - k * 0.2})`;
        g.lineWidth = 4;
        g.stroke();
      }
  }
}
