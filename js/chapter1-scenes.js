// Chapter 1 objects: shards, planets and safe, switch machine, portal.
import { g, calm } from './dom.js';
import { S } from './state.js';
import { proj } from './camera.js';
import { poly, FL, strokes, disc, line, faceP, facing, box, badge, HAZE, DARK } from './paint.js';
import { sees, can } from './partner.js';
import { D, SIGN } from './puzzles.js';

const PINK = ['#e0245e', '#c23a6b', '#8f1d45'];
export const drawShards = (t) => drawCloud(S, t);
// One cloud of shards, which only reads from its secret spot
export function drawCloud({ secret, shards, fuse, near }, t, [bright, plain, edge] = PINK) {
  const E = secret.b.map((v) => v * D),
    list = shards
      .filter((sh) => sees(sh.g))
      .map((sh) => {
        const s = sh.s + (1 - sh.s) * fuse,
          bob = calm ? 0 : Math.sin(t / 900 + sh.ph) * 0.008 * (1 - near) * (1 - fuse);
        const w = sh.pts.map(([x, y]) =>
          E.map((e, i) => e + s * (secret.r[i] * x + secret.u[i] * y - e) + (i === 2 ? bob : 0)),
        );
        return { w, z: proj(w[0])?.[2] || 0 };
      })
      .sort((a, b) => b.z - a.z);
  g.lineJoin = 'round';
  for (const { w } of list) {
    poly(w, null, `rgba(255,255,255,${0.55 + 0.4 * near})`, 9);
    poly(w, near > 0.7 || fuse ? bright : plain, edge, 1);
  }
}
export function drawOrrery(t) {
  box(0.24, FL, FL + 0.42, ['#ee7f66', '#dc6650'], '#f7a583');
  for (let i = 0; i < 4; i++)
    if (facing(i, 0.24)) {
      const p = proj(faceP(i, 0.24, 0, FL + 0.21));
      disc(p, (S.F * 0.09) / p[2], '#d08416');
      disc(p, (S.F * 0.055) / p[2], '#35101a');
    }
  line([0, 0, FL + 0.42], [0, 0, 0.6], '#d08416', 5);
  const items = [];
  S.G.orrery.forEach((p, n) => {
    const c = [Math.cos(p.a) * p.r, Math.sin(p.a) * p.r, p.h];
    line([0, 0, p.h], c, '#d08416', 2.5);
    items.push({ p: proj(c), n: p.n });
    const m = items[items.length - 1];
    if (can('s') && m.p) ((m.moons = p.moons), (m.spin = calm ? 0 : (t / 5000) * (n % 2 ? 1 : -1)));
  });
  // each planet's moons ride a ring that always faces the player, so none can hide
  for (const { p, n, moons, spin } of items.filter((i) => i.p).sort((a, b) => b.p[2] - a.p[2])) {
    const u = S.F / p[2],
      r = u * 0.085;
    disc(p, r + 2, '#4a2433');
    disc(p, r, '#f7b733');
    strokes(SIGN[n], p, r * 0.62, '#35101a', Math.max(2, r * 0.13));
    if (moons) {
      g.beginPath();
      g.arc(p[0], p[1], u * 0.128, 0, 7);
      g.strokeStyle = '#4a243399';
      g.lineWidth = 1.5;
      g.stroke();
      for (let i = 0; i < moons; i++) {
        const a = spin + (i / moons) * Math.PI * 2,
          q = [p[0] + Math.cos(a) * u * 0.128, p[1] + Math.sin(a) * u * 0.128];
        disc(q, u * 0.024 + 1.5, '#210910');
        disc(q, u * 0.024, '#fffaf0');
      }
    }
  }
}
export const swP = (w) => faceP(w.side, 0.21, 0, -0.25);
export function drawMachine() {
  const th = S.G.wires.map((w) => {
    const x = Math.cos(w.a) * 0.5,
      y = Math.sin(w.a) * 0.5;
    return { w, a: [x, y, w.top], b: [x, y, w.top - w.len] };
  });
  const show = (back) => {
    if (S.lens)
      for (const o of th) {
        const p = proj(o.b);
        if (!p || p[2] > D !== back) continue;
        line(o.a, o.b, o.w.c, 4);
        const q = proj(o.a);
        disc(q, 5, o.w.c);
        badge(p, (S.F * 0.05) / p[2], o.w);
      }
  };
  show(true);
  box(0.21, FL, -0.02, ['#ef8a6b', '#dd7355'], '#ffbf9d');
  for (const w of S.G.wires)
    if (facing(w.side, 0.21)) {
      const s = w.side;
      poly(
        [
          faceP(s, 0.21, -0.13, -0.5),
          faceP(s, 0.21, 0.13, -0.5),
          faceP(s, 0.21, 0.13, -0.08),
          faceP(s, 0.21, -0.13, -0.08),
        ],
        '#210910',
        w.on ? '#fffaf0' : '#d08416',
        w.on ? 4 : 1.5,
      );
      const p = proj(faceP(s, 0.21, 0, -0.17)),
        z = w.on ? -0.3 : -0.42;
      badge(p, (S.F * 0.045) / p[2], w);
      line(faceP(s, 0.21, 0, -0.36), faceP(s, 0.29, 0, z + 0.0), w.on ? '#fffaf0' : '#e5c9b0', 7);
      const k = proj(faceP(s, 0.29, 0, z));
      if (k) disc(k, (S.F * 0.03) / k[2], w.on ? '#fffaf0' : '#ff7657');
    }
  show(false);
}
export function drawPortal(t) {
  const cx = S.W / 2,
    cy = S.H / 2 - S.cyOff,
    R = S.F * 0.27;
  if (S.opened) {
    const q = g.createRadialGradient(cx, cy, 0, cx, cy, R);
    q.addColorStop(0, '#fffaf0');
    q.addColorStop(0.5, '#ffd98a');
    q.addColorStop(1, '#ff7657');
    g.globalAlpha = S.opened;
    disc([cx, cy], R * S.opened, q);
    // the inventor, waving hello
    const s = R * S.opened,
      hair = '#6b3a2a',
      skin = '#f4bd95';
    g.lineCap = 'round';
    g.fillStyle = '#e0506a';
    g.beginPath();
    g.moveTo(cx - s * 0.12, cy - s * 0.24);
    g.lineTo(cx + s * 0.12, cy - s * 0.24);
    g.lineTo(cx + s * 0.38, cy + s * 0.7);
    g.quadraticCurveTo(cx, cy + s * 0.8, cx - s * 0.38, cy + s * 0.7);
    g.fill();
    g.strokeStyle = '#e0506a';
    g.lineWidth = s * 0.09;
    g.beginPath();
    g.moveTo(cx + s * 0.09, cy - s * 0.17);
    g.lineTo(cx + s * 0.36, cy - s * 0.36);
    g.moveTo(cx - s * 0.09, cy - s * 0.17);
    g.lineTo(cx - s * 0.28, cy + s * 0.08);
    g.stroke();
    disc([cx + s * 0.4, cy - s * 0.41], s * 0.06, skin);
    disc([cx - s * 0.3, cy + s * 0.12], s * 0.06, skin);
    disc([cx, cy - s * 0.68], s * 0.1, hair);
    disc([cx, cy - s * 0.46], s * 0.2, hair);
    disc([cx, cy - s * 0.42], s * 0.165, skin);
    disc([cx - s * 0.06, cy - s * 0.44], s * 0.02, DARK);
    disc([cx + s * 0.06, cy - s * 0.44], s * 0.02, DARK);
    disc([cx - s * 0.1, cy - s * 0.38], s * 0.028, '#f0907f');
    disc([cx + s * 0.1, cy - s * 0.38], s * 0.028, '#f0907f');
    g.beginPath();
    g.arc(cx, cy - s * 0.4, s * 0.06, 0.25, 2.9);
    g.strokeStyle = DARK;
    g.lineWidth = s * 0.02;
    g.stroke();
    g.globalAlpha = 1;
  }
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    g.arc(cx, cy, R * (1 + k * 0.09), 0, 7);
    g.strokeStyle = k ? HAZE + (0.6 - k * 0.2) + ')' : '#d08416';
    g.lineWidth = k ? 4 : 8;
    g.stroke();
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + (calm ? 0 : t / 1500),
      r = R * (1.02 + 0.07 * Math.sin(i * 2.4 + t / 600));
    disc([cx + Math.cos(a) * r, cy + Math.sin(a) * r], 3, '#ffe2a3');
  }
}
