// service worker של פרגון: שומר רק את קבצי האפליקציה עצמה. תוכן של משתמשים לא נשמר אף פעם.
var CACHE = 'pirgun-app-1';
var FILES = ['./', 'app.css', 'app.js', 'icon-192.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('pirgun-app-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// קודם רשת (כדי לקבל גרסה חדשה), ובלי אינטרנט – מהשמור
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  var shell = FILES.map(function (f) { return new URL(f, self.registration.scope).pathname; });
  if (e.request.method !== 'GET' || url.origin !== location.origin || shell.indexOf(url.pathname) < 0) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(url.pathname, copy); }); }
    return r;
  }).catch(function () { return caches.match(url.pathname); }));
});
