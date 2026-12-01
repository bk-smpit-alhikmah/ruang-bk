/* =============== PEMBANTU BERSAMA (dipakai semua tampilan) =============== */
// Token sesi dari bkMasukWeb -- dikirim di setiap panggilan ke server.
var TOKEN = '';
try { TOKEN = sessionStorage.getItem('bkToken') || ''; } catch (e) { /* penyimpanan diblokir */ }
function simpanToken_(t) {
  TOKEN = t || '';
  try { if (TOKEN) sessionStorage.setItem('bkToken', TOKEN); else sessionStorage.removeItem('bkToken'); } catch (e) { /* abaikan */ }
}
function pesanError_(e) { return (e && e.message) ? e.message : String(e); }
function escapeHtml_(s) {
  return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/** Notifikasi singkat di pojok layar; galat tetap juga tampil di dekat tombolnya. */
function toast_(teks, jenis) {
  var wadah = document.getElementById('toast');
  var t = document.createElement('div');
  t.className = 'toast ' + (jenis || 'sukses');
  t.textContent = teks;
  wadah.appendChild(t);
  setTimeout(function () {
    t.classList.add('pergi');
    setTimeout(function () { t.remove(); }, 200);
  }, jenis === 'error' ? 6000 : 3500);
}

function tampilkanPesan(elId, teks, jenis) {
  var p = document.getElementById(elId);
  if (!p) return;
  // Sukses cukup lewat toast; galat tetap di dekat tombol supaya jelas apa yang perlu diperbaiki.
  if (jenis === 'sukses') { p.className = 'pesan'; toast_(teks, 'sukses'); return; }
  p.className = 'pesan ' + jenis;
  p.textContent = teks;
}
function isiDropdown_(id, daftar) {
  var sel = document.getElementById(id);
  var nilai = sel.value;
  sel.innerHTML = '<option value="">-- Pilih --</option>';
  (daftar || []).forEach(function (v) {
    var o = document.createElement('option'); o.value = v; o.textContent = v; sel.appendChild(o);
  });
  if (nilai) sel.value = nilai;
}
/** Kerangka abu-abu selama data dimuat (bentuk sama dengan baris daftar). */
function kerangka_(n) {
  var s = '<div class="kerangka" aria-busy="true" aria-label="Memuat data">';
  for (var i = 0; i < (n || 3); i++) s += '<div class="k-baris"><i style="width:' + (38 + (i * 17) % 30) + '%"></i><i></i></div>';
  return s + '</div>';
}

/* =============== PASSWORD: tombol lihat/sembunyikan =============== */
var IKON_MATA = '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true">' +
  '<g class="i-buka"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></g>' +
  '<g class="i-tutup"><path d="M9.9 4.2A10 10 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-2.2 3.2M6.6 6.6A17 17 0 0 0 2 12s3.5 8 10 8a10 10 0 0 0 5.4-1.6"/>' +
  '<path d="m2 2 20 20"/><path d="M14.1 14.1a3 3 0 0 1-4.2-4.2"/></g></svg>';
function pasangMata_(input) {
  var wadah = document.createElement('div');
  wadah.className = 'sandi';
  input.parentNode.insertBefore(wadah, input);
  wadah.appendChild(input);
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'mata'; b.innerHTML = IKON_MATA;
  b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Tampilkan password');
  b.onclick = function () {
    var lihat = input.type === 'password';
    input.type = lihat ? 'text' : 'password';
    b.setAttribute('aria-pressed', String(lihat));
    b.setAttribute('aria-label', lihat ? 'Sembunyikan password' : 'Tampilkan password');
    input.focus();
  };
  wadah.appendChild(b);
}
/** Kembalikan semua isian password ke mode tersembunyi (setelah masuk/keluar). */
function sembunyikanSandi_() {
  document.querySelectorAll('.sandi .mata[aria-pressed="true"]').forEach(function (b) { b.click(); });
}

/** Isi bulatan foto profil: gambar bila ada, selain itu inisial nama. */
function avatarHtml_(foto, nama) {
  // Foto sudah diperiksa server; dicek ulang di sini karena masuk ke atribut src.
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/]+=*$/.test(foto || '')) return '<img src="' + foto + '" alt="">';
  return escapeHtml_(String(nama || '').trim().split(/\s+/).slice(0, 2)
    .map(function (k) { return k.charAt(0).toUpperCase(); }).join(''));
}

/** Tanggal hari ini + "Selamat pagi, <nama>" di kepala Ringkasan/Beranda. */
function sapaan_(idTanggal, idSapa) {
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus',
               'September', 'Oktober', 'November', 'Desember'];
  var d = new Date(), j = d.getHours();
  var waktu = j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam';
  document.getElementById(idTanggal).textContent =
    HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear();
  document.getElementById(idSapa).textContent = waktu + ', ' + (APP.nama() || '');
}

/* =============== TEMA TERANG / GELAP =============== */
var TEMA = {
  ganti: function () {
    var baru = document.documentElement.dataset.tema === 'gelap' ? 'terang' : 'gelap';
    document.documentElement.dataset.tema = baru;
    try { localStorage.setItem('bkTema', baru); } catch (e) { /* abaikan */ }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = baru === 'gelap' ? '#0B140E' : '#11281B';
  }
};

