/**
 * Aplikasi BK SMPIT Al-Hikmah -- Tahap 3
 * Simpan data untuk 4 tab yang sebelumnya hanya bisa diisi langsung di sheet:
 * Konseling Kelompok, Layanan Klasikal, Kunjungan Rumah, Tindak Lanjut.
 */

function bkSimpanKelompok(payload, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return { ok: false, pesan: 'Sesi Anda berakhir. Silakan Masuk lagi lewat menu.' };
  if (!payload || !payload.topik) return { ok: false, pesan: 'Topik wajib diisi.' };
  if (!payload.kelas) return { ok: false, pesan: 'Kelas sasaran wajib dipilih.' };
  if (!payload.nisPeserta || !payload.nisPeserta.length) return { ok: false, pesan: 'Tambahkan minimal satu peserta.' };

  var lock = LockService.getScriptLock();
  try { lock.waitLock(15000); } catch (e) {
    return { ok: false, pesan: 'Sedang ada guru BK lain yang menyimpan data, coba lagi sebentar.' };
  }
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.KK);
    var kol = CFG.KK.KOL;
    var baris = bkBarisKosongBerikutnya_(sh, CFG.KK.AWAL, CFG.KK.AKHIR, kol.TOPIK);
    if (!baris) return { ok: false, pesan: 'Kapasitas catatan konseling kelompok sudah penuh.' };

    sh.getRange(baris, kol.TGL).setValue(payload.tanggal ? new Date(payload.tanggal) : new Date());
    sh.getRange(baris, kol.TOPIK).setValue(payload.topik || '');
    sh.getRange(baris, kol.BIDANG).setValue(payload.bidang || '');
    sh.getRange(baris, kol.GURUBK).setValue(sesi.nama);
    sh.getRange(baris, kol.KELAS).setValue(payload.kelas || '');
    sh.getRange(baris, kol.JUMLAH).setValue(payload.nisPeserta.length);
    sh.getRange(baris, kol.NIS_PESERTA).setValue(payload.nisPeserta.join(', ')).setNumberFormat('@');
    sh.getRange(baris, kol.RINGKASAN).setValue(payload.ringkasan || '');
    sh.getRange(baris, kol.TINDAK).setValue(payload.tindakLanjut || '');
    return { ok: true, baris: baris };
  } catch (err) {
    return { ok: false, pesan: 'Gagal menyimpan: ' + err.message };
  } finally {
    lock.releaseLock();
  }
}

function bkSimpanKlasikal(payload, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return { ok: false, pesan: 'Sesi Anda berakhir. Silakan Masuk lagi lewat menu.' };
  if (!payload || !payload.kelas) return { ok: false, pesan: 'Kelas wajib dipilih.' };
  if (!payload.topik) return { ok: false, pesan: 'Topik wajib diisi.' };

  var lock = LockService.getScriptLock();
  try { lock.waitLock(15000); } catch (e) {
    return { ok: false, pesan: 'Sedang ada guru BK lain yang menyimpan data, coba lagi sebentar.' };
  }
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.KLASIKAL);
    var kol = CFG.KLASIKAL.KOL;
    var baris = bkBarisKosongBerikutnya_(sh, CFG.KLASIKAL.AWAL, CFG.KLASIKAL.AKHIR, kol.TOPIK);
    if (!baris) return { ok: false, pesan: 'Kapasitas catatan layanan klasikal sudah penuh.' };

    sh.getRange(baris, kol.TGL).setValue(payload.tanggal ? new Date(payload.tanggal) : new Date());
    sh.getRange(baris, kol.KELAS).setValue(payload.kelas || '');
    sh.getRange(baris, kol.TOPIK).setValue(payload.topik || '');
    sh.getRange(baris, kol.BIDANG).setValue(payload.bidang || '');
    sh.getRange(baris, kol.GURUBK).setValue(sesi.nama);
    sh.getRange(baris, kol.METODE).setValue(payload.metode || '');
    sh.getRange(baris, kol.MEDIA).setValue(payload.media || '');
    if (payload.hadir !== '' && payload.hadir != null) {
      sh.getRange(baris, kol.HADIR).setValue(Number(payload.hadir));
    }
    sh.getRange(baris, kol.CATATAN).setValue(payload.catatan || '');
    return { ok: true, baris: baris };
  } catch (err) {
    return { ok: false, pesan: 'Gagal menyimpan: ' + err.message };
  } finally {
    lock.releaseLock();
  }
}

