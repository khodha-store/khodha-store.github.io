/* خدها ستور — service worker
   Cache-first app shell for the single-file store site, so the installed
   PWA opens instantly and still shows the store shell when offline.
   Bump CACHE when the site build changes meaningfully. */
var CACHE = "khodha-store-v8";
var SHELL = [
  "./",
  "index.html",
  "manifest.json",
  "icon-192.png",
  "icon-512.png",
  "data-1.js?v=8",
  "data-2.js?v=8",
  "data-3.js?v=8",
  "data-4.js?v=8",
  "data-5.js?v=8",
  "data-6.js?v=8",
  "data-7.js?v=8",
  "data-8.js?v=8",
  "data-9.js?v=8",
  "data-10.js?v=8",
  "data-11.js?v=8",
  "data-12.js?v=8",
  "data-13.js?v=8",
  "data-14.js?v=8",
  "data-15.js?v=8",
  "data-16.js?v=8",
  "data-17.js?v=8",
  "data-18.js?v=8"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      // add one by one so a single missing file never fails the whole install
      return Promise.all(SHELL.map(function (url) {
        return cache.add(url).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // fonts / pixel / wa.me go straight to network

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        // offline: fall back to the cached shell for page navigations
        if (req.mode === "navigate") return caches.match("./", { ignoreSearch: true });
        return cached;
      });
      // cache-first for the shell, refreshed in the background
      return cached || network;
    })
  );
});
