/* =====================================================================
 * RUANG SISWA -- fitur harian siswa + pengaturannya untuk guru BK
 *   Siswa : Tantangan Mingguan, Mingguku, Teman Belajar (timer fokus),
 *           Kalau Kamu Sedang... (pustaka), Pilih Ceritamu, Jelajah Karier.
 *   Guru  : Konten Siswa (ubah isi, urutan, aktif/nonaktif, giliran mingguan).
 *
 * Isi bacaan disimpan di spreadsheet (14_KontenSiswa.gs) supaya bisa diubah
 * guru BK tanpa menyentuh kode. Ilustrasi digambar di file ini (tanpa gambar
 * dari luar) supaya awet; namanya harus sama dengan BK_ILUSTRASI di server.
 * Dimuat setelah app.js -- memakai pembantu bersama dari sana.
 * ===================================================================== */

/** Senin minggu ini menurut jam HP (Mingguku). */
function seninLokal_() {
  var d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7);
}

/* =============== ILUSTRASI (garis, 48x48, warna mengikuti --u) =============== */
var ILUSTRASI = {
  sedih:    '<path class="isi" d="M14 30a8 8 0 0 1 1-15.9A10 10 0 0 1 34 16a7 7 0 0 1 0 14z"/><path d="M18 35l-2 5M26 35l-2 5M34 35l-2 5"/>',
  marah:    '<path class="isi" d="M24 6c2 8 10 11 10 21a10 10 0 0 1-20 0c0-5 3-8 5-10 0 4 2 6 4 6-1-6 1-12 1-17z"/>',
  cemas:    '<path class="isi" d="M14 28a8 8 0 0 1 1-15.9A10 10 0 0 1 34 14a7 7 0 0 1 0 14z"/><path d="M25 28l-4 7h6l-4 7"/>',
  teman:    '<circle class="isi" cx="17" cy="16" r="5"/><circle class="isi" cx="31" cy="16" r="5"/><path d="M8 38c0-6 4-10 9-10s9 4 9 10M22 38c0-6 4-10 9-10s9 4 9 10"/>',
  belajar:  '<path class="isi" d="M24 14c-4-3-10-4-16-3v24c6-1 12 0 16 3 4-3 10-4 16-3V11c-6-1-12 0-16 3z"/><path d="M24 14v24"/>',
  diri:     '<path class="isi" d="M24 7l5 10 11 1.6-8 7.8 2 11L24 32l-10 5.4 2-11-8-7.8L19 17z"/>',
  keluarga: '<path d="M8 22L24 9l16 13v17H8z"/><path class="isi" d="M24 34s-7-4.5-7-9a3.5 3.5 0 0 1 7-1 3.5 3.5 0 0 1 7 1c0 4.5-7 9-7 9z"/>',
  aman:     '<path class="isi" d="M24 6l14 5v11c0 9-6 16-14 20-8-4-14-11-14-20V11z"/><path d="M18 24l5 5 8-9"/>',
  jujur:    '<path d="M24 8v32M14 40h20M10 14h28"/><path class="isi" d="M10 14L5 26a5 5 0 0 0 10 0zM38 14l-5 12a5 5 0 0 0 10 0z"/>',
  ponsel:   '<rect x="12" y="8" width="18" height="34" rx="3"/><path d="M18 37h6"/><path class="isi" d="M26 12h16v10h-7l-4 4v-4h-5z"/>',
  privasi:  '<rect class="isi" x="12" y="21" width="24" height="19" rx="3"/><path d="M17 21v-5a7 7 0 0 1 14 0v5M24 28v5"/>',
  bangkit:  '<path d="M6 40h36"/><path class="isi" d="M10 34l9-9 6 6 13-13v22H10z"/><path d="M10 34l9-9 6 6 13-13M30 18h8v8"/>',
  bantuan:  '<circle class="isi" cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="7"/><path d="M12.7 12.7l6.4 6.4M35.3 12.7l-6.4 6.4M12.7 35.3l6.4-6.4M35.3 35.3l-6.4-6.4"/>',
  tolak:    '<circle class="isi" cx="24" cy="24" r="16"/><path d="M12.7 12.7l22.6 22.6"/>',
  emosi:    '<path class="isi" d="M24 40S8 30 8 18a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 12-16 22-16 22z"/><path d="M12 24h7l3-5 4 9 3-4h7"/>',
  teknik:   '<path class="isi" d="M30 8a9 9 0 0 0-9 12L8 33a4 4 0 0 0 6 6l13-13a9 9 0 0 0 12-9l-6 6-5-1-1-5z"/>',
  sains:    '<path d="M19 6h10"/><path class="isi" d="M21 6v12L10 38a3 3 0 0 0 3 4h22a3 3 0 0 0 3-4L27 18V6"/><path d="M15 30h18"/>',
  seni:     '<path class="isi" d="M24 6C14 6 6 13 6 22s7 18 16 18c3 0 4-2 3-4s0-5 3-5h5c5 0 9-4 9-9C42 13 34 6 24 6z"/><circle cx="16" cy="19" r="2"/><circle cx="24" cy="14" r="2"/><circle cx="32" cy="19" r="2"/>',
  sosial:   '<circle class="isi" cx="16" cy="24" r="4"/><circle class="isi" cx="32" cy="24" r="4"/><path d="M8 41c0-5 3-8 8-8s8 3 8 8M24 41c0-5 3-8 8-8s8 3 8 8"/><path d="M24 17s-5-3-5-6.5a2.5 2.5 0 0 1 5-.8 2.5 2.5 0 0 1 5 .8c0 3.5-5 6.5-5 6.5z"/>',
  pemimpin: '<path d="M12 42V6"/><path class="isi" d="M12 8h24l-5 7 5 7H12z"/>',
  teratur:  '<rect class="isi" x="11" y="9" width="26" height="33" rx="3"/><path d="M18 6h12v6H18zM17 22l3 3 5-5M28 23h4M17 32l3 3 5-5M28 33h4"/>',
  kompas:   '<circle class="isi" cx="24" cy="24" r="17"/><path d="M30 18l-4 9-9 4 4-9z"/>'
};
// Nama warna di sheet -> variabel CSS (daftar tetap, isi sel tidak pernah masuk ke CSS).
var WARNA_KONTEN = { hijau: 'hijau', biru: 'biru', teal: 'teal', ungu: 'ungu', amber: 'amber', merah: 'merah', emas: 'emas-teks' };

