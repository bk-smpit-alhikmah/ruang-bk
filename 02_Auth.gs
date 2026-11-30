/**
 * Aplikasi BK SMPIT Al-Hikmah -- Login PIN & sesi per guru BK
 *
 * Sesi disimpan dengan PropertiesService.getUserProperties() -- ini terikat
 * ke akun Google yang sedang menjalankan skrip, jadi otomatis terpisah antar
 * guru BK meski memakai spreadsheet yang sama. Kadaluwarsa sesi (CFG.SESI_JAM)
 * diperiksa manual lewat stempel waktu, karena UserProperties sendiri tidak
 * punya batas waktu bawaan.
 *
 * Web App (App.html) di-deploy "Execute as: Me" supaya siswa tidak perlu akses
 * ke spreadsheet. Di sana UserProperties milik pemilik skrip, bukan pengunjung,
 * jadi Web App memakai sesi token di CacheService (bkMasukWeb) yang dikirim
 * ulang oleh halaman pada setiap panggilan.
 */
var BK_KUNCI_SESI = 'BK_SESI';
var BK_MAKS_GAGAL = 5;          // percobaan PIN salah per akun ...
var BK_KUNCI_GAGAL_DETIK = 900; // ... sebelum dikunci 15 menit

function bkDaftarNamaPetugas() {
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.PETUGAS);
  var n = CFG.PETUGAS.AKHIR - CFG.PETUGAS.AWAL + 1;
  var data = sh.getRange(CFG.PETUGAS.AWAL, 1, n, 5).getValues();
  var nama = [];
  data.forEach(function (row) {
    var n2 = row[CFG.PETUGAS.KOL.NAMA - 1];
    var status = row[CFG.PETUGAS.KOL.STATUS - 1];
    if (n2 && String(status).trim() === 'Aktif') nama.push(String(n2).trim());
  });
  return nama;
}

function bkFindPetugas_(nama, pin) {
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.PETUGAS);
  var n = CFG.PETUGAS.AKHIR - CFG.PETUGAS.AWAL + 1;
  var data = sh.getRange(CFG.PETUGAS.AWAL, 1, n, 5).getValues();
  var namaCari = String(nama || '').trim().toLowerCase();
  var pinCari = String(pin || '').trim();
  for (var i = 0; i < data.length; i++) {
    var row = data[i];
    var namaBaris = String(row[CFG.PETUGAS.KOL.NAMA - 1] || '').trim();
    var pinBaris = String(row[CFG.PETUGAS.KOL.PIN - 1] || '').trim();
    var kelasBinaan = String(row[CFG.PETUGAS.KOL.KELAS_BINAAN - 1] || '').trim();
    var status = String(row[CFG.PETUGAS.KOL.STATUS - 1] || '').trim();
    if (namaBaris.toLowerCase() === namaCari && pinBaris === pinCari && status === 'Aktif') {
      return { nama: namaBaris, kelasBinaan: kelasBinaan };
    }
  }
  return null;
}

function bkLogin(nama, pin) {
  if (!bkKonteksPribadi_()) return { ok: false, pesan: 'Masuk lewat halaman Web App.' };
  var petugas = bkFindPetugas_(nama, pin);
  if (!petugas) {
    return { ok: false, pesan: 'Nama atau PIN salah, atau akun belum aktif. Hubungi koordinator BK bila lupa PIN.' };
  }
  var sesi = { nama: petugas.nama, kelasBinaan: petugas.kelasBinaan, loginAt: Date.now() };
  PropertiesService.getUserProperties().setProperty(BK_KUNCI_SESI, JSON.stringify(sesi));
  return { ok: true, nama: petugas.nama, kelasBinaan: petugas.kelasBinaan };
}

/**
 * true bila skrip berjalan sebagai orang yang memanggilnya (menu/dialog di
 * Sheets). Di Web App "Execute as: Me" yang dibuka orang lain hasilnya false,
 * sehingga sesi UserProperties pemilik skrip tidak bisa dipinjam pengunjung.
 */
function bkKonteksPribadi_() {
  var aktif = Session.getActiveUser().getEmail();
  return !!aktif && aktif === Session.getEffectiveUser().getEmail();
}

