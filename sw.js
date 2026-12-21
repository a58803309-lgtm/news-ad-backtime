const CACHE = "news-ad-offline-paper";
const PAGE = new URL("./index.html", self.location.href).href;

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const response = await fetch(PAGE, {cache:"reload"});
    if (!response.ok) throw new Error("Update failed");
    await cache.put(PAGE, response);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key =>
      key.startsWith("news-ad-offline-") && key !== CACHE
    ).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  if (event.request.mode !== "navigate") return;
  if (!event.request.url.startsWith(self.registration.scope)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(event.request, {cache:"no-store"});
      if (!response.ok) throw new Error("Network error");
      await cache.put(PAGE, response.clone());
      return response;
    } catch (error) {
      return await cache.match(PAGE) ||
        new Response("請先連線開啟 AD 算秒");
    }
  })());
});