/* =============== APP: sesi, navigasi (hash) & menu =============== */
var APP = (function () {
  var PERAN = '', NAMA = '', dimuat = {};

  function tampilMasuk() {
    PERAN = '';
    sembunyikanSandi_();
    ViewProfil.lupakan(); // profil akun sebelumnya tidak boleh terbawa ke akun berikutnya
    lupakanRuangSiswa_(); // ruang-siswa.js
    document.getElementById('shell').className = '';
    document.getElementById('loginOverlay').style.display = 'flex';
    ViewLogin.muatDaftarGuru();
  }

  function cekSesi() {
    if (!TOKEN) { tampilMasuk(); return; }
    google.script.run.withSuccessHandler(function (info) {
      if (info && info.ok) {
        var siswa = info.peran === 'siswa';
        PERAN = siswa ? 'siswa' : 'guru'; NAMA = info.nama || '';
        document.getElementById('loginOverlay').style.display = 'none';
        document.getElementById('shell').className = siswa ? 'buka siswa' : 'buka';
        // Menu samping sama, isinya beda: guru dan siswa punya daftar menu sendiri.
        document.querySelector('.nav-guru').hidden = siswa;
        document.querySelector('.nav-siswa').hidden = !siswa;
        document.querySelectorAll('.nama-saya').forEach(function (el) {
          el.textContent = info.nama + (siswa ? ' (Siswa)' : '');
        });
        pindah(location.hash.slice(1));
        ViewProfil.muatAvatar();
        if (!siswa) muatLencana();
      } else {
        simpanToken_('');
        tampilMasuk();
      }
    }).withFailureHandler(function (e) {
      tampilMasuk();
      tampilkanPesan('lg_pesan', 'Gagal memeriksa sesi: ' + pesanError_(e), 'error');
    }).bkSessionInfo(TOKEN);
  }

  /** Angka kecil di menu (pengaduan baru, janji temu, mood perlu perhatian). */
  function muatLencana(res) {
    function pasang(r) {
      if (!r || !r.ok) return;
      [['aduan', r.aduanBaru], ['jadwal', r.janji], ['mood', r.perhatian]].forEach(function (p) {
        var el = document.querySelector('.app-nav a[data-view="' + p[0] + '"] .lencana');
        if (!el) return;
        el.textContent = p[1] > 99 ? '99+' : p[1];
        el.hidden = !p[1];
      });
    }
    if (res) { pasang(res); return; }
    google.script.run.withSuccessHandler(pasang).withFailureHandler(function () {}).bkResponsifRingkas(TOKEN);
  }

  /** Halaman yang boleh dibuka sesuai peran; selain itu kembali ke beranda. */
  function sah(nama) {
    var awal = PERAN === 'siswa' ? 'siswa' : 'ringkasan';
    if (!nama || !document.getElementById('view-' + nama)) return awal;
    var halamanSiswa = ['siswa', 's-janji', 's-curhat', 's-riwayat',
                        's-minggu', 's-fokus', 's-pustaka', 's-cerita', 's-karier']; // 5 terakhir: ruang-siswa.js
    if (PERAN === 'siswa') return halamanSiswa.concat(['tentang', 'profil']).indexOf(nama) !== -1 ? nama : awal;
    return halamanSiswa.indexOf(nama) !== -1 ? awal : nama;
  }

  // Ganti hash -> hashchange -> tampil. Tombol Kembali di peramban ikut berfungsi.
  function pindah(nama) {
    nama = sah(nama);
    if (location.hash.slice(1) !== nama) { location.hash = nama; return; }
    tampil(nama);
  }

  function tampil(nama) {
    menu(false);
    document.getElementById('konten').dataset.view = nama; // warna aksen per halaman (CSS)
    document.querySelectorAll('.samping a[data-view]').forEach(function (b) {
      var ini = b.dataset.view === nama;
      b.classList.toggle('aktif', ini);
      if (ini) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    document.querySelectorAll('.view').forEach(function (v) { v.classList.remove('aktif'); });
    var view = document.getElementById('view-' + nama);
    view.classList.add('aktif');
    var judul = view.querySelector('.judul-halaman');
    document.title = (judul && nama !== 'ringkasan' ? judul.textContent + ' · ' : '') + 'Ruang BK Al-Hikmah';
    window.scrollTo(0, 0);

    if (nama === 'ringkasan') { ViewRG.muatKasusSaya(); return; }
    if (nama === 'siswa') { ViewSiswa.sapa(); SiswaMood.muat(); SiswaTantangan.muat(); ViewSiswa.muat(); return; }
    if (nama === 's-minggu') { SiswaMingguku.muat(); return; }
    if (nama === 's-fokus') { SiswaFokus.tampil(); return; }
    if (nama === 's-pustaka') { SiswaPustaka.daftar(); return; }
    if (nama === 's-cerita') { SiswaCerita.daftar(); return; }
    if (nama === 's-karier') { SiswaKarier.tampil(); return; }
    if (nama === 's-janji') { document.getElementById('sj_pesan').className = 'pesan'; SiswaJanji.muat(); return; }
    if (nama === 's-curhat') { document.getElementById('sa_pesan').className = 'pesan'; return; }
    if (nama === 's-riwayat') { ViewSiswa.muat(); return; }
    if (nama === 'profil') { ViewProfil.muat(); return; }
    if (nama === 'perjalanan') { ViewPerjalanan.tampil(); return; }
    if (nama === 'konten') { ViewKonten.muat(); return; }
    // Data layanan responsif berubah dari sisi siswa, jadi dimuat ulang tiap dibuka.
    if (nama === 'mood') { ViewMood.muat(); return; }
    if (nama === 'aduan') { ViewAduan.muat(); return; }
    if (nama === 'jadwal') {
      if (!dimuat.jadwal) { dimuat.jadwal = true; ViewJadwal.muatAwal(); }
      ViewJadwal.muat(); return;
    }
    if (nama === 'jurnal') {
      if (!dimuat.jurnal) { dimuat.jurnal = true; ViewJurnal.muatAwal(); }
      ViewJurnal.muat(); ViewJurnal.laporan(); return;
    }
    if (dimuat[nama]) return;
    dimuat[nama] = true;
    if (nama === 'ki') ViewKI.muatAwal();
    if (nama === 'kk') ViewKK.muatAwal();
    if (nama === 'kl') ViewKL.muatAwal();
    if (nama === 'kr') ViewKR.muatAwal();
    if (nama === 'tl') ViewTL.muatAwal();
    if (nama === 'rpl') ViewRPL.muatAwal();
  }

  /** Menu samping sebagai laci di layar kecil. */
  function menu(buka) {
    var shell = document.getElementById('shell');
    if (shell.classList.contains('menu-buka') === !!buka) return;
    shell.classList.toggle('menu-buka', !!buka);
    document.getElementById('btnMenu').setAttribute('aria-expanded', String(!!buka));
    if (buka) { var a = document.querySelector('.samping a.aktif') || document.querySelector('.app-nav:not([hidden]) a'); a.focus(); }
    else if (document.activeElement && document.activeElement.closest('.samping')) document.getElementById('btnMenu').focus();
  }

  function logout() {
    function selesai() { dimuat = {}; simpanToken_(''); history.replaceState(null, '', location.pathname); cekSesi(); }
    google.script.run.withSuccessHandler(selesai).withFailureHandler(selesai).bkLogout(TOKEN);
  }

  var habisDitangani = false;
  function sesiHabis() {
    if (habisDitangani || !PERAN) return;
    habisDitangani = true;
    simpanToken_(''); dimuat = {};
    toast_('Sesi Anda berakhir. Silakan masuk lagi.', 'error');
    tampilMasuk();
    setTimeout(function () { habisDitangani = false; }, 3000);
  }

  window.addEventListener('hashchange', function () {
    if (!PERAN) return;
    var nama = sah(location.hash.slice(1));
    if (location.hash.slice(1) !== nama) { location.replace('#' + nama); return; }
    tampil(nama);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
  window.addEventListener('offline', function () { toast_('Koneksi internet terputus. Data belum bisa disimpan.', 'error'); });
  window.addEventListener('online', function () { toast_('Kembali online.', 'sukses'); });

  return { cekSesi: cekSesi, pindah: pindah, logout: logout, menu: menu, sesiHabis: sesiHabis,
           muatLencana: muatLencana, nama: function () { return NAMA; } };
})();

/* =============== TAMPILAN: MASUK =============== */
var ViewLogin = (function () {
  var peran = 'guru';

  function pilihPeran(p) {
    peran = p;
    document.getElementById('lg_peran_guru').classList.toggle('aktif', p === 'guru');
    document.getElementById('lg_peran_siswa').classList.toggle('aktif', p === 'siswa');
    document.getElementById('lg_blokGuru').style.display = p === 'guru' ? 'block' : 'none';
    document.getElementById('lg_blokSiswa').style.display = p === 'siswa' ? 'block' : 'none';
    document.getElementById('lg_saranSiswa').style.display = 'none';
    // Guru: PIN angka; siswa: password kata + angka (keyboard huruf).
    document.getElementById('lg_labelPin').textContent = p === 'siswa' ? 'Password' : 'PIN';
    document.getElementById('lg_pin').setAttribute('inputmode', p === 'siswa' ? 'text' : 'numeric');
    document.getElementById('lg_pesan').className = 'pesan';
    document.getElementById('lg_lupaBtn').textContent = p === 'siswa' ? 'Lupa Password?' : 'Lupa PIN?';
    document.getElementById('lg_lupaGuru').hidden = p === 'siswa';
    document.getElementById('lg_lupaSiswa').hidden = p !== 'siswa';
  }

  function lupa() {
    var kotak = document.getElementById('lg_lupa');
    kotak.hidden = !kotak.hidden;
    document.getElementById('lg_lupaBtn').setAttribute('aria-expanded', String(!kotak.hidden));
  }

  var timerSaran = null, saran = [];
  function saranDebounce() { clearTimeout(timerSaran); timerSaran = setTimeout(muatSaran, 300); }

  function muatSaran() {
    var input = document.getElementById('lg_namaSiswa');
    var kotak = document.getElementById('lg_saranSiswa');
    var q = input.value.trim();
    // Username (diawali @) tidak perlu saran nama.
    if (q.length < 2 || q.charAt(0) === '@') { kotak.style.display = 'none'; return; }
    google.script.run.withSuccessHandler(function (daftar) {
      // Abaikan jawaban lama bila siswa sudah mengetik lagi.
      if (input.value.trim() !== q) return;
      saran = daftar || [];
      if (!saran.length) { kotak.style.display = 'none'; return; }
      kotak.innerHTML = saran.map(function (n, i) {
        return '<button type="button" class="opsi" onclick="ViewLogin.pilihSaran(' + i + ')">' + escapeHtml_(n) + '</button>';
      }).join('');
      kotak.style.display = 'block';
    }).bkSaranNamaSiswa(q);
  }

  function pilihSaran(i) {
    document.getElementById('lg_namaSiswa').value = saran[i];
    document.getElementById('lg_saranSiswa').style.display = 'none';
    document.getElementById('lg_pin').focus();
  }

  function muatDaftarGuru() {
    google.script.run
      .withSuccessHandler(function (daftar) {
        var sel = document.getElementById('lg_nama');
        var nilai = sel.value; // dipanggil dua kali bila daftar di cache berbeda dari spreadsheet
        sel.innerHTML = '<option value="">-- Pilih Nama --</option>';
        (daftar || []).forEach(function (n) {
          var o = document.createElement('option'); o.value = n; o.textContent = n; sel.appendChild(o);
        });
        if (nilai) sel.value = nilai;
      })
      .withFailureHandler(function (e) {
        tampilkanPesan('lg_pesan', 'Gagal memuat daftar guru BK: ' + pesanError_(e), 'error');
      })
      .bkDaftarNamaPetugas();
  }

  function masuk() {
    var id = peran === 'siswa' ? document.getElementById('lg_namaSiswa').value.trim() : document.getElementById('lg_nama').value;
    var pin = document.getElementById('lg_pin').value;
    if (!id) {
      tampilkanPesan('lg_pesan', peran === 'siswa' ? 'Isi nama lengkap Anda.' : 'Pilih nama Anda terlebih dahulu.', 'error');
      return;
    }
    if (!pin) { tampilkanPesan('lg_pesan', peran === 'siswa' ? 'Isi password Anda.' : 'Isi PIN Anda.', 'error'); return; }
    document.getElementById('lg_saranSiswa').style.display = 'none';

    var btn = document.getElementById('lg_btnMasuk');
    btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Memeriksa...';

    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false; btn.textContent = 'Masuk';
        if (res && res.ok) {
          simpanToken_(res.token);
          tampilkanPesan('lg_pesan', 'Berhasil masuk sebagai ' + res.nama + '.', 'sukses');
          document.getElementById('lg_pin').value = '';
          document.getElementById('lg_namaSiswa').value = '';
          sembunyikanSandi_();
          APP.cekSesi();
        } else {
          tampilkanPesan('lg_pesan', (res && res.pesan) || 'Nama atau PIN salah.', 'error');
        }
      })
      .withFailureHandler(function (e) {
        btn.disabled = false; btn.textContent = 'Masuk';
        tampilkanPesan('lg_pesan', 'Terjadi kesalahan: ' + pesanError_(e), 'error');
      })
      .bkMasukWeb(peran, id, pin);
  }

  return { pilihPeran: pilihPeran, saranDebounce: saranDebounce, pilihSaran: pilihSaran,
           muatDaftarGuru: muatDaftarGuru, masuk: masuk, lupa: lupa };
})();
/* =============== TAMPILAN: RINGKASAN =============== */
var ViewRG = (function () {
  var daftar = [], lebih = 0, saring = '';
  function sapa() { sapaan_('rg_tanggal', 'rg_sapa'); }

  function muatAwal() { muatKasusSaya(); }
  function muatResponsif() {
    panggil_('bkResponsifRingkas', [TOKEN], function (res) {
      if (!res || !res.ok) return;
      document.getElementById('rg_responsif').style.display = 'block';
      document.getElementById('rg_aduan').textContent = res.aduanBaru;
      document.getElementById('rg_janji').textContent = res.janji;
      document.getElementById('rg_perhatian').textContent = res.perhatian;
      APP.muatLencana(res);
    }, function () { /* kartu tetap tersembunyi bila gagal */ });
  }

  function gambar() {
    var q = document.getElementById('rg_cari').value.trim().toLowerCase();
    var hasil = daftar.filter(function (k) {
      if (saring && k.status !== saring) return false;
      return !q || [k.nama, k.kelas, k.bidang, k.topik].join(' ').toLowerCase().indexOf(q) !== -1;
    });
    var wrap = document.getElementById('rg_daftarKasus');
    if (!daftar.length) { wrap.innerHTML = '<div class="kosong">Belum ada catatan konseling atas nama Anda.</div>'; return; }
    if (!hasil.length) { wrap.innerHTML = '<div class="kosong">Tidak ada kasus yang cocok dengan saringan.</div>'; return; }
    wrap.innerHTML = hasil.map(function (k) {
      return '<div class="list-item">' +
        '<div class="top"><span>' + escapeHtml_(k.nama || '(tanpa nama)') + '</span>' + badgeStatus_(k.status) + '</div>' +
        subBaris_([k.kelas, k.bidang, k.tanggal]) + (k.topik ? '<div class="sub">' + escapeHtml_(k.topik) + '</div>' : '') +
        '</div>';
    }).join('') + (lebih && !q && !saring ? '<div class="kosong">+' + lebih + ' catatan lama tidak ditampilkan.</div>' : '');
  }

  function pilihSaring(btn) {
    saring = btn.dataset.status;
    document.querySelectorAll('#rg_saring button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b === btn));
    });
    gambar();
  }

  function muatKasusSaya() {
    sapa();
    muatResponsif();
    ViewAgenda.muat();
    if (!daftar.length) isiHtml_('rg_daftarKasus', kerangka_(4));
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res || !res.ok) return;
        document.getElementById('rg_kpiRow').style.display = '';
        document.getElementById('rg_kBerjalan').textContent = res.ringkas.berjalan;
        document.getElementById('rg_kSelesai').textContent = res.ringkas.selesai;
        document.getElementById('rg_kDirujuk').textContent = res.ringkas.dirujuk;
        daftar = res.daftar || [];
        lebih = Math.max(0, res.total - daftar.length);
        gambar();
      })
      .withFailureHandler(function (e) {
        document.getElementById('rg_daftarKasus').innerHTML =
          '<div class="kosong">Gagal memuat: ' + escapeHtml_(pesanError_(e)) + '</div>';
      })
      .bkKasusSaya(TOKEN);
  }
  return { muatAwal: muatAwal, muatKasusSaya: muatKasusSaya, gambar: gambar, pilihSaring: pilihSaring };
})();

/* =============== RINGKASAN: RADAR PERHATIAN & PENGINGAT =============== */
var ViewAgenda = (function () {
  var LABEL = { mood: 'Mood berat berulang', terlambat: 'Sesi lanjutan terlewat', diam: 'Kasus lama tanpa catatan',
                ulang: 'Masalah muncul lagi' };
  var radar = [], pengingat = [], buka = {};

  function titik_(jenis) { return '<i class="titik ' + jenis + '" aria-hidden="true"></i>'; }

  function gambarRadar() {
    if (!radar.length) { kosong_('rg_radar', 'Tidak ada siswa yang perlu ditinjau saat ini.'); return; }
    isiHtml_('rg_radar', radar.map(function (r, i) {
      var terbuka = !!buka[r.nis];
      return '<div class="radar-item">' +
        '<button type="button" class="radar-kepala" aria-expanded="' + terbuka + '" onclick="ViewAgenda.alih(' + i + ')">' +
        '<span class="radar-nama"><b>' + escapeHtml_(r.nama) + '</b>' + (r.kelas ? '<span>' + escapeHtml_(r.kelas) + '</span>' : '') + '</span>' +
        '<span class="radar-tanda">' + r.alasan.map(function (a) { return titik_(a.jenis); }).join('') +
        '<span class="lencana-n">' + r.alasan.length + '</span></span></button>' +
        (terbuka ? '<ul class="radar-alasan">' + r.alasan.map(function (a) {
          return '<li>' + titik_(a.jenis) + '<span>' + escapeHtml_(a.teks) + '</span></li>';
        }).join('') + '</ul><button type="button" class="link-aksi" onclick="ViewPerjalanan.buka(' + i + ', \'radar\')">' +
          'Lihat Perjalanan Siswa</button>' : '') +
        '</div>';
    }).join(''));
  }

  function muat() {
    if (!radar.length) memuat_('rg_radar');
    panggil_('bkAgendaGuru', [TOKEN], function (res) {
      if (!res || !res.ok) { kosong_('rg_radar', (res && res.pesan) || 'Gagal memuat.'); kosong_('rg_pengingat', ''); return; }
      radar = res.radar;
      pengingat = res.pengingat;
      document.getElementById('rg_radarJumlah').textContent = radar.length ? radar.length + ' siswa' : '';
      isiHtml_('rg_radarHitung', Object.keys(LABEL).filter(function (k) { return res.hitung[k]; }).map(function (k) {
        return '<span>' + titik_(k) + LABEL[k] + ' <b>' + res.hitung[k] + '</b></span>';
      }).join(''));
      gambarRadar();
      if (!pengingat.length) { kosong_('rg_pengingat', 'Tidak ada agenda untuk hari ini dan besok.'); return; }
      isiHtml_('rg_pengingat', pengingat.map(function (p, i) {
        var kelas = 'ingat-item' + (p.jenis === 'Belum ditandai' || p.jenis === 'Pengaduan' ? ' perlu' : '');
        var isi = '<span class="ingat-waktu"><b>' + escapeHtml_(p.kapan) + '</b>' + escapeHtml_(p.jam) + '</span>' +
          '<span class="ingat-isi"><b>' + escapeHtml_(p.jenis) + '</b>' + escapeHtml_(p.teks) + '</span>';
        var aksi = p.jenis === 'Pengaduan' ? 'APP.pindah(\'aduan\')' : p.jenis === 'Belum ditandai' ? 'APP.pindah(\'jadwal\')' :
          p.nis ? 'ViewPerjalanan.buka(' + i + ', \'ingat\')' : '';
        return aksi ? '<button type="button" class="' + kelas + '" onclick="' + aksi + '">' + isi + '</button>'
                    : '<div class="' + kelas + '">' + isi + '</div>';
      }).join(''));
    }, function (m) { kosong_('rg_radar', 'Gagal memuat: ' + m); });
  }

  function alih(i) {
    var r = radar[i];
    if (!r) return;
    buka[r.nis] = !buka[r.nis];
    gambarRadar();
  }
  /** NIS dari daftar yang sedang tampil -- NIS tidak pernah ditulis ke atribut HTML. */
  function nis(i, asal) { var d = asal === 'ingat' ? pengingat : radar; return d[i] ? d[i].nis : ''; }
  return { muat: muat, alih: alih, nis: nis };
})();

