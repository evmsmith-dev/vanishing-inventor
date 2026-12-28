// Keeps the game playable offline. Online, players always get the newest version.
const CACHE = 'inventor-v2';
const FILES = [
  './',
  'index.html',
  'style.css',
  'js/camera.js',
  'js/chapter1-scenes.js',
  'js/chapter2-scenes.js',
  'js/controls.js',
  'js/dom.js',
  'js/draw.js',
  'js/game.js',
  'js/hints.js',
  'js/main.js',
  'js/menu.js',
  'js/paint.js',
  'js/partner.js',
  'js/puzzles.js',
  'js/room.js',
  'js/saves.js',
  'js/sound.js',
  'js/state.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'fonts/limelight.woff2',
  'fonts/josefin-400.woff2',
  'fonts/josefin-600.woff2',
];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) =>
        Promise.all(ks.filter((k) => k.startsWith('inventor-') && k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const copy = r.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy)));
        }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })),
  );
});
