/**
 * Aplikasi BK SMPIT Al-Hikmah -- Layanan Responsif untuk Siswa (Web App)
 *  1. Mood tracker harian  : siswa mengisi mood, guru BK melihat grafik & deteksi dini.
 *  2. Booking tatap muka   : guru BK membuka waktu, siswa membuat janji temu.
 *  3. Pengaduan anonim     : kotak curhat / lapor perundungan tanpa identitas.
 *
 * Tab MOOD_HARIAN, JADWAL_BK, PENGADUAN (dan JURNAL_HARIAN, lihat 10_Jurnal.gs)
 * dibuat otomatis saat pertama kali ada data, lalu disembunyikan seperti tab
 * rahasia lain. Urutan kolomnya ditentukan BK_TAB di bawah -- jangan digeser.
 */
var BK_MOOD = ['Senang', 'Tenang', 'Biasa', 'Lelah', 'Cemas', 'Sedih', 'Marah'];
// Mood yang dihitung untuk daftar "Perlu Perhatian".
var BK_MOOD_BERAT = ['Lelah', 'Cemas', 'Sedih', 'Marah'];
var BK_PERHATIAN_MIN = 3;   // kali mood berat ...
var BK_PERHATIAN_HARI = 7;  // ... dalam sekian hari terakhir

var BK_ADUAN_KATEGORI = ['Perundungan (bullying)', 'Kekerasan fisik', 'Pelecehan', 'Masalah pribadi',
                         'Masalah keluarga', 'Masalah belajar', 'Lainnya'];
var BK_ADUAN_STATUS = ['Baru', 'Diproses', 'Selesai'];
var BK_ADUAN_MAKS = 3;      // laporan per siswa per 6 jam (cegah spam)
var BK_JANJI_MAKS = 2;      // janji temu aktif per siswa

var BK_HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

// fmt: 'd' = tanggal, '@' = teks (NIS/jam tidak boleh berubah jadi angka).
var BK_TAB = {
  MOOD:   { judul: ['Tanggal', 'NIS', 'Nama', 'Kelas', 'Mood', 'Catatan'],
            fmt:   ['d', '@', '@', '@', '@', '@'] },
  JADWAL: { judul: ['ID', 'Tanggal', 'Jam Mulai', 'Jam Selesai', 'Guru BK', 'Tempat', 'Status',
                    'NIS', 'Nama', 'Kelas', 'Keperluan'],
            fmt:   ['@', 'd', '@', '@', '@', '@', '@', '@', '@', '@', '@'] },
  ADUAN:  { judul: ['ID', 'Tanggal', 'Kategori', 'Isi Laporan', 'Waktu/Tempat Kejadian', 'Pelapor',
                    'Status', 'Catatan Guru BK', 'Ditangani Oleh'],
            fmt:   ['@', 'd', '@', '@', '@', '@', '@', '@', '@'] },
  JURNAL: { judul: ['ID', 'Tanggal', 'Jam', 'Guru BK', 'Kegiatan', 'Sasaran', 'Hasil/Keterangan'],
            fmt:   ['@', 'd', '@', '@', '@', '@', '@'] },
  // Kunci = peran + NIS (siswa) / nama guru BK. Foto = gambar JPEG kecil (data URL) supaya tidak bergantung pada Drive.
  PROFIL: { judul: ['Kunci', 'Peran', 'Nama', 'Username', 'Nama Panggilan', 'Tentang', 'Foto', 'Diperbarui'],
            fmt:   ['@', '@', '@', '@', '@', '@', '@', 'd'] },
  // Waktu disimpan sebagai teks supaya jam tidak hilang oleh format tanggal.
  LOG:    { judul: ['Waktu', 'Peran', 'Nama', 'Aksi', 'Detail'],
            fmt:   ['@', '@', '@', '@', '@'] },
  // Tantangan Mingguan yang dijalankan siswa (14_KontenSiswa.gs). Minggu = tanggal Senin minggu itu.
  IKUT:   { judul: ['Minggu', 'NIS', 'Nama', 'Kelas', 'Tantangan', 'Cerita Siswa', 'Waktu'],
            fmt:   ['d', '@', '@', '@', '@', '@', '@'] },
  // Topik/cerita/karier yang dibuka siswa di Ruang Siswa.
  AKTIV:  { judul: ['Tanggal', 'Jam', 'NIS', 'Nama', 'Kelas', 'Fitur', 'Keterangan'],
            fmt:   ['d', '@', '@', '@', '@', '@', '@'] }
};

