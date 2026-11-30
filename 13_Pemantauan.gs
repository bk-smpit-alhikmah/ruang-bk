/**
 * Aplikasi BK SMPIT Al-Hikmah -- Pemantauan untuk guru BK
 *  1. Radar Perhatian  : siswa yang mungkin perlu ditinjau, lengkap dengan alasannya.
 *  2. Pengingat        : janji temu & sesi lanjutan hari ini/besok, hal yang belum ditandai.
 *  3. Perjalanan Siswa : riwayat layanan BK satu siswa, urut waktu.
 *  4. Log Aktivitas    : siapa melihat/mengubah/mengekspor data sensitif (dipanggil dari doPost, 11_Api.gs).
 *
 * Radar hanya penanda untuk diperiksa guru, BUKAN kesimpulan tentang kondisi siswa.
 * Aturan kerahasiaan sama dengan bagian lain: isi konseling individu dan
 * kunjungan rumah hanya terbaca oleh guru BK yang mencatatnya.
 */
var BK_RADAR_DIAM_HARI = 14;    // kasus Berjalan tanpa catatan baru & tanpa jadwal lanjutan selama ini
var BK_RADAR_ULANG_HARI = 180;  // topik yang sama dicatat lagi setelah kasusnya Selesai, dalam rentang ini
var BK_ADUAN_TUNGGU_HARI = 2;   // pengaduan berstatus Baru lebih lama dari ini masuk pengingat
var BK_JANJI_LUPA_HARI = 14;    // janji temu lewat yang belum ditandai, dicari sampai sekian hari ke belakang

/** Konseling individu milik guru yang login, per NIS, urut tanggal (terlama dulu). */
function bkKiSaya_(sesi) {
  var kol = CFG.KI.KOL, saya = bkRapiNama_(sesi.nama), per = {};
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.KI);
  sh.getRange(CFG.KI.AWAL, 1, CFG.KI.AKHIR - CFG.KI.AWAL + 1, 13).getValues().forEach(function (r) {
    var nis = String(r[kol.NIS - 1]).trim();
    if (!nis || bkRapiNama_(r[kol.GURUBK - 1]) !== saya) return;
    (per[nis] = per[nis] || []).push({
      kunci: bkTglKunci_(r[kol.TGL - 1]), berikut: bkTglKunci_(r[kol.TGL_BERIKUT - 1]),
      topik: String(r[kol.TOPIK - 1] || '').trim(), status: String(r[kol.STATUS - 1] || '').trim()
    });
  });
  Object.keys(per).forEach(function (nis) {
    per[nis].sort(function (a, b) { return a.kunci < b.kunci ? -1 : a.kunci > b.kunci ? 1 : 0; });
  });
  return per;
}

/* ======================= 1 & 2. RADAR PERHATIAN + PENGINGAT ======================= */

