const CACHE = "beamroute-v4";
const ASSETS = ["./", "./index.html", "./styles.css", "./app.js", "./manifest.webmanifest"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith("beamroute-") && key !== CACHE)
          .map(key => caches.delete(key)),
      ),
    ),
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) {
    return;
  }
  event.respondWith(
    fetch(event.request).then(response => {
      if (response.ok) {
        return caches
          .open(CACHE)
          .then(cache => cache.put(event.request, response.clone()))
          .then(() => response);
      }
      return response;
    }).catch(() =>
      caches.match(event.request).then(match => match || caches.match("./index.html")),
    ),
  );
});
