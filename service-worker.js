/*
 * Service Worker — deixa "Aventura da Lumi" 100% jogável offline.
 * Estratégia: cache-first. Na primeira visita guardamos todos os arquivos;
 * depois o jogo abre sem internet. Para publicar uma atualização, basta
 * trocar o número da versão no CACHE.
 */
const CACHE = 'aventura-lumi-v1';

const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/config.js',
  './js/storage.js',
  './js/audio.js',
  './js/levels.js',
  './js/game.js',
  './assets/icon.svg',
  './manifest.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((resp) => {
          // Guarda no cache para a próxima vez (recursos da mesma origem).
          const copy = resp.clone();
          if (resp.ok && event.request.url.startsWith(self.location.origin)) {
            caches.open(CACHE).then((c) => c.put(event.request, copy));
          }
          return resp;
        })
        .catch(() => cached);
    })
  );
});
