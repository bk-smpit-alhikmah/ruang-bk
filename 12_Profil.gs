/**
 * Aplikasi BK SMPIT Al-Hikmah -- Profil, ganti password/PIN, reset password siswa
 *
 * Tab PROFIL (dibuat otomatis, disembunyikan): satu baris per akun.
 * Kunci 'siswa:<NIS>' atau 'guru:<nama guru, huruf kecil>'. Foto disimpan
 * sebagai gambar JPEG kecil (data URL, dikecilkan di peramban jadi 256x256)
 * langsung di sel -- tanpa Drive, jadi tidak ada izin berbagi yang bisa
 * rusak atau bocor bertahun-tahun kemudian. Batas sel Sheets 50.000 karakter.
 *
 * Data resmi (nama, NIS, kelas) tetap hanya diubah admin di spreadsheet.
 */
var BK_FOTO_MAKS = 45000;
var BK_KOL_FOTO = 7; // kolom G tab PROFIL

function bkSesiAkun_(token) {
  var s = bkSesiWeb_(token);
  return s && (s.peran === 'guru' || s.peran === 'siswa') ? s : null;
}

function bkKunciProfil_(sesi) {
  return sesi.peran === 'siswa' ? 'siswa:' + sesi.nis : 'guru:' + bkRapiNama_(sesi.nama);
}

function bkFotoValid_(s) {
  return typeof s === 'string' && s.length <= BK_FOTO_MAKS &&
    /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/]+=*$/.test(s);
}

/**
 * Cari baris profil milik `kunci` dan cek apakah `username` dipakai akun lain.
 * Kolom foto sengaja tidak ikut dibaca supaya tetap ringan.
 */
function bkProfilCari_(kunci, username) {
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.PROFIL);
  var hasil = { sh: sh, baris: 0, r: [], bentrok: false };
  if (!sh || sh.getLastRow() < 2) return hasil;
  var data = sh.getRange(2, 1, sh.getLastRow() - 1, 6).getValues();
  for (var i = 0; i < data.length; i++) {
    if (String(data[i][0]) === kunci) { hasil.baris = i + 2; hasil.r = data[i]; }
    else if (username && String(data[i][3]).trim().toLowerCase() === username) hasil.bentrok = true;
  }
  return hasil;
}

/** NIS pemilik username siswa ('' bila tidak ada). Dipakai halaman Masuk (bkFindSiswa_). */
function bkNisDariUsername_(teks) {
  var u = String(teks || '').trim().replace(/^@/, '').toLowerCase();
  if (!/^[a-z0-9_.]{3,20}$/.test(u)) return '';
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.PROFIL);
  if (!sh || sh.getLastRow() < 2) return '';
  var data = sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues();
  for (var i = 0; i < data.length; i++) {
    var kunci = String(data[i][0]);
    if (kunci.indexOf('siswa:') === 0 && String(data[i][3]).trim().toLowerCase() === u) return kunci.slice(6);
  }
  return '';
}

function bkProfilSaya(token) {
  var sesi = bkSesiAkun_(token);
  if (!sesi) return BK_SESI_HABIS;
  var p = bkProfilCari_(bkKunciProfil_(sesi), '');
  var foto = p.baris ? String(p.sh.getRange(p.baris, BK_KOL_FOTO).getValue() || '') : '';
  var info;
  if (sesi.peran === 'siswa') {
    var s = bkPetaSiswa_()[sesi.nis] || {};
    info = ['NIS ' + sesi.nis, s.kelas ? 'Kelas ' + s.kelas : ''].filter(Boolean).join(' · ');
  } else {
    info = 'Guru BK' + (sesi.kelasBinaan ? ' · Binaan ' + sesi.kelasBinaan : '');
  }
  return {
    ok: true, peran: sesi.peran, nama: sesi.nama, info: info,
    username: String(p.r[3] || '').trim(), panggilan: String(p.r[4] || '').trim(),
    tentang: String(p.r[5] || '').trim(), foto: bkFotoValid_(foto) ? foto : ''
  };
}

