const CACHE = "amlakan-shell-v74";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./melkino-reference.css",
  "./melkino-premium.css",
  "./amlakan-font-scale.css",
  "./amlakan-side-listings.css",
  "./amlakan-header.webp",
  "./amlakan-banner.webp",
  "./amlakan-splash-villa.webp",
  "./online.js",
  "./price.js",
  "./city.js",
  "./offer-photo.js",
  "./back-fix.js",
  "./request-tabs.js",
  "./favorites.js",
  "./my-offers.js",
  "./offer-lock.js",
  "./chat-fix.js",
  "./rental-online.js",
  "./marketplace-online.js",
  "./buyer-offers.js",
  "./amlakan-side-listings.js",
  "./notifications.js",
  "./buyer-offers.js",
  "./amlakan-side-listings.css",
  "./price.js",
  "./city.js",
  "./offer-photo.js",
  "./back-fix.js",
  "./request-tabs.js",
  "./favorites.js",
  "./icons/amlakan-logo.webp",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() =>
        caches.match(e.request).then((cached) => cached || caches.match("./index.html"))
      )
  );
});


self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) {
    data = { body: event.data ? event.data.text() : "یک پیام جدید دریافت کردید." };
  }
  event.waitUntil(self.registration.showNotification(data.title || "پیام جدید در املاکان", {
    body: data.body || "یک پیام جدید دریافت کردید.",
    icon: "./icons/amlakan-logo.webp",
    badge: "./icons/icon-192.png",
    data: { url: data.url || "./index.html" },
    tag: data.tag || "amlakan-new-message"
  }));
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || "./index.html", self.location.origin).href;
  event.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
    for (const client of windows) {
      if (client.url.startsWith(self.location.origin) && "focus" in client) return client.focus();
    }
    return clients.openWindow(target);
  }));
});