/* ======================= PEMBANTU UMUM ======================= */

var BK_SESI_HABIS = { ok: false, pesan: 'Sesi Anda berakhir. Silakan Masuk lagi.' };

function bkTz_() { return Session.getScriptTimeZone() || 'Asia/Jakarta'; }
function bkDuaDigit_(n) { return (n < 10 ? '0' : '') + n; }

/** Tanggal apa pun (Date / 'yyyy-MM-dd' / 'dd/MM/yyyy') -> kunci 'yyyy-MM-dd'. */
function bkTglKunci_(v) {
  if (!v) return '';
  if (Object.prototype.toString.call(v) === '[object Date]') {
    return isNaN(v.getTime()) ? '' : Utilities.formatDate(v, bkTz_(), 'yyyy-MM-dd');
  }
  var s = String(v).trim();
  var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return m[0];
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s);
  return m ? m[3] + '-' + bkDuaDigit_(Number(m[2])) + '-' + bkDuaDigit_(Number(m[1])) : '';
}

function bkKunciValid_(k) {
  if (typeof k !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(k)) return false;
  try { return bkTglKunci_(bkTglDariKunci_(k)) === k; } catch (e) { return false; }
}

/** Disimpan jam 12 siang supaya tanggal tidak bergeser bila zona waktu spreadsheet berbeda. */
function bkTglDariKunci_(k) { return Utilities.parseDate(k + ' 12:00', bkTz_(), 'yyyy-MM-dd HH:mm'); }
function bkHariIni_() { return Utilities.formatDate(new Date(), bkTz_(), 'yyyy-MM-dd'); }
function bkSekarangJam_() { return Utilities.formatDate(new Date(), bkTz_(), 'HH:mm'); }

function bkGeserHari_(kunci, n) {
  var d = bkTglDariKunci_(kunci);
  d.setDate(d.getDate() + n);
  return bkTglKunci_(d);
}

/** 'yyyy-MM-dd' -> 'Sen, 16/11/2026' */
function bkTglTampil_(kunci) {
  if (!kunci) return '';
  var d = bkTglDariKunci_(kunci);
  return BK_HARI[Number(Utilities.formatDate(d, bkTz_(), 'u')) % 7] + ', ' +
    Utilities.formatDate(d, bkTz_(), 'dd/MM/yyyy');
}

/** Isi sel jam (teks 'HH:mm' atau nilai waktu) -> 'HH:mm'. */
function bkJam_(v) {
  if (Object.prototype.toString.call(v) === '[object Date]') {
    return bkDuaDigit_(v.getHours()) + ':' + bkDuaDigit_(v.getMinutes());
  }
  var m = /^(\d{1,2})[:.](\d{2})/.exec(String(v || '').trim());
  return m ? bkDuaDigit_(Number(m[1])) + ':' + m[2] : '';
}

function bkJamValid_(s) { return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s); }

/**
 * Rapikan teks isian sebelum masuk sel: dipotong, dan diberi spasi di depan
 * bila diawali = + - @ supaya tidak pernah dibaca sebagai rumus spreadsheet.
 */
function bkTeks_(s, maks) {
  var t = String(s == null ? '' : s).replace(/\r/g, '').trim().slice(0, maks || 500);
  return /^[=+\-@]/.test(t) ? ' ' + t : t;
}

function bkIdBaru_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 8); }
function bkIdValid_(id) { return typeof id === 'string' && /^[0-9a-f]{8}$/.test(id); }

/** Tab layanan baru; dibuat + diberi judul + disembunyikan bila belum ada. Panggil di dalam kunci. */
function bkSheet_(kunci) {
  var ss = SpreadsheetApp.getActive();
  var nama = CFG.SHEET[kunci];
  var sh = ss.getSheetByName(nama);
  if (sh) return sh;
  var judul = BK_TAB[kunci].judul;
  sh = ss.insertSheet(nama, ss.getNumSheets());
  sh.getRange(1, 1, 1, judul.length).setValues([judul])
    .setFontWeight('bold').setBackground('#17703F').setFontColor('#FFFFFF');
  sh.setFrozenRows(1);
  if (CFG.TAB_RAHASIA.indexOf(nama) !== -1) sh.hideSheet();
  return sh;
}