function bkAgendaGuru(token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  var hariIni = bkHariIni_(), besok = bkGeserHari_(hariIni, 1);
  var peta = bkPetaSiswa_();
  var saya = bkRapiNama_(sesi.nama);
  var radar = {}, pengingat = [];

  function tandai(nis, jenis, teks) {
    var s = peta[nis] || {};
    var r = radar[nis] || (radar[nis] = { nis: nis, nama: s.nama || '(NIS ' + nis + ')', kelas: s.kelas || '', alasan: [] });
    r.alasan.push({ jenis: jenis, teks: teks });
  }
  function ingat(kunci, jam, jenis, teks, nis) {
    pengingat.push({ kunci: kunci, jam: jam || '', jenis: jenis, teks: teks, nis: nis || '',
                     kapan: kunci === hariIni ? 'Hari ini' : kunci === besok ? 'Besok' : kunci.slice(8) + '/' + kunci.slice(5, 7) });
  }
  function namaSiswa(nis) { return (peta[nis] && peta[nis].nama) || 'NIS ' + nis; }

  // Mood berat berulang (siswa binaan / tanpa guru BK, sama seperti halaman Mood Siswa).
  bkMoodPerhatian_(sesi, bkBaris_('MOOD')).forEach(function (p) {
    if (p.nis) tandai(p.nis, 'mood', p.jumlah + ' kali mood berat dalam ' + BK_PERHATIAN_HARI +
      ' hari terakhir (terakhir: ' + p.mood + ', ' + p.tanggal + ')');
  });

  // Konseling individu milik sendiri.
  var ki = bkKiSaya_(sesi);
  var batasDiam = bkGeserHari_(hariIni, -BK_RADAR_DIAM_HARI);
  var batasUlang = bkGeserHari_(hariIni, -BK_RADAR_ULANG_HARI);
  Object.keys(ki).forEach(function (nis) {
    var catatan = ki[nis], akhir = catatan[catatan.length - 1];
    if (akhir.status === 'Berjalan') {
      if (akhir.berikut && akhir.berikut < hariIni) {
        tandai(nis, 'terlambat', 'Sesi lanjutan ' + bkTglTampil_(akhir.berikut) + ' terlewat, belum ada catatan baru');
      } else if (akhir.berikut === hariIni || akhir.berikut === besok) {
        ingat(akhir.berikut, '', 'Sesi lanjutan', namaSiswa(nis) + (akhir.topik ? ' · ' + akhir.topik : ''), nis);
      } else if (!akhir.berikut && akhir.kunci && akhir.kunci < batasDiam) {
        tandai(nis, 'diam', 'Kasus masih Berjalan tanpa catatan baru sejak ' + bkTglTampil_(akhir.kunci));
      }
    }
    // Topik yang sama dicatat lagi setelah kasusnya pernah ditandai Selesai.
    var selesai = {}, sudah = {};
    catatan.forEach(function (c) {
      if (!c.topik) return;
      if (selesai[c.topik] && c.kunci > selesai[c.topik] && c.kunci >= batasUlang && !sudah[c.topik]) {
        sudah[c.topik] = true;
        tandai(nis, 'ulang', 'Masalah "' + c.topik + '" muncul lagi (' + bkTglTampil_(c.kunci) +
          ') setelah kasusnya Selesai ' + bkTglTampil_(selesai[c.topik]));
      }
      if (c.status === 'Selesai') selesai[c.topik] = c.kunci;
    });
  });

  // Janji temu milik sendiri: hari ini/besok, dan yang sudah lewat tapi belum ditandai.
  var batasJanji = bkGeserHari_(hariIni, -BK_JANJI_LUPA_HARI);
  bkBaris_('JADWAL').forEach(function (r) {
    if (bkRapiNama_(r[4]) !== saya) return;
    var j = bkJadwalObj_(r);
    if (j.status !== 'Dipesan' || !j.kunci) return;
    var siapa = String(r[8] || '') + (r[9] ? ' (' + r[9] + ')' : '');
    var nis = String(r[7] || '').trim();
    if (bkJadwalLewat_(j)) {
      if (j.kunci >= batasJanji) ingat(j.kunci, j.mulai, 'Belum ditandai', 'Janji temu dengan ' + siapa +
        ' sudah lewat. Tandai Selesai atau Batalkan di Jadwal Tatap Muka.', nis);
    } else if (j.kunci === hariIni || j.kunci === besok) {
      ingat(j.kunci, j.mulai, 'Janji temu', siapa + (j.tempat ? ' · ' + j.tempat : ''), nis);
    }
  });

  // Pengaduan yang menunggu terlalu lama (dibagi ke semua guru BK).
  var batasAduan = bkGeserHari_(hariIni, -BK_ADUAN_TUNGGU_HARI);
  var aduanLama = bkBaris_('ADUAN').filter(function (r) {
    var k = bkTglKunci_(r[1]);
    return r[0] && String(r[6]).trim() === 'Baru' && k && k < batasAduan;
  }).length;
  if (aduanLama) ingat(hariIni, '', 'Pengaduan', aduanLama + ' pengaduan berstatus Baru lebih dari ' +
    BK_ADUAN_TUNGGU_HARI + ' hari.', '');

  var daftar = Object.keys(radar).map(function (n) { return radar[n]; }).sort(function (a, b) {
    return b.alasan.length - a.alasan.length || (a.nama < b.nama ? -1 : 1);
  });
  var hitung = { mood: 0, terlambat: 0, diam: 0, ulang: 0 };
  daftar.forEach(function (r) { r.alasan.forEach(function (a) { hitung[a.jenis]++; }); });
  pengingat.sort(function (a, b) {
    return a.kunci === b.kunci ? (a.jam < b.jam ? -1 : 1) : (a.kunci < b.kunci ? -1 : 1);
  });
  return { ok: true, radar: daftar, hitung: hitung, pengingat: pengingat };
}

