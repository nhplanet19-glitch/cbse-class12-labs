/* ============================================================================
   Service Worker — Offline-First Caching for CBSE Class 12 Virtual Labs
   Strictly relative paths so it works identically on localhost and GitHub Pages
   ============================================================================ */
const CACHE_NAME = 'cbse12-labs-v5';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './shared/theme.css',
  './shared/lab-shell.js',
  './shared/obs-table.js',
  './shared/plot-engine.js',
  './shared/vernier-loupe.js',
  './shared/viva-drawer.js',
  './shared/record-exporter.js',
  './data/curriculum_manifest.json',
  './labs/physics/optics-core.js',
  './labs/physics/phy-a01.html',
  './labs/physics/phy-a01.js',
  './labs/physics/phy-a01.css',
  './labs/physics/phy-a02.html',
  './labs/physics/phy-a02.js',
  './labs/physics/phy-a02.css',
  './labs/physics/phy-a03.html',
  './labs/physics/phy-a03.js',
  './labs/physics/phy-a03.css',
  './labs/physics/phy-a04.html',
  './labs/physics/phy-a04.js',
  './labs/physics/phy-a04.css',
  './labs/physics/phy-a05.html',
  './labs/physics/phy-a05.js',
  './labs/physics/phy-a05.css',
  './labs/physics/phy-a06.html',
  './labs/physics/phy-a06.js',
  './labs/physics/phy-a06.css',
  './labs/physics/phy-aa01.html',
  './labs/physics/phy-aa01.js',
  './labs/physics/phy-aa01.css',
  './labs/physics/phy-aa02.html',
  './labs/physics/phy-aa02.js',
  './labs/physics/phy-aa02.css',
  './labs/physics/phy-aa03.html',
  './labs/physics/phy-aa03.js',
  './labs/physics/phy-aa03.css',
  './labs/physics/phy-aa04.html',
  './labs/physics/phy-aa04.js',
  './labs/physics/phy-aa04.css',
  './labs/physics/phy-aa05.html',
  './labs/physics/phy-aa05.js',
  './labs/physics/phy-aa05.css',
  './labs/physics/phy-aa06.html',
  './labs/physics/phy-aa06.js',
  './labs/physics/phy-aa06.css',
  './labs/physics/phy-b01.html',
  './labs/physics/phy-b01.js',
  './labs/physics/phy-b01.css',
  './labs/physics/phy-b02.html',
  './labs/physics/phy-b02.js',
  './labs/physics/phy-b02.css',
  './labs/physics/phy-b03.html',
  './labs/physics/phy-b03.js',
  './labs/physics/phy-b03.css',
  './labs/physics/phy-b04.html',
  './labs/physics/phy-b04.js',
  './labs/physics/phy-b04.css',
  './labs/physics/phy-b05.html',
  './labs/physics/phy-b05.js',
  './labs/physics/phy-b05.css',
  './labs/physics/phy-b06.html',
  './labs/physics/phy-b06.js',
  './labs/physics/phy-b06.css',
  './labs/physics/phy-b07.html',
  './labs/physics/phy-b07.js',
  './labs/physics/phy-b07.css',
  './labs/physics/phy-b08.html',
  './labs/physics/phy-b08.js',
  './labs/physics/phy-b08.css',
  './labs/physics/phy-b09.html',
  './labs/physics/phy-b09.js',
  './labs/physics/phy-b09.css'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  /* Network-first for JSON manifest and HTML so updates arrive cleanly, fallback to cache */
  const isDynamic = event.request.headers.get('accept')?.includes('text/html') ||
    reqUrl.pathname.endsWith('.json');

  if (isDynamic) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  /* Cache-first for static CSS/JS/images */
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      });
    })
  );
});