/**
 * data: {username?, panggilan?, tentang?, foto?}. Bagian yang tidak dikirim tetap
 * seperti semula (simpan foto tidak menimpa username yang baru disimpan). foto '' = hapus.
 */
function bkProfilSimpan(data, token) {
  var sesi = bkSesiAkun_(token);
  if (!sesi) return BK_SESI_HABIS;
  data = data || {};
  function ada(k) { return Object.prototype.hasOwnProperty.call(data, k); }
  var username = ada('username') ? String(data.username || '').trim().replace(/^@/, '').toLowerCase() : '';
  if (username && !/^[a-z0-9_.]{3,20}$/.test(username)) {
    return { ok: false, pesan: 'Username 3-20 karakter: huruf kecil, angka, titik, atau garis bawah.' };
  }
  if (ada('foto') && data.foto !== '' && !bkFotoValid_(data.foto)) {
    return { ok: false, pesan: 'Foto tidak bisa dipakai. Pilih gambar lain (JPG/PNG).' };
  }
  return bkDenganKunci_(function () {
    var kunci = bkKunciProfil_(sesi);
    var p = bkProfilCari_(kunci, username);
    if (p.bentrok) return { ok: false, pesan: 'Username @' + username + ' sudah dipakai. Coba yang lain.' };
    var r = p.r;
    var foto = ada('foto') ? data.foto : (p.baris ? String(p.sh.getRange(p.baris, BK_KOL_FOTO).getValue() || '') : '');
    bkTulis_('PROFIL', p.baris, [kunci, sesi.peran, sesi.nama,
      ada('username') ? username : String(r[3] || '').trim(),
      ada('panggilan') ? bkTeks_(data.panggilan, 40) : String(r[4] || ''),
      ada('tentang') ? bkTeks_(data.tentang, 200) : String(r[5] || ''),
      foto, bkTglDariKunci_(bkHariIni_())]);
    return { ok: true };
  });
}

/* ======================= GANTI PASSWORD / PIN SENDIRI ======================= */