/* ======================= 3. PERJALANAN SISWA ======================= */

/**
 * Semua layanan BK untuk satu siswa, terbaru dulu. Catatan milik guru lain
 * hanya ditampilkan sebagai "ada sesi dengan Guru X" supaya guru tahu harus
 * berkoordinasi dengan siapa, tanpa membaca isinya. Tindak lanjut & mood hanya
 * tampil bila siswa binaan Anda (atau belum punya guru BK), atau Anda sudah
 * pernah menanganinya.
 */
function bkPerjalananSiswa(nis, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  nis = String(nis || '').trim();
  if (!nis || nis.length > 30) return { ok: false, pesan: 'Pilih siswa dulu.' };
  var siswa = bkPetaSiswa_()[nis];
  if (!siswa) return { ok: false, pesan: 'Siswa tidak ditemukan.' };

  var saya = bkRapiNama_(sesi.nama);
  var hariIni = bkHariIni_();
  var akrab = !siswa.guruBK || bkRapiNama_(siswa.guruBK) === saya;
  var item = [];
  function tambah(kunci, jenis, judul, status, rinci, guru, rahasia) {
    if (!kunci) return;
    item.push({ kunci: kunci, tanggal: bkTglTampil_(kunci), jenis: jenis, judul: String(judul || ''),
                status: status || '', guru: guru || '', rahasia: !!rahasia,
                rinci: (rinci || []).filter(function (x) { return x; }).map(String) });
  }
  function baca(namaSheet, awal, akhir, lebar) {
    var sh = SpreadsheetApp.getActive().getSheetByName(namaSheet);
    return sh ? sh.getRange(awal, 1, akhir - awal + 1, lebar).getValues() : [];
  }
  var TERTUTUP = 'Isi catatan hanya bisa dibaca guru BK penangan.';

  // Konseling individu
  var kI = CFG.KI.KOL, berikutSaya = '';
  baca(CFG.SHEET.KI, CFG.KI.AWAL, CFG.KI.AKHIR, 13).forEach(function (r) {
    if (String(r[kI.NIS - 1]).trim() !== nis) return;
    var guru = String(r[kI.GURUBK - 1] || '').trim(), kunci = bkTglKunci_(r[kI.TGL - 1]);
    var status = String(r[kI.STATUS - 1] || '').trim();
    if (bkRapiNama_(guru) !== saya) { tambah(kunci, 'Konseling Individu', 'Sesi dengan ' + guru, status, [TERTUTUP], guru, true); return; }
    akrab = true;
    tambah(kunci, 'Konseling Individu', r[kI.TOPIK - 1] || r[kI.BIDANG - 1], status,
      [r[kI.BIDANG - 1] && 'Bidang: ' + r[kI.BIDANG - 1], r[kI.RINGKASAN - 1] && 'Ringkasan: ' + r[kI.RINGKASAN - 1],
       r[kI.TINDAK - 1] && 'Rencana: ' + r[kI.TINDAK - 1]], guru);
    // Baris disimpan berurutan, jadi baris terakhir yang menentukan apakah masih ada sesi lanjutan.
    var b = bkTglKunci_(r[kI.TGL_BERIKUT - 1]);
    berikutSaya = status === 'Berjalan' && b && b >= hariIni ? b : '';
  });
  if (berikutSaya) tambah(berikutSaya, 'Sesi Berikutnya', 'Sesi lanjutan yang sudah direncanakan', 'Terjadwal', [], sesi.nama);

  // Konseling kelompok
  var kK = CFG.KK.KOL;
  baca(CFG.SHEET.KK, CFG.KK.AWAL, CFG.KK.AKHIR, 10).forEach(function (r) {
    var ikut = String(r[kK.NIS_PESERTA - 1] || '').split(',').some(function (x) { return x.trim() === nis; });
    if (!ikut) return;
    var guru = String(r[kK.GURUBK - 1] || '').trim(), milik = bkRapiNama_(guru) === saya;
    if (milik) akrab = true;
    tambah(bkTglKunci_(r[kK.TGL - 1]), 'Konseling Kelompok', r[kK.TOPIK - 1], '',
      [r[kK.BIDANG - 1] && 'Bidang: ' + r[kK.BIDANG - 1], milik && r[kK.RINGKASAN - 1] && 'Ringkasan: ' + r[kK.RINGKASAN - 1]], guru);
  });

  // Layanan klasikal di kelas siswa sekarang
  var kL = CFG.KLASIKAL.KOL;
  if (siswa.kelas) {
    baca(CFG.SHEET.KLASIKAL, CFG.KLASIKAL.AWAL, CFG.KLASIKAL.AKHIR, 10).forEach(function (r) {
      if (!r[kL.TOPIK - 1] || String(r[kL.KELAS - 1]).trim() !== siswa.kelas) return;
      tambah(bkTglKunci_(r[kL.TGL - 1]), 'Layanan Klasikal', r[kL.TOPIK - 1], '',
        [r[kL.BIDANG - 1] && 'Bidang: ' + r[kL.BIDANG - 1]], String(r[kL.GURUBK - 1] || ''));
    });
  }

  // Kunjungan rumah
  var kR = CFG.KUNJUNGAN.KOL;
  baca(CFG.SHEET.KUNJUNGAN, CFG.KUNJUNGAN.AWAL, CFG.KUNJUNGAN.AKHIR, 9).forEach(function (r) {
    if (String(r[kR.NIS - 1]).trim() !== nis) return;
    var guru = String(r[kR.GURUBK - 1] || '').trim(), kunci = bkTglKunci_(r[kR.TGL - 1]);
    if (bkRapiNama_(guru) !== saya) { tambah(kunci, 'Kunjungan Rumah', 'Kunjungan oleh ' + guru, '', [TERTUTUP], guru, true); return; }
    akrab = true;
    tambah(kunci, 'Kunjungan Rumah', r[kR.TUJUAN - 1], '',
      [r[kR.HASIL - 1] && 'Hasil: ' + r[kR.HASIL - 1], r[kR.TINDAK - 1] && 'Tindak lanjut: ' + r[kR.TINDAK - 1]], guru);
  });

  // Janji temu siswa ini dengan Anda
  bkBaris_('JADWAL').forEach(function (r) {
    if (String(r[7]).trim() !== nis || bkRapiNama_(r[4]) !== saya) return;
    var j = bkJadwalObj_(r);
    akrab = true;
    tambah(j.kunci, 'Janji Temu', j.jam + (j.tempat ? ' · ' + j.tempat : ''), j.status,
      [r[10] && 'Keperluan: ' + String(r[10]).trim()], j.guruBK);
  });

  // Tindak lanjut: tab ini tidak mencatat nama guru, jadi dibatasi lewat "akrab".
  var kT = CFG.TINDAK_LANJUT.KOL;
  if (akrab) {
    baca(CFG.SHEET.TINDAK_LANJUT, CFG.TINDAK_LANJUT.AWAL, CFG.TINDAK_LANJUT.AKHIR, 9).forEach(function (r) {
      if (String(r[kT.NIS - 1]).trim() !== nis) return;
      tambah(bkTglKunci_(r[kT.TGL - 1]), 'Tindak Lanjut', r[kT.JENIS - 1], String(r[kT.STATUS - 1] || '').trim(),
        [r[kT.SUMBER - 1] && 'Sumber: ' + r[kT.SUMBER - 1], r[kT.PIHAK - 1] && 'Pihak: ' + r[kT.PIHAK - 1],
         r[kT.EVALUASI - 1] && 'Evaluasi: ' + r[kT.EVALUASI - 1]], '');
    });
  }

  // Mood 30 hari terakhir
  var mood = [];
  if (akrab) {
    var batas = bkGeserHari_(hariIni, -29);
    bkBaris_('MOOD').forEach(function (r) {
      var k = bkTglKunci_(r[0]);
      if (String(r[1]).trim() === nis && k >= batas && k <= hariIni) {
        mood.push({ kunci: k, tanggal: k.slice(8) + '/' + k.slice(5, 7), mood: String(r[4]).trim() });
      }
    });
    mood.sort(function (a, b) { return a.kunci < b.kunci ? -1 : 1; });
  }

  item.sort(function (a, b) { return a.kunci < b.kunci ? 1 : a.kunci > b.kunci ? -1 : 0; });
  // Tantangan & bacaan Ruang Siswa: sama seperti mood, hanya untuk guru BK yang menangani.
  var ruang = akrab ? bkAktivitasSiswa_(nis) : [];
  return { ok: true, akrab: akrab, total: item.length, item: item.slice(0, 200), mood: mood, ruang: ruang,
           siswa: { nis: nis, nama: siswa.nama, kelas: siswa.kelas, guruBK: siswa.guruBK } };
}