/** Semua baris data (tanpa judul) tab layanan baru; [] bila tab belum ada. Baris ke-i = baris sheet i+2. */
function bkBaris_(kunci) {
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET[kunci]);
  if (!sh) return [];
  var n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, BK_TAB[kunci].judul.length).getValues();
}

/** Tulis satu baris utuh; baris = 0 berarti tambah di bawah. */
function bkTulis_(kunci, baris, nilai) {
  var sh = bkSheet_(kunci);
  var fmt = BK_TAB[kunci].fmt.map(function (f) { return f === 'd' ? 'dd/MM/yyyy' : '@'; });
  sh.getRange(baris || sh.getLastRow() + 1, 1, 1, nilai.length).setNumberFormats([fmt]).setValues([nilai]);
}

function bkDenganKunci_(fn) {
  var lock = LockService.getScriptLock();
  try { lock.waitLock(15000); } catch (e) {
    return { ok: false, pesan: 'Server sedang sibuk, coba lagi sebentar.' };
  }
  try { return fn(); } catch (err) {
    return { ok: false, pesan: 'Gagal menyimpan: ' + err.message };
  } finally { lock.releaseLock(); }
}

function bkSesiSiswa_(token) {
  var sesi = bkSesiWeb_(token);
  return sesi && sesi.peran === 'siswa' ? sesi : null;
}

/** NIS -> { nama, kelas, guruBK } dari DATA_SISWA. */
function bkPetaSiswa_() {
  var kol = CFG.SISWA.KOL;
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.SISWA);
  var data = sh.getRange(CFG.SISWA.AWAL, 1, CFG.SISWA.AKHIR - CFG.SISWA.AWAL + 1, 9).getValues();
  var peta = {};
  data.forEach(function (r) {
    var nis = String(r[kol.NIS - 1]).trim();
    if (nis) {
      peta[nis] = { nama: String(r[kol.NAMA - 1]).trim(), kelas: String(r[kol.KELAS - 1]).trim(),
                    guruBK: String(r[kol.GURUBK - 1]).trim() };
    }
  });
  return peta;
}

/* ======================= 1. MOOD TRACKER HARIAN ======================= */

/** Siswa: simpan mood hari ini (mengisi lagi di hari yang sama = mengganti). */
function bkMoodSimpan(mood, catatan, token) {
  var sesi = bkSesiSiswa_(token);
  if (!sesi) return BK_SESI_HABIS;
  if (BK_MOOD.indexOf(mood) === -1) return { ok: false, pesan: 'Pilih salah satu mood dulu.' };
  return bkDenganKunci_(function () {
    var hariIni = bkHariIni_();
    var baris = 0;
    bkBaris_('MOOD').forEach(function (r, i) {
      if (String(r[1]).trim() === sesi.nis && bkTglKunci_(r[0]) === hariIni) baris = i + 2;
    });
    var siswa = bkPetaSiswa_()[sesi.nis] || {};
    bkTulis_('MOOD', baris, [bkTglDariKunci_(hariIni), sesi.nis, sesi.nama, siswa.kelas || '',
                             mood, bkTeks_(catatan, 300)]);
    return { ok: true };
  });
}

/** Siswa: mood hari ini + riwayat 14 hari terakhir milik sendiri. */
function bkMoodSiswa(token) {
  var sesi = bkSesiSiswa_(token);
  if (!sesi) return BK_SESI_HABIS;
  var hariIni = bkHariIni_();
  var batas = bkGeserHari_(hariIni, -13);
  var saya = [];
  bkBaris_('MOOD').forEach(function (r) {
    var k = bkTglKunci_(r[0]);
    if (String(r[1]).trim() === sesi.nis && k >= batas && k <= hariIni) {
      saya.push({ kunci: k, mood: String(r[4]).trim(), catatan: String(r[5] || '').trim() });
    }
  });
  saya.sort(function (a, b) { return a.kunci < b.kunci ? -1 : 1; });
  var terakhir = saya.length ? saya[saya.length - 1] : null;
  return {
    ok: true,
    hariIni: terakhir && terakhir.kunci === hariIni ? { mood: terakhir.mood, catatan: terakhir.catatan } : null,
    riwayat: saya.map(function (m) { return { kunci: m.kunci, tanggal: m.kunci.slice(8) + '/' + m.kunci.slice(5, 7), mood: m.mood }; })
  };
}

