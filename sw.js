// Cartouchier — service worker : fonctionne hors ligne (réseau d'abord, cache en secours)
const CACHE = 'cartouchier-v10';
const ASSETS = ['./', './index.html', './app/style.css', './app/app.js', './app/icon.svg', './app/icon-192.png', './app/icon-512.png', './app/apple-touch-icon.png', './manifest.webmanifest'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
