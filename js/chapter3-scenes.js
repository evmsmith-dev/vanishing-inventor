// Chapter 3 objects: footprints, the two-sided door number, the party, two doors and the crooked clock.
import { g, calm } from './dom.js';
import { S } from './state.js';
import { dot, rad, STONES, FRIENDS, clockSpot } from './puzzles.js';
import { proj } from './camera.js';
import { DARK, FL, clockFace, disc, line, poly, word } from './paint.js';
import { drawCloud } from './chapter1-scenes.js';

const GOLD = '#d08416',
  BODY = { 7: '#ef6f6c', 4: '#3fa99b', 2: '#eda41f', 1: '#7f7bd6', 9: '#d978a8' },
  HAT = { coral: '#ff7657', gold: '#ffd257', mint: '#8ff0d8' },
  RUG = -0.3;
const potAt = (i, r = 0.74) => [Math.cos((i * Math.PI) / 3) * r, Math.sin((i * Math.PI) / 3) * r, RUG];
export const DOORS = ['balloon', 'garden'];
export const doorOf = () => (S.G.flips >= 2000 ? 'garden' : S.G.flips >= 1000 ? 'balloon' : null);

function rounded(x, y, w, h, r, fill, stroke, lw = 3) {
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
// A number friend: u is its height
export function pal(n, x, y, u, t = 0, hat) {
  const hop = calm ? 0 : Math.abs(Math.sin(t / 420 + n)) * u * 0.05;
  y -= hop;
  g.strokeStyle = DARK;
  g.lineWidth = u * 0.06;
  g.lineCap = 'round';
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(x + s * u * 0.16, y + u * 0.35);
    g.lineTo(x + s * u * 0.2, y + u * 0.52 + hop);
    g.stroke();
  }
  rounded(x, y, u * 0.72, u * 0.8, u * 0.22, BODY[n], DARK, u * 0.04);
  word(n, x, y + u * 0.1, u * 0.5, '#fffaf0');
  for (const s of [-1, 1]) {
    disc([x + s * u * 0.13, y - u * 0.36], u * 0.1, '#fffaf0');
    disc([x + s * u * 0.13 + u * 0.015, y - u * 0.35], u * 0.045, DARK);
  }
  if (hat) {
    g.beginPath();
    g.moveTo(x - u * 0.2, y - u * 0.44);
    g.lineTo(x + u * 0.02, y - u * 0.82);
    g.lineTo(x + u * 0.2, y - u * 0.44);
    g.closePath();
    g.fillStyle = HAT[hat];
    g.fill();
    g.strokeStyle = DARK;
    g.lineWidth = u * 0.03;
    g.stroke();
    disc([x + u * 0.02, y - u * 0.82], u * 0.06, '#fffaf0');
  }
}
export function duck(x, y, u) {
  disc([x, y], u, '#ffd84a');
  disc([x + u * 0.75, y - u * 0.85], u * 0.62, '#ffd84a');
  g.beginPath();
  g.moveTo(x + u * 1.25, y - u);
  g.lineTo(x + u * 1.85, y - u * 0.75);
  g.lineTo(x + u * 1.25, y - u * 0.6);
  g.fillStyle = '#f07f2f';
  g.fill();
  disc([x + u * 0.85, y - u], u * 0.12, DARK);
  g.beginPath();
  g.ellipse(x - u * 0.2, y, u * 0.5, u * 0.3, 0.3, 0, 7);
  g.fillStyle = '#f2bd23';
  g.fill();
}