/**
 * Siswa yang BK_PERHATIAN_MIN kali atau lebih mengisi mood berat dalam
 * BK_PERHATIAN_HARI hari terakhir. Hanya siswa binaan guru yang masuk (kolom
 * Guru BK di DATA_SISWA); siswa tanpa guru BK tercatat tampil ke semua guru BK.
 */
function bkMoodPerhatian_(sesi, barisMood) {
  var hariIni = bkHariIni_();
  var batas = bkGeserHari_(hariIni, -(BK_PERHATIAN_HARI - 1));
  var berat = {};
  barisMood.forEach(function (r) {
    var k = bkTglKunci_(r[0]);
    var nis = String(r[1]).trim();
    var mood = String(r[4]).trim();
    if (!nis || k < batas || k > hariIni || BK_MOOD_BERAT.indexOf(mood) === -1) return;
    var b = berat[nis] || (berat[nis] = { jumlah: 0, kunci: '', nama: r[2], kelas: r[3] });
    b.jumlah++;
    if (k >= b.kunci) { b.kunci = k; b.mood = mood; b.catatan = String(r[5] || '').trim(); }
  });
  var peta = bkPetaSiswa_();
  var saya = bkRapiNama_(sesi.nama);
  return Object.keys(berat).filter(function (nis) {
    var guru = peta[nis] ? bkRapiNama_(peta[nis].guruBK) : '';
    return berat[nis].jumlah >= BK_PERHATIAN_MIN && (!guru || guru === saya);
  }).map(function (nis) {
    var b = berat[nis];
    return { nis: nis, nama: String(b.nama || ''), kelas: String(b.kelas || ''), jumlah: b.jumlah,
             mood: b.mood, tanggal: bkTglTampil_(b.kunci), catatan: b.catatan };
  }).sort(function (a, b) { return b.jumlah - a.jumlah; });
}

/** Guru BK: rekap mood seluruh siswa (bisa disaring per kelas) untuk grafik. */
function bkMoodRekap(hari, kelas, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  hari = [7, 14, 30].indexOf(Number(hari)) !== -1 ? Number(hari) : 14;
  kelas = String(kelas || '').trim();

  var hariIni = bkHariIni_();
  var indeks = {}, harian = [];
  for (var i = hari - 1; i >= 0; i--) {
    var k = bkGeserHari_(hariIni, -i);
    indeks[k] = harian.length;
    harian.push({ tanggal: k.slice(8) + '/' + k.slice(5, 7), jumlah: BK_MOOD.map(function () { return 0; }), total: 0 });
  }
  var total = BK_MOOD.map(function () { return 0; });
  var pengisi = {};
  var baris = bkBaris_('MOOD');
  baris.forEach(function (r) {
    var kunci = bkTglKunci_(r[0]);
    var m = BK_MOOD.indexOf(String(r[4]).trim());
    var nis = String(r[1]).trim();
    if (m === -1 || !nis || !(kunci in indeks)) return;
    if (kelas && String(r[3]).trim() !== kelas) return;
    harian[indeks[kunci]].jumlah[m]++;
    harian[indeks[kunci]].total++;
    total[m]++;
    pengisi[nis] = true;
  });

  return { ok: true, mood: BK_MOOD, hari: hari, harian: harian, total: total,
           pengisi: Object.keys(pengisi).length, daftarKelas: bkDaftarKelas(),
           perhatian: bkMoodPerhatian_(sesi, baris) };
}

/* ======================= 2. BOOKING JADWAL TATAP MUKA ======================= */
// Kolom JADWAL_BK (indeks 0): 0 ID, 1 Tanggal, 2 Jam Mulai, 3 Jam Selesai, 4 Guru BK,
// 5 Tempat, 6 Status, 7 NIS, 8 Nama, 9 Kelas, 10 Keperluan.
// Status: Tersedia -> Dipesan -> Selesai / Dibatalkan.

