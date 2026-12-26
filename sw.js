// Service worker: офлайн-режим. Сеть в приоритете (обновления приходят сами), при её отсутствии берётся кэш.
const V = 'shader-lab-v15';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(path => new Request(path, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('shader-lab-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.cache === 'no-store' || new URL(r.url).origin !== location.origin) return;
  const url = new URL(r.url);
  const home = r.mode === 'navigate' && ['./', 'index.html'].some(path =>
    new URL(path, self.registration.scope).pathname === url.pathname);
  e.respondWith((async () => {
    let res;
    try {
      res = await fetch(r, home ? { cache: 'reload' } : {});
    } catch (error) {
      const cache = await caches.open(V);
      const saved = await cache.match(r, { ignoreSearch: home });
      if (saved) return saved;
      if (home) return (await cache.match('index.html')) || Response.error();
      throw error;
    }
    if (res.ok && !res.redirected) {
      const copy = res.clone();
      e.waitUntil(caches.open(V).then(cache => cache.put(home ? url.pathname : r, copy)).catch(() => {}));
    }
    return res;
  })());
});
