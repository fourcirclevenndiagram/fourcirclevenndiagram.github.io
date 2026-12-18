/* GHOST AUTHOR — offline shell.
   The page is a single self-contained document, so caching that one document
   is enough. Its filename is NOT hardcoded here: the page posts its own URL
   on load, and every successful GET is cached as it goes. Rename the HTML
   file freely — this worker keeps working. */
const CACHE = "ghost-author-v2-lab1";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then(cache => cache.add(new Request("./", {cache: "reload"}))).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  // Cache storage is shared by all apps on this origin.
  event.waitUntil(caches.delete("ghost-author-v2").then(() => self.clients.claim()));
});

/* the page tells us where it actually lives */
self.addEventListener("message", (e) => {
  const data = e.data;
  if (!data || data.type !== "PRECACHE" || !Array.isArray(data.urls)) return;
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(data.urls)).catch(() => {})
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (handleLabScript(e)) return;

  // network first, fall back to cache — updates stay fast, offline still works
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => {
          if (hit) return hit;
          // offline navigation to a URL we never saw: hand back any cached page
          if (req.mode === "navigate") {
            return caches.open(CACHE)
              .then((c) => c.keys())
              .then((keys) => {
                const doc = keys.find((k) => !/\.(js|css|png|jpg|svg|webmanifest)$/i.test(new URL(k.url).pathname));
                return doc ? caches.match(doc) : undefined;
              });
          }
          return undefined;
        })
      )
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
      await caches.open(CACHE).then(cache => cache.put(key, response.clone())).catch(() => {});
      return response;
    }
  } catch {}
  return (await caches.match(key, {cacheName: CACHE})) || Response.error();
}
