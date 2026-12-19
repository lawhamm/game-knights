// Offline cache for the Game Knights PWA. Bump VERSION when you change the precached file list.
// Pages, code and data are network first (always fresh when online, cached copy when offline).
// Fonts and icons never change, so they are cache first.
const VERSION = 'gk-v7';
const FILES = ['./', 'index.html', 'css/site.css', 'css/fonts.css', 'fonts/cinzel-latin-700-normal.woff2', 'fonts/nunito-latin-400-normal.woff2', 'fonts/nunito-latin-800-normal.woff2', 'js/app.js', 'data/site.json', 'data/events.json', 'data/games.json', 'icons/icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (/\/(fonts|icons)\//.test(url.pathname)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
    return;
  }
  // cache: 'no-cache' makes the browser check with the server instead of reusing its own 10-minute copy.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