/* ======================= 4. LOG AKTIVITAS ======================= */

// Fungsi API yang dicatat. Aksi siswa (kirim pengaduan, isi mood, pesan janji)
// SENGAJA tidak dicatat: mencatat siapa & kapan mengirim pengaduan akan
// membuka identitas pelapor anonim.
var BK_LOG_AKSI = {
  bkMasukWeb: 'Masuk',
  bkSimpanKonseling: 'Catat konseling individu', bkSimpanKelompok: 'Catat konseling kelompok',
  bkSimpanKlasikal: 'Catat layanan klasikal', bkSimpanKunjungan: 'Catat kunjungan rumah',
  bkSimpanTindakLanjut: 'Catat tindak lanjut',
  bkPerjalananSiswa: 'Lihat perjalanan siswa', bkAduanDaftar: 'Lihat pengaduan', bkAduanUbah: 'Ubah pengaduan',
  bkJadwalAksi: 'Ubah jadwal', bkJurnalHapus: 'Hapus jurnal',
  bkJurnalPdf: 'Unduh jurnal PDF', bkLaporanPdf: 'Unduh laporan PDF',
  bkResetSandiSiswa: 'Reset password siswa', bkGantiSandi: 'Ganti password/PIN',
  bkKontenSimpan: 'Ubah konten siswa', bkKontenJadikanMingguIni: 'Atur giliran konten siswa'
};
// Argumen pertama fungsi ini adalah NIS.
var BK_LOG_ARG_NIS = { bkPerjalananSiswa: 1, bkResetSandiSiswa: 1 };

