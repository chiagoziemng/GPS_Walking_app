// ===================================================
//  AgriTrace Service Worker
//  Saves a copy of the app on the phone so it opens
//  with NO internet.
//
//  IMPORTANT: when you change index.html later,
//  change the version number below (v5 -> v6 -> v7)
//  so the phone picks up the new version.
// ===================================================
const CACHE_NAME = "agritrace-v5";

const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg"
];

// When the service worker first installs, save the files.
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// When a new version activates, throw away old caches.
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

// When the page asks for anything: use the cached copy
// if we have one; otherwise go to the internet and save
// a copy for next time.
self.addEventListener("fetch", function (event) {
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request).then(function (response) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, copy);
        });
        return response;
      });
    })
  );
});