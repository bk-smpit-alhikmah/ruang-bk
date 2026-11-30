/* Service worker: tampilan bisa dibuka cepat & tetap tampil saat sinyal lemah.
   Selalu coba jaringan dulu supaya perubahan di GitHub langsung terpakai;
   cache hanya cadangan. Permintaan ke Apps Script (data) tidak pernah di-cache. */
var CACHE = 'ruang-bk-v3'; // ganti angka bila ingin membuang semua salinan lama
var CANGKANG = ['./', 'index.html', 'assets/css/app.css', 'assets/js/config.js', 'assets/js/api.js',
                'assets/js/app.js', 'assets/js/ruang-siswa.js','assets/img/logo-sekolah.png', 'assets/img/logo-kampus.png', 'manifest.webmanifest'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CANGKANG.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // no-cache: selalu tanya server (304 bila sama) supaya HTML, JS, dan CSS tidak pernah campur versi lama-baru.
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(function (res) {
    if (res.ok) { var salin = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, salin); }); }
    return res;
  }).catch(function () {
    return caches.match(req).then(function (r) { return r || caches.match('index.html'); });
  }));
});
