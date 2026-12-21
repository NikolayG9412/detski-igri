// Пази копие на игрите, за да работят и без интернет.
// Винаги първо пробва мрежата, за да има най-новата версия.
const CACHE = "detski-igri-v8";
const FILES = ["./", "./index.html", "./nameri-dvoikite/", "./angliyski/", "./futbol/", "./ambistoma/", "./pop-zvezda/", "./risuvai/", "./veriga/", "./lib/three.min.js", "./lib/qrcode.js", "./lib/dumi-bg.txt", "./icons/app-192.png", "./icons/app-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    // За нашите файлове питаме сървъра дали има нова версия (без стария кеш на браузъра).
    (new URL(e.request.url).origin === location.origin ? fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }) : fetch(e.request)).then(res => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
