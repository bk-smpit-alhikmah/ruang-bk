/**
 * Aplikasi BK SMPIT Al-Hikmah -- Data siswa, referensi dropdown, catat konseling,
 * dan ringkasan "Kasus Saya" (khusus guru BK yang sedang login).
 */

function bkDaftarKelas() {
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.SETUP);
  var n = CFG.SETUP.KELAS_AKHIR - CFG.SETUP.KELAS_AWAL + 1;
  return sh.getRange(CFG.SETUP.KELAS_AWAL, 2, n, 1).getValues()
    .reduce(function (acc, r) { if (r[0]) acc.push(String(r[0]).trim()); return acc; }, []);
}

function bkOpsiReferensi() {
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.TOPIK);
  function kolom(a1) {
    return sh.getRange(a1).getValues()
      .reduce(function (acc, r) { if (r[0]) acc.push(String(r[0]).trim()); return acc; }, []);
  }
  return {
    bidang: kolom(CFG.TOPIK.BIDANG),
    komponen: kolom(CFG.TOPIK.KOMPONEN),
    urgensi: kolom(CFG.TOPIK.URGENSI),
    statusKasus: kolom(CFG.TOPIK.STATUS_KASUS),
    jenisMasalah: kolom(CFG.TOPIK.JENIS_MASALAH)
  };
}

function bkCariSiswa(kataKunci, token) {
  if (!bkGetSession_(token)) return [];
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.SISWA);
  var n = CFG.SISWA.AKHIR - CFG.SISWA.AWAL + 1;
  var data = sh.getRange(CFG.SISWA.AWAL, 1, n, 9).getValues();
  var q = String(kataKunci || '').trim().toLowerCase();
  var hasil = [];
  for (var i = 0; i < data.length; i++) {
    var row = data[i];
    var nis = String(row[CFG.SISWA.KOL.NIS - 1] || '');
    if (!nis) continue;
    var nama = String(row[CFG.SISWA.KOL.NAMA - 1] || '');
    var kelas = String(row[CFG.SISWA.KOL.KELAS - 1] || '');
    if (!q || nis.toLowerCase().indexOf(q) !== -1 || nama.toLowerCase().indexOf(q) !== -1) {
      hasil.push({ nis: nis, nama: nama, kelas: kelas });
      if (hasil.length >= 20) break;
    }
  }
  return hasil;
}

function bkBarisKosongBerikutnya_(sh, awal, akhir, kolomCek) {
  var n = akhir - awal + 1;
  var nilai = sh.getRange(awal, kolomCek, n, 1).getValues();
  for (var i = 0; i < nilai.length; i++) {
    if (!nilai[i][0]) return awal + i;
  }
  return null;
}

function bkSimpanKonseling(payload, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return { ok: false, pesan: 'Sesi Anda berakhir. Silakan Masuk lagi lewat menu.' };
  if (!payload || !payload.nis) return { ok: false, pesan: 'Pilih siswa terlebih dahulu (cari lewat NIS/nama).' };
  if (!payload.bidang) return { ok: false, pesan: 'Bidang layanan wajib dipilih.' };

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
  } catch (e) {
    return { ok: false, pesan: 'Sedang ada guru BK lain yang menyimpan data, coba lagi sebentar.' };
  }
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.KI);
    var kol = CFG.KI.KOL;
    var baris = bkBarisKosongBerikutnya_(sh, CFG.KI.AWAL, CFG.KI.AKHIR, kol.NIS);
    if (!baris) return { ok: false, pesan: 'Kapasitas 8.000 catatan konseling sudah penuh. Hubungi admin untuk penambahan kapasitas.' };

    sh.getRange(baris, kol.TGL).setValue(payload.tanggal ? new Date(payload.tanggal) : new Date());
    var selNis = sh.getRange(baris, kol.NIS);
    selNis.setNumberFormat('@');
    selNis.setValue(String(payload.nis));
    sh.getRange(baris, kol.GURUBK).setValue(sesi.nama);
    sh.getRange(baris, kol.BIDANG).setValue(payload.bidang || '');
    sh.getRange(baris, kol.KOMPONEN).setValue(payload.komponen || '');
    sh.getRange(baris, kol.TOPIK).setValue(payload.topik || '');
    sh.getRange(baris, kol.RINGKASAN).setValue(payload.ringkasan || '');
    sh.getRange(baris, kol.TINDAK).setValue(payload.tindakLanjut || '');
    sh.getRange(baris, kol.STATUS).setValue(payload.status || 'Berjalan');
    if (payload.tglBerikutnya) {
      sh.getRange(baris, kol.TGL_BERIKUT).setValue(new Date(payload.tglBerikutnya));
    }
    return { ok: true, baris: baris };
  } catch (err) {
    return { ok: false, pesan: 'Gagal menyimpan: ' + err.message };
  } finally {
    lock.releaseLock();
  }
}

function bkFormatTanggal_(v) {
  if (!v) return '';
  try {
    return Utilities.formatDate(new Date(v), Session.getScriptTimeZone() || 'Asia/Jakarta', 'dd/MM/yyyy');
  } catch (e) {
    return String(v);
  }
}

/**
 * Ringkasan & daftar kasus milik guru BK yang sedang login saja --
 * ini inti dari mekanisme kerahasiaan: guru BK lain tidak pernah melihat data ini.
 */
function bkKasusSaya(token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return { ok: false, pesan: 'Belum masuk.' };

  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.KI);
  var kol = CFG.KI.KOL;
  var n = CFG.KI.AKHIR - CFG.KI.AWAL + 1;
  var data = sh.getRange(CFG.KI.AWAL, 1, n, 13).getValues();

  var ringkas = { berjalan: 0, selesai: 0, dirujuk: 0 };
  var daftar = [];
  for (var i = 0; i < data.length; i++) {
    var row = data[i];
    var nis = row[kol.NIS - 1];
    var guru = row[kol.GURUBK - 1];
    if (!nis || guru !== sesi.nama) continue;
    var status = String(row[kol.STATUS - 1] || '');
    if (status === 'Berjalan') ringkas.berjalan++;
    else if (status === 'Selesai') ringkas.selesai++;
    else if (status === 'Dirujuk') ringkas.dirujuk++;
    daftar.push({
      tanggal: bkFormatTanggal_(row[kol.TGL - 1]),
      tanggalMentah: row[kol.TGL - 1] ? new Date(row[kol.TGL - 1]).getTime() : 0,
      nama: row[kol.NAMA - 1],
      kelas: row[kol.KELAS - 1],
      bidang: row[kol.BIDANG - 1],
      topik: row[kol.TOPIK - 1],
      status: status
    });
  }
  daftar.sort(function (a, b) { return b.tanggalMentah - a.tanggalMentah; });

  return { ok: true, nama: sesi.nama, ringkas: ringkas, total: daftar.length, daftar: daftar.slice(0, 30) };
}