function ilustrasi_(nama, warna, besar) {
  if (!ILUSTRASI[nama]) return '';
  return '<span class="ilus' + (besar ? ' besar' : '') + '" style="--u:var(--' + (WARNA_KONTEN[warna] || 'aksen-teks') + ')">' +
    '<svg viewBox="0 0 48 48" aria-hidden="true">' + ILUSTRASI[nama] + '</svg></span>';
}
function baris_(teks) { return String(teks || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean); }

/* =============== KONTEN SISWA (sekali per sesi) & PENCATATAN =============== */
var KONTEN = null;
function kontenSiswa_(elGagal, ok) {
  if (KONTEN) { ok(KONTEN); return; }
  if (elGagal) memuat_(elGagal);
  panggil_('bkKontenSiswa', [TOKEN], function (res) {
    if (!res || !res.ok) { if (elGagal) kosong_(elGagal, (res && res.pesan) || 'Gagal memuat isi.'); return; }
    KONTEN = res; ok(res);
  }, function (m) { if (elGagal) kosong_(elGagal, 'Gagal memuat: ' + m); });
}
/** Catat ke Perjalanan Siswa; gagal pun tidak mengganggu siswa. */
function catatAktivitas_(fitur, ket) { panggil_('bkAktivitasCatat', [fitur, ket, TOKEN], function () {}, function () {}); }

/** Dipanggil saat keluar: data akun sebelumnya tidak boleh terbawa. */
function lupakanRuangSiswa_() {
  KONTEN = null;
  SiswaTantangan.lupakan(); SiswaFokus.berhenti(); SiswaKarier.lupakan(); ViewKonten.lupakan();
}

/* =============== SISWA: TANTANGAN MINGGUAN (kartu di Beranda) =============== */
var SiswaTantangan = (function () {
  var data = null;

  function gambar() {
    var t = data && data.tantangan;
    if (!t) { kosong_('st_isi', 'Belum ada tantangan minggu ini.'); return; }
    isiHtml_('st_isi',
      '<p class="tantangan-judul">' + escapeHtml_(t.judul) + '</p>' +
      (t.ajakan ? '<p>' + escapeHtml_(t.ajakan) + '</p>' : '') +
      (t.pengingat ? '<p class="pengingat">' + escapeHtml_(t.pengingat) + '</p>' : '') +
      (data.selesai ? '<p class="tantangan-status">Alhamdulillah, tantangan minggu ini sudah kamu jalankan.</p>' : '') +
      '<label for="st_cerita">' + (data.selesai ? 'Ceritamu' : 'Ceritakan Pengalamanmu (Opsional)') + '</label>' +
      '<textarea id="st_cerita" maxlength="500" placeholder="mis. Aku menyapa teman baru di kelas sebelah."></textarea>' +
      '<button class="btn" id="st_btn" onclick="SiswaTantangan.selesai()">' + (data.selesai ? 'Simpan Cerita' : 'Sudah Kulakukan') + '</button>' +
      '<div class="pesan" id="st_pesan"></div>' +
      '<p class="kecil" style="margin-top:12px;">Tidak ada poin atau peringkat. Ceritamu bisa dibaca guru BK.</p>');
    document.getElementById('st_cerita').value = data.cerita || '';
  }

  /** ok(res) opsional: dipakai Mingguku supaya tidak memanggil server dua kali. */
  function muat(ok) {
    if (!data) memuat_('st_isi');
    panggil_('bkTantanganSiswa', [TOKEN], function (res) {
      if (!res || !res.ok) { kosong_('st_isi', (res && res.pesan) || 'Gagal memuat tantangan.'); return; }
      data = res; gambar();
      if (ok) ok(res);
    }, function (m) { kosong_('st_isi', 'Gagal memuat: ' + m); });
  }

  function selesai() {
    kirim_({ btn: 'st_btn', pesan: 'st_pesan', nama: 'bkTantanganSelesai',
      args: [document.getElementById('st_cerita').value, TOKEN],
      sukses: function () {
        tampilkanPesan('st_pesan', data.selesai ? 'Ceritamu tersimpan.' : 'Masya Allah, semoga jadi kebiasaan baik!', 'sukses');
        muat();
      } });
  }
  function lupakan() { data = null; }
  return { muat: muat, selesai: selesai, lupakan: lupakan };
})();