function bkJadwalObj_(r) {
  var kunci = bkTglKunci_(r[1]);
  var mulai = bkJam_(r[2]);
  return { id: String(r[0]), kunci: kunci, mulai: mulai, tanggal: bkTglTampil_(kunci),
           jam: mulai + ' - ' + bkJam_(r[3]), guruBK: String(r[4] || ''), tempat: String(r[5] || ''),
           status: String(r[6] || '').trim() };
}

function bkJadwalLewat_(j) {
  var hariIni = bkHariIni_();
  return j.kunci < hariIni || (j.kunci === hariIni && j.mulai <= bkSekarangJam_());
}

function bkUrutJadwal_(a, b) {
  return a.kunci === b.kunci ? (a.mulai < b.mulai ? -1 : 1) : (a.kunci < b.kunci ? -1 : 1);
}

/** Guru BK: buka satu waktu tatap muka. */
function bkJadwalTambah(payload, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  payload = payload || {};
  if (!bkKunciValid_(payload.tanggal)) return { ok: false, pesan: 'Isi tanggal.' };
  if (!bkJamValid_(payload.jamMulai) || !bkJamValid_(payload.jamSelesai)) return { ok: false, pesan: 'Isi jam mulai dan jam selesai.' };
  if (payload.jamSelesai <= payload.jamMulai) return { ok: false, pesan: 'Jam selesai harus setelah jam mulai.' };
  if (payload.tanggal < bkHariIni_()) return { ok: false, pesan: 'Tanggal sudah lewat.' };
  return bkDenganKunci_(function () {
    var saya = bkRapiNama_(sesi.nama);
    var bentrok = bkBaris_('JADWAL').some(function (r) {
      return bkRapiNama_(r[4]) === saya && bkTglKunci_(r[1]) === payload.tanggal &&
        String(r[6]).trim() !== 'Dibatalkan' &&
        payload.jamMulai < bkJam_(r[3]) && bkJam_(r[2]) < payload.jamSelesai;
    });
    if (bentrok) return { ok: false, pesan: 'Bentrok dengan waktu lain yang sudah Anda buka di tanggal itu.' };
    bkTulis_('JADWAL', 0, [bkIdBaru_(), bkTglDariKunci_(payload.tanggal), payload.jamMulai, payload.jamSelesai,
                           sesi.nama, bkTeks_(payload.tempat, 80), 'Tersedia', '', '', '', '']);
    return { ok: true };
  });
}

/** Guru BK: jadwal milik sendiri, dari 7 hari lalu ke depan. */
function bkJadwalGuru(token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  var saya = bkRapiNama_(sesi.nama);
  var batas = bkGeserHari_(bkHariIni_(), -7);
  var daftar = [];
  bkBaris_('JADWAL').forEach(function (r) {
    if (bkRapiNama_(r[4]) !== saya) return;
    var j = bkJadwalObj_(r);
    if (!j.kunci || j.kunci < batas) return;
    j.nama = String(r[8] || ''); j.kelas = String(r[9] || ''); j.keperluan = String(r[10] || '').trim();
    j.lewat = bkJadwalLewat_(j);
    daftar.push(j);
  });
  daftar.sort(bkUrutJadwal_);
  return { ok: true, daftar: daftar };
}

/** Guru BK: 'hapus' waktu yang belum dipesan, tandai janji 'selesai', atau 'batal'-kan janji. */
function bkJadwalAksi(id, aksi, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  if (!bkIdValid_(id)) return { ok: false, pesan: 'Jadwal tidak ditemukan.' };
  return bkDenganKunci_(function () {
    var data = bkBaris_('JADWAL');
    var saya = bkRapiNama_(sesi.nama);
    for (var i = 0; i < data.length; i++) {
      if (String(data[i][0]) !== id || bkRapiNama_(data[i][4]) !== saya) continue;
      var status = String(data[i][6]).trim();
      var sh = bkSheet_('JADWAL');
      if (aksi === 'hapus' && status === 'Tersedia') { sh.deleteRow(i + 2); return { ok: true }; }
      if (aksi === 'selesai' && status === 'Dipesan') { sh.getRange(i + 2, 7).setValue('Selesai'); return { ok: true }; }
      if (aksi === 'batal' && status === 'Dipesan') { sh.getRange(i + 2, 7).setValue('Dibatalkan'); return { ok: true }; }
      return { ok: false, pesan: 'Jadwal ini sudah berubah. Muat ulang halaman.' };
    }
    return { ok: false, pesan: 'Jadwal tidak ditemukan.' };
  });
}

