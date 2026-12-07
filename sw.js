// 덤프 앱 화면 파일을 폰에 보관해서 인터넷 없이도 열리게 한다.
// 열 때마다 폰에 있는 것을 바로 보여 주고, 인터넷이 되면 뒤에서 새 파일을 받아 다음에 열 때 쓴다.
// 저장(구글 스크립트)은 여기서 다루지 않는다: 다른 주소라 그냥 지나간다.
var CACHE = 'dump-app';
var FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) { if (res.ok) c.put(req, res.clone()); return res; })
                          .catch(function () { return hit || c.match('index.html'); });
      return hit || net;
    });
  }));
});