function bkGantiSandi(lama, baru, token) {
  var sesi = bkSesiAkun_(token);
  if (!sesi) return BK_SESI_HABIS;
  lama = String(lama || '').trim();
  baru = String(baru || '').trim();
  var guru = sesi.peran === 'guru';
  if (guru && !/^\d{4,8}$/.test(baru)) return { ok: false, pesan: 'PIN baru harus 4-8 angka.' };
  if (!guru && (baru.length < 6 || baru.length > 40 || !/[a-z]/i.test(baru))) {
    return { ok: false, pesan: 'Password baru minimal 6 karakter dan mengandung huruf.' };
  }
  if (baru === lama) return { ok: false, pesan: 'Password baru sama dengan yang lama.' };

  // Pakai penghitung salah yang sama dengan halaman Masuk, supaya tidak jadi jalan tebak PIN.
  var cache = CacheService.getScriptCache();
  var kunciGagal = 'GAGAL_' + sesi.peran + '_' + bkRapiNama_(sesi.nama).slice(0, 100);
  if (Number(cache.get(kunciGagal) || 0) >= BK_MAKS_GAGAL) {
    return { ok: false, pesan: 'Terlalu banyak percobaan salah. Coba lagi 15 menit lagi.' };
  }

  var hasil = bkDenganKunci_(function () {
    var ss = SpreadsheetApp.getActive();
    if (guru) {
      var kP = CFG.PETUGAS.KOL;
      var shP = ss.getSheetByName(CFG.SHEET.PETUGAS);
      var dataP = shP.getRange(CFG.PETUGAS.AWAL, 1, CFG.PETUGAS.AKHIR - CFG.PETUGAS.AWAL + 1, 5).getValues();
      for (var i = 0; i < dataP.length; i++) {
        var r = dataP[i];
        if (bkRapiNama_(r[kP.NAMA - 1]) !== bkRapiNama_(sesi.nama) || String(r[kP.STATUS - 1]).trim() !== 'Aktif') continue;
        if (String(r[kP.PIN - 1]).trim() !== lama) return { ok: false, salahLama: true };
        shP.getRange(CFG.PETUGAS.AWAL + i, kP.PIN).setNumberFormat('@').setValue(baru);
        return { ok: true };
      }
      return { ok: false, pesan: 'Akun tidak ditemukan atau tidak aktif.' };
    }
    var kS = CFG.SISWA.KOL;
    var shS = ss.getSheetByName(CFG.SHEET.SISWA);
    var dataS = shS.getRange(CFG.SISWA.AWAL, 1, CFG.SISWA.AKHIR - CFG.SISWA.AWAL + 1, kS.PASSWORD).getValues();
    var saya = -1;
    for (var j = 0; j < dataS.length; j++) {
      if (String(dataS[j][kS.NIS - 1]).trim() === sesi.nis) { saya = j; break; }
    }
    if (saya === -1) return { ok: false, pesan: 'Data siswa tidak ditemukan. Hubungi guru BK.' };
    if (String(dataS[saya][kS.PASSWORD - 1]).trim() !== lama) return { ok: false, salahLama: true };
    // Siswa senama tidak boleh berbagi password (lihat bkFindSiswa_).
    var namaSaya = bkRapiNama_(dataS[saya][kS.NAMA - 1]);
    var bentrok = dataS.some(function (r, k) {
      return k !== saya && bkRapiNama_(r[kS.NAMA - 1]) === namaSaya && String(r[kS.PASSWORD - 1]).trim() === baru;
    });
    if (bentrok) return { ok: false, pesan: 'Password ini tidak bisa dipakai. Coba yang lain.' };
    shS.getRange(CFG.SISWA.AWAL + saya, kS.PASSWORD).setNumberFormat('@').setValue(baru);
    return { ok: true };
  });

  if (hasil.salahLama) {
    bkCatatGagal_(kunciGagal); // di luar kunci skrip: bkCatatGagal_ mengambil kuncinya sendiri
    return { ok: false, pesan: guru ? 'PIN lama salah.' : 'Password lama salah.' };
  }
  return hasil;
}

/* ======================= RESET PASSWORD SISWA (oleh guru BK) ======================= */

function bkSandiAcak_() {
  var k = BK_KATA_PASSWORD;
  return k[bkAcak_(k.length)] + '-' + k[bkAcak_(k.length)] + '-' + (100 + bkAcak_(900));
}

/**
 * Siswa yang lupa password menemui guru BK; guru BK membuat password baru di
 * sini lalu menyampaikannya langsung ke siswa. Kunci "terlalu banyak salah"
 * siswa itu ikut dibuka.
 */
function bkResetSandiSiswa(nis, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  nis = String(nis || '').trim();
  if (!nis) return { ok: false, pesan: 'Pilih siswa dulu.' };
  return bkDenganKunci_(function () {
    var kS = CFG.SISWA.KOL;
    var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.SISWA);
    var data = sh.getRange(CFG.SISWA.AWAL, 1, CFG.SISWA.AKHIR - CFG.SISWA.AWAL + 1, kS.PASSWORD).getValues();
    var terpakai = {};
    data.forEach(function (r) { terpakai[String(r[kS.PASSWORD - 1]).trim()] = true; });
    for (var i = 0; i < data.length; i++) {
      if (String(data[i][kS.NIS - 1]).trim() !== nis) continue;
      var baru;
      do { baru = bkSandiAcak_(); } while (terpakai[baru]);
      sh.getRange(CFG.SISWA.AWAL + i, kS.PASSWORD).setNumberFormat('@').setValue(baru);
      var nama = String(data[i][kS.NAMA - 1]).trim();
      CacheService.getScriptCache().remove('GAGAL_siswa_' + bkRapiNama_(nama).slice(0, 100));
      return { ok: true, nama: nama, password: baru };
    }
    return { ok: false, pesan: 'Siswa tidak ditemukan.' };
  });
}
