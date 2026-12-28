// Page elements the rest of the game shares.
import { SIGN } from './puzzles.js';

export const $ = (id) => document.getElementById(id),
  cv = $('view'),
  g = cv.getContext('2d'),
  video = $('cam');
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const svg = (n) =>
  `<svg class="sign" role="img" aria-label="${n}" viewBox="-1.2 -1.2 2.4 2.4">${SIGN[n].map((p) => `<polyline points="${p.map(([x, y]) => x.toFixed(2) + ',' + (-y).toFixed(2)).join(' ')}"/>`).join('')}</svg>`;