// ---- What can be tapped right now ----
export function targets() {
  const x = S.W / 2,
    y = S.H / 2 - S.cyOff,
    F = S.F,
    list = [];
  if (S.stage === 21)
    S.G.pots.forEach((_, i) => {
      const p = proj(potAt(i));
      if (p) list.push({ id: i, x: p[0], y: p[1] - (F * 0.08) / p[2], r: Math.max(34, (F * 0.17) / p[2]) });
    });
  if (S.stage === 23) for (let i = 0; i < 5; i++) list.push({ id: i, x: x + (i - 2) * F * 0.125, y, r: F * 0.075 });
  if (S.stage === 24 && !doorOf())
    DOORS.forEach((id, i) => list.push({ id, x: x + (i - 0.5) * F * 0.32, y, r: F * 0.17 }));
  if (S.stage === 24 && doorOf() === 'balloon')
    STONES.forEach((_, i) => list.push({ id: i, x: x + (i - 2) * F * 0.122, y: y + F * 0.26, r: F * 0.062 }));
  if (S.stage === 24 && doorOf() === 'garden')
    S.G.tiles.forEach((_, i) =>
      list.push({ id: i, x: x + ((i % 3) - 1) * F * 0.185, y: y + (((i / 3) | 0) - 1.5) * F * 0.15, r: F * 0.075 }),
    );
  if (S.stage === 25)
    for (let i = 0; i < 12; i++)
      list.push({
        id: i,
        x: x + Math.sin(i * 30 * rad) * F * 0.225,
        y: y - Math.cos(i * 30 * rad) * F * 0.225,
        r: F * 0.058,
      });
  return list;
}
// Three small friends hide in each of the later chapters, one per lock
const FIRST = { 4: 31, 5: 41 };
export const critters = () => ({ 4: S.G.frogs, 5: S.G.bugs })[S.ch] || S.G.ducks;
export const critterNo = () => S.stage - (FIRST[S.ch] || 21);
export function critter() {
  const d = critters()[critterNo()];
  if (S.phase !== 'play' || !d || d.found) return null;
  const at = [Math.cos(d.a) * 0.95, Math.sin(d.a) * 0.95, d.z];
  if (dot(at, S.pose.b) < 0.35) return null; // only shows from its own side of the room
  const p = proj(at);
  return p && { x: p[0], y: p[1], r: 34, u: (S.F * 0.035) / p[2] };
}

