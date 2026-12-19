// Offline cache for the Game Knights PWA. Bump VERSION when you change files.
const VERSION = 'gk-v5';
const FILES = ['./', 'index.html', 'css/site.css', 'css/fonts.css', 'fonts/cinzel-latin-700-normal.woff2', 'fonts/nunito-latin-400-normal.woff2', 'fonts/nunito-latin-800-normal.woff2', 'js/app.js', 'data/site.json', 'data/events.json', 'data/games.json', 'icons/icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Network first for data so events stay fresh; cache first for everything else.
  if (e.request.url.includes('/data/')) {
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  }
});
