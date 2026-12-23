// This worker is scoped to the game, not other projects on the same Pages host.
const base = self.registration.scope;
const prefix = 'daming-games:' + base + ':';
const current = prefix + 'f3725e043a3e34543d76';
const urls = ["./", "manifest.webmanifest", "fox-touch.png", "fox-192.png", "fox-512.png", "fox-maskable.png"].map(file => new URL(file, base).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(current);
    // Only activate after the whole game (including embedded audio) is available.
    await cache.addAll(urls.map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const obsolete = (await caches.keys()).filter(name => name.startsWith(prefix) && name !== current);
    await Promise.all(obsolete.map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  url.search = '';
  url.hash = '';
  const key = url.href === base + 'index.html' ? base : url.href;
  if (!urls.includes(key)) return;
  event.respondWith((async () => {
    const saved = await caches.match(key, {cacheName: current});
    return saved || fetch(req);
  })());
});
