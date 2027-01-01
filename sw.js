self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(clients.claim()));
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window" }).then(list => {
    const open = list.find(c => c.url.includes("tournament.html"));
    return open ? open.focus() : clients.openWindow("tournament.html");
  }));
});