/* =============== TAMPILAN: PERJALANAN SISWA =============== */
var ViewPerjalanan = (function () {
  var hasilCari = [], nisAktif = '', timer = null;
  var WARNA = { 'Konseling Individu': 'ki', 'Konseling Kelompok': 'kk', 'Layanan Klasikal': 'kl', 'Kunjungan Rumah': 'kr',
                'Tindak Lanjut': 'tl', 'Janji Temu': 'jt', 'Sesi Berikutnya': 'sb' };

  function cariDebounce() { clearTimeout(timer); timer = setTimeout(cari, 300); }
  function cari() {
    var input = document.getElementById('pj_cariSiswa'), kotak = document.getElementById('pj_hasilCari');
    var q = input.value.trim();
    if (!q) { kotak.style.display = 'none'; return; }
    panggil_('bkCariSiswa', [q, TOKEN], function (daftar) {
      if (input.value.trim() !== q) return;
      hasilCari = daftar || [];
      kotak.innerHTML = hasilCari.length ? hasilCari.map(function (s, i) {
        return '<button type="button" class="opsi" onclick="ViewPerjalanan.pilih(' + i + ')"><b>' + escapeHtml_(s.nama) +
          '</b> -- ' + escapeHtml_(s.kelas) + ' (NIS ' + escapeHtml_(s.nis) + ')</button>';
      }).join('') : '<div class="opsi">Tidak ditemukan.</div>';
      kotak.style.display = 'block';
    }, function () { /* abaikan */ });
  }
  function pilih(i) { var s = hasilCari[i]; if (s) { nisAktif = s.nis; muat(); } }

  /** Dari Radar/Pengingat: buka halaman ini langsung untuk satu siswa. */
  function buka(i, asal) {
    nisAktif = ViewAgenda.nis(i, asal);
    if (!nisAktif) return;
    if (location.hash.slice(1) === 'perjalanan') muat(); else APP.pindah('perjalanan');
  }
  function tampil() { if (nisAktif) muat(); else ganti(); }

  function ganti() {
    nisAktif = '';
    document.getElementById('pj_blokCari').style.display = 'block';
    document.getElementById('pj_terpilih').style.display = 'none';
    document.getElementById('pj_hasilCari').style.display = 'none';
    document.getElementById('pj_cariSiswa').value = '';
    isiHtml_('pj_isi', '');
  }

  function kartuGagal_(teks) { isiHtml_('pj_isi', '<div class="card"><div class="kosong">' + escapeHtml_(teks) + '</div></div>'); }

  function muat() {
    document.getElementById('pj_blokCari').style.display = 'none';
    document.getElementById('pj_hasilCari').style.display = 'none';
    document.getElementById('pj_terpilih').style.display = 'flex';
    document.getElementById('pj_label').textContent = 'Memuat...';
    isiHtml_('pj_isi', '<div class="card">' + kerangka_(4) + '</div>');
    var nis = nisAktif;
    panggil_('bkPerjalananSiswa', [nis, TOKEN], function (res) {
      if (nis !== nisAktif) return; // guru sudah memilih siswa lain
      if (!res || !res.ok) { document.getElementById('pj_label').textContent = ''; kartuGagal_((res && res.pesan) || 'Gagal memuat.'); return; }
      var s = res.siswa;
      document.getElementById('pj_label').textContent = s.nama + ' -- ' + s.kelas + ' (NIS ' + s.nis + ')';
      var html = '<div class="kpi-row">' +
        '<div class="kpi biru"><span class="n">' + res.total + '</span><span class="l">Catatan layanan</span></div>' +
        '<div class="kpi hijau"><span class="n">' + escapeHtml_(s.kelas || '-') + '</span><span class="l">Kelas</span></div>' +
        '<div class="kpi emas"><span class="n kecil-n">' + escapeHtml_(s.guruBK || 'Belum ada') + '</span><span class="l">Guru BK</span></div></div>';
      if (res.mood.length) {
        html += '<div class="card"><h2 class="judul-kartu">Mood 30 Hari Terakhir</h2><div class="mood-riwayat">' +
          res.mood.map(function (m) {
            return MOOD_INFO[m.mood] ? '<span>' + wajah_(m.mood, true) + escapeHtml_(m.tanggal) + ' &middot; ' + m.mood + '</span>' : '';
          }).join('') + '</div></div>';
      }
      if (res.ruang && res.ruang.length) {
        html += '<div class="card"><h2 class="judul-kartu">Aktivitas di Ruang Siswa</h2>' + res.ruang.map(function (a) {
          return '<div class="list-item"><div class="top"><span>' + escapeHtml_(a.fitur) + '</span></div>' +
            subBaris_([a.tanggal]) + subBaris_([a.isi]) + '</div>';
        }).join('') + '<p class="kecil" style="margin-top:12px;">Tantangan, topik bacaan, pilihan cerita, dan hasil Jelajah Karier yang dibuka siswa (60 terbaru).</p></div>';
      }
      html += '<div class="card"><h2 class="judul-kartu">Perjalanan BK</h2>';
      if (!res.item.length) html += '<div class="kosong">Belum ada layanan BK yang tercatat untuk siswa ini.</div>';
      else {
        html += '<ol class="garis-waktu">' + res.item.map(function (it) {
          return '<li class="gw-' + (WARNA[it.jenis] || 'lain') + (it.rahasia ? ' tertutup' : '') + '">' +
            '<div class="top"><span><span class="gw-tgl">' + escapeHtml_(it.tanggal) + '</span><span class="gw-jenis">' +
            escapeHtml_(it.jenis) + '</span></span>' + badgeStatus_(it.status) + '</div>' +
            (it.judul ? '<div class="gw-judul">' + escapeHtml_(it.judul) + '</div>' : '') +
            it.rinci.map(function (x) { return '<div class="sub">' + escapeHtml_(x) + '</div>'; }).join('') +
            (it.guru && !it.rahasia ? '<div class="sub redup">' + escapeHtml_(it.guru) + '</div>' : '') + '</li>';
        }).join('') + '</ol>';
        if (res.total > res.item.length) html += '<div class="kosong">+' + (res.total - res.item.length) + ' catatan lama tidak ditampilkan.</div>';
      }
      isiHtml_('pj_isi', html + '</div>');
    }, function (m) { kartuGagal_('Gagal memuat: ' + m); });
  }
  return { cariDebounce: cariDebounce, pilih: pilih, buka: buka, tampil: tampil, ganti: ganti };
})();

/* =============== TAMPILAN: KONSELING INDIVIDU =============== */
var ViewKI = (function () {
  var siswaDipilih = null, timerCari = null;

  function muatAwal() {
    document.getElementById('ki_tanggal').valueAsDate = new Date();
    google.script.run.withSuccessHandler(function (opsi) {
      isiDropdown_('ki_bidang', opsi.bidang);
      isiDropdown_('ki_komponen', opsi.komponen);
      isiDropdown_('ki_topik', opsi.jenisMasalah);
    }).withFailureHandler(function (e) {
      tampilkanPesan('ki_pesan', 'Gagal memuat daftar bidang/topik: ' + pesanError_(e), 'error');
    }).bkOpsiReferensi();
  }

  function cariSiswaDebounce() { clearTimeout(timerCari); timerCari = setTimeout(cariSiswa, 300); }

  function cariSiswa() {
    var q = document.getElementById('ki_cariSiswa').value.trim();
    var kotak = document.getElementById('ki_hasilCari');
    if (!q) { kotak.style.display = 'none'; kotak.innerHTML = ''; return; }
    google.script.run.withSuccessHandler(function (daftar) {
      if (!daftar || !daftar.length) {
        kotak.innerHTML = '<div class="opsi">Tidak ditemukan.</div>'; kotak.style.display = 'block'; return;
      }
      var html = '';
      daftar.forEach(function (s, i) {
        html += '<button type="button" class="opsi" onclick="ViewKI.pilihSiswa(' + i + ')">' +
          '<b>' + escapeHtml_(s.nama) + '</b> -- ' + escapeHtml_(s.kelas) + ' (NIS ' + escapeHtml_(s.nis) + ')</button>';
      });
      kotak.innerHTML = html; kotak.style.display = 'block';
      window._hasilSiswaKI = daftar;
    }).bkCariSiswa(q, TOKEN);
  }

  function pilihSiswa(i) {
    siswaDipilih = window._hasilSiswaKI[i];
    document.getElementById('ki_blokCari').style.display = 'none';
    document.getElementById('ki_hasilCari').style.display = 'none';
    document.getElementById('ki_siswaTerpilih').style.display = 'flex';
    document.getElementById('ki_labelSiswaTerpilih').textContent =
      siswaDipilih.nama + ' -- ' + siswaDipilih.kelas + ' (NIS ' + siswaDipilih.nis + ')';
  }

  function batalPilihSiswa() {
    siswaDipilih = null;
    document.getElementById('ki_blokCari').style.display = 'block';
    document.getElementById('ki_siswaTerpilih').style.display = 'none';
    document.getElementById('ki_cariSiswa').value = '';
    document.getElementById('ki_cariSiswa').focus();
  }

  function simpan() {
    if (!siswaDipilih) { tampilkanPesan('ki_pesan', 'Pilih siswa terlebih dahulu.', 'error'); return; }
    var bidang = document.getElementById('ki_bidang').value;
    if (!bidang) { tampilkanPesan('ki_pesan', 'Pilih bidang layanan.', 'error'); return; }

    var payload = {
      nis: siswaDipilih.nis,
      tanggal: document.getElementById('ki_tanggal').value,
      bidang: bidang,
      komponen: document.getElementById('ki_komponen').value,
      topik: document.getElementById('ki_topik').value,
      ringkasan: document.getElementById('ki_ringkasan').value,
      tindakLanjut: document.getElementById('ki_tindakLanjut').value,
      status: document.getElementById('ki_status').value,
      tglBerikutnya: document.getElementById('ki_tglBerikutnya').value
    };

    var btn = document.getElementById('ki_btnSimpan');
    btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Menyimpan...';

    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false; btn.textContent = 'Simpan Catatan';
        if (res && res.ok) {
          tampilkanPesan('ki_pesan', 'Tersimpan.', 'sukses');
          batalPilihSiswa();
          document.getElementById('ki_ringkasan').value = '';
          document.getElementById('ki_tindakLanjut').value = '';
          setTimeout(function () { APP.pindah('ringkasan'); }, 900);
        } else {
          tampilkanPesan('ki_pesan', (res && res.pesan) || 'Gagal menyimpan.', 'error');
        }
      })
      .withFailureHandler(function (e) {
        btn.disabled = false; btn.textContent = 'Simpan Catatan';
        tampilkanPesan('ki_pesan', 'Terjadi kesalahan: ' + pesanError_(e), 'error');
      })
      .bkSimpanKonseling(payload, TOKEN);
  }

  return { muatAwal: muatAwal, cariSiswaDebounce: cariSiswaDebounce, pilihSiswa: pilihSiswa,
           batalPilihSiswa: batalPilihSiswa, simpan: simpan };
})();