/* =============== SISWA: MINGGUKU =============== */
var SiswaMingguku = (function () {
  var HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

  function muat() {
    var senin = seninLokal_(), hariIni = tglLokal_(new Date());
    var kunci = HARI.map(function (_, i) { return tglLokal_(new Date(senin.getFullYear(), senin.getMonth(), senin.getDate() + i)); });
    memuat_('mg_mood'); memuat_('mg_tantangan');
    kontenSiswa_(null, function (k) {
      document.getElementById('mg_renungan').textContent = k.renungan || 'Apa satu hal yang paling kamu syukuri minggu ini?';
    });

    panggil_('bkMoodSiswa', [TOKEN], function (res) {
      if (!res || !res.ok) { kosong_('mg_mood', (res && res.pesan) || 'Gagal memuat mood.'); return; }
      var peta = {};
      res.riwayat.forEach(function (r) { if (r.kunci) peta[r.kunci] = r.mood; });
      var lewat = kunci.filter(function (k) { return k <= hariIni; }).length;
      var isi = kunci.filter(function (k) { return peta[k]; }).length;
      isiHtml_('mg_mood',
        '<div class="minggu-strip">' + kunci.map(function (k, i) {
          return '<div class="' + (k === hariIni ? 'ini' : '') + (k > hariIni ? ' nanti' : '') + '">' +
            '<span>' + HARI[i] + '</span>' + (peta[k] ? wajah_(peta[k]) : '<i class="titik-kosong"></i>') +
            '<small>' + (peta[k] ? escapeHtml_(peta[k]) : '&nbsp;') + '</small></div>';
        }).join('') + '</div>' +
        '<p class="kecil">Kamu mengisi mood ' + isi + ' dari ' + lewat + ' hari minggu ini. ' +
        'Mood apa pun boleh; tidak ada mood yang benar atau salah.</p>');
    }, function (m) { kosong_('mg_mood', 'Gagal memuat: ' + m); });

    SiswaTantangan.muat(function (res) {
      var t = res.tantangan;
      isiHtml_('mg_tantangan', t
        ? '<p class="tantangan-judul">' + escapeHtml_(t.judul) + '</p><p class="kecil">' +
          (res.selesai ? 'Sudah kamu jalankan minggu ini.' : 'Belum dijalankan. Masih ada waktu sampai hari Minggu.') +
          '</p><a class="link-aksi kembali" href="#siswa">Buka di Beranda</a>'
        : '<div class="kosong">Belum ada tantangan minggu ini.</div>');
      isiHtml_('mg_arsip', res.arsip.length ? res.arsip.map(function (a) {
        return '<div class="list-item"><div class="top"><span>' + escapeHtml_(a.judul) + '</span></div>' +
          subBaris_(['Minggu ' + a.minggu]) + subBaris_([a.cerita]) + '</div>';
      }).join('') : '<div class="kosong">Belum ada tantangan yang kamu jalankan. Yuk, mulai minggu ini!</div>');
    });
  }
  return { muat: muat };
})();

