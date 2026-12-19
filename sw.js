
const CACHE = "news-ad-offline-v3";

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll([
        "./",
        "./index.html"
      ]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key =>
          key.startsWith("news-ad-offline-") &&
          key !== CACHE
        ).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  if (new URL(event.request.url).origin !==
      self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);

    try {
      const response = await fetch(event.request);

      if (response.ok) {
        await cache.put(
          event.request,
          response.clone()
        );
      }

      return response;

    } catch {
      const cached = await cache.match(event.request);

      if (cached) return cached;

      if (event.request.mode === "navigate") {
        return await cache.match("./index.html")
          || Response.error();
      }

      return Response.error();
    }
  })());
});
