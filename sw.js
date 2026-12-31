// Keeps the app's own files on the phone so it opens without waiting for the network.
const CACHE = "intern-hub-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  const sdk = url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/");
  const own = url.origin === location.origin && url.pathname.startsWith(new URL(registration.scope).pathname);
  if (e.request.method !== "GET" || !(sdk || own)) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const saved = await cache.match(e.request, { ignoreSearch: own });
    if (saved && sdk) return saved;
    const fresh = fetch(e.request).then(res => { if (res.ok) cache.put(own ? url.origin + url.pathname : e.request, res.clone()); return res; });
    if (!saved) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return saved;
  }));
});