/* =============== TAMPILAN: KONSELING KELOMPOK =============== */
var ViewKK = (function () {
  var peserta = [], timerCari = null;

  function muatAwal() {
    document.getElementById('kk_tanggal').valueAsDate = new Date();
    google.script.run.withSuccessHandler(function (daftar) { isiDropdown_('kk_kelas', daftar); }).bkDaftarKelas();
    google.script.run.withSuccessHandler(function (opsi) { isiDropdown_('kk_bidang', opsi.bidang); }).bkOpsiReferensi();
    renderPeserta();
  }

  function cariSiswaDebounce() { clearTimeout(timerCari); timerCari = setTimeout(cariSiswa, 300); }

  function cariSiswa() {
    var q = document.getElementById('kk_cariSiswa').value.trim();
    var kotak = document.getElementById('kk_hasilCari');
    if (!q) { kotak.style.display = 'none'; kotak.innerHTML = ''; return; }
    google.script.run.withSuccessHandler(function (daftar) {
      var sisa = (daftar || []).filter(function (s) { return !peserta.some(function (p) { return p.nis === s.nis; }); });
      if (!sisa.length) { kotak.innerHTML = '<div class="opsi">Tidak ada hasil baru.</div>'; kotak.style.display = 'block'; return; }
      var html = '';
      sisa.forEach(function (s, i) {
        html += '<button type="button" class="opsi" onclick="ViewKK.tambahPeserta(' + i + ')">' +
          '<b>' + escapeHtml_(s.nama) + '</b> -- ' + escapeHtml_(s.kelas) + ' (NIS ' + escapeHtml_(s.nis) + ')</button>';
      });
      kotak.innerHTML = html; kotak.style.display = 'block';
      window._hasilSiswaKK = sisa;
    }).bkCariSiswa(q, TOKEN);
  }

  function tambahPeserta(i) {
    peserta.push(window._hasilSiswaKK[i]);
    document.getElementById('kk_cariSiswa').value = '';
    document.getElementById('kk_hasilCari').style.display = 'none';
    renderPeserta();
  }

  function hapusPeserta(nis) {
    peserta = peserta.filter(function (p) { return p.nis !== nis; });
    renderPeserta();
  }

  function renderPeserta() {
    document.getElementById('kk_jumlahPeserta').textContent = peserta.length;
    var wrap = document.getElementById('kk_daftarPeserta');
    if (!peserta.length) { wrap.innerHTML = '<p class="kecil">Belum ada peserta ditambahkan.</p>'; return; }
    var html = '';
    peserta.forEach(function (p) {
      html += '<div class="siswa-terpilih" style="margin-top:6px;">' +
        '<span>' + escapeHtml_(p.nama) + ' -- ' + escapeHtml_(p.kelas) + '</span>' +
        '<button type="button" class="link-aksi" onclick="ViewKK.hapusPeserta(\'' + p.nis + '\')">Hapus</button></div>';
    });
    wrap.innerHTML = html;
  }

  function simpan() {
    if (!peserta.length) { tampilkanPesan('kk_pesan', 'Tambahkan minimal satu peserta.', 'error'); return; }
    var kelas = document.getElementById('kk_kelas').value;
    var topik = document.getElementById('kk_topik').value.trim();
    if (!kelas) { tampilkanPesan('kk_pesan', 'Pilih kelas sasaran.', 'error'); return; }
    if (!topik) { tampilkanPesan('kk_pesan', 'Isi topik.', 'error'); return; }

    var payload = {
      tanggal: document.getElementById('kk_tanggal').value,
      kelas: kelas, topik: topik,
      bidang: document.getElementById('kk_bidang').value,
      nisPeserta: peserta.map(function (p) { return p.nis; }),
      ringkasan: document.getElementById('kk_ringkasan').value,
      tindakLanjut: document.getElementById('kk_tindakLanjut').value
    };

    var btn = document.getElementById('kk_btnSimpan');
    btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Menyimpan...';

    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false; btn.textContent = 'Simpan Catatan';
        if (res && res.ok) {
          tampilkanPesan('kk_pesan', 'Tersimpan.', 'sukses');
          peserta = []; renderPeserta();
          document.getElementById('kk_ringkasan').value = '';
          document.getElementById('kk_tindakLanjut').value = '';
          document.getElementById('kk_topik').value = '';
          setTimeout(function () { APP.pindah('ringkasan'); }, 900);
        } else {
          tampilkanPesan('kk_pesan', (res && res.pesan) || 'Gagal menyimpan.', 'error');
        }
      })
      .withFailureHandler(function (e) {
        btn.disabled = false; btn.textContent = 'Simpan Catatan';
        tampilkanPesan('kk_pesan', 'Terjadi kesalahan: ' + pesanError_(e), 'error');
      })
      .bkSimpanKelompok(payload, TOKEN);
  }

  return { muatAwal: muatAwal, cariSiswaDebounce: cariSiswaDebounce, tambahPeserta: tambahPeserta,
           hapusPeserta: hapusPeserta, simpan: simpan };
})();

/* =============== TAMPILAN: LAYANAN KLASIKAL =============== */
var ViewKL = (function () {
  function muatAwal() {
    document.getElementById('kl_tanggal').valueAsDate = new Date();
    google.script.run.withSuccessHandler(function (daftar) { isiDropdown_('kl_kelas', daftar); }).bkDaftarKelas();
    google.script.run.withSuccessHandler(function (opsi) { isiDropdown_('kl_bidang', opsi.bidang); }).bkOpsiReferensi();
  }

  function simpan() {
    var kelas = document.getElementById('kl_kelas').value;
    var topik = document.getElementById('kl_topik').value.trim();
    if (!kelas) { tampilkanPesan('kl_pesan', 'Pilih kelas.', 'error'); return; }
    if (!topik) { tampilkanPesan('kl_pesan', 'Isi topik.', 'error'); return; }

    var hadirRaw = document.getElementById('kl_hadir').value.trim();
    if (hadirRaw && isNaN(Number(hadirRaw))) { tampilkanPesan('kl_pesan', 'Jumlah hadir harus berupa angka.', 'error'); return; }

    var payload = {
      tanggal: document.getElementById('kl_tanggal').value, kelas: kelas, topik: topik,
      bidang: document.getElementById('kl_bidang').value,
      metode: document.getElementById('kl_metode').value,
      media: document.getElementById('kl_media').value,
      hadir: hadirRaw,
      catatan: document.getElementById('kl_catatan').value
    };

    var btn = document.getElementById('kl_btnSimpan');
    btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Menyimpan...';

    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false; btn.textContent = 'Simpan Catatan';
        if (res && res.ok) {
          tampilkanPesan('kl_pesan', 'Tersimpan.', 'sukses');
          document.getElementById('kl_topik').value = '';
          document.getElementById('kl_hadir').value = '';
          document.getElementById('kl_catatan').value = '';
          setTimeout(function () { APP.pindah('ringkasan'); }, 900);
        } else {
          tampilkanPesan('kl_pesan', (res && res.pesan) || 'Gagal menyimpan.', 'error');
        }
      })
      .withFailureHandler(function (e) {
        btn.disabled = false; btn.textContent = 'Simpan Catatan';
        tampilkanPesan('kl_pesan', 'Terjadi kesalahan: ' + pesanError_(e), 'error');
      })
      .bkSimpanKlasikal(payload, TOKEN);
  }

  return { muatAwal: muatAwal, simpan: simpan };
})();

/* =============== TAMPILAN: KUNJUNGAN RUMAH =============== */
var ViewKR = (function () {
  var siswaDipilih = null, timerCari = null;

  function muatAwal() { document.getElementById('kr_tanggal').valueAsDate = new Date(); }

  function cariSiswaDebounce() { clearTimeout(timerCari); timerCari = setTimeout(cariSiswa, 300); }

  function cariSiswa() {
    var q = document.getElementById('kr_cariSiswa').value.trim();
    var kotak = document.getElementById('kr_hasilCari');
    if (!q) { kotak.style.display = 'none'; kotak.innerHTML = ''; return; }
    google.script.run.withSuccessHandler(function (daftar) {
      if (!daftar || !daftar.length) {
        kotak.innerHTML = '<div class="opsi">Tidak ditemukan.</div>'; kotak.style.display = 'block'; return;
      }
      var html = '';
      daftar.forEach(function (s, i) {
        html += '<button type="button" class="opsi" onclick="ViewKR.pilihSiswa(' + i + ')">' +
          '<b>' + escapeHtml_(s.nama) + '</b> -- ' + escapeHtml_(s.kelas) + ' (NIS ' + escapeHtml_(s.nis) + ')</button>';
      });
      kotak.innerHTML = html; kotak.style.display = 'block';
      window._hasilSiswaKR = daftar;
    }).bkCariSiswa(q, TOKEN);
  }

  function pilihSiswa(i) {
    siswaDipilih = window._hasilSiswaKR[i];
    document.getElementById('kr_blokCari').style.display = 'none';
    document.getElementById('kr_hasilCari').style.display = 'none';
    document.getElementById('kr_siswaTerpilih').style.display = 'flex';
    document.getElementById('kr_labelSiswaTerpilih').textContent =
      siswaDipilih.nama + ' -- ' + siswaDipilih.kelas + ' (NIS ' + siswaDipilih.nis + ')';
  }

  function batalPilihSiswa() {
    siswaDipilih = null;
    document.getElementById('kr_blokCari').style.display = 'block';
    document.getElementById('kr_siswaTerpilih').style.display = 'none';
    document.getElementById('kr_cariSiswa').value = '';
    document.getElementById('kr_cariSiswa').focus();
  }

  function simpan() {
    if (!siswaDipilih) { tampilkanPesan('kr_pesan', 'Pilih siswa terlebih dahulu.', 'error'); return; }
    var tujuan = document.getElementById('kr_tujuan').value.trim();
    if (!tujuan) { tampilkanPesan('kr_pesan', 'Isi tujuan kunjungan.', 'error'); return; }

    var payload = {
      nis: siswaDipilih.nis,
      tanggal: document.getElementById('kr_tanggal').value,
      tujuan: tujuan,
      hasil: document.getElementById('kr_hasil').value,
      tindakLanjut: document.getElementById('kr_tindakLanjut').value
    };

    var btn = document.getElementById('kr_btnSimpan');
    btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Menyimpan...';

    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false; btn.textContent = 'Simpan Catatan';
        if (res && res.ok) {
          tampilkanPesan('kr_pesan', 'Tersimpan.', 'sukses');
          batalPilihSiswa();
          document.getElementById('kr_tujuan').value = '';
          document.getElementById('kr_hasil').value = '';
          document.getElementById('kr_tindakLanjut').value = '';
          setTimeout(function () { APP.pindah('ringkasan'); }, 900);
        } else {
          tampilkanPesan('kr_pesan', (res && res.pesan) || 'Gagal menyimpan.', 'error');
        }
      })
      .withFailureHandler(function (e) {
        btn.disabled = false; btn.textContent = 'Simpan Catatan';
        tampilkanPesan('kr_pesan', 'Terjadi kesalahan: ' + pesanError_(e), 'error');
      })
      .bkSimpanKunjungan(payload, TOKEN);
  }

  return { muatAwal: muatAwal, cariSiswaDebounce: cariSiswaDebounce, pilihSiswa: pilihSiswa,
           batalPilihSiswa: batalPilihSiswa, simpan: simpan };
})();

/* =============== TAMPILAN: TINDAK LANJUT =============== */
var ViewTL = (function () {
  var siswaDipilih = null, timerCari = null;

  function muatAwal() { document.getElementById('tl_tanggal').valueAsDate = new Date(); }

  function cariSiswaDebounce() { clearTimeout(timerCari); timerCari = setTimeout(cariSiswa, 300); }

  function cariSiswa() {
    var q = document.getElementById('tl_cariSiswa').value.trim();
    var kotak = document.getElementById('tl_hasilCari');
    if (!q) { kotak.style.display = 'none'; kotak.innerHTML = ''; return; }
    google.script.run.withSuccessHandler(function (daftar) {
      if (!daftar || !daftar.length) {
        kotak.innerHTML = '<div class="opsi">Tidak ditemukan.</div>'; kotak.style.display = 'block'; return;
      }
      var html = '';
      daftar.forEach(function (s, i) {
        html += '<button type="button" class="opsi" onclick="ViewTL.pilihSiswa(' + i + ')">' +
          '<b>' + escapeHtml_(s.nama) + '</b> -- ' + escapeHtml_(s.kelas) + ' (NIS ' + escapeHtml_(s.nis) + ')</button>';
      });
      kotak.innerHTML = html; kotak.style.display = 'block';
      window._hasilSiswaTL = daftar;
    }).bkCariSiswa(q, TOKEN);
  }

  function pilihSiswa(i) {
    siswaDipilih = window._hasilSiswaTL[i];
    document.getElementById('tl_blokCari').style.display = 'none';
    document.getElementById('tl_hasilCari').style.display = 'none';
    document.getElementById('tl_siswaTerpilih').style.display = 'flex';
    document.getElementById('tl_labelSiswaTerpilih').textContent =
      siswaDipilih.nama + ' -- ' + siswaDipilih.kelas + ' (NIS ' + siswaDipilih.nis + ')';
  }

  function batalPilihSiswa() {
    siswaDipilih = null;
    document.getElementById('tl_blokCari').style.display = 'block';
    document.getElementById('tl_siswaTerpilih').style.display = 'none';
    document.getElementById('tl_cariSiswa').value = '';
    document.getElementById('tl_cariSiswa').focus();
  }

  function simpan() {
    if (!siswaDipilih) { tampilkanPesan('tl_pesan', 'Pilih siswa terlebih dahulu.', 'error'); return; }
    var jenis = document.getElementById('tl_jenis').value.trim();
    if (!jenis) { tampilkanPesan('tl_pesan', 'Isi jenis tindak lanjut.', 'error'); return; }

    var payload = {
      nis: siswaDipilih.nis,
      tanggal: document.getElementById('tl_tanggal').value,
      sumber: document.getElementById('tl_sumber').value,
      jenis: jenis,
      pihak: document.getElementById('tl_pihak').value,
      status: document.getElementById('tl_status').value,
      evaluasi: document.getElementById('tl_evaluasi').value
    };

    var btn = document.getElementById('tl_btnSimpan');
    btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Menyimpan...';

    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false; btn.textContent = 'Simpan Catatan';
        if (res && res.ok) {
          tampilkanPesan('tl_pesan', 'Tersimpan.', 'sukses');
          batalPilihSiswa();
          document.getElementById('tl_jenis').value = '';
          document.getElementById('tl_pihak').value = '';
          document.getElementById('tl_evaluasi').value = '';
          setTimeout(function () { APP.pindah('ringkasan'); }, 900);
        } else {
          tampilkanPesan('tl_pesan', (res && res.pesan) || 'Gagal menyimpan.', 'error');
        }
      })
      .withFailureHandler(function (e) {
        btn.disabled = false; btn.textContent = 'Simpan Catatan';
        tampilkanPesan('tl_pesan', 'Terjadi kesalahan: ' + pesanError_(e), 'error');
      })
      .bkSimpanTindakLanjut(payload, TOKEN);
  }

  return { muatAwal: muatAwal, cariSiswaDebounce: cariSiswaDebounce, pilihSiswa: pilihSiswa,
           batalPilihSiswa: batalPilihSiswa, simpan: simpan };
})();

