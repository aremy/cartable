/**
 * Offline mode: network first, so that a new version shows up at once, saved copy otherwise.
 * Add every new page or file here (a test checks that nothing is missing).
 */
const CACHE = "cartable-2";
const FILES = [
    "./",
    "en/",
    "tables/",
    "additions/",
    "soustractions/",
    "divisions/",
    "fractions/",
    "en/times-tables/",
    "en/addition/",
    "en/subtraction/",
    "en/division/",
    "en/fractions/",
    "manifest.webmanifest",
    "en/manifest.webmanifest",
    "assets/css/site.css",
    "assets/fonts/andika-latin-400-normal.woff2",
    "assets/fonts/andika-latin-700-normal.woff2",
    "assets/fonts/playwrite-fr-moderne-latin-400-normal.woff2",
    "assets/icons/apple-touch-icon.png",
    "assets/icons/icon-192.png",
    "assets/icons/icon-512.png",
    "assets/icons/icon-maskable-512.png",
    "assets/icons/icon.svg",
    "assets/js/core/dom.js",
    "assets/js/core/engine.js",
    "assets/js/core/game.js",
    "assets/js/core/images.js",
    "assets/js/core/offline.js",
    "assets/js/core/operations.js",
    "assets/js/core/sound.js",
    "assets/js/core/store.js",
    "assets/js/core/strings.js",
    "assets/js/core/visuals.js",
    "assets/js/main.js",
    "assets/js/tools/additions.js",
    "assets/js/tools/divisions.js",
    "assets/js/tools/fractions.js",
    "assets/js/tools/subtractions.js",
    "assets/js/tools/tables.js",
];

self.addEventListener("install", event => {
    event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
    // other sites of the same github.io address have their own caches: only clean ours
    event.waitUntil(caches.keys()
        .then(keys => Promise.all(keys.filter(key => key.startsWith("cartable-") && key !== CACHE).map(key => caches.delete(key))))
        .then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
    const { request } = event;
    if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        try {
            const response = await fetch(request);
            if (response.ok) event.waitUntil(cache.put(request, response.clone()));
            return response;
        } catch (error) {
            const saved = await cache.match(request, { ignoreSearch: true });
            if (saved) return saved;
            throw error;
        }
    })());
});