/** Dipanggil doPost setelah fungsi API selesai. Tidak pernah menggagalkan permintaan. */
function bkLogApi_(fn, args, hasil) {
  var aksi = BK_LOG_AKSI[fn];
  if (!aksi) return;
  try {
    var berhasil = !(hasil && hasil.ok === false);
    var peran, nama;
    if (fn === 'bkMasukWeb') {
      peran = args[0] === 'siswa' ? 'siswa' : 'guru';
      // Masuk siswa yang berhasil tidak dicatat (ratusan per hari, tidak sensitif).
      if (peran === 'siswa' && berhasil) return;
      nama = args[1];
    } else {
      var token = args.filter(function (a) { return typeof a === 'string' && /^[0-9a-f-]{36}$/i.test(a); })[0];
      var sesi = token ? bkSesiWeb_(token) : null;
      if (!sesi) return; // sesi habis: tidak ada data yang tersentuh
      peran = sesi.peran; nama = sesi.nama;
    }
    // Hanya penanda (NIS/ID), tidak pernah isi catatan.
    var detail = [];
    if (BK_LOG_ARG_NIS[fn] && typeof args[0] === 'string') detail.push('NIS ' + args[0]);
    args.forEach(function (a) {
      if (a && typeof a === 'object' && a.nis) detail.push('NIS ' + a.nis);
      else if (typeof a === 'string' && /^[0-9a-f]{8}$/.test(a)) detail.push('ID ' + a);
    });
    if (!berhasil) detail.push('GAGAL');
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      bkTulis_('LOG', 0, [Utilities.formatDate(new Date(), bkTz_(), 'yyyy-MM-dd HH:mm:ss'), peran,
                          bkTeks_(nama, 80), aksi, bkTeks_(detail.join(', '), 200)]);
    } finally { lock.releaseLock(); }
  } catch (e) {
    console.error('Log aktivitas gagal: ' + e.message);
  }
}
