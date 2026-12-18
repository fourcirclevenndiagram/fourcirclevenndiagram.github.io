const CACHE = 'doombot-auto-carnage-v1-lab1';
const ASSETS = ['./', './index.html', './DOOMBOT_AUTO_CARNAGE.html', './styles.css', './game.js', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(path => new Request(path, {cache: "reload"})))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  // Cache storage is shared by all apps on this origin.
  event.waitUntil(caches.delete("doombot-auto-carnage-v1").then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  if (handleLabScript(event)) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    const copy = response.clone();
    caches.open(CACHE).then(cache => cache.put(event.request, copy));
    return response;
  }).catch(() => caches.match('./index.html'))));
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
      await caches.open(CACHE).then(cache => cache.put(key, response.clone())).catch(() => {});
      return response;
    }
  } catch {}
  return (await caches.match(key, {cacheName: CACHE})) || Response.error();
}
