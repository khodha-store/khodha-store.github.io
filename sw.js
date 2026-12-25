/* خدها ستور — service worker
   Network-first for HTML so store fixes reach visitors immediately;
   cache-first with background refresh for data and static assets. */
var CACHE = "khodha-store-v29";
var SHELL = [
  "./",
  "index.html",
  "manifest.json?v=29",
  "icon-192.svg?v=29",
  "icon-512.svg?v=29",
  "logo.svg?v=29",
  "data-1.js?v=15",
  "data-2.js?v=15",
  "data-3.js?v=15",
  "data-4.js?v=15",
  "data-5.js?v=15",
  "data-6.js?v=15"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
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
  if (url.origin !== self.location.origin) return;

  var isHtml = req.mode === "navigate" ||
    url.pathname === "/" ||
    /\.html$/i.test(url.pathname);

  if (isHtml) {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (cached) {
          return cached || caches.match("./", { ignoreSearch: true });
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