/* =============== SISWA: TEMAN BELAJAR (timer fokus) =============== */
var SiswaFokus = (function () {
  var MODE = [{ menit: 15, jenis: 'fokus' }, { menit: 25, jenis: 'fokus' }, { menit: 5, jenis: 'istirahat' }];
  var mode = 0, sisa = MODE[0].menit * 60000, akhir = 0, jalan = false, detak = null, kunciLayar = null, audio = null;

  function el(id) { return document.getElementById(id); }
  function teksWaktu(ms) {
    var d = Math.ceil(ms / 1000), m = Math.floor(d / 60), s = d % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function gambar() {
    var total = MODE[mode].menit * 60000;
    el('fk_waktu').textContent = teksWaktu(sisa);
    el('fk_bar').style.transform = 'scaleX(' + (1 - sisa / total) + ')';
    el('fk_mulai').textContent = jalan ? 'Jeda' : (sisa < total ? 'Lanjutkan' : 'Mulai');
    el('fk_status').textContent = jalan
      ? (MODE[mode].jenis === 'istirahat' ? 'Istirahat dulu. Minum air, regangkan badan.' : 'Fokus pada satu hal. Kamu pasti bisa.')
      : (MODE[mode].jenis === 'istirahat' ? 'Waktu istirahat 5 menit.' : 'Awali dengan basmalah, lalu tekan Mulai.');
    document.querySelectorAll('#fk_mode button').forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === mode)); });
  }

  function tampil() { gambar(); }

  function pilihMode(i) {
    if (jalan) berhenti();
    mode = i; sisa = MODE[i].menit * 60000;
    el('fk_selesai').hidden = true;
    gambar();
  }

  function lepasLayar() { if (kunciLayar) { kunciLayar.release().catch(function () {}); kunciLayar = null; } }
  function berhenti() { jalan = false; clearInterval(detak); lepasLayar(); }

  function tombol() {
    if (jalan) { berhenti(); gambar(); return; }
    // AudioContext harus dibuat dari ketukan pengguna supaya bunyi akhir diizinkan peramban.
    try { if (!audio && (window.AudioContext || window.webkitAudioContext)) audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audio = null; }
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (k) { kunciLayar = k; }, function () {}); } catch (e) { /* tidak didukung */ }
    jalan = true; akhir = Date.now() + sisa;
    el('fk_selesai').hidden = true;
    // Hitung dari jam, bukan jumlah detak: tetap tepat walau layar sempat mati.
    detak = setInterval(function () {
      sisa = Math.max(0, akhir - Date.now());
      if (sisa === 0) selesai(); else gambar();
    }, 250);
    gambar();
  }

  function ulang() { berhenti(); sisa = MODE[mode].menit * 60000; el('fk_selesai').hidden = true; gambar(); }

  function bunyi() {
    if (el('fk_bunyi').checked && audio) {
      [0, 0.35, 0.7].forEach(function (t) {
        var o = audio.createOscillator(), g = audio.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(audio.destination);
        g.gain.setValueAtTime(0.0001, audio.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.3, audio.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + t + 0.25);
        o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.3);
      });
    }
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  }

  function selesai() {
    berhenti(); bunyi();
    var istirahat = MODE[mode].jenis === 'istirahat';
    sisa = MODE[mode].menit * 60000;
    gambar();
    el('fk_selesai_judul').textContent = istirahat ? 'Istirahat Selesai' : 'Alhamdulillah, Sesi Selesai!';
    el('fk_selesai_isi').textContent = istirahat
      ? 'Siap lanjut? Pilih satu hal kecil berikutnya untuk dikerjakan.'
      : 'Apa yang berhasil kamu kerjakan? Masih ada yang mengganggu fokus? Kamu boleh lanjut atau istirahat dulu.';
    el('fk_selesai').hidden = false;
    if (!el('view-s-fokus').classList.contains('aktif')) toast_(istirahat ? 'Waktu istirahat selesai.' : 'Sesi fokus selesai. Saatnya istirahat.', 'sukses');
  }

  return { tampil: tampil, pilihMode: pilihMode, tombol: tombol, ulang: ulang, berhenti: berhenti };
})();

/* =============== SISWA: KALAU KAMU SEDANG... =============== */
var SiswaPustaka = (function () {
  function daftar() {
    document.getElementById('sp_detail').hidden = true;
    document.getElementById('sp_daftar_kartu').hidden = false;
    kontenSiswa_('sp_daftar', function (k) {
      if (!k.pustaka.length) { kosong_('sp_daftar', 'Belum ada topik.'); return; }
      isiHtml_('sp_daftar', k.pustaka.map(function (p, i) {
        return '<button type="button" class="ubin" style="--u:var(--' + (WARNA_KONTEN[p.warna] || 'aksen') + ')" onclick="SiswaPustaka.buka(' + i + ')">' +
          ilustrasi_(p.ilustrasi, p.warna) + '<b>' + escapeHtml_(p.judul) + '</b><span>' + escapeHtml_(p.ringkas) + '</span></button>';
      }).join(''));
    });
  }

  function buka(i) {
    var p = KONTEN && KONTEN.pustaka[i]; if (!p) return;
    catatAktivitas_('pustaka', 'Membaca: ' + p.judul);
    document.getElementById('sp_daftar_kartu').hidden = true;
    var d = document.getElementById('sp_detail');
    d.hidden = false;
    var coba = baris_(p.coba);
    d.innerHTML = '<button type="button" class="link-aksi kembali" onclick="SiswaPustaka.daftar()">&larr; Semua Topik</button>' +
      '<div class="card">' + ilustrasi_(p.ilustrasi, p.warna, true) + '<h2 class="judul-kartu">' + escapeHtml_(p.judul) + '</h2>' +
      (p.rasa ? '<h3 class="sub-judul">Kamu Mungkin Sedang Merasakan...</h3><p>' + escapeHtml_(p.rasa) + '</p>' : '') +
      (p.kenapa ? '<h3 class="sub-judul">Kenapa Ini Bisa Terjadi?</h3><p>' + escapeHtml_(p.kenapa) + '</p>' : '') +
      (coba.length ? '<h3 class="sub-judul">Coba Lakukan Ini</h3><ul class="daftar-langkah">' +
        coba.map(function (c) { return '<li>' + escapeHtml_(c) + '</li>'; }).join('') + '</ul>' : '') +
      (p.pengingat ? '<p class="pengingat">' + escapeHtml_(p.pengingat) + '</p>' : '') +
      (p.bantuan ? '<h3 class="sub-judul">Kapan Perlu Minta Bantuan?</h3><p>' + escapeHtml_(p.bantuan) + '</p>' : '') +
      '<div class="baris-tombol" style="margin-top:20px;"><a class="btn kecil" href="#s-curhat">Cerita ke Guru BK</a>' +
      '<a class="btn kecil sekunder" href="#s-janji">Buat Janji Temu</a></div></div>';
    window.scrollTo(0, 0);
    d.querySelector('.kembali').focus();
  }
  return { daftar: daftar, buka: buka };
})();