/* =============== TAMPILAN: SUSUN RPL =============== */
var ViewRPL = (function () {
  function muatAwal() {
    google.script.run.withSuccessHandler(function (daftar) { isiDropdown_('rpl_kelas', daftar); }).bkDaftarKelas();
    google.script.run.withSuccessHandler(function (opsi) {
      isiDropdown_('rpl_komponen', opsi.komponen);
      isiDropdown_('rpl_bidang', opsi.bidang);
    }).bkOpsiReferensi();
  }

  function ambilNilai_() {
    return {
      kelas: document.getElementById('rpl_kelas').value,
      komponen: document.getElementById('rpl_komponen').value,
      bidang: document.getElementById('rpl_bidang').value,
      topik: document.getElementById('rpl_topik').value.trim(),
      fungsi: document.getElementById('rpl_fungsi').value.trim(),
      tujuan: document.getElementById('rpl_tujuan').value.trim(),
      metode: document.getElementById('rpl_metode').value.trim(),
      media: document.getElementById('rpl_media').value.trim(),
      waktu: document.getElementById('rpl_waktu').value.trim(),
      pendahuluan: document.getElementById('rpl_pendahuluan').value.trim(),
      inti: document.getElementById('rpl_inti').value.trim(),
      penutup: document.getElementById('rpl_penutup').value.trim(),
      evalProses: document.getElementById('rpl_evalProses').value.trim(),
      evalHasil: document.getElementById('rpl_evalHasil').value.trim()
    };
  }

  function susun() {
    var payload = ambilNilai_();
    if (!payload.kelas) { tampilkanPesan('rpl_pesan', 'Pilih kelas sasaran.', 'error'); return; }
    if (!payload.topik) { tampilkanPesan('rpl_pesan', 'Isi topik/tema layanan.', 'error'); return; }

    document.getElementById('rpl_hasilDoc').style.display = 'none';
    var btn = document.getElementById('rpl_btnSusun');
    btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>Menyusun dokumen...';

    google.script.run
      .withSuccessHandler(function (res) {
        btn.disabled = false; btn.textContent = 'Susun & Buat Google Doc';
        if (res && res.ok) {
          tampilkanPesan('rpl_pesan', 'RPL berhasil dibuat: ' + res.nama, 'sukses');
          document.getElementById('rpl_tautanDoc').href = res.url;
          document.getElementById('rpl_hasilDoc').style.display = 'block';
        } else {
          tampilkanPesan('rpl_pesan', (res && res.pesan) || 'Gagal menyusun RPL.', 'error');
        }
      })
      .withFailureHandler(function (e) {
        btn.disabled = false; btn.textContent = 'Susun & Buat Google Doc';
        tampilkanPesan('rpl_pesan', 'Terjadi kesalahan: ' + pesanError_(e), 'error');
      })
      .bkSusunRPL(payload, TOKEN);
  }

  return { muatAwal: muatAwal, susun: susun };
})();

/* =============== TAMPILAN: PANEL SISWA =============== */
var ViewSiswa = (function () {
  function daftar_(elId, items, kosong, baris) {
    document.getElementById(elId).innerHTML = items.length
      ? items.map(baris).join('')
      : '<div class="kosong">' + kosong + '</div>';
  }
  function sub_(bagian) {
    return '<div class="sub">' + bagian.filter(Boolean).map(escapeHtml_).join(' &middot; ') + '</div>';
  }
  function badge_(status) {
    // Nama kelas CSS hanya dari daftar tetap -- isi sel tidak masuk ke atribut.
    return ['Berjalan', 'Selesai', 'Dirujuk'].indexOf(status) >= 0
      ? '<span class="badge ' + status + '">' + status + '</span>' : '';
  }
  function kegiatan_(k) {
    return '<div class="list-item"><div class="top"><span>' + escapeHtml_(k.topik || '-') + '</span></div>' +
      sub_([k.tanggal, k.bidang, k.guruBK]) + '</div>';
  }

  function sapa() { sapaan_('ss_tanggal', 'ss_sapa'); }

  /** Identitas (Beranda) dan riwayat layanan datang dari satu panggilan bkPanelSiswa. */
  function muat() {
    document.getElementById('sm_pesan').className = 'pesan';
    ['ss_identitas', 'ss_konseling', 'ss_kelompok', 'ss_klasikal'].forEach(function (id) {
      if (!document.getElementById(id).textContent.trim()) document.getElementById(id).innerHTML = kerangka_(2);
    });
    google.script.run
      .withSuccessHandler(function (res) {
        if (!res || !res.ok) {
          document.getElementById('ss_identitas').innerHTML =
            '<div class="kosong">' + escapeHtml_((res && res.pesan) || 'Gagal memuat data.') + '</div>';
          return;
        }
        var d = res.identitas;
        var kolom = [['NIS', d.nis], ['Nama', d.nama], ['Kelas', d.kelas], ['Jenis Kelamin', d.jk],
                     ['Wali', d.wali], ['Kontak', d.kontak], ['Guru BK', d.guruBK], ['Status', d.status]];
        document.getElementById('ss_identitas').innerHTML = '<dl class="identitas">' +
          kolom.map(function (k) { return '<dt>' + k[0] + '</dt><dd>' + escapeHtml_(k[1] || '-') + '</dd>'; }).join('') +
          '</dl>';

        daftar_('ss_konseling', res.konseling, 'Belum ada catatan konseling individu.', function (k) {
          return '<div class="list-item"><div class="top"><span>' + escapeHtml_(k.topik || k.bidang || 'Konseling') +
            '</span>' + badge_(k.status) + '</div>' +
            sub_([k.tanggal, k.bidang, k.guruBK]) +
            (k.tglBerikut ? sub_(['Sesi berikutnya: ' + k.tglBerikut]) : '') + '</div>';
        });
        daftar_('ss_kelompok', res.kelompok, 'Belum pernah mengikuti konseling kelompok.', kegiatan_);
        daftar_('ss_klasikal', res.klasikal, 'Belum ada layanan klasikal untuk kelas Anda.', kegiatan_);
      })
      .withFailureHandler(function (e) {
        document.getElementById('ss_identitas').innerHTML =
          '<div class="kosong">Gagal memuat: ' + escapeHtml_(pesanError_(e)) + '</div>';
      })
      .bkPanelSiswa(TOKEN);
  }
  return { muat: muat, sapa: sapa };
})();

/* =============== PEMBANTU: layanan responsif, jurnal & laporan =============== */
var MOOD_URUT = ['Senang', 'Tenang', 'Biasa', 'Lelah', 'Cemas', 'Sedih', 'Marah'];
// Wajah digambar sendiri (bukan emoji) supaya tampil sama di semua HP.
// mata: 'titik' | 'tutup' | 'garis'; alis: garis tambahan opsional.
var MOOD_INFO = {
  Senang: { warna: '#1F6B4A', mata: 'titik', mulut: 'M8 13.5q4 4.5 8 0' },
  Tenang: { warna: '#6BA88A', mata: 'tutup', mulut: 'M9 14.5q3 2.2 6 0' },
  Biasa:  { warna: '#A9A3B0', mata: 'titik', mulut: 'M9 15h6' },
  Lelah:  { warna: '#D9A64E', mata: 'garis', mulut: 'M10 15.5h4' },
  Cemas:  { warna: '#D2774A', mata: 'titik', mulut: 'M8 15.5q1-1.2 2 0t2 0t2 0t2 0', alis: 'M7.6 8.2l2.6-.9M16.4 8.2l-2.6-.9' },
  Sedih:  { warna: '#B05038', mata: 'titik', mulut: 'M8.5 16.5q3.5-3.5 7 0' },
  Marah:  { warna: '#8A2C24', mata: 'titik', mulut: 'M9 16q3-2 6 0', alis: 'M7.5 7.6l3 1.6M16.5 7.6l-3 1.6' }
};
function wajah_(m, kecil) {
  var w = MOOD_INFO[m]; if (!w) return '';
  var mata = w.mata === 'tutup' ? '<path d="M8 10.5q1-1 2 0M14 10.5q1-1 2 0"/>'
    : w.mata === 'garis' ? '<path d="M8 10.5h2M14 10.5h2"/>'
    : '<circle class="isi-mata" cx="9" cy="10" r="1.1"/><circle class="isi-mata" cx="15" cy="10" r="1.1"/>';
  return '<svg class="wajah' + (kecil ? ' kecil-w' : '') + '" viewBox="0 0 24 24" aria-hidden="true" style="--w:' + w.warna + '">' +
    '<circle class="muka" cx="12" cy="12" r="9.5"/>' + mata + (w.alis ? '<path d="' + w.alis + '"/>' : '') +
    '<path d="' + w.mulut + '"/></svg>';
}
var BADGE_BOLEH = ['Berjalan', 'Selesai', 'Dirujuk', 'Baru', 'Diproses', 'Tersedia', 'Dipesan', 'Dibatalkan', 'Terjadwal'];

function panggil_(nama, args, ok, gagal) {
  var r = google.script.run.withSuccessHandler(ok).withFailureHandler(function (e) { gagal(pesanError_(e)); });
  r[nama].apply(r, args);
}
function sibuk_(id, teks) {
  var b = document.getElementById(id);
  if (!b.dataset.teks) b.dataset.teks = b.textContent;
  b.disabled = true;
  b.innerHTML = '<span class="spinner' + (b.classList.contains('sekunder') ? ' gelap' : '') + '"></span>' + teks;
}
function pulih_(id) {
  var b = document.getElementById(id);
  b.disabled = false;
  b.textContent = b.dataset.teks || b.textContent;
}
/** Panggil server dengan tombol sibuk + pesan galat seragam. o: {btn, sibuk, pesan, nama, args, sukses} */
function kirim_(o) {
  if (o.btn) sibuk_(o.btn, o.sibuk || 'Menyimpan...');
  panggil_(o.nama, o.args, function (res) {
    if (o.btn) pulih_(o.btn);
    if (res && res.ok) o.sukses(res);
    else tampilkanPesan(o.pesan, (res && res.pesan) || 'Gagal. Coba lagi.', 'error');
  }, function (m) {
    if (o.btn) pulih_(o.btn);
    tampilkanPesan(o.pesan, 'Terjadi kesalahan: ' + m, 'error');
  });
}
function isiHtml_(id, html) { document.getElementById(id).innerHTML = html; }
function memuat_(id) { isiHtml_(id, kerangka_(3)); }
function kosong_(id, teks) { isiHtml_(id, '<div class="kosong">' + escapeHtml_(teks) + '</div>'); }
function badgeStatus_(status) {
  return BADGE_BOLEH.indexOf(status) >= 0 ? '<span class="badge ' + status + '">' + status + '</span>' : '';
}
function subBaris_(bagian) {
  var isi = bagian.filter(Boolean).map(escapeHtml_).join(' &middot; ');
  return isi ? '<div class="sub">' + isi + '</div>' : '';
}
function tglLokal_(d) {
  function dua(n) { return (n < 10 ? '0' : '') + n; }
  return d.getFullYear() + '-' + dua(d.getMonth() + 1) + '-' + dua(d.getDate());
}
function unduhPdf_(res) {
  var biner = atob(res.b64), byte = new Uint8Array(biner.length);
  for (var i = 0; i < biner.length; i++) byte[i] = biner.charCodeAt(i);
  var url = URL.createObjectURL(new Blob([byte], { type: 'application/pdf' }));
  var a = document.createElement('a');
  a.href = url; a.download = res.nama; a.target = '_self';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
}

