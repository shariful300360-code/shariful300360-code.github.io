/* Lalon Shai — offline shell for lalonshai.com (PWA, batch 5).
   Pre-caches the home page, stylesheet, 7 sub-pages and icons so the
   installed app opens instantly and keeps working offline.
   Song pages: network-first, falling back to the cache once visited.
   Bump CACHE_NAME on any future shell change. */
const CACHE_NAME = 'lalon-pwa-v1';
const CORE = [
  '/',
  '/style.css',
  '/songs.html',
  '/life.html',
  '/philosophy.html',
  '/akhra.html',
  '/legacy.html',
  '/library.html',
  '/visit.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // leave third-party alone

  // Documents (home, sub-pages, song pages): network first, cache fallback.
  if (req.mode === 'navigate' || req.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('/')))
    );
    return;
  }

  // Static assets (css/js/images/manifest/icons): cache first, refresh in background.
  event.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
