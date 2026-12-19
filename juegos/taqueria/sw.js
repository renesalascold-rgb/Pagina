// Guarda el juego para jugar sin internet. Sube VERSION cuando cambies algún archivo.
const VERSION = 'taqueria-1';
const FILES = [
  './',
  'fuentes/press-start-2p-latin-400-normal.woff2',
  'fuentes/press-start-2p-latin-ext-400-normal.woff2',
  'iconos/favicon.png',
  'iconos/icono-192.png',
  'iconos/icono-512.png',
  'iconos/icono-enmascarable-512.png',
  'index.html',
  'js/core.js',
  'js/data.js',
  'js/main.js',
  'js/scene_home_garage.js',
  'js/scene_race.js',
  'js/scene_shop.js',
  'js/scene_title_map.js',
  'js/sprites.js',
  'manifest.webmanifest',
];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