/* =============== SISWA: MOOD HARI INI =============== */
var SiswaMood = (function () {
  var pilihan = '';

  function gambar() {
    isiHtml_('sm_pilihan', MOOD_URUT.map(function (m, i) {
      return '<button type="button" class="' + (m === pilihan ? 'aktif' : '') + '" aria-pressed="' + (m === pilihan) +
        '" onclick="SiswaMood.pilih(' + i + ')">' + wajah_(m) + m + '</button>';
    }).join(''));
  }
  function pilih(i) { pilihan = MOOD_URUT[i]; gambar(); }

  function muat() {
    pilihan = ''; gambar();
    document.getElementById('sm_catatan').value = '';
    isiHtml_('sm_riwayat', '');
    panggil_('bkMoodSiswa', [TOKEN], function (res) {
      if (!res || !res.ok) return;
      if (res.hariIni) {
        pilihan = MOOD_INFO[res.hariIni.mood] ? res.hariIni.mood : '';
        document.getElementById('sm_catatan').value = res.hariIni.catatan || '';
        gambar();
      }
      document.getElementById('sm_status').textContent = res.hariIni
        ? 'Mood hari ini sudah tersimpan. Kamu masih bisa menggantinya.' : 'Bagaimana perasaanmu hari ini?';
      isiHtml_('sm_riwayat', res.riwayat.map(function (r) {
        var info = MOOD_INFO[r.mood];
        return info ? '<span>' + wajah_(r.mood, true) + escapeHtml_(r.tanggal) + ' &middot; ' + r.mood + '</span>' : '';
      }).join(''));
    }, function () { /* kartu tetap bisa dipakai */ });
  }

  function simpan() {
    if (!pilihan) { tampilkanPesan('sm_pesan', 'Pilih salah satu mood dulu.', 'error'); return; }
    kirim_({ btn: 'sm_btn', pesan: 'sm_pesan', nama: 'bkMoodSimpan',
      args: [pilihan, document.getElementById('sm_catatan').value, TOKEN],
      sukses: function () { tampilkanPesan('sm_pesan', 'Tersimpan. Terima kasih sudah bercerita.', 'sukses'); muat(); } });
  }
  return { muat: muat, pilih: pilih, simpan: simpan };
})();

/* =============== SISWA: JANJI TEMU =============== */
var SiswaJanji = (function () {
  var slot = [], janji = [];

  function muat() {
    panggil_('bkJadwalSiswa', [TOKEN], function (res) {
      if (!res || !res.ok) return;
      slot = res.tersedia; janji = res.janji;
      var sel = document.getElementById('sj_slot');
      sel.innerHTML = '';
      var awal = document.createElement('option');
      awal.value = ''; awal.textContent = slot.length ? '-- Pilih Waktu --' : 'Belum ada waktu yang dibuka guru BK';
      sel.appendChild(awal);
      slot.forEach(function (s, i) {
        var o = document.createElement('option');
        o.value = i;
        o.textContent = s.tanggal + ', ' + s.jam + ' - ' + s.guruBK + (s.tempat ? ' (' + s.tempat + ')' : '');
        sel.appendChild(o);
      });
      document.getElementById('sj_btn').disabled = !slot.length;
      isiHtml_('sj_janji', janji.map(function (j, i) {
        return '<div class="list-item"><div class="top"><span>' + escapeHtml_(j.tanggal + ', ' + j.jam) + '</span>' +
          badgeStatus_(j.status) + '</div>' + subBaris_([j.guruBK, j.tempat]) + subBaris_([j.keperluan]) +
          (j.bisaBatal ? '<button type="button" class="link-aksi" onclick="SiswaJanji.batal(' + i + ')">Batalkan Janji</button>' : '') +
          '</div>';
      }).join(''));
    }, function () { /* abaikan */ });
  }

  function pesan() {
    var s = slot[Number(document.getElementById('sj_slot').value)];
    if (document.getElementById('sj_slot').value === '' || !s) { tampilkanPesan('sj_pesan', 'Pilih waktu dulu.', 'error'); return; }
    kirim_({ btn: 'sj_btn', pesan: 'sj_pesan', nama: 'bkJadwalPesan',
      args: [s.id, document.getElementById('sj_keperluan').value, TOKEN],
      sukses: function () {
        tampilkanPesan('sj_pesan', 'Janji temu dibuat: ' + s.tanggal + ', ' + s.jam + ' dengan ' + s.guruBK + '.', 'sukses');
        document.getElementById('sj_keperluan').value = '';
        muat();
      } });
  }

  function batal(i) {
    var j = janji[i];
    if (!j) return;
    kirim_({ pesan: 'sj_pesan', nama: 'bkJadwalBatal', args: [j.id, TOKEN],
      sukses: function () { tampilkanPesan('sj_pesan', 'Janji temu dibatalkan.', 'sukses'); muat(); } });
  }
  return { muat: muat, pesan: pesan, batal: batal };
})();

/* =============== SISWA: KOTAK CURHAT =============== */
var SiswaAduan = (function () {
  function kirim() {
    var payload = {
      kategori: document.getElementById('sa_kategori').value,
      isi: document.getElementById('sa_isi').value,
      kejadian: document.getElementById('sa_kejadian').value,
      sertakanNama: document.getElementById('sa_nama').checked
    };
    if (!payload.kategori) { tampilkanPesan('sa_pesan', 'Pilih tentang apa laporanmu.', 'error'); return; }
    if (payload.isi.trim().length < 10) { tampilkanPesan('sa_pesan', 'Ceritakan sedikit lebih lengkap.', 'error'); return; }
    kirim_({ btn: 'sa_btn', sibuk: 'Mengirim...', pesan: 'sa_pesan', nama: 'bkAduanKirim', args: [payload, TOKEN],
      sukses: function () {
        tampilkanPesan('sa_pesan', 'Laporan terkirim. Terima kasih sudah berani bercerita.', 'sukses');
        ['sa_kategori', 'sa_isi', 'sa_kejadian'].forEach(function (id) { document.getElementById(id).value = ''; });
        document.getElementById('sa_nama').checked = false;
      } });
  }
  return { kirim: kirim };
})();

/* =============== GURU: MOOD SISWA =============== */
var ViewMood = (function () {
  var kelasTerisi = false;

  function segmen_(m, persen, jumlah) {
    return jumlah ? '<i style="width:' + persen + '%;background:' + MOOD_INFO[m].warna + ';" title="' + m + ': ' + jumlah + '"></i>' : '';
  }

  function muat() {
    memuat_('gm_sebaran'); isiHtml_('gm_tren', ''); isiHtml_('gm_perhatian', '');
    panggil_('bkMoodRekap', [document.getElementById('gm_hari').value, document.getElementById('gm_kelas').value, TOKEN], function (res) {
      if (!res || !res.ok) { kosong_('gm_sebaran', (res && res.pesan) || 'Gagal memuat data.'); return; }
      if (!kelasTerisi) {
        kelasTerisi = true;
        var sel = document.getElementById('gm_kelas');
        res.daftarKelas.forEach(function (k) {
          var o = document.createElement('option'); o.value = k; o.textContent = k; sel.appendChild(o);
        });
      }
      var semua = res.total.reduce(function (a, b) { return a + b; }, 0);
      var maks = Math.max.apply(null, res.total.concat([1]));
      document.getElementById('gm_kPengisi').textContent = res.pengisi;
      document.getElementById('gm_kPositif').textContent = semua ? Math.round((res.total[0] + res.total[1]) / semua * 100) + '%' : '-';
      document.getElementById('gm_kPerhatian').textContent = res.perhatian.length;

      if (!semua) {
        kosong_('gm_sebaran', 'Belum ada siswa yang mengisi mood pada rentang ini.');
      } else {
        isiHtml_('gm_sebaran', res.mood.map(function (m, i) {
          return '<div class="grafik-baris"><span class="lbl">' + wajah_(m, true) + m + '</span>' +
            '<span class="batang">' + segmen_(m, res.total[i] / maks * 100, res.total[i]) + '</span>' +
            '<span class="nilai">' + res.total[i] + ' (' + Math.round(res.total[i] / semua * 100) + '%)</span></div>';
        }).join(''));
      }
      isiHtml_('gm_legenda', res.mood.map(function (m) {
        return '<span><i style="background:' + MOOD_INFO[m].warna + ';"></i>' + m + '</span>';
      }).join(''));
      isiHtml_('gm_tren', res.harian.map(function (h) {
        return '<div class="grafik-baris"><span class="lbl">' + escapeHtml_(h.tanggal) + '</span><span class="batang">' +
          res.mood.map(function (m, i) { return segmen_(m, h.total ? h.jumlah[i] / h.total * 100 : 0, h.jumlah[i]); }).join('') +
          '</span><span class="nilai">' + h.total + ' siswa</span></div>';
      }).join(''));

      if (!res.perhatian.length) {
        kosong_('gm_perhatian', 'Tidak ada siswa binaan Anda yang perlu perhatian khusus saat ini.');
      } else {
        isiHtml_('gm_perhatian', res.perhatian.map(function (p) {
          return '<div class="list-item"><div class="top"><span>' + escapeHtml_(p.nama || '(tanpa nama)') + '</span>' +
            '<span class="badge Baru">' + Number(p.jumlah) + ' kali</span></div>' +
            subBaris_([p.kelas, 'Terakhir: ' + p.mood + ' (' + p.tanggal + ')']) + subBaris_([p.catatan]) + '</div>';
        }).join(''));
      }
    }, function (m) { kosong_('gm_sebaran', 'Gagal memuat: ' + m); });
  }
  return { muat: muat };
})();

/* =============== GURU: JADWAL TATAP MUKA =============== */
var ViewJadwal = (function () {
  var daftar = [];

  function muatAwal() { document.getElementById('jd_tanggal').value = tglLokal_(new Date()); }

  function muat() {
    memuat_('jd_daftar');
    panggil_('bkJadwalGuru', [TOKEN], function (res) {
      if (!res || !res.ok) { kosong_('jd_daftar', (res && res.pesan) || 'Gagal memuat data.'); return; }
      daftar = res.daftar;
      if (!daftar.length) { kosong_('jd_daftar', 'Belum ada waktu yang Anda buka.'); return; }
      isiHtml_('jd_daftar', daftar.map(function (j, i) {
        var aksi = '';
        if (j.status === 'Tersedia') aksi = '<button type="button" class="link-aksi" onclick="ViewJadwal.aksi(' + i + ',\'hapus\')">Hapus</button>';
        if (j.status === 'Dipesan') {
          aksi = '<button type="button" class="link-aksi" onclick="ViewJadwal.aksi(' + i + ',\'selesai\')">Tandai Selesai</button>' +
            '<button type="button" class="link-aksi" onclick="ViewJadwal.aksi(' + i + ',\'batal\')">Batalkan</button>';
        }
        return '<div class="list-item"><div class="top"><span>' + escapeHtml_(j.tanggal + ', ' + j.jam) + '</span>' +
          badgeStatus_(j.status) + '</div>' +
          subBaris_([j.tempat, j.status === 'Tersedia' && j.lewat ? 'Sudah lewat, tidak dipesan' : '']) +
          (j.nama ? subBaris_([j.nama + (j.kelas ? ' (' + j.kelas + ')' : ''), j.keperluan]) : '') +
          (aksi ? '<div class="aksi-baris">' + aksi + '</div>' : '') + '</div>';
      }).join(''));
    }, function (m) { kosong_('jd_daftar', 'Gagal memuat: ' + m); });
  }

  function tambah() {
    var payload = {
      tanggal: document.getElementById('jd_tanggal').value,
      jamMulai: document.getElementById('jd_mulai').value,
      jamSelesai: document.getElementById('jd_selesai').value,
      tempat: document.getElementById('jd_tempat').value
    };
    if (!payload.tanggal || !payload.jamMulai || !payload.jamSelesai) {
      tampilkanPesan('jd_pesan', 'Isi tanggal, jam mulai, dan jam selesai.', 'error'); return;
    }
    kirim_({ btn: 'jd_btn', pesan: 'jd_pesan', nama: 'bkJadwalTambah', args: [payload, TOKEN],
      sukses: function () {
        tampilkanPesan('jd_pesan', 'Waktu dibuka. Siswa sudah bisa memesannya.', 'sukses');
        // Jam selesai jadi jam mulai berikutnya, supaya cepat membuka beberapa waktu berurutan.
        document.getElementById('jd_mulai').value = payload.jamSelesai;
        document.getElementById('jd_selesai').value = '';
        muat();
      } });
  }

  function aksi(i, jenis) {
    var j = daftar[i];
    if (!j) return;
    document.getElementById('jd_pesanDaftar').className = 'pesan';
    kirim_({ pesan: 'jd_pesanDaftar', nama: 'bkJadwalAksi', args: [j.id, jenis, TOKEN], sukses: muat });
  }
  return { muatAwal: muatAwal, muat: muat, tambah: tambah, aksi: aksi };
})();

