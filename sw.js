const CACHE = 'race-command-v43';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(k => k !== CACHE &&
        (k.startsWith('sg-') ||
         k.startsWith('race-command-')))
      .map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' ||
      event.request.mode !== 'navigate' ||
      new URL(event.request.url).origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(event.request, {
        cache: 'no-store'
      });
      if (response.ok) {
        await cache.put(event.request, response.clone());
      }
      return response;
    } catch {
      return await cache.match(event.request) ||
        new Response('Race Command is offline.', {
          status: 503
        });
    }
  })());
});
