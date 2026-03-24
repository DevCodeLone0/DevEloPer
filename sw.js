const CACHE_NAME = 'hidraulicalc-v6';
const ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './js/app.js',
  './js/core/calculator.js',
  './js/core/storage.js',
  './js/core/event-bus.js',
  './js/components/app-header.js',
  './js/components/structure-selector.js',
  './js/components/dimension-form.js',
  './js/components/result-card.js',
  './js/components/history-panel.js',
  './js/utils/constants.js',
  './js/utils/validators.js',
  './lib/nerdamer-all.min.js',
  './lib/function-plot.js',
  './js/math/integral-engine.js',
  './js/math/step-solver.js',
  './js/math/function-grapher.js',
  './js/components/integral-input.js',
  './js/components/integral-graph.js',
  './js/components/integral-steps.js',
  './js/components/integral-calculator.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .catch(err => console.warn('SW install warning:', err))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Si hay cache, retornarlo
        if (response) {
          return response;
        }
        // Si no hay cache, intentar de la red
        return fetch(event.request)
          .then(networkResponse => {
            // Si la respuesta es válida, clonarla y guardarla en cache
            if (networkResponse && networkResponse.status === 200) {
              const responseClone = networkResponse.clone();
              caches.open(CACHE_NAME)
                .then(cache => {
                  cache.put(event.request, responseClone);
                });
            }
            return networkResponse;
          })
          .catch(() => {
            // Si no hay network ni cache, retornar página offline
            return caches.match('./index.html');
          });
      })
  );
});
