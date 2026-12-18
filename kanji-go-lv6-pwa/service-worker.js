/* 漢字でGO! Lv.6 감상 모드 — 오프라인 캐시 */
const VERSION = 'kgo6-v1-lab1';
const ASSETS = [
  './',
  './index.html',
  './data.js',
  './manifest.webmanifest',
  './icon.svg',
  './icon-maskable.svg'
];
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VERSION).then(c => c.addAll(ASSETS.map(path => new Request(path, {cache: "reload"})))).then(() => self.skipWaiting())
  );
});
self.addEventListener("activate", event => {
  // Cache storage is shared by all apps on this origin.
  event.waitUntil(caches.delete("kgo6-v1").then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (handleLabScript(e)) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(e.request).then(res => {
        if (res && res.ok && new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put(e.request, copy));
        }
        return res;
      });
    })
  );
});

// Keep the lab menu available offline without making it a requirement for installation.
const LAB_SCRIPTS = ["/lab-nav.js", "/catalog.js"];
self.addEventListener("install", event => {
  event.waitUntil(Promise.allSettled(LAB_SCRIPTS.map(path => labScript(new URL(path, self.location)))));
});

function handleLabScript(event) {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !LAB_SCRIPTS.includes(url.pathname)) return false;
  event.respondWith(labScript(url));
  return true;
}

async function labScript(url) {
  const key = url.pathname;
  try {
    const response = await fetch(url, {cache: "no-cache", mode: "same-origin"});
    if (response.ok && /javascript|ecmascript/i.test(response.headers.get("Content-Type") || "")) {
      await caches.open(VERSION).then(cache => cache.put(key, response.clone())).catch(() => {});
      return response;
    }
  } catch {}
  return (await caches.match(key, {cacheName: VERSION})) || Response.error();
}
