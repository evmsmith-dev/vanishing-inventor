// Where the player is looking, from the phone’s sensors or from swiping, and how 3D points land on screen.
import { S } from './state.js';
import { rad, norm, mix, cross, axes, D, dot } from './puzzles.js';
import { cv } from './dom.js';

export function onOrient(e) {
  if (e.alpha == null || e.beta == null) return;
  const A = e.alpha * rad,
    B = e.beta * rad,
    G = e.gamma * rad,
    cA = Math.cos(A),
    sA = Math.sin(A),
    cB = Math.cos(B),
    sB = Math.sin(B),
    cG = Math.cos(G),
    sG = Math.sin(G);
  const x = [cA * cG - sA * sB * sG, sA * cG + cA * sB * sG, -cB * sG],
    y = [-sA * cB, cA * cB, sB],
    z = [cA * sG + sA * sB * cG, sA * sG - cA * sB * cG, cB * cG];
  const o = (screen.orientation?.angle || 0) * rad,
    c = Math.cos(o),
    s = Math.sin(o);
  S.raw = { b: z, r: x.map((v, i) => c * v - s * y[i]), u: x.map((v, i) => s * v + c * y[i]) };
}
export function updatePose() {
  if (S.mode === 'gyro' && S.raw) {
    if (S.yaw0 === null) {
      if (Math.abs(S.raw.b[2]) > 0.85) return;
      S.yaw0 = Math.atan2(S.raw.b[1], S.raw.b[0]);
    }
    const c = Math.cos(-S.yaw0),
      s = Math.sin(-S.yaw0),
      turn = (v) => [c * v[0] - s * v[1], s * v[0] + c * v[1], v[2]];
    const b = norm(mix(S.pose.b, turn(S.raw.b), 0.3)),
      u0 = mix(S.pose.u, turn(S.raw.u), 0.3),
      r = norm(cross(u0, b));
    S.pose = { b, r, u: cross(b, r) };
  } else S.pose = axes(S.az, S.el);
}
export function size() {
  S.dpr = Math.min(devicePixelRatio || 1, 2);
  S.W = innerWidth;
  S.H = innerHeight;
  cv.width = S.W * S.dpr;
  cv.height = S.H * S.dpr;
  S.F = 1.5 * Math.min(S.W, S.H);
}
addEventListener('resize', size);
size();
export function proj(p) {
  const v = p.map((a, i) => a - S.pose.b[i] * D),
    z = -dot(v, S.pose.b);
  return z < 0.12
    ? null
    : [S.W / 2 + (S.F * dot(v, S.pose.r)) / z, S.H / 2 - S.cyOff - (S.F * dot(v, S.pose.u)) / z, z];
}