// ---- 1. Footprints ----
function print(shoe, r, a, back) {
  const c = [Math.cos(a) * r, Math.sin(a) * r],
    f = back ? -1 : 1,
    out = [Math.cos(a) * f, Math.sin(a) * f],
    side = [-out[1], out[0]],
    at = (o, s) => [c[0] + out[0] * o + side[0] * s, c[1] + out[1] * o + side[1] * s, RUG + 0.004];
  const shape = {
    triangle: [
      [0.035, 0],
      [-0.03, 0.04],
      [-0.03, -0.04],
    ],
    square: [
      [0.03, 0.033],
      [0.03, -0.033],
      [-0.03, -0.033],
      [-0.03, 0.033],
    ],
    round: Array.from({ length: 12 }, (_, i) => [Math.cos(i * 30 * rad) * 0.036, Math.sin(i * 30 * rad) * 0.036]),
    duck: [
      [-0.035, 0],
      [0.03, 0.045],
      [0.018, 0.015],
      [0.045, 0],
      [0.018, -0.015],
      [0.03, -0.045],
    ],
  }[shoe];
  poly(
    shape.map(([o, s]) => at(o, s)),
    shoe === 'duck' ? '#e0893a' : '#7a3f63',
  );
  if (shoe !== 'duck')
    for (const s of [-0.024, 0, 0.024]) {
      const p = proj(at(0.058, s));
      if (p) disc(p, (S.F * 0.0095) / p[2], '#7a3f63');
    }
}
function drawTrails(t) {
  const circle = (r, z) =>
    Array.from({ length: 40 }, (_, i) => [Math.cos(i * 9 * rad) * r, Math.sin(i * 9 * rad) * r, z]);
  line([0, 0, FL], [0, 0, RUG], GOLD, 8);
  poly(circle(0.92, RUG - 0.02), '#e2a15f', '#a9652c', 3);
  poly(circle(0.9, RUG), '#fff3dc', GOLD, 3);
  S.G.pots.forEach((p, i) => {
    for (let k = 0; k < 5; k++) {
      const a = (i * Math.PI) / 3 + (k % 2 ? 0.09 : -0.09) * (0.35 / (0.18 + k * 0.095));
      print(p.shoe, 0.18 + k * 0.095, a, p.back);
    }
  });
  const order = S.G.pots.map((p, i) => ({ p, i, q: proj(potAt(i)) })).filter((o) => o.q);
  for (const { p, i, q } of order.sort((a, b) => b.q[2] - a.q[2])) {
    const u = (S.F * 0.17) / q[2],
      found = p.who && S.G.flips & (1 << FRIENDS.indexOf(p.who)),
      open = found || S.G.peeked?.includes(i);
    if (found) pal(p.who, q[0], q[1] - u * 0.95, u * 0.95, t, S.G.hats[p.who]);
    else if (open) duck(q[0] - u * 0.1, q[1] - u * 0.75, u * 0.24);
    g.beginPath();
    g.moveTo(q[0] - u * 0.42, q[1] - u * 0.62);
    g.lineTo(q[0] + u * 0.42, q[1] - u * 0.62);
    g.lineTo(q[0] + u * 0.3, q[1]);
    g.lineTo(q[0] - u * 0.3, q[1]);
    g.closePath();
    g.fillStyle = '#d96d4b';
    g.fill();
    g.strokeStyle = DARK;
    g.lineWidth = 2;
    g.stroke();
    rounded(q[0], q[1] - u * 0.62, u * 0.98, u * 0.17, u * 0.06, '#ee8a66', DARK, 2);
    if (!open) disc([q[0], q[1] - u * 0.76], u * 0.08, GOLD);
  }
}
// ---- 3. The party ----
function drawParty(t) {
  const F = S.F,
    y = S.H / 2 - S.cyOff;
  g.strokeStyle = '#7f7bd6';
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i <= 10; i++) {
    const x = S.W / 2 + (i - 5) * F * 0.064,
      fy = y - F * 0.21 + Math.sin((i / 10) * Math.PI) * F * 0.05;
    g[i ? 'lineTo' : 'moveTo'](x, fy);
  }
  g.stroke();
  for (let i = 0; i < 10; i++) {
    const x = S.W / 2 + (i - 4.5) * F * 0.064,
      fy = y - F * 0.21 + Math.sin(((i + 0.5) / 10) * Math.PI) * F * 0.05;
    g.beginPath();
    g.moveTo(x - F * 0.02, fy);
    g.lineTo(x + F * 0.02, fy);
    g.lineTo(x, fy + F * 0.042);
    g.fillStyle = Object.values(BODY)[i % 5];
    g.fill();
  }
  targets().forEach(({ id, x }) => {
    const on = S.G.pick === id;
    rounded(x, y - F * 0.005, F * 0.105, F * 0.2, F * 0.03, on ? '#ffd257' : '#fffaf0', on ? DARK : GOLD, on ? 4 : 2.5);
    pal(S.G.sit[id], x, y, F * 0.105, on ? t : 0);
  });
  rounded(S.W / 2, y + F * 0.115, F * 0.64, F * 0.045, F * 0.015, '#d96d4b', DARK, 2);
  for (let i = 0; i < 5; i++) word(i + 1, S.W / 2 + (i - 2) * F * 0.125, y + F * 0.117, F * 0.03, '#fffaf0');
}
// ---- 4. Two doors ----
function drawDoors() {
  const F = S.F;
  for (const { id, x, y } of targets()) {
    const red = id === 'balloon';
    g.beginPath();
    g.roundRect(x - F * 0.13, y - F * 0.2, F * 0.26, F * 0.4, [F * 0.13, F * 0.13, 8, 8]);
    g.fillStyle = red ? '#ef7a63' : '#4fb3a6';
    g.fill();
    g.strokeStyle = GOLD;
    g.lineWidth = 6;
    g.stroke();
    disc([x + F * 0.09, y + F * 0.05], F * 0.014, '#ffd257');
    if (red) balloon(x, y - F * 0.05, F * 0.06, '#ffd257');
    else butterfly(x, y - F * 0.05, F * 0.055, '#fff0c8', 0);
  }
}
export function balloon(x, y, u, c) {
  g.strokeStyle = DARK;
  g.lineWidth = 1.5;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(x + s * u * 0.6, y + u * 0.6);
    g.lineTo(x + s * u * 0.28, y + u * 1.45);
    g.stroke();
  }
  disc([x, y], u, c);
  g.beginPath();
  g.ellipse(x, y, u * 0.42, u, 0, 0, 7);
  g.fillStyle = '#ffffff66';
  g.fill();
  rounded(x, y + u * 1.6, u * 0.66, u * 0.4, u * 0.1, '#a9652c', DARK, 1.5);
}
function butterfly(x, y, u, c, t) {
  const w = calm ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(t / 160 + x));
  g.fillStyle = c;
  for (const s of [-1, 1])
    for (const [dy, r] of [
      [-0.35, 0.7],
      [0.4, 0.5],
    ]) {
      g.beginPath();
      g.ellipse(x + s * u * 0.6 * w, y + dy * u, u * r * w, u * r, 0, 0, 7);
      g.fill();
    }
  rounded(x, y, u * 0.2, u * 1.3, u * 0.1, DARK);
}
function drawScale() {
  const F = S.F,
    x = S.W / 2,
    y = S.H / 2 - S.cyOff - F * 0.14,
    on = STONES.filter((_, i) => (S.G.flips - 1000) & (1 << i)),
    sum = on.reduce((a, b) => a + b, 0),
    want = Math.max(-1, Math.min(1, (sum - S.G.weight) / 10)) * 0.32;
  S.G.tilt = (S.G.tilt ?? -0.32) + (want - (S.G.tilt ?? -0.32)) * (calm ? 1 : 0.12);
  const a = S.G.tilt,
    ends = [-1, 1].map((s) => [x + s * Math.cos(a) * F * 0.22, y + s * Math.sin(a) * F * 0.22]);
  rounded(x, y + F * 0.13, F * 0.03, F * 0.27, 4, GOLD, DARK, 2);
  rounded(x, y + F * 0.27, F * 0.2, F * 0.035, 8, GOLD, DARK, 2);
  g.strokeStyle = '#a9652c';
  g.lineWidth = 9;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(...ends[0]);
  g.lineTo(...ends[1]);
  g.stroke();
  disc([x, y], F * 0.02, '#ffd257');
  ends.forEach(([ex, ey], k) => {
    g.strokeStyle = DARK;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(ex - F * 0.085, ey + F * 0.15);
    g.lineTo(ex, ey);
    g.lineTo(ex + F * 0.085, ey + F * 0.15);
    g.stroke();
    rounded(ex, ey + F * 0.155, F * 0.2, F * 0.018, 6, '#7f7bd6', DARK, 2);
    if (!k) {
      rounded(ex, ey + F * 0.1, F * 0.12, F * 0.09, 8, '#d978a8', DARK, 2);
      rounded(ex, ey + F * 0.1, F * 0.022, F * 0.09, 0, '#ffd257');
      word('?', ex, ey + F * 0.1, F * 0.055, '#fffaf0');
    } else on.forEach((v, i) => stone(v, ex + ((i % 3) - 1) * F * 0.055, ey + F * (i > 2 ? 0.075 : 0.123), F * 0.027));
  });
  for (const { id, x: sx, y: sy } of targets()) {
    const used = (S.G.flips - 1000) & (1 << id);
    g.globalAlpha = used ? 0.35 : 1;
    stone(STONES[id], sx, sy, F * 0.05);
    g.globalAlpha = 1;
  }
}
function stone(v, x, y, u) {
  g.beginPath();
  g.ellipse(x, y, u, u * 0.88, 0, 0, 7);
  g.fillStyle = '#8fa3b8';
  g.fill();
  g.strokeStyle = DARK;
  g.lineWidth = 2;
  g.stroke();
  word(v, x, y + u * 0.05, u * 1.05, '#fffaf0');
}
function drawGarden(t) {
  const F = S.F,
    done = S.G.hops.slice(0, S.G.flips - 2000);
  for (const { id, x, y } of targets()) {
    const v = S.G.tiles[id],
      on = done.includes(v);
    g.beginPath();
    g.ellipse(x, y, F * 0.082, F * 0.062, 0, 0, 7);
    g.fillStyle = on ? '#ffd257' : '#cfe3d2';
    g.fill();
    g.strokeStyle = on ? DARK : '#5d8f7c';
    g.lineWidth = 3;
    g.stroke();
    word(v, x, y + 2, F * 0.055, DARK);
    if (v === done.at(-1)) butterfly(x + F * 0.05, y - F * 0.055, F * 0.026, '#ef6f6c', t);
  }
}
// ---- 5. The crooked clock ----
function drawClock(t) {
  const F = S.F,
    x = S.W / 2,
    y = S.H / 2 - S.cyOff,
    n = S.G.flips;
  disc([x, y], F * 0.3, '#fff0c8');
  g.strokeStyle = GOLD;
  g.lineWidth = 9;
  g.beginPath();
  g.arc(x, y, F * 0.3, 0, 7);
  g.stroke();
  for (const { id, x: px, y: py } of targets()) {
    const star = id === S.G.turn,
      who = FRIENDS.slice(0, n).find((f) => clockSpot(S.G, f) === id);
    if (who) pal(who, px, py, F * 0.1, t);
    else if (star) {
      disc([px, py], F * 0.045, '#e0245e');
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = (i % 2 ? 0.014 : 0.033) * F,
          a = (i * 36 - 90) * rad;
        g.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
      }
      g.closePath();
      g.fillStyle = '#fffaf0';
      g.fill();
    } else {
      disc([px, py], F * 0.032, '#e9cf95');
      disc([px, py], F * 0.012, DARK);
    }
  }
  if (S.G.backward) {
    g.strokeStyle = '#7f7bd6';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(x, y, F * 0.13, -0.6, -2.6, true);
    g.stroke();
    const a = -2.6,
      hx = x + Math.cos(a) * F * 0.13,
      hy = y + Math.sin(a) * F * 0.13;
    g.beginPath();
    g.moveTo(hx - F * 0.028, hy + F * 0.002);
    g.lineTo(hx - F * 0.006, hy + F * 0.036);
    g.lineTo(hx + F * 0.026, hy + F * 0.008);
    g.fillStyle = '#7f7bd6';
    g.fill();
  }
  if (n < 3) pal(FRIENDS[n], x, y + F * 0.01, F * 0.15, t);
}
function drawEnding(t) {
  const F = S.F,
    x = S.W / 2,
    y = S.H / 2 - S.cyOff,
    k = S.opened,
    now = new Date();
  for (let i = 0; i < 6; i++) {
    const px = x + Math.sin(i * 2.4 + 1) * S.W * 0.42,
      py = y + F * 0.3 - k * F * (0.35 + (i % 3) * 0.13) + (calm ? 0 : Math.sin(t / 700 + i) * 8);
    if (doorTaken() === 'balloon') balloon(px, py, F * 0.045, Object.values(BODY)[i % 5]);
    else butterfly(px, py, F * 0.032, Object.values(BODY)[i % 5], t);
  }
  clockFace(x, y - F * 0.02, F * 0.2, now.getHours() + now.getMinutes() / 60, now.getMinutes() / 5, true);
  FRIENDS.forEach((n, i) => pal(n, x + (i - 1) * F * 0.17, y + F * 0.23, F * 0.13 * k, t, S.G.hats[n]));
  S.G.ducks.filter((d) => d.found).forEach((_, i) => duck(x + (i - 1) * F * 0.17 + F * 0.075, y + F * 0.27, F * 0.02));
}
const doorTaken = () => S.G.took || 'balloon';

export function drawThree(t) {
  if (S.phase === 'end') return drawEnding(t);
  if (S.stage === 21) drawTrails(t);
  if (S.stage === 22) S.G.clouds.forEach((c, i) => drawCloud(c, t, i ? ['#128a7d', '#0d8074', '#0a5a52'] : undefined));
  if (S.stage === 23) drawParty(t);
  if (S.stage === 24) (doorOf() === 'balloon' ? drawScale : doorOf() ? drawGarden : drawDoors)(t);
  if (S.stage === 25) drawClock(t);
  const d = critter();
  if (d) duck(d.x, d.y, d.u);
}