/** Sesi guru BK: dari token Web App bila ada, selain itu dari UserProperties. */
function bkGetSession_(token) {
  if (token) {
    var sesiWeb = bkSesiWeb_(token);
    return sesiWeb && sesiWeb.peran === 'guru' ? sesiWeb : null;
  }
  if (!bkKonteksPribadi_()) return null;
  var raw = PropertiesService.getUserProperties().getProperty(BK_KUNCI_SESI);
  if (!raw) return null;
  var sesi;
  try { sesi = JSON.parse(raw); } catch (e) { return null; }
  var batasMs = CFG.SESI_JAM * 3600 * 1000;
  if (!sesi || !sesi.loginAt || (Date.now() - sesi.loginAt) > batasMs) {
    PropertiesService.getUserProperties().deleteProperty(BK_KUNCI_SESI);
    return null;
  }
  return sesi;
}

function bkSessionInfo(token) {
  var sesi = token ? bkSesiWeb_(token) : bkGetSession_();
  return sesi ? { ok: true, peran: sesi.peran || 'guru', nama: sesi.nama, kelasBinaan: sesi.kelasBinaan } : { ok: false };
}

function bkLogout(token) {
  if (token) {
    if (bkSesiWeb_(token)) CacheService.getScriptCache().remove('SESI_' + token);
  } else if (bkKonteksPribadi_()) {
    PropertiesService.getUserProperties().deleteProperty(BK_KUNCI_SESI);
  }
  return { ok: true };
}

/* ======================= SESI WEB APP (token) ======================= */

/**
 * Masuk dari Web App. peran 'guru' -> id = nama guru BK; peran 'siswa' ->
 * id = nama lengkap siswa. pin = PIN guru / password siswa. Mengembalikan
 * token acak yang wajib dikirim ulang oleh halaman.
 */
function bkMasukWeb(peran, id, pin) {
  peran = peran === 'siswa' ? 'siswa' : 'guru';
  var cache = CacheService.getScriptCache();
  // Dirapikan sama seperti pencocokan nama, supaya variasi spasi/huruf tidak membuka jatah tebakan baru.
  var kunciGagal = 'GAGAL_' + peran + '_' + bkRapiNama_(id).slice(0, 100);
  if (Number(cache.get(kunciGagal) || 0) >= BK_MAKS_GAGAL) {
    return { ok: false, pesan: 'Terlalu banyak percobaan salah. Coba lagi 15 menit lagi.' };
  }

  var sesi = null;
  if (peran === 'siswa') {
    var siswa = bkFindSiswa_(id, pin);
    if (siswa) sesi = { peran: 'siswa', nis: siswa.nis, nama: siswa.nama };
  } else {
    var petugas = bkFindPetugas_(id, pin);
    if (petugas) sesi = { peran: 'guru', nama: petugas.nama, kelasBinaan: petugas.kelasBinaan };
  }

  if (!sesi) {
    bkCatatGagal_(kunciGagal);
    return { ok: false, pesan: peran === 'siswa'
      ? 'Nama/username atau password salah. Pilih nama dari saran yang muncul; minta password ke guru BK bila lupa.'
      : 'Nama atau PIN salah, atau akun belum aktif. Hubungi koordinator BK bila lupa PIN.' };
  }
  cache.remove(kunciGagal);
  sesi.loginAt = Date.now();
  var token = Utilities.getUuid();
  // CacheService menyimpan paling lama 6 jam.
  cache.put('SESI_' + token, JSON.stringify(sesi), Math.min(CFG.SESI_JAM, 6) * 3600);
  return { ok: true, token: token, peran: sesi.peran, nama: sesi.nama };
}

function bkSesiWeb_(token) {
  // Token datang dari peramban -- validasi bentuknya sebelum dipakai sebagai kunci cache.
  if (typeof token !== 'string' || !/^[0-9a-f-]{36}$/i.test(token)) return null;
  var raw = CacheService.getScriptCache().get('SESI_' + token);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch (e) { return null; }
}

function bkCatatGagal_(kunci) {
  // Kunci skrip supaya tebakan PIN paralel tetap terhitung semua.
  var lock = LockService.getScriptLock();
  var dapat = false;
  try { lock.waitLock(5000); dapat = true; } catch (e) { /* tetap dihitung tanpa kunci */ }
  try {
    var cache = CacheService.getScriptCache();
    cache.put(kunci, String(Number(cache.get(kunci) || 0) + 1), BK_KUNCI_GAGAL_DETIK);
  } finally {
    if (dapat) lock.releaseLock();
  }
}