/* =============== GURU: PENGADUAN =============== */
var ViewAduan = (function () {
  var daftar = [];

  function muat() {
    memuat_('ad_daftar');
    document.getElementById('ad_pesan').className = 'pesan';
    panggil_('bkAduanDaftar', [TOKEN], function (res) {
      if (!res || !res.ok) { kosong_('ad_daftar', (res && res.pesan) || 'Gagal memuat data.'); return; }
      daftar = res.daftar;
      if (!daftar.length) { kosong_('ad_daftar', 'Belum ada pengaduan yang masuk.'); return; }
      isiHtml_('ad_daftar', daftar.map(function (a, i) {
        return '<div class="list-item"><div class="top"><span>' + escapeHtml_(a.kategori || 'Laporan') + '</span>' +
          badgeStatus_(a.status) + '</div>' +
          subBaris_([a.tanggal, 'Pelapor: ' + a.pelapor, a.oleh ? 'Ditangani: ' + a.oleh : '']) +
          '<div class="isi-laporan">' + escapeHtml_(a.isi) + '</div>' +
          (a.kejadian ? subBaris_(['Kejadian: ' + a.kejadian]) : '') +
          '<div class="aksi-baris"><select id="ad_st_' + i + '" aria-label="Status">' +
          res.status.map(function (s) { return '<option' + (s === a.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
          '</select><input type="text" id="ad_ct_' + i + '" maxlength="500" placeholder="Catatan penanganan" aria-label="Catatan penanganan">' +
          '<button type="button" class="btn kecil" onclick="ViewAduan.simpan(' + i + ')">Simpan</button></div></div>';
      }).join('') + (res.total > daftar.length ? '<div class="kosong">+' + (res.total - daftar.length) + ' laporan lama ada di tab PENGADUAN.</div>' : ''));
      // Catatan diisi lewat .value supaya isi sel tidak pernah masuk ke atribut HTML.
      daftar.forEach(function (a, i) { document.getElementById('ad_ct_' + i).value = a.catatan; });
    }, function (m) { kosong_('ad_daftar', 'Gagal memuat: ' + m); });
  }

  function simpan(i) {
    var a = daftar[i];
    if (!a) return;
    kirim_({ pesan: 'ad_pesan', nama: 'bkAduanUbah',
      args: [a.id, document.getElementById('ad_st_' + i).value, document.getElementById('ad_ct_' + i).value, TOKEN],
      sukses: muat });
  }
  return { muat: muat, simpan: simpan };
})();

/* =============== GURU: JURNAL HARIAN & LAPORAN BULANAN =============== */
var ViewJurnal = (function () {
  var NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus',
                    'September', 'Oktober', 'November', 'Desember'];
  var entri = [];

  function bulan_() { return document.getElementById('jr_bulan').value; }
  function samarkan_() { return document.getElementById('jr_samarkan').checked; }
  function semua_() { return document.getElementById('lp_cakupan').value === 'semua'; }

  function muatAwal() {
    var sel = document.getElementById('jr_bulan'), d = new Date();
    sel.innerHTML = '';
    for (var i = 0; i < 12; i++) {
      var b = new Date(d.getFullYear(), d.getMonth() - i, 1);
      var o = document.createElement('option');
      o.value = tglLokal_(b).slice(0, 7);
      o.textContent = NAMA_BULAN[b.getMonth()] + ' ' + b.getFullYear();
      sel.appendChild(o);
    }
    document.getElementById('jr_tanggal').value = tglLokal_(d);
  }

  function gantiBulan() { muat(); laporan(); }

  function muat() {
    memuat_('jr_daftar');
    document.getElementById('jr_pesanPdf').className = 'pesan';
    panggil_('bkJurnalBulan', [bulan_(), samarkan_(), TOKEN], function (res) {
      if (!res || !res.ok) { kosong_('jr_daftar', (res && res.pesan) || 'Gagal memuat data.'); return; }
      entri = res.entri;
      document.getElementById('jr_judulBulan').textContent = res.bulanTeks;
      if (!entri.length) { kosong_('jr_daftar', 'Belum ada kegiatan tercatat di bulan ini.'); return; }
      isiHtml_('jr_daftar', entri.map(function (e, i) {
        return '<div class="list-item"><div class="top"><span>' + escapeHtml_(e.kegiatan) + '</span>' +
          (e.id ? '<button type="button" class="link-aksi" onclick="ViewJurnal.hapus(' + i + ')">Hapus</button>' : '') + '</div>' +
          subBaris_([e.tanggal, e.jam, e.sasaran]) + subBaris_([e.hasil]) + '</div>';
      }).join(''));
    }, function (m) { kosong_('jr_daftar', 'Gagal memuat: ' + m); });
  }

  function tambah() {
    var payload = {
      tanggal: document.getElementById('jr_tanggal').value,
      jam: document.getElementById('jr_jam').value,
      kegiatan: document.getElementById('jr_kegiatan').value,
      sasaran: document.getElementById('jr_sasaran').value,
      hasil: document.getElementById('jr_hasil').value
    };
    if (!payload.tanggal) { tampilkanPesan('jr_pesan', 'Isi tanggal.', 'error'); return; }
    if (!payload.kegiatan.trim()) { tampilkanPesan('jr_pesan', 'Isi kegiatan.', 'error'); return; }
    kirim_({ btn: 'jr_btn', pesan: 'jr_pesan', nama: 'bkJurnalTambah', args: [payload, TOKEN],
      sukses: function () {
        tampilkanPesan('jr_pesan', 'Tersimpan ke jurnal.', 'sukses');
        ['jr_kegiatan', 'jr_sasaran', 'jr_hasil', 'jr_jam'].forEach(function (id) { document.getElementById(id).value = ''; });
        // Tampilkan bulan dari catatan yang baru disimpan bila ada di daftar pilihan.
        var sel = document.getElementById('jr_bulan'), b = payload.tanggal.slice(0, 7);
        if (sel.value !== b && sel.querySelector('option[value="' + b + '"]')) { sel.value = b; laporan(); }
        muat();
      } });
  }

  function hapus(i) {
    var e = entri[i];
    if (!e || !e.id) return;
    kirim_({ pesan: 'jr_pesanPdf', nama: 'bkJurnalHapus', args: [e.id, TOKEN], sukses: muat });
  }

  function pdfJurnal() {
    document.getElementById('jr_pesanPdf').className = 'pesan';
    kirim_({ btn: 'jr_btnPdf', sibuk: 'Menyiapkan PDF...', pesan: 'jr_pesanPdf', nama: 'bkJurnalPdf',
      args: [bulan_(), samarkan_(), TOKEN],
      sukses: function (res) { unduhPdf_(res); tampilkanPesan('jr_pesanPdf', 'PDF diunduh: ' + res.nama, 'sukses'); } });
  }

  function laporan() {
    memuat_('lp_isi');
    document.getElementById('lp_pesan').className = 'pesan';
    panggil_('bkLaporanBulan', [bulan_(), semua_(), TOKEN], function (res) {
      if (!res || !res.ok) { kosong_('lp_isi', (res && res.pesan) || 'Gagal memuat data.'); return; }
      isiHtml_('lp_isi', '<p class="kecil">' + escapeHtml_(res.bulanTeks + ' - ' + res.cakupan) + '</p>' +
        res.bagian.map(function (b) {
          return '<h3 class="sub-judul">' + escapeHtml_(b.judul) + '</h3>' + (b.baris.length
            ? b.baris.map(function (r) {
                return '<div class="info-baris"><span>' + escapeHtml_(r[0]) + '</span><b>' + escapeHtml_(r[1]) + '</b></div>';
              }).join('')
            : '<p class="kecil">Belum ada data di bulan ini.</p>');
        }).join(''));
    }, function (m) { kosong_('lp_isi', 'Gagal memuat: ' + m); });
  }

  function pdfLaporan() {
    document.getElementById('lp_pesan').className = 'pesan';
    kirim_({ btn: 'lp_btnPdf', sibuk: 'Menyiapkan PDF...', pesan: 'lp_pesan', nama: 'bkLaporanPdf',
      args: [bulan_(), semua_(), TOKEN],
      sukses: function (res) { unduhPdf_(res); tampilkanPesan('lp_pesan', 'PDF diunduh: ' + res.nama, 'sukses'); } });
  }

  return { muatAwal: muatAwal, muat: muat, gantiBulan: gantiBulan, tambah: tambah, hapus: hapus,
           pdfJurnal: pdfJurnal, laporan: laporan, pdfLaporan: pdfLaporan };
})();

/* =============== PROFIL (guru BK & siswa) =============== */
var ViewProfil = (function () {
  var data = null, timerCari = null, hasilCari = [], siswaDipilih = null, yakinSampai = 0;
  var UKURAN_FOTO = 256, MAKS_FOTO = 40000; // server menolak di atas 45.000 karakter

  function el(id) { return document.getElementById(id); }

  function pasangAvatar(p) {
    document.querySelectorAll('.avatar-saya').forEach(function (a) { a.innerHTML = avatarHtml_(p.foto, p.panggilan || p.nama); });
    document.querySelectorAll('.user-saya').forEach(function (s) { s.textContent = p.username ? '@' + p.username : 'Profil saya'; });
    document.querySelectorAll('.nama-asli').forEach(function (s) { s.textContent = p.nama; });
  }

  function muatAvatar() {
    panggil_('bkProfilSaya', [TOKEN], function (res) {
      if (res && res.ok) { data = res; pasangAvatar(res); }
    }, function () { /* inisial tetap kosong, tidak mengganggu */ });
  }

  function isi(p) {
    data = p;
    pasangAvatar(p);
    el('pf_username').value = p.username || '';
    el('pf_panggilan').value = p.panggilan || '';
    el('pf_tentang').value = p.tentang || '';
    el('pf_info').textContent = p.info || '';
    el('pf_userTampil').hidden = !p.username;
    el('pf_userTampil').textContent = p.username ? '@' + p.username : '';
    el('pf_hapusFoto').hidden = !p.foto;
    var guru = p.peran === 'guru', kata = guru ? 'PIN' : 'Password';
    el('pf_judulSandi').textContent = 'Ganti ' + kata;
    el('pf_btnSandi').textContent = 'Ganti ' + kata;
    var lbl = document.querySelectorAll('#view-profil .lbl-sandi');
    lbl[0].textContent = kata + ' Lama'; lbl[1].textContent = kata + ' Baru'; lbl[2].textContent = 'Ulangi ' + kata + ' Baru';
    ['pf_lama', 'pf_baru', 'pf_ulang'].forEach(function (id) { el(id).setAttribute('inputmode', guru ? 'numeric' : 'text'); });
    el('pf_aturanSandi').textContent = guru ? '4-8 angka.' : 'Minimal 6 karakter dan mengandung huruf. Jangan pakai tanggal lahir atau nama.';
  }

  function muat() {
    ['pf_pesan', 'pf_pesanFoto', 'pf_pesanSandi', 'rs_pesan'].forEach(function (id) { el(id).className = 'pesan'; });
    if (data) isi(data);
    panggil_('bkProfilSaya', [TOKEN], function (res) {
      if (!res || !res.ok) { tampilkanPesan('pf_pesan', (res && res.pesan) || 'Gagal memuat profil.', 'error'); return; }
      isi(res);
    }, function (m) { tampilkanPesan('pf_pesan', 'Gagal memuat profil: ' + m, 'error'); });
  }

  function simpan() {
    var u = el('pf_username').value.trim().replace(/^@/, '').toLowerCase();
    el('pf_username').value = u;
    if (u && !/^[a-z0-9_.]{3,20}$/.test(u)) {
      tampilkanPesan('pf_pesan', 'Username 3-20 karakter: huruf kecil, angka, titik, atau garis bawah.', 'error'); return;
    }
    var baru = { username: u, panggilan: el('pf_panggilan').value.trim(), tentang: el('pf_tentang').value.trim() };
    kirim_({ btn: 'pf_btn', pesan: 'pf_pesan', nama: 'bkProfilSimpan', args: [baru, TOKEN],
      sukses: function () {
        tampilkanPesan('pf_pesan', 'Profil tersimpan.', 'sukses');
        isi(Object.assign({}, data, baru));
      } });
  }

  /* ---- Atur foto: geser & perbesar di dalam lingkaran sebelum disimpan ---- */
  // potong: { img, url, s (sisi area px), dasar (skala "menutupi"), z (zoom 1-4), x, y (posisi foto), titik (jari/mouse aktif) }
  var potong = null, kendaliTerpasang = false;

  function pasangPotong() {
    var p = potong, uk = p.dasar * p.z;
    var lebar = p.img.naturalWidth * uk, tinggi = p.img.naturalHeight * uk;
    // Foto selalu menutupi seluruh area, jadi tidak ada celah kosong di dalam lingkaran.
    p.x = Math.min(0, Math.max(p.s - lebar, p.x));
    p.y = Math.min(0, Math.max(p.s - tinggi, p.y));
    var g = el('pf_gambar');
    g.style.width = lebar + 'px'; g.style.height = tinggi + 'px';
    g.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)';
    el('pf_zoom').value = p.z;
  }
  /** Perbesar ke z; titik (cx, cy) di area -- tengah bila kosong -- tetap di tempat. */
  function zoomKe(z, cx, cy) {
    var p = potong;
    if (!p) return;
    z = Math.min(4, Math.max(1, z));
    if (cx == null) { cx = p.s / 2; cy = p.s / 2; }
    var k = z / p.z;
    p.x = cx - (cx - p.x) * k; p.y = cy - (cy - p.y) * k; p.z = z;
    pasangPotong();
  }
  function geser(dx, dy) { potong.x += dx; potong.y += dy; pasangPotong(); }

  function pasangKendali() {
    kendaliTerpasang = true;
    var area = el('pf_area');
    function pos(e) { var r = area.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    area.addEventListener('pointerdown', function (e) {
      if (!potong) return;
      try { area.setPointerCapture(e.pointerId); } catch (err) { /* tetap jalan tanpa capture */ }
      potong.titik[e.pointerId] = pos(e);
    });
    area.addEventListener('pointermove', function (e) {
      var p = potong;
      if (!p || !p.titik[e.pointerId]) return;
      var baru = pos(e), lama = p.titik[e.pointerId], ids = Object.keys(p.titik);
      if (ids.length === 2) { // cubit dua jari = perbesar/perkecil
        var lain = p.titik[ids[0] === String(e.pointerId) ? ids[1] : ids[0]];
        var dLama = Math.hypot(lama.x - lain.x, lama.y - lain.y), dBaru = Math.hypot(baru.x - lain.x, baru.y - lain.y);
        if (dLama > 0) zoomKe(p.z * dBaru / dLama, (baru.x + lain.x) / 2, (baru.y + lain.y) / 2);
      } else {
        geser(baru.x - lama.x, baru.y - lama.y);
      }
      p.titik[e.pointerId] = baru;
    });
    function lepas(e) { if (potong) delete potong.titik[e.pointerId]; }
    area.addEventListener('pointerup', lepas);
    area.addEventListener('pointercancel', lepas);
    area.addEventListener('wheel', function (e) {
      if (!potong) return;
      e.preventDefault();
      var t = pos(e);
      zoomKe(potong.z * (e.deltaY < 0 ? 1.1 : 1 / 1.1), t.x, t.y);
    }, { passive: false });
    area.addEventListener('keydown', function (e) {
      if (!potong) return;
      var arah = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
      if (arah) { e.preventDefault(); geser(arah[0], arah[1]); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomKe(potong.z * 1.1); }
      else if (e.key === '-') { e.preventDefault(); zoomKe(potong.z / 1.1); }
    });
    el('pf_zoom').addEventListener('input', function () { zoomKe(Number(this.value)); });
    // Tombol Esc / tutup jendela = batal.
    el('pf_potong').addEventListener('close', function () { if (potong) tutupPotong(); });
  }

  function bukaPotong(file) {
    if (!kendaliTerpasang) pasangKendali();
    var url = URL.createObjectURL(file), img = el('pf_gambar');
    img.onload = function () {
      el('pf_potong').showModal(); // dibuka dulu supaya ukuran area bisa diukur
      var s = el('pf_area').clientWidth, dasar = s / Math.min(img.naturalWidth, img.naturalHeight);
      potong = { img: img, url: url, s: s, dasar: dasar, z: 1, titik: {},
                 x: (s - img.naturalWidth * dasar) / 2, y: (s - img.naturalHeight * dasar) / 2 };
      pasangPotong();
      el('pf_area').focus();
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      tampilkanPesan('pf_pesanFoto', 'File ini tidak bisa dibaca sebagai gambar. Pilih JPG atau PNG.', 'error');
    };
    img.src = url;
  }

  function tutupPotong() {
    var p = potong;
    potong = null;
    if (p) URL.revokeObjectURL(p.url);
    var d = el('pf_potong');
    if (d.open) d.close();
    el('pf_gambar').removeAttribute('src');
  }
  function batalPotong() { tutupPotong(); }

  /** Ambil bagian di dalam area, kecilkan ke 256 px, simpan sebagai JPEG. */
  function simpanPotong() {
    var p = potong;
    if (!p) return;
    var uk = p.dasar * p.z, sisi = p.s / uk;
    var c = document.createElement('canvas');
    c.width = c.height = UKURAN_FOTO;
    var g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, UKURAN_FOTO, UKURAN_FOTO);
    g.drawImage(p.img, -p.x / uk, -p.y / uk, sisi, sisi, 0, 0, UKURAN_FOTO, UKURAN_FOTO);
    var q = 0.85, hasil;
    do { hasil = c.toDataURL('image/jpeg', q); q -= 0.1; } while (hasil.length > MAKS_FOTO && q > 0.3);
    tutupPotong();
    if (hasil.length > MAKS_FOTO) { tampilkanPesan('pf_pesanFoto', 'Foto terlalu rumit untuk dikecilkan. Coba foto lain.', 'error'); return; }
    simpanFoto(hasil, 'Foto profil diperbarui.');
  }

  function simpanFoto(foto, pesanOk) {
    if (!data) return;
    var lama = data.foto;
    pasangAvatar(Object.assign({}, data, { foto: foto })); // langsung terlihat; dibatalkan bila gagal
    el('pf_pesanFoto').className = 'pesan';
    panggil_('bkProfilSimpan', [{ foto: foto }, TOKEN], function (res) {
      // Isian lain yang belum disimpan tidak ditimpa.
      if (res && res.ok) { data.foto = foto; pasangAvatar(data); el('pf_hapusFoto').hidden = !foto; toast_(pesanOk, 'sukses'); return; }
      pasangAvatar(Object.assign({}, data, { foto: lama }));
      tampilkanPesan('pf_pesanFoto', (res && res.pesan) || 'Foto gagal disimpan.', 'error');
    }, function (m) {
      pasangAvatar(Object.assign({}, data, { foto: lama }));
      tampilkanPesan('pf_pesanFoto', 'Foto gagal disimpan: ' + m, 'error');
    });
  }

  function pilihFoto(input) {
    var f = input.files && input.files[0];
    input.value = '';
    if (!f) return;
    if (!/^image\//.test(f.type)) { tampilkanPesan('pf_pesanFoto', 'Pilih file gambar (JPG atau PNG).', 'error'); return; }
    el('pf_pesanFoto').className = 'pesan';
    bukaPotong(f);
  }
  function hapusFoto() { simpanFoto('', 'Foto profil dihapus.'); }

  function gantiSandi() {
    var guru = data && data.peran === 'guru';
    var lama = el('pf_lama').value, baru = el('pf_baru').value.trim(), ulang = el('pf_ulang').value.trim();
    var kata = guru ? 'PIN' : 'Password';
    if (!lama) { tampilkanPesan('pf_pesanSandi', 'Isi ' + kata + ' lama.', 'error'); return; }
    if (guru && !/^\d{4,8}$/.test(baru)) { tampilkanPesan('pf_pesanSandi', 'PIN baru harus 4-8 angka.', 'error'); return; }
    if (!guru && (baru.length < 6 || !/[a-z]/i.test(baru))) {
      tampilkanPesan('pf_pesanSandi', 'Password baru minimal 6 karakter dan mengandung huruf.', 'error'); return;
    }
    if (baru !== ulang) { tampilkanPesan('pf_pesanSandi', kata + ' baru dan ulangannya tidak sama.', 'error'); return; }
    kirim_({ btn: 'pf_btnSandi', pesan: 'pf_pesanSandi', nama: 'bkGantiSandi', args: [lama, baru, TOKEN],
      sukses: function () {
        ['pf_lama', 'pf_baru', 'pf_ulang'].forEach(function (id) { el(id).value = ''; });
        sembunyikanSandi_();
        tampilkanPesan('pf_pesanSandi', kata + ' berhasil diganti. Pakai ' + kata + ' baru saat masuk berikutnya.', 'sukses');
      } });
  }

  /* ---- Reset password siswa (khusus guru BK) ---- */
  function cariDebounce() { clearTimeout(timerCari); timerCari = setTimeout(cari, 300); }
  function cari() {
    var q = el('rs_cariSiswa').value.trim(), kotak = el('rs_hasilCari');
    if (!q) { kotak.style.display = 'none'; kotak.innerHTML = ''; return; }
    panggil_('bkCariSiswa', [q, TOKEN], function (daftar) {
      if (el('rs_cariSiswa').value.trim() !== q) return; // jawaban lama
      hasilCari = daftar || [];
      kotak.innerHTML = hasilCari.length ? hasilCari.map(function (s, i) {
        return '<button type="button" class="opsi" onclick="ViewProfil.pilihSiswa(' + i + ')"><b>' + escapeHtml_(s.nama) +
          '</b> -- ' + escapeHtml_(s.kelas) + ' (NIS ' + escapeHtml_(s.nis) + ')</button>';
      }).join('') : '<div class="opsi">Tidak ditemukan.</div>';
      kotak.style.display = 'block';
    }, function (m) { tampilkanPesan('rs_pesan', 'Gagal mencari: ' + m, 'error'); });
  }
  function pilihSiswa(i) {
    siswaDipilih = hasilCari[i];
    el('rs_blokCari').style.display = 'none';
    el('rs_hasilCari').style.display = 'none';
    el('rs_siswaTerpilih').style.display = 'flex';
    el('rs_label').textContent = siswaDipilih.nama + ' -- ' + siswaDipilih.kelas + ' (NIS ' + siswaDipilih.nis + ')';
    el('rs_hasil').hidden = true;
  }
  function batalSiswa() {
    siswaDipilih = null; yakinSampai = 0;
    el('rs_btn').textContent = 'Buat Password Baru';
    el('rs_blokCari').style.display = 'block';
    el('rs_siswaTerpilih').style.display = 'none';
    el('rs_cariSiswa').value = '';
    el('rs_cariSiswa').focus();
  }
  function reset() {
    if (!siswaDipilih) { tampilkanPesan('rs_pesan', 'Cari dan pilih siswanya dulu.', 'error'); return; }
    // Klik dua kali untuk yakin: password lama siswa langsung tidak berlaku.
    if (Date.now() > yakinSampai) {
      yakinSampai = Date.now() + 5000;
      el('rs_btn').textContent = 'Yakin? Klik Lagi untuk Mengganti';
      setTimeout(function () { if (Date.now() > yakinSampai) el('rs_btn').textContent = 'Buat Password Baru'; }, 5100);
      return;
    }
    yakinSampai = 0;
    el('rs_btn').textContent = 'Buat Password Baru';
    el('rs_btn').dataset.teks = 'Buat Password Baru';
    kirim_({ btn: 'rs_btn', sibuk: 'Membuat...', pesan: 'rs_pesan', nama: 'bkResetSandiSiswa', args: [siswaDipilih.nis, TOKEN],
      sukses: function (res) {
        el('rs_untuk').textContent = 'Password baru untuk ' + res.nama + ':';
        el('rs_sandi').textContent = res.password;
        el('rs_hasil').hidden = false;
      } });
  }
  function salin() {
    var t = el('rs_sandi').textContent;
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast_('Password disalin.', 'sukses'); });
  }

  function lupakan() {
    data = null; siswaDipilih = null;
    document.querySelectorAll('.avatar-saya').forEach(function (a) { a.innerHTML = ''; });
    document.querySelectorAll('.user-saya').forEach(function (s) { s.textContent = 'Profil saya'; });
    ['pf_username', 'pf_panggilan', 'pf_tentang', 'pf_lama', 'pf_baru', 'pf_ulang'].forEach(function (id) { el(id).value = ''; });
    el('rs_hasil').hidden = true;
    el('rs_blokCari').style.display = 'block';
    el('rs_siswaTerpilih').style.display = 'none';
    el('rs_cariSiswa').value = '';
  }

  return { muat: muat, muatAvatar: muatAvatar, lupakan: lupakan, simpan: simpan,
           batalPotong: batalPotong, simpanPotong: simpanPotong, pilihFoto: pilihFoto, hapusFoto: hapusFoto,
           gantiSandi: gantiSandi, cariDebounce: cariDebounce, pilihSiswa: pilihSiswa, batalSiswa: batalSiswa,
           reset: reset, salin: salin };
})();

