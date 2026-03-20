const CACHE_NAME = 'hidraulicalc-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/css/styles.css',
  '/js/app.js',
  '/js/core/calculator.js',
  '/js/core/storage.js',
  '/js/core/event-bus.js',
  '/js/components/app-header.js',
  '/js/components/structure-selector.js',
  '/js/components/dimension-form.js',
  '/js/components/result-card.js',
  '/js/components/history-panel.js',
  '/js/utils/constants.js',
  '/js/utils/validators.js',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => response || fetch(event.request))
  );
});
