const CACHE = "spyboy-v6";
self.addEventListener("install", e => {
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", event => {
  // Pass through network requests directly so live Firebase/Auth data stays fresh
});