/* =============== SISWA: PILIH CERITAMU =============== */
var SiswaCerita = (function () {
  var aktif = -1;

  function pilihan_(c) {
    return ['A', 'B', 'C'].map(function (h) { return [c['pilihan' + h], c['akibat' + h]]; })
      .filter(function (p) { return String(p[0] || '').trim(); });
  }

  function daftar() {
    aktif = -1;
    document.getElementById('sc_detail').hidden = true;
    document.getElementById('sc_daftar_kartu').hidden = false;
    kontenSiswa_('sc_daftar', function (k) {
      if (!k.cerita.length) { kosong_('sc_daftar', 'Belum ada cerita.'); return; }
      isiHtml_('sc_daftar', k.cerita.map(function (c, i) {
        return '<button type="button" class="ubin" style="--u:var(--ungu)" onclick="SiswaCerita.buka(' + i + ')">' + ilustrasi_(c.ilustrasi, 'ungu') +
          '<span class="ubin-label">Situasi ' + (i + 1) + ' &middot; ' + escapeHtml_(c.tema) + '</span>' +
          '<b>' + escapeHtml_(c.judul) + '</b></button>';
      }).join(''));
    });
  }

  function gambar(dipilih) {
    var c = KONTEN.cerita[aktif], semua = KONTEN.cerita.length;
    document.getElementById('sc_detail').innerHTML =
      '<button type="button" class="link-aksi kembali" onclick="SiswaCerita.daftar()">&larr; Semua Cerita</button>' +
      '<div class="card">' + ilustrasi_(c.ilustrasi, 'ungu', true) +
      '<p class="sapa-tgl">Situasi ' + (aktif + 1) + ' &middot; ' + escapeHtml_(c.tema) + '</p>' +
      '<h2 class="judul-kartu">' + escapeHtml_(c.judul) + '</h2><p>' + escapeHtml_(c.situasi) + '</p>' +
      '<h3 class="sub-judul">Apa yang Kamu Lakukan?</h3><div class="pilihan-cerita">' +
      pilihan_(c).map(function (p, i) {
        var huruf = String.fromCharCode(65 + i);
        if (dipilih < 0) {
          return '<button type="button" class="pilihan" onclick="SiswaCerita.pilih(' + i + ')"><b>' + huruf + '</b><span>' + escapeHtml_(p[0]) + '</span></button>';
        }
        return '<div class="pilihan terbuka' + (i === dipilih ? ' dipilih' : '') + '"><b>' + huruf + '</b><div>' +
          escapeHtml_(p[0]) + (i === dipilih ? ' <span class="badge hitung">Pilihanmu</span>' : '') +
          (p[1] ? '<p class="akibat">' + escapeHtml_(p[1]) + '</p>' : '') + '</div></div>';
      }).join('') + '</div>' +
      (dipilih < 0 ? '<p class="kecil" style="margin-top:12px;">Tidak ada nilai. Pilih yang paling mungkin kamu lakukan, lalu lihat akibat setiap pilihan.</p>'
        : (c.renungan ? '<p class="pengingat">' + escapeHtml_(c.renungan) + '</p>' : '') +
          '<div class="baris-tombol" style="margin-top:20px;">' +
          (aktif + 1 < semua ? '<button type="button" class="btn kecil" onclick="SiswaCerita.buka(' + (aktif + 1) + ')">Cerita Berikutnya</button>' : '') +
          '<button type="button" class="btn kecil sekunder" onclick="SiswaCerita.buka(' + aktif + ')">Ulangi</button></div>') +
      '</div>';
  }

  function buka(i) {
    if (!KONTEN || !KONTEN.cerita[i]) return;
    aktif = i;
    document.getElementById('sc_daftar_kartu').hidden = true;
    document.getElementById('sc_detail').hidden = false;
    gambar(-1);
    window.scrollTo(0, 0);
    document.querySelector('#sc_detail .kembali').focus();
  }
  function pilih(i) {
    var c = KONTEN.cerita[aktif], p = pilihan_(c)[i];
    if (!p) return;
    catatAktivitas_('cerita', c.judul + ': memilih ' + String.fromCharCode(65 + i) + ' -- ' + p[0]);
    gambar(i);
    var el = document.querySelector('#sc_detail .pilihan.dipilih');
    if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  return { daftar: daftar, buka: buka, pilih: pilih };
})();

/* =============== SISWA: JELAJAH KARIER =============== */
var SiswaKarier = (function () {
  var pilih = {};

  function tampil() {
    if (document.getElementById('jk_pilihan').children.length) return; // pilihan tetap selama sesi
    kontenSiswa_('jk_pilihan', function (k) {
      isiHtml_('jk_pilihan', k.kegiatan.map(function (a, i) {
        return '<button type="button" aria-pressed="false" onclick="SiswaKarier.tandai(' + i + ', this)">' + escapeHtml_(a.kegiatan) + '</button>';
      }).join('') || '<div class="kosong">Belum ada pilihan kegiatan.</div>');
    });
  }

  function tandai(i, b) {
    pilih[i] = !pilih[i];
    b.setAttribute('aria-pressed', String(!!pilih[i]));
  }

  function hasil() {
    var dipilih = Object.keys(pilih).filter(function (i) { return pilih[i] && KONTEN && KONTEN.kegiatan[i]; });
    if (dipilih.length < 2) { tampilkanPesan('jk_pesan', 'Pilih minimal dua kegiatan dulu.', 'error'); return; }
    document.getElementById('jk_pesan').className = 'pesan';
    var skor = {};
    dipilih.forEach(function (i) { var k = KONTEN.kegiatan[i].kelompok; skor[k] = (skor[k] || 0) + 1; });
    var urut = Object.keys(skor).filter(function (k) { return KONTEN.kelompok.some(function (g) { return g.nama === k; }); })
      .sort(function (a, b) { return skor[b] - skor[a]; });
    // Dua kelompok teratas; kelompok ketiga ikut bila nilainya sama dengan yang kedua.
    var atas = urut.filter(function (k, i) { return i < 2 || skor[k] === skor[urut[1]]; }).slice(0, 3);
    var h = document.getElementById('jk_hasil');
    h.hidden = false;
    if (!atas.length) { h.innerHTML = '<div class="kosong">Hasil belum bisa ditampilkan. Coba pilih kegiatan lain.</div>'; return; }
    catatAktivitas_('karier', 'Hasil: ' + atas.join(', ') + '. Kegiatan dipilih: ' +
      dipilih.map(function (i) { return KONTEN.kegiatan[i].kegiatan; }).join('; '));
    h.innerHTML = '<h2 class="judul-kartu">Kamu Tampaknya Tertarik pada...</h2>' +
      atas.map(function (nama) {
        var g = KONTEN.kelompok.filter(function (x) { return x.nama === nama; })[0];
        var bidang = baris_(g.bidang);
        return '<div class="karier-kelompok">' + ilustrasi_(g.ilustrasi, 'amber') + '<div><h3 class="sub-judul">' + escapeHtml_(g.nama) + '</h3>' +
          (g.ringkas ? '<p>' + escapeHtml_(g.ringkas) + '</p>' : '') +
          (bidang.length ? '<p class="kecil"><b>Bidang yang bisa kamu jelajahi:</b> ' + bidang.map(escapeHtml_).join('; ') + '.</p>' : '') +
          (g.profesi ? '<p class="kecil"><b>Contoh profesi:</b> ' + escapeHtml_(g.profesi) + '</p>' : '') +
          (g.sekolah ? '<p class="kecil"><b>Jalur sekolah:</b> ' + escapeHtml_(g.sekolah) + '</p>' : '') + '</div></div>';
      }).join('') +
      '<h3 class="sub-judul">Renungkan</h3><ul class="daftar-langkah">' +
      '<li>Mata pelajaran apa yang paling kamu nikmati?</li><li>Kegiatan apa yang membuatmu lupa waktu?</li>' +
      '<li>Siapa orang yang pekerjaannya ingin kamu ketahui lebih jauh?</li></ul>' +
      '<p class="kecil" style="margin-top:12px;">Ini bukan tes dan tidak menentukan masa depanmu. Jadikan bahan obrolan dengan orang tua dan guru BK.</p>';
    h.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function lupakan() {
    pilih = {};
    isiHtml_('jk_pilihan', '');
    document.getElementById('jk_hasil').hidden = true;
  }
  return { tampil: tampil, tandai: tandai, hasil: hasil, lupakan: lupakan };
})();

/* =============== GURU: KONTEN SISWA =============== */
var ViewKonten = (function () {
  var jenis = 'tantangan', d = null, edit = null; // edit: null = tidak mengubah, -1 = baris baru, n = baris ke-n
  // Kolom yang dipakai sebagai judul & keterangan di daftar.
  var TAMPIL = { tantangan: ['judul', 'ajakan'], renungan: ['pertanyaan', ''], pustaka: ['judul', 'ringkas'],
                 cerita: ['judul', 'tema'], kelompok: ['nama', 'ringkas'], kegiatan: ['kegiatan', 'kelompok'] };
  var INFO = {
    tantangan: 'Tampil di Beranda siswa. Berganti otomatis tiap Senin, bergiliran dari yang aktif, urut dari atas.',
    renungan: 'Tampil di Mingguku. Berganti otomatis tiap Senin, bergiliran dari yang aktif, urut dari atas.',
    pustaka: 'Topik di halaman Kalau Kamu Sedang..., tampil urut dari atas. Topik yang dibuka siswa tercatat di Perjalanan Siswa.',
    cerita: 'Situasi di halaman Pilih Ceritamu, urut dari atas. Pilihan siswa tercatat di Perjalanan Siswa.',
    kelompok: 'Hasil Jelajah Karier. Nama kelompok dipakai oleh Karier: Pilihan Kegiatan, jadi ubah keduanya bersamaan.',
    kegiatan: 'Kegiatan yang dipilih siswa di Jelajah Karier. Tiap kegiatan menambah nilai satu kelompok minat.'
  };

  function el(id) { return document.getElementById(id); }

  function muat() {
    edit = null;
    memuat_('kt_daftar'); el('kt_form').hidden = true;
    panggil_('bkKontenGuru', [jenis, TOKEN], terima, function (m) { kosong_('kt_daftar', 'Gagal memuat: ' + m); });
  }
  function terima(res) {
    if (!res || !res.ok) { kosong_('kt_daftar', (res && res.pesan) || 'Gagal memuat.'); return; }
    d = res; edit = null; gambar();
  }
  function pilihJenis(j) { if (j === jenis && d) return; jenis = j; d = null; muat(); }

  function gambar() {
    isiHtml_('kt_jenis', d.daftar.map(function (x) {
      return '<button type="button" aria-pressed="' + (x.jenis === jenis) + '" onclick="ViewKonten.pilihJenis(\'' + x.jenis + '\')">' +
        escapeHtml_(x.nama) + '</button>';
    }).join(''));
    var kini = d.rotasi && d.mingguIni >= 0 ? d.baris[d.mingguIni] : null;
    el('kt_info').innerHTML = escapeHtml_(INFO[jenis] || '') +
      (d.rotasi ? '<br><b>Minggu ini:</b> ' + escapeHtml_(kini ? kini[TAMPIL[jenis][0]] : 'tidak ada (semua nonaktif)') : '');
    gambarForm();
    var t = TAMPIL[jenis], ilus = d.kolom.some(function (c) { return c.t === 'ilustrasi'; });
    isiHtml_('kt_daftar', d.baris.length ? d.baris.map(function (b, i) {
      var tanpaKelompok = jenis === 'kegiatan' && d.pilihanKelompok.indexOf(b.kelompok) === -1;
      return '<div class="list-item konten-item' + (b.aktif ? '' : ' nonaktif') + '">' +
        (ilus ? (ilustrasi_(b.ilustrasi, b.warna || 'aksen') || '<span class="ilus kosong-ilus"></span>') : '') +
        '<div class="konten-isi"><div class="top"><span>' + (i + 1) + '. ' + escapeHtml_(b[t[0]]) + '</span><span>' +
        (i === d.mingguIni ? '<span class="badge hitung">Minggu Ini</span> ' : '') +
        (b.aktif ? '' : '<span class="badge">Nonaktif</span>') +
        (tanpaKelompok ? '<span class="badge Dibatalkan">Kelompok tidak ditemukan</span>' : '') + '</span></div>' +
        (t[1] && b[t[1]] ? '<div class="sub">' + escapeHtml_(String(b[t[1]]).slice(0, 160)) + '</div>' : '') +
        '<div class="aksi-konten">' +
        '<button type="button" class="link-aksi" onclick="ViewKonten.ubah(' + i + ')">Ubah</button>' +
        '<button type="button" class="link-aksi" onclick="ViewKonten.aktifkan(' + i + ')">' + (b.aktif ? 'Nonaktifkan' : 'Aktifkan') + '</button>' +
        (i > 0 ? '<button type="button" class="link-aksi" onclick="ViewKonten.geser(' + i + ',-1)" aria-label="Naikkan">Naik</button>' : '') +
        (i < d.baris.length - 1 ? '<button type="button" class="link-aksi" onclick="ViewKonten.geser(' + i + ',1)" aria-label="Turunkan">Turun</button>' : '') +
        (d.rotasi && b.aktif && i !== d.mingguIni ? '<button type="button" class="link-aksi" onclick="ViewKonten.mingguIni(' + i + ')">Jadikan Minggu Ini</button>' : '') +
        '</div></div></div>';
    }).join('') : '<div class="kosong">Belum ada isi. Tekan Tambah.</div>');
  }

  function bidang_(c, nilai) {
    var id = 'kt_f_' + c.k, v = nilai == null ? '' : String(nilai);
    var label = '<label for="' + id + '">' + escapeHtml_(c.l) + '</label>';
    if (c.t === 'panjang') return label + '<textarea id="' + id + '">' + escapeHtml_(v) + '</textarea>';
    if (Array.isArray(c.t) || c.t === 'kelompok') {
      var ops = c.t === 'kelompok' ? d.pilihanKelompok.slice() : c.t;
      if (v && ops.indexOf(v) === -1) ops = [v].concat(ops);
      return label + '<select id="' + id + '">' + ops.map(function (o) {
        return '<option value="' + escapeHtml_(o).replace(/"/g, '&quot;') + '"' + (o === v ? ' selected' : '') + '>' +
          escapeHtml_(o.charAt(0).toUpperCase() + o.slice(1)) + '</option>';
      }).join('') + '</select>';
    }
    if (c.t === 'ilustrasi') {
      return '<label>' + escapeHtml_(c.l) + '</label><div class="pilih-ilus" id="' + id + '" data-nilai="' + escapeHtml_(v) + '">' +
        [''].concat(Object.keys(ILUSTRASI)).map(function (n) {
          return '<button type="button" aria-pressed="' + (n === v) + '" title="' + (n || 'Tanpa gambar') + '" onclick="ViewKonten.pilihIlus(this)" data-n="' + n + '">' +
            (n ? ilustrasi_(n, 'aksen-teks') : '<span class="ilus kosong-ilus">&ndash;</span>') + '</button>';
        }).join('') + '</div>';
    }
    return label + '<input type="text" id="' + id + '" value="' + escapeHtml_(v).replace(/"/g, '&quot;') + '">';
  }

  function gambarForm() {
    var f = el('kt_form');
    if (edit === null) { f.hidden = true; return; }
    var b = edit >= 0 ? d.baris[edit] : { aktif: true };
    f.hidden = false;
    f.innerHTML = '<h2 class="judul-kartu">' + (edit >= 0 ? 'Ubah' : 'Tambah') + ' ' + escapeHtml_(d.nama) + '</h2>' +
      d.kolom.map(function (c) { return bidang_(c, b[c.k]); }).join('') +
      '<label class="cek" style="margin-top:16px;"><input type="checkbox" id="kt_f_aktif"' + (b.aktif ? ' checked' : '') + '><span>Aktif (tampil untuk siswa)</span></label>' +
      '<div class="baris-tombol" style="margin-top:20px;"><button type="button" class="btn kecil" id="kt_simpan" onclick="ViewKonten.simpan()">Simpan</button>' +
      '<button type="button" class="btn kecil sekunder" onclick="ViewKonten.batal()">Batal</button>' +
      (edit >= 0 ? '<button type="button" class="link-aksi hapus" onclick="ViewKonten.hapus()">Hapus</button>' : '') + '</div>' +
      '<div class="pesan" id="kt_pesan"></div>';
  }

  function pilihIlus(b) {
    var wadah = b.parentNode;
    wadah.dataset.nilai = b.dataset.n;
    wadah.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
  }

  function kirimBaris(baris, pesan) {
    kirim_({ btn: edit !== null ? 'kt_simpan' : null, pesan: edit !== null ? 'kt_pesan' : 'kt_pesan_daftar',
      nama: 'bkKontenSimpan', args: [jenis, baris, TOKEN],
      sukses: function (res) { terima(res); toast_(pesan, 'sukses'); } });
  }
  function salin() { return d.baris.map(function (b) { var o = {}; for (var k in b) o[k] = b[k]; return o; }); }

  function tambah() { edit = -1; gambarForm(); el('kt_form').scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  function ubah(i) { edit = i; gambarForm(); el('kt_form').scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  function batal() { edit = null; gambarForm(); }

  function simpan() {
    var o = { aktif: el('kt_f_aktif').checked };
    d.kolom.forEach(function (c) {
      var x = el('kt_f_' + c.k);
      o[c.k] = c.t === 'ilustrasi' ? x.dataset.nilai || '' : x.value;
    });
    if (!String(o[d.kolom[0].k]).trim()) { tampilkanPesan('kt_pesan', '"' + d.kolom[0].l + '" wajib diisi.', 'error'); return; }
    var baris = salin();
    if (edit >= 0) baris[edit] = o; else baris.push(o);
    kirimBaris(baris, 'Tersimpan. Siswa melihat perubahan saat membuka halaman lagi.');
  }
  function hapus() {
    var b = d.baris[edit];
    if (!b || !confirm('Hapus "' + b[TAMPIL[jenis][0]] + '"? Ini tidak bisa dibatalkan. (Pilih Nonaktifkan bila hanya ingin menyembunyikan.)')) return;
    var baris = salin(); baris.splice(edit, 1);
    kirimBaris(baris, 'Dihapus.');
  }
  function geser(i, arah) {
    var baris = salin(), j = i + arah;
    if (j < 0 || j >= baris.length) return;
    var t = baris[i]; baris[i] = baris[j]; baris[j] = t;
    kirimBaris(baris, 'Urutan diperbarui.');
  }
  function aktifkan(i) {
    var baris = salin(); baris[i].aktif = !baris[i].aktif;
    kirimBaris(baris, baris[i].aktif ? 'Diaktifkan.' : 'Dinonaktifkan. Siswa tidak melihatnya lagi.');
  }
  function mingguIni(i) {
    kirim_({ pesan: 'kt_pesan_daftar', nama: 'bkKontenJadikanMingguIni', args: [jenis, i, TOKEN],
      sukses: function (res) { terima(res); toast_('Minggu ini memakai pilihan tersebut. Minggu depan lanjut ke berikutnya.', 'sukses'); } });
  }
  function lupakan() { d = null; edit = null; jenis = 'tantangan'; }

  return { muat: muat, pilihJenis: pilihJenis, tambah: tambah, ubah: ubah, batal: batal, simpan: simpan, hapus: hapus,
           geser: geser, aktifkan: aktifkan, mingguIni: mingguIni, pilihIlus: pilihIlus, lupakan: lupakan };
})();
