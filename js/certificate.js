// A certificate for finishing every chapter. It's drawn on the device, and the name is never saved or sent.
import { $ } from './dom.js';
import { LAST, S } from './state.js';
import { rad } from './puzzles.js';

const W = 1400,
  H = 1000;
export const allDone = () => Array.from({ length: LAST }, (_, i) => S.done[i + 1]).every(Boolean);
export function drawCertificate(canvas, name) {
  const c = canvas.getContext('2d');
  canvas.width = W;
  canvas.height = H;
  const put = (t, y, font, color, max = W - 260) => {
    c.font = font;
    c.fillStyle = color;
    c.textAlign = 'center';
    c.fillText(t, W / 2, y, max);
  };
  c.fillStyle = '#a9dcee';
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff8ea';
  c.beginPath();
  c.roundRect(40, 40, W - 80, H - 80, 44);
  c.fill();
  c.strokeStyle = '#d08416';
  c.lineWidth = 10;
  c.stroke();
  const colors = ['#ec5a5f', '#f59342', '#ffd04a', '#4db67a', '#4b8fe0'];
  for (let i = 0; i < 46; i++) {
    const side = i % 2 ? W - 75 - ((i * 37) % 70) : 75 + ((i * 53) % 70);
    c.save();
    c.translate(side, 90 + i * 18);
    c.rotate(i);
    c.fillStyle = colors[i % 5];
    c.fillRect(-9, -5, 18, 10);
    c.restore();
  }
  put('The Vanishing Inventor', 165, '60px Limelight, serif', '#4a2433');
  put('This is to say that', 250, "600 34px 'Josefin Sans', sans-serif", '#75495a');
  put(name || 'A Brilliant Inventor', 365, '96px Limelight, serif', '#d12f5b');
  put(
    'solved all five chapters, woke up every clock and garden,',
    455,
    "600 36px 'Josefin Sans', sans-serif",
    '#4a2433',
  );
  put('and is now an official', 505, "600 36px 'Josefin Sans', sans-serif", '#4a2433');
  put('Junior Inventor', 600, '72px Limelight, serif', '#4a2433');
  // a gold medal
  c.beginPath();
  for (let i = 0; i < 48; i++) {
    const r = i % 2 ? 92 : 104,
      a = i * 7.5 * rad;
    c.lineTo(W / 2 + Math.cos(a) * r, 765 + Math.sin(a) * r);
  }
  c.closePath();
  c.fillStyle = '#f5b041';
  c.fill();
  c.strokeStyle = '#d08416';
  c.lineWidth = 6;
  c.stroke();
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 26 : 60,
      a = (i * 36 - 90) * rad;
    c.lineTo(W / 2 + Math.cos(a) * r, 765 + Math.sin(a) * r);
  }
  c.closePath();
  c.fillStyle = '#fff8ea';
  c.fill();
  put(
    new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }),
    920,
    "600 30px 'Josefin Sans', sans-serif",
    '#75495a',
  );
}
const show = () => drawCertificate($('paper'), $('kid').value.trim());
let from = null;
for (const id of ['cert', 'certMenu'])
  $(id).onclick = async () => {
    from = $(id).closest('section');
    from.hidden = true;
    $('award').hidden = false;
    await document.fonts.ready;
    show();
  };
$('kid').oninput = show;
$('keep').onclick = () =>
  $('paper').toBlob((blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'junior-inventor.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  });
$('awardX').onclick = () => {
  $('award').hidden = true;
  $('kid').value = ''; // forget the name right away
  if (from) from.hidden = false;
};
