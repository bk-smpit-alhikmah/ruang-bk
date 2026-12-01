/**
 * Jembatan ke backend Apps Script (11_Api.gs -> doPost).
 *
 * Meniru google.script.run supaya kode tampilan lama tetap dipakai apa adanya:
 *   google.script.run.withSuccessHandler(ok).withFailureHandler(gagal).bkKasusSaya(TOKEN)
 * Content-Type text/plain = "simple request", jadi tanpa preflight CORS.
 */
(function () {
  var URL_API = (window.BK_CONFIG || {}).GAS_URL || '';
  // Data referensi publik (bukan data siswa): tampil langsung dari cache, diperbarui diam-diam.
  var SIMPAN = { bkOpsiReferensi: 1, bkDaftarKelas: 1, bkDaftarNamaPetugas: 1 };
  var SESI_HABIS = /Sesi Anda berakhir|^Belum masuk/;
  var aktif = 0;

  function progres(n) {
    aktif += n;
    document.documentElement.classList.toggle('sibuk', aktif > 0);
  }

  function panggil(fn, args) {
    if (!/^https:\/\//.test(URL_API) || URL_API.indexOf('GANTI') !== -1) {
      return Promise.reject(new Error('Alamat server belum diatur. Isi GAS_URL di assets/js/config.js.'));
    }
    progres(1);
    return fetch(URL_API, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: fn, args: args })
    }).then(function (r) {
      if (!r.ok) throw new Error('Server menjawab ' + r.status + '. Coba lagi.');
      return r.json();
    }, function () {
      throw new Error('Tidak bisa terhubung ke server. Periksa koneksi internet.');
    }).then(function (j) {
      if (j && 'galat' in j) throw new Error(j.galat);
      return j ? j.hasil : null;
    }).finally(function () { progres(-1); });
  }

  function bacaCache(k) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  function tulisCache(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* penyimpanan penuh/diblokir */ }
  }

  function jalankan(fn, args, ok, gagal) {
    var kunci = SIMPAN[fn] ? 'bkc:' + fn : '';
    var lama = kunci ? bacaCache(kunci) : null;
    var janji = panggil(fn, args).then(function (h) { if (kunci) tulisCache(kunci, h); return h; });
    if (lama !== null) {
      if (ok) ok(lama);
      // Isi spreadsheet berubah (guru/kelas/topik baru): tampilkan ulang tanpa perlu buka ulang halaman.
      janji.then(function (h) { if (ok && JSON.stringify(h) !== JSON.stringify(lama)) ok(h); },
        function () { /* cache tetap dipakai */ });
      return;
    }
    janji.then(function (h) {
      if (h && h.ok === false && SESI_HABIS.test(h.pesan || '') && window.APP && APP.sesiHabis) APP.sesiHabis();
      if (ok) ok(h);
    }, function (e) {
      if (gagal) gagal(e); else console.error(fn, e);
    });
  }

  function runner(ok, gagal) {
    return new Proxy({}, {
      get: function (_, nama) {
        if (nama === 'withSuccessHandler') return function (f) { return runner(f, gagal); };
        if (nama === 'withFailureHandler') return function (f) { return runner(ok, f); };
        return function () { jalankan(String(nama), Array.prototype.slice.call(arguments), ok, gagal); };
      }
    });
  }

  window.google = { script: { run: runner(null, null) } };
})();