/** Siswa: waktu yang masih tersedia + janji temu milik sendiri. */
function bkJadwalSiswa(token) {
  var sesi = bkSesiSiswa_(token);
  if (!sesi) return BK_SESI_HABIS;
  var batas = bkGeserHari_(bkHariIni_(), -30);
  var tersedia = [], janji = [];
  bkBaris_('JADWAL').forEach(function (r) {
    var j = bkJadwalObj_(r);
    if (!j.kunci) return;
    var lewat = bkJadwalLewat_(j);
    if (j.status === 'Tersedia') {
      if (!lewat) tersedia.push(j);
    } else if (String(r[7]).trim() === sesi.nis && j.kunci >= batas) {
      j.keperluan = String(r[10] || '').trim();
      j.bisaBatal = j.status === 'Dipesan' && !lewat;
      janji.push(j);
    }
  });
  tersedia.sort(bkUrutJadwal_);
  janji.sort(function (a, b) { return bkUrutJadwal_(b, a); });
  return { ok: true, tersedia: tersedia.slice(0, 40), janji: janji.slice(0, 10) };
}

/** Siswa: pesan satu waktu yang tersedia. */
function bkJadwalPesan(id, keperluan, token) {
  var sesi = bkSesiSiswa_(token);
  if (!sesi) return BK_SESI_HABIS;
  if (!bkIdValid_(id)) return { ok: false, pesan: 'Pilih waktu yang tersedia.' };
  return bkDenganKunci_(function () {
    var data = bkBaris_('JADWAL');
    var aktif = 0, baris = 0;
    data.forEach(function (r, i) {
      var j = bkJadwalObj_(r);
      if (String(r[7]).trim() === sesi.nis && j.status === 'Dipesan' && !bkJadwalLewat_(j)) aktif++;
      if (j.id === id && j.status === 'Tersedia' && !bkJadwalLewat_(j)) baris = i + 2;
    });
    if (!baris) return { ok: false, pesan: 'Waktu itu baru saja dipesan orang lain atau sudah lewat. Pilih waktu lain.' };
    if (aktif >= BK_JANJI_MAKS) {
      return { ok: false, pesan: 'Kamu sudah punya ' + BK_JANJI_MAKS + ' janji temu yang belum terlaksana. Batalkan salah satu dulu.' };
    }
    var siswa = bkPetaSiswa_()[sesi.nis] || {};
    bkSheet_('JADWAL').getRange(baris, 7, 1, 5).setNumberFormat('@')
      .setValues([['Dipesan', sesi.nis, sesi.nama, siswa.kelas || '', bkTeks_(keperluan, 200)]]);
    return { ok: true };
  });
}

/** Siswa: batalkan janji sendiri -- waktunya dibuka lagi untuk siswa lain. */
function bkJadwalBatal(id, token) {
  var sesi = bkSesiSiswa_(token);
  if (!sesi) return BK_SESI_HABIS;
  if (!bkIdValid_(id)) return { ok: false, pesan: 'Janji tidak ditemukan.' };
  return bkDenganKunci_(function () {
    var data = bkBaris_('JADWAL');
    for (var i = 0; i < data.length; i++) {
      if (String(data[i][0]) !== id || String(data[i][7]).trim() !== sesi.nis) continue;
      if (String(data[i][6]).trim() !== 'Dipesan') return { ok: false, pesan: 'Janji ini sudah tidak bisa dibatalkan.' };
      bkSheet_('JADWAL').getRange(i + 2, 7, 1, 5).setValues([['Tersedia', '', '', '', '']]);
      return { ok: true };
    }
    return { ok: false, pesan: 'Janji tidak ditemukan.' };
  });
}

/* ======================= 3. PENGADUAN ANONIM ======================= */
// Kolom PENGADUAN (indeks 0): 0 ID, 1 Tanggal, 2 Kategori, 3 Isi, 4 Waktu/Tempat Kejadian,
// 5 Pelapor, 6 Status, 7 Catatan Guru BK, 8 Ditangani Oleh.

