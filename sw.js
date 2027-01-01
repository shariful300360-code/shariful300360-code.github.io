/* Lalon Shai offline shell. Change version when publishing a new release. */
const CACHE_NAME = 'lalon-pwa-2027-01-01-v5';
const CORE = ['/', '/style.css', '/accessibility.css', '/songs.html', '/life.html',
 '/philosophy.html', '/akhra.html', '/legacy.html', '/library.html', '/visit.html',
 '/about.html', '/manifest.json', '/icon-192.png', '/icon-512.png',
 '/icon-maskable-512.png', '/apple-touch-icon.png', '/songs-data.js',
 '/register-sw.js', '/song-search.js', '/song-tools.js', '/events-page.js', '/events.css', '/artists.html', '/research.html', '/events.html', '/archive.html', '/archive.js', '/offline.html'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    key.startsWith('lalon-pwa-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const isDocument = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  // Network-first documents. Do not cache 404, redirect responses, or errors.
  if (isDocument) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const res = await fetch(req);
        if (res.ok && !res.redirected) await cache.put(req, res.clone());
        return res;
      } catch {
        return (await cache.match(req)) || (await cache.match('/offline.html')) ||
          new Response('You are offline.', {status:503,headers:{'Content-Type':'text/plain'}});
      }
    })());
    return;
  }
  // Network-first for mutable code and styles; cache-first for fingerprinted images.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req);
    const asset = new URL(req.url).pathname;
    if (cached && /\/img\//.test(asset)) return cached;
    try {
      const res = await fetch(req);
      if (res.ok && !res.redirected) await cache.put(req, res.clone());
      return res;
    } catch {
      return cached || new Response('Offline asset unavailable', {status:503});
    }
  })());
});
