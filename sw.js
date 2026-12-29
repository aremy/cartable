/**
 * Offline mode: network first, so that a new version shows up at once, saved copy otherwise.
 * Add every new page or file here (a test checks that nothing is missing).
 */
const CACHE = "cartable-6";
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
    "succes/",
    "en/success/",
    "manifest.webmanifest",
    "en/manifest.webmanifest",
    "assets/css/site.css",
    "assets/fonts/lexend-latin-400-normal.woff2",
    "assets/fonts/lexend-latin-600-normal.woff2",
    "assets/icons/apple-touch-icon.png",
    "assets/icons/icon-192.png",
    "assets/icons/icon-512.png",
    "assets/icons/icon-maskable-512.png",
    "assets/icons/icon.svg",
    "assets/icons/ui.svg",
    "assets/js/core/audience.js",
    "assets/js/core/badges.js",
    "assets/js/core/dom.js",
    "assets/js/core/engine.js",
    "assets/js/core/game.js",
    "assets/js/core/images.js",
    "assets/js/core/offline.js",
    "assets/js/core/operations.js",
    "assets/js/core/paths.js",
    "assets/js/core/pictures.js",
    "assets/js/core/shell.js",
    "assets/js/core/sound.js",
    "assets/js/core/store.js",
    "assets/js/core/strings.js",
    "assets/js/core/success.js",
    "assets/js/core/visuals.js",
    "assets/js/main.js",
    "assets/js/tools/additions.js",
    "assets/js/tools/divisions.js",
    "assets/js/tools/fractions.js",
    "assets/js/tools/subtractions.js",
    "assets/js/tools/tables.js",
    "assets/pictures/ant.svg",
    "assets/pictures/backpack.svg",
    "assets/pictures/bee.svg",
    "assets/pictures/bike.svg",
    "assets/pictures/bowling.svg",
    "assets/pictures/butterfly.svg",
    "assets/pictures/camel.svg",
    "assets/pictures/car.svg",
    "assets/pictures/cat.svg",
    "assets/pictures/cherries.svg",
    "assets/pictures/chess.svg",
    "assets/pictures/clover.svg",
    "assets/pictures/compass.svg",
    "assets/pictures/crab.svg",
    "assets/pictures/dice.svg",
    "assets/pictures/dinosaur.svg",
    "assets/pictures/eggs.svg",
    "assets/pictures/elephant.svg",
    "assets/pictures/fire.svg",
    "assets/pictures/flamingo.svg",
    "assets/pictures/football.svg",
    "assets/pictures/fox.svg",
    "assets/pictures/frame.svg",
    "assets/pictures/frog.svg",
    "assets/pictures/gem.svg",
    "assets/pictures/giraffe.svg",
    "assets/pictures/guitar.svg",
    "assets/pictures/hand.svg",
    "assets/pictures/koala.svg",
    "assets/pictures/ladybird.svg",
    "assets/pictures/lightning.svg",
    "assets/pictures/lion.svg",
    "assets/pictures/octopus.svg",
    "assets/pictures/owl.svg",
    "assets/pictures/panda.svg",
    "assets/pictures/party.svg",
    "assets/pictures/penguin.svg",
    "assets/pictures/pizza.svg",
    "assets/pictures/rabbit.svg",
    "assets/pictures/rainbow.svg",
    "assets/pictures/rocket.svg",
    "assets/pictures/rooster.svg",
    "assets/pictures/scorpion.svg",
    "assets/pictures/snowflake.svg",
    "assets/pictures/sparkle.svg",
    "assets/pictures/spider.svg",
    "assets/pictures/squid.svg",
    "assets/pictures/star.svg",
    "assets/pictures/target.svg",
    "assets/pictures/tiger.svg",
    "assets/pictures/traffic.svg",
    "assets/pictures/trophy.svg",
    "assets/pictures/turtle.svg",
    "assets/pictures/unicorn.svg",
    "assets/pictures/violin.svg",
    "assets/pictures/week.svg",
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
