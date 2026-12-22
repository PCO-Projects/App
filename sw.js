// Keeps the app shell (this page, icons) on the device so the app can be installed and opens fast.
// The projects data itself always comes live from Google.
const CACHE = 'pco-shell-v4';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;                       // Google pages: never cached
  // the shell opens at once from the device; a fresh copy is fetched in the background for next time
  const net = fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; });
  e.respondWith(caches.match(e.request).then(hit => hit || net).catch(() => caches.match('./index.html')));
  e.waitUntil(net.catch(() => {}));
});
