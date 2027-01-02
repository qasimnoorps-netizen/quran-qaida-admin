/* ParhaDo Desktop — service worker.
   App shell cache; kitab ke safhay mangne par cache (dobara khulne par tez). */
var CACHE = "parhado-desktop-v540";
var SHELL = ["desktop.html","videomaker.html","videomaker-free.html","desktop-manifest.webmanifest",
  "desktop-icon-192.png","desktop-icon-512.png"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(SHELL); })
    .then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k!==CACHE; })
      .map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  var url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  /* login/firestore/drive kabhi cache nahi */
  if (/firestore|identitytoolkit|securetoken|googleapis\.com\/drive|firebase|api\.github\.com|books-manifest/.test(url.hostname+url.pathname)) return;
  if (url.pathname.endsWith("desktop.html") || url.pathname.endsWith("videomaker.html") || url.pathname.endsWith("videomaker-free.html")) {
    /* hamesha taza version pehle, na mile to cache */
    e.respondWith(fetch(e.request).then(function(r){
      var copy=r.clone();
      caches.open(CACHE).then(function(c){ c.put(url.pathname.split("/").pop(),copy); });
      return r;
    }).catch(function(){ return caches.match(url.pathname.split("/").pop()); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(hit){
    if (hit) return hit;
    return fetch(e.request).then(function(r){
      if (r.ok && (url.hostname==="raw.githubusercontent.com" ||
                   url.hostname==="cdn.jsdelivr.net" ||
                   url.pathname.indexOf("desktop-fonts/")>=0)) {
        var copy=r.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request,copy); });
      }
      return r;
    });
  }));
});
