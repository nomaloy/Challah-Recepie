const CACHE = "challah-v10";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-180.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* The page itself: newest version first, the saved one when offline. Icons and fonts: saved first. */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const save = r => { if (r && (r.ok || r.type === "opaque")) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; };
  if (e.request.mode === "navigate") { e.respondWith(fetch(e.request, {cache: "no-cache"}).then(save).catch(() => caches.match(e.request).then(h => h || caches.match("./index.html")))); return; }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(save)));
});
