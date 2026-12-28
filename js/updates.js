// Offline play and updates. A new version installs in the background and waits. The start screen
// offers it, and the page reloads only after the player taps Update, so no game is interrupted.
import { $ } from './dom.js';

const MINUTE = 60_000;
let waiting = null,
  asked = false;

export async function startUpdates() {
  if (!('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (asked) location.reload();
    });
    const offerUpdate = (worker) => {
      waiting = worker;
      $('update').hidden = false;
    };
    if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(worker);
      });
    });
    // Installed games usually come back from the background instead of opening fresh, so check then too
    let last = Date.now();
    const check = () => {
      if (document.hidden || Date.now() - last < MINUTE) return;
      last = Date.now();
      reg.update().catch(() => {}); // offline: try again next time
    };
    document.addEventListener('visibilitychange', check);
    setInterval(check, 60 * MINUTE);
  } catch {
    // No offline play here. The game still works online.
  }
}
$('update').onclick = () => {
  asked = true;
  $('update').textContent = 'Updating…';
  waiting?.postMessage({ type: 'SKIP_WAITING' });
};