/**
 * Siswa: kirim laporan. Harus masuk dulu (supaya tidak diisi orang luar),
 * tetapi nama/NIS TIDAK disimpan kecuali siswa mencentang "sertakan nama".
 * Yang dicatat hanya tanggal (tanpa jam), supaya laporan tidak bisa
 * dicocokkan dengan jam pengisian data lain.
 */
function bkAduanKirim(payload, token) {
  var sesi = bkSesiSiswa_(token);
  if (!sesi) return BK_SESI_HABIS;
  payload = payload || {};
  if (BK_ADUAN_KATEGORI.indexOf(payload.kategori) === -1) return { ok: false, pesan: 'Pilih tentang apa laporanmu.' };
  var isi = bkTeks_(payload.isi, 2000);
  if (isi.length < 10) return { ok: false, pesan: 'Ceritakan sedikit lebih lengkap (minimal 10 huruf).' };

  var cache = CacheService.getScriptCache();
  var kunciBatas = 'ADUAN_' + sesi.nis;
  if (Number(cache.get(kunciBatas) || 0) >= BK_ADUAN_MAKS) {
    return { ok: false, pesan: 'Kamu sudah mengirim beberapa laporan. Coba lagi nanti, atau temui guru BK langsung.' };
  }
  return bkDenganKunci_(function () {
    var pelapor = 'Anonim';
    if (payload.sertakanNama === true) {
      var siswa = bkPetaSiswa_()[sesi.nis] || {};
      pelapor = sesi.nama + (siswa.kelas ? ' (' + siswa.kelas + ')' : '');
    }
    bkTulis_('ADUAN', 0, [bkIdBaru_(), bkTglDariKunci_(bkHariIni_()), payload.kategori, isi,
                          bkTeks_(payload.kejadian, 200), pelapor, 'Baru', '', '']);
    cache.put(kunciBatas, String(Number(cache.get(kunciBatas) || 0) + 1), 21600);
    return { ok: true };
  });
}

/** Guru BK: semua pengaduan, terbaru dulu. */
function bkAduanDaftar(token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  var daftar = bkBaris_('ADUAN').filter(function (r) { return r[0]; }).map(function (r) {
    return { id: String(r[0]), tanggal: bkTglTampil_(bkTglKunci_(r[1])), kategori: String(r[2] || ''),
             isi: String(r[3] || '').trim(), kejadian: String(r[4] || '').trim(), pelapor: String(r[5] || 'Anonim'),
             status: String(r[6] || 'Baru').trim(), catatan: String(r[7] || '').trim(), oleh: String(r[8] || '') };
  }).reverse();
  return { ok: true, status: BK_ADUAN_STATUS, total: daftar.length, daftar: daftar.slice(0, 100) };
}

/** Guru BK: ubah status + catatan penanganan. */
function bkAduanUbah(id, status, catatan, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  if (!bkIdValid_(id) || BK_ADUAN_STATUS.indexOf(status) === -1) return { ok: false, pesan: 'Data tidak lengkap.' };
  return bkDenganKunci_(function () {
    var data = bkBaris_('ADUAN');
    for (var i = 0; i < data.length; i++) {
      if (String(data[i][0]) !== id) continue;
      bkSheet_('ADUAN').getRange(i + 2, 7, 1, 3).setNumberFormat('@')
        .setValues([[status, bkTeks_(catatan, 500), sesi.nama]]);
      return { ok: true };
    }
    return { ok: false, pesan: 'Laporan tidak ditemukan.' };
  });
}

/* ======================= RINGKASAN UNTUK HALAMAN DEPAN GURU ======================= */

function bkResponsifRingkas(token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  var saya = bkRapiNama_(sesi.nama);
  var aduanBaru = bkBaris_('ADUAN').filter(function (r) { return r[0] && String(r[6]).trim() === 'Baru'; }).length;
  var janji = bkBaris_('JADWAL').filter(function (r) {
    var j = bkJadwalObj_(r);
    return bkRapiNama_(r[4]) === saya && j.status === 'Dipesan' && !bkJadwalLewat_(j);
  }).length;
  return { ok: true, aduanBaru: aduanBaru, janji: janji,
           perhatian: bkMoodPerhatian_(sesi, bkBaris_('MOOD')).length };
}