function bkSimpanKunjungan(payload, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return { ok: false, pesan: 'Sesi Anda berakhir. Silakan Masuk lagi lewat menu.' };
  if (!payload || !payload.nis) return { ok: false, pesan: 'Pilih siswa terlebih dahulu.' };
  if (!payload.tujuan) return { ok: false, pesan: 'Tujuan kunjungan wajib diisi.' };

  var lock = LockService.getScriptLock();
  try { lock.waitLock(15000); } catch (e) {
    return { ok: false, pesan: 'Sedang ada guru BK lain yang menyimpan data, coba lagi sebentar.' };
  }
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.KUNJUNGAN);
    var kol = CFG.KUNJUNGAN.KOL;
    var baris = bkBarisKosongBerikutnya_(sh, CFG.KUNJUNGAN.AWAL, CFG.KUNJUNGAN.AKHIR, kol.NIS);
    if (!baris) return { ok: false, pesan: 'Kapasitas catatan kunjungan rumah sudah penuh.' };

    sh.getRange(baris, kol.TGL).setValue(payload.tanggal ? new Date(payload.tanggal) : new Date());
    var selNis = sh.getRange(baris, kol.NIS);
    selNis.setNumberFormat('@');
    selNis.setValue(String(payload.nis));
    sh.getRange(baris, kol.GURUBK).setValue(sesi.nama);
    sh.getRange(baris, kol.TUJUAN).setValue(payload.tujuan || '');
    sh.getRange(baris, kol.HASIL).setValue(payload.hasil || '');
    sh.getRange(baris, kol.TINDAK).setValue(payload.tindakLanjut || '');
    return { ok: true, baris: baris };
  } catch (err) {
    return { ok: false, pesan: 'Gagal menyimpan: ' + err.message };
  } finally {
    lock.releaseLock();
  }
}

function bkSimpanTindakLanjut(payload, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return { ok: false, pesan: 'Sesi Anda berakhir. Silakan Masuk lagi lewat menu.' };
  if (!payload || !payload.nis) return { ok: false, pesan: 'Pilih siswa terlebih dahulu.' };
  if (!payload.jenis) return { ok: false, pesan: 'Jenis tindak lanjut wajib diisi.' };

  var lock = LockService.getScriptLock();
  try { lock.waitLock(15000); } catch (e) {
    return { ok: false, pesan: 'Sedang ada guru BK lain yang menyimpan data, coba lagi sebentar.' };
  }
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.TINDAK_LANJUT);
    var kol = CFG.TINDAK_LANJUT.KOL;
    var baris = bkBarisKosongBerikutnya_(sh, CFG.TINDAK_LANJUT.AWAL, CFG.TINDAK_LANJUT.AKHIR, kol.NIS);
    if (!baris) return { ok: false, pesan: 'Kapasitas catatan tindak lanjut sudah penuh.' };

    sh.getRange(baris, kol.TGL).setValue(payload.tanggal ? new Date(payload.tanggal) : new Date());
    var selNis = sh.getRange(baris, kol.NIS);
    selNis.setNumberFormat('@');
    selNis.setValue(String(payload.nis));
    sh.getRange(baris, kol.SUMBER).setValue(payload.sumber || '');
    sh.getRange(baris, kol.JENIS).setValue(payload.jenis || '');
    sh.getRange(baris, kol.PIHAK).setValue(payload.pihak || '');
    sh.getRange(baris, kol.STATUS).setValue(payload.status || 'Berjalan');
    sh.getRange(baris, kol.EVALUASI).setValue(payload.evaluasi || '');
    return { ok: true, baris: baris };
  } catch (err) {
    return { ok: false, pesan: 'Gagal menyimpan: ' + err.message };
  } finally {
    lock.releaseLock();
  }
}