document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('input[type=password]').forEach(pasangMata_);
});
document.addEventListener('DOMContentLoaded', APP.cekSesi);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});

/* =============== PASANG DI HP (PWA) =============== */
/* Chrome/Edge Android memberi jendela pasang bawaan (beforeinstallprompt).
   Safari iPhone tidak punya API itu, jadi tombol menampilkan petunjuk manual. */
var PasangApp = (function () {
  var tawaran = null;
  var terpasang = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

  function tampil() {
    document.querySelectorAll('.pasang-app').forEach(function (el) { el.hidden = terpasang; });
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); tawaran = e; });
  window.addEventListener('appinstalled', function () {
    terpasang = true; tawaran = null; tampil();
    toast_('Ruang BK terpasang. Buka dari layar utama HP.', 'sukses');
  });

  function pasang(btn) {
    if (tawaran) {
      tawaran.prompt();
      tawaran.userChoice.finally(function () { tawaran = null; });
      return;
    }
    var ua = navigator.userAgent;
    var ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var petunjuk = btn.closest('.pasang-app').querySelector('.pasang-petunjuk');
    // Tanpa tawaran dari Chrome, biasanya karena sudah terpasang (guru & siswa memakai aplikasi yang sama).
    petunjuk.textContent = ios
      ? 'Di iPhone/iPad: buka halaman ini di Safari, ketuk tombol Bagikan (kotak dengan panah ke atas), lalu pilih "Tambahkan ke Layar Utama".'
      : 'Ruang BK sepertinya sudah terpasang di perangkat ini. Guru dan siswa memakai aplikasi yang sama: buka Ruang BK dari layar utama, ' +
        'lalu masuk sesuai peran. Bila belum ada, buka menu browser (titik tiga), pilih "Instal aplikasi" atau "Tambahkan ke layar utama". ' +
        'Bila halaman ini dibuka dari WhatsApp/Instagram, buka dulu di Chrome.';
    petunjuk.hidden = false;
    petunjuk.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  document.addEventListener('DOMContentLoaded', tampil);
  return { pasang: pasang };
})();
