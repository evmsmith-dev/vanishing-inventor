// Two players. 'k' is the Keeper, with the journal. 's' is the Seer, with the lens.
import { S, LIMIT } from './state.js';
import { tone, oops, strike } from './sound.js';
import { refresh, say, setStage, begin, finish } from './game.js';
import { chapter, level, wait } from './menu.js';
import { dec } from './puzzles.js';
import { $ } from './dom.js';

export const can = (r) => !S.duo || S.alone || S.net?.role === r,
  sees = (g) => S.stage !== 1 || !S.duo || S.alone || (S.net.role === 'k') === (g === 1);
export const together = () => S.duo && !S.alone,
  other = (r) => (r === 'k' ? 's' : 'k');
export function share(up) {
  if (!S.net?.room) return;
  if (up) S.net.ver++;
  S.net.room
    .presence({
      vg: {
        ch: S.ch,
        easy: S.easy,
        seed: S.net.seed,
        role: S.net.role,
        round: S.net.round,
        stage: S.stage,
        ver: S.net.ver,
        flips: S.G?.flips || 0,
        left: Math.round(S.left),
        aligned: !!S.net.aligned,
        won: !!S.net.won,
        on: S.net.on,
      },
    })
    .catch(() => {});
}
export const valid = (v) =>
  v &&
  typeof v === 'object' &&
  ['seed', 'round', 'stage', 'ver', 'flips', 'left'].every((k) => Number.isFinite(v[k])) &&
  (v.role === 'k' || v.role === 's') &&
  (v.ch === 1 || v.ch === 2) &&
  v.stage >= 0 &&
  v.stage <= 15 &&
  Number.isInteger(v.flips) &&
  v.flips >= 0 &&
  v.flips < 1728 &&
  v.left <= LIMIT;
export const others = (room) =>
  room
    .peers()
    .filter((p) => !p.sameTab && valid(p.presence?.vg))
    .map((p) => p.presence.vg);
export function heard() {
  const v = others(S.net.room).find(
    (v) => (v.seed === S.net.seed && v.role !== S.net.role) || (v.seed === S.net.seed && v.round > S.net.round),
  );
  if (!v) {
    if (S.mate && !S.goneT)
      S.goneT = setTimeout(() => {
        S.goneT = 0;
        S.mate = null;
        if (S.phase !== 'play') return;
        S.alone = true;
        refresh();
        say('Your partner had to go. You now have every tool, so keep going.');
      }, 6000);
    return;
  }
  clearTimeout(S.goneT);
  S.goneT = 0;
  S.mate = v;
  if (S.alone) {
    S.alone = false;
    refresh();
    say('Your partner is back. You each have your own tools again.');
    share();
  }
  if (!S.net.on) {
    S.net.on = true;
    begin(true);
  }
  if (v.round > S.net.round && v.round - S.net.round < 99) {
    if ((v.round - S.net.round) % 2) S.net.role = other(S.net.role);
    S.net.round = v.round;
    chapter(v.ch);
    level(v.easy);
    begin(true);
  }
  if (v.round !== S.net.round || S.phase !== 'play') return;
  if (v.stage > S.stage || (v.stage === S.stage && v.ver > S.net.ver)) {
    for (const n of [2, 3, 5, 6, 12, 13, 14, 15, 22, 23, 24, 25, 32, 33, 34, 35, 42, 43, 44, 45])
      if (n > S.stage && n <= v.stage) setStage(n);
    if (v.stage === S.stage && v.flips !== S.G.flips) {
      const up = v.flips > S.G.flips;
      S.G.flips = v.flips;
      if (S.stage === 4) S.G.wires.forEach((w) => (w.on = S.G.order.indexOf(w.i) < S.G.flips));
      if (S.stage === 13) {
        S.G.ring = dec(S.G.flips);
        tone(440, 0, 0.1, 0.06);
      } else if (S.stage === 11 && up) strike(S.G.tune[S.G.flips - 1]);
      else up ? tone(330 * 1.2 ** S.G.flips, 0, 0.4) : oops();
      if (!up && S.stage !== 13)
        say(
          {
            4: 'Oops! The switches pop back up. Try again.',
            11: 'Oops, not quite. Start the tune again.',
            14: 'Oops! The lanterns reset.',
          }[S.stage] || '',
          3500,
        );
    }
    S.net.ver = v.ver;
    S.left = v.left;
    if (v.won) {
      S.net.won = true;
      finish();
      share();
    }
  }
}
export const roomReady = Promise.resolve()
  .then(() => null)
  .catch(() => null);
export const lobbySay = (m) => ($('lobbyText').textContent = m);
export async function enter(code, hosting) {
  if (S.connecting) return;
  S.connecting = true;
  lobbySay('Connecting…');
  const cancelled = () => $('lobby').hidden;
  try {
    const api = await Promise.race([roomReady, wait(15000).then(() => null)]);
    if (!api) {
      lobbySay('Two-player isn’t available here yet. Solo still works.');
      return;
    }
    const room = await api.join('inventor-' + code.toLowerCase());
    if (cancelled()) {
      room.leave().catch(() => {});
      return;
    }
    if (hosting) {
      S.net = { room, seed: (Math.random() * 1e9) | 0, role: 'k', round: 0, ver: 0, on: false };
      $('mine').textContent = code;
      $('mine').hidden = false;
      $('host').hidden = $('join').hidden = true;
      lobbySay('Invite your partner from this page’s Share menu. They choose Two players and enter this code:');
    } else {
      let v = [];
      for (let i = 0; i < 30 && !v.length && !cancelled(); i++) {
        await wait(250);
        v = others(room);
      }
      if (cancelled() || !v.length || v.length > 1) {
        room.leave().catch(() => {});
        if (!cancelled())
          lobbySay(
            v.length
              ? 'That game already has two players.'
              : 'No game found with that code. Check it with your partner.',
          );
        return;
      }
      S.net = { room, seed: v[0].seed, role: other(v[0].role), round: v[0].round, ver: -1, on: false };
      chapter(v[0].ch);
      level(v[0].easy);
    }
    S.alone = false;
    S.mate = null;
    share();
    const mine = S.net;
    room.onPeers(
      () => {
        if (S.net === mine) heard();
      },
      () => {
        if (S.net === mine && S.phase === 'play') {
          S.alone = true;
          refresh();
          say('The connection was lost. You now hold every tool.');
        }
      },
    );
  } catch {
    lobbySay('Couldn’t connect. Try again in a moment.');
  } finally {
    S.connecting = false;
  }
}
$('host').onclick = () =>
  enter(Array.from({ length: 4 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ'[(Math.random() * 23) | 0]).join(''), true);
$('join').onsubmit = (e) => {
  e.preventDefault();
  const c = $('joinCode').value.trim();
  /^[a-z]{4}$/i.test(c) ? enter(c, false) : lobbySay('The code is four letters.');
};
$('lobbyX').onclick = () => {
  S.net?.room.leave().catch(() => {});
  S.net = null;
  $('lobby').hidden = true;
  $('start').hidden = false;
  $('mine').hidden = true;
  $('host').hidden = $('join').hidden = false;
  lobbySay('One of you starts a game. The other types in its code.');
};
