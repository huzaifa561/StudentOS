const key = "studentos-" + self.registration.scope + "-";
const version = key + "BUILD_ID";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) =>
        c.addAll([
          "./index.html",
          "./app.webmanifest",
          "./icon192.png",
          "./icon512.png",
        ]),
      )
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(key) && k !== version)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    !e.request.url.startsWith(self.registration.scope) ||
    e.request.method !== "GET"
  )
    return;
  if (e.request.mode === "navigate")
    e.respondWith(fetch(e.request).catch(() => caches.match("./index.html")));
  else
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
