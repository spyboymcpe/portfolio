const CACHE = "spyboy-v17";
const ASSETS = ["./tournament.html", "./app.js?v=17", "./manifest.json", "./logo.jpg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const target = e.notification?.data?.url || "./tournament.html";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) {
      if (c.url.includes("tournament.html") && "focus" in c) return c.focus();
    }
    return clients.openWindow(target);
  }));
});
