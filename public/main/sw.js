/* ============================================================
   SMARTCAMP SERVICE WORKER — Offline caching & PWA support
   ============================================================ */

const CACHE_NAME = 'smartcamp-v2';
const ASSETS = [
  '/main/index.html',
  '/main/styles.css',
  '/main/script.js',
  '/main/games.js',
  '/main/effects.js',
  '/main/speech-analyzer.js',
  '/main/chatbot.js',
  '/main/logo.svg',
  '/main/manifest.json',
  '/main/icons/icon-192.png',
  '/main/icons/icon-512.png',
];

// Google Fonts to cache
const FONT_URLS = [
  'https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;600;700;800&family=Nunito:wght@400;500;600;700;800&display=swap',
];

// Install: cache all core assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS).catch(err => {
        console.warn('SW: Some assets failed to cache:', err);
        // Cache what we can
        return Promise.allSettled(ASSETS.map(url => cache.add(url)));
      });
    })
  );
  self.skipWaiting();
});

// Activate: clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: network-first for API/dynamic, cache-first for static assets
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  // API calls: network only (enrollment etc.)
  if (url.pathname.startsWith('/api/')) return;

  // Google Fonts: cache-first (they rarely change)
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.match(event.request).then(cached => {
        if (cached) return cached;
        return fetch(event.request).then(response => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          return response;
        });
      })
    );
    return;
  }

  // Static assets under /main/: stale-while-revalidate
  if (url.pathname.startsWith('/main/')) {
    event.respondWith(
      caches.match(event.request).then(cached => {
        const fetchPromise = fetch(event.request).then(response => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        }).catch(() => {
          // Network failed, return cached or offline fallback
          if (cached) return cached;
          // Return a basic offline page
          return new Response(
            '<html><body style="font-family:sans-serif;text-align:center;padding:60px"><h1>📱 You\'re Offline</h1><p>SmartCamp will be back when you reconnect!</p></body></html>',
            { headers: { 'Content-Type': 'text/html' } }
          );
        });
        return cached || fetchPromise;
      })
    );
    return;
  }
});
