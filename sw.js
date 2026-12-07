// 덤프 앱 화면 파일을 폰에 보관해서 인터넷 없이도 열리게 한다.
// 인터넷이 되면 항상 새 파일을 먼저 받아 보여 주고(받은 것은 보관), 안 되면 보관한 것을 보여 준다.
// 저장(구글 스크립트)은 여기서 다루지 않는다: 다른 주소라 그냥 지나간다.
var CACHE = 'dump-app-v2';
var FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return fetch(req, { cache: 'no-store' }).then(function (res) { if (res.ok) c.put(req, res.clone()); return res; })
      .catch(function () { return c.match(req, { ignoreSearch: true }).then(function (hit) { return hit || c.match('index.html'); }); });
  }));
});
