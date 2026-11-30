/**
 * Aplikasi BK SMPIT Al-Hikmah -- Generator RPL otomatis (Google Doc siap cetak)
 * + memperbarui tab RPL (form contoh teratas & log riwayat).
 */

function bkSusunRPL(payload, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return { ok: false, pesan: 'Sesi Anda berakhir. Silakan Masuk lagi lewat menu.' };
  if (!payload || !payload.topik) return { ok: false, pesan: 'Topik/Tema layanan wajib diisi.' };
  if (!payload.kelas) return { ok: false, pesan: 'Kelas sasaran wajib dipilih.' };

  var ss = SpreadsheetApp.getActive();
  var setup = ss.getSheetByName(CFG.SHEET.SETUP);
  var namaSekolah = setup.getRange(CFG.SETUP.SEKOLAH.NAMA).getValue() || 'Sekolah';
  var tapel = setup.getRange(CFG.SETUP.SEKOLAH.TAPEL).getValue() || '';
  var semester = setup.getRange(CFG.SETUP.SEKOLAH.SEMESTER).getValue() || '';
  var kepsek = setup.getRange(CFG.SETUP.SEKOLAH.KEPSEK).getValue() || '';

  var doc, url, docId;
  try {
    var folder = bkFolderRPL_(namaSekolah);
    var namaDoc = 'RPL - ' + payload.kelas + ' - ' + payload.topik;
    doc = DocumentApp.create(namaDoc);
    docId = doc.getId();
    DriveApp.getFileById(docId).moveTo(folder);
    bkIsiDokumenRPL_(doc, payload, { namaSekolah: namaSekolah, tapel: tapel, semester: semester, kepsek: kepsek, guruBK: sesi.nama });
    // Ambil URL SEBELUM ditutup -- objek dokumen tidak boleh dipakai lagi
    // setelah saveAndClose().
    url = doc.getUrl();
    doc.saveAndClose();
  } catch (err) {
    // Dokumen kosong/separuh jadi yang sudah terlanjur dibuat dibuang ke
    // sampah, supaya folder RPL tidak penuh berkas gagal.
    if (docId) {
      try { DriveApp.getFileById(docId).setTrashed(true); } catch (e2) { /* abaikan */ }
    }
    return { ok: false, pesan: 'Gagal membuat dokumen RPL: ' + err.message };
  }

  try {
    bkPerbaruiFormRPL_(payload);
    bkCatatRiwayatRPL_(payload, sesi.nama);
  } catch (err) {
    // Dokumen sudah berhasil dibuat -- kegagalan mencatat riwayat tidak menggagalkan hasil utama.
  }

  return { ok: true, url: url, nama: 'RPL - ' + payload.kelas + ' - ' + payload.topik };
}

function bkIsiDokumenRPL_(doc, payload, info) {
  var body = doc.getBody();
  body.clear();

  body.appendParagraph('RENCANA PELAKSANAAN LAYANAN (RPL)').setHeading(DocumentApp.ParagraphHeading.TITLE);
  var sub = body.appendParagraph(info.namaSekolah);
  sub.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  body.appendHorizontalRule();

  var baris = [
    ['Tahun Ajaran / Semester', info.tapel + ' / ' + info.semester],
    ['Kelas Sasaran', payload.kelas || ''],
    ['Komponen Layanan', payload.komponen || ''],
    ['Bidang Layanan', payload.bidang || ''],
    ['Topik/Tema Layanan', payload.topik || ''],
    ['Fungsi Layanan', payload.fungsi || ''],
    ['Tujuan/Capaian Layanan', payload.tujuan || ''],
    ['Metode/Teknik', payload.metode || ''],
    ['Media/Alat', payload.media || ''],
    ['Waktu Pelaksanaan', payload.waktu || '']
  ];
  var table = body.appendTable(baris);
  for (var i = 0; i < table.getNumRows(); i++) {
    table.getRow(i).getCell(0).setWidth(160);
  }

  body.appendParagraph('Langkah Kegiatan').setHeading(DocumentApp.ParagraphHeading.HEADING2);
  body.appendParagraph('Pendahuluan').setBold(true);
  body.appendParagraph(payload.pendahuluan || '-');
  body.appendParagraph('Inti').setBold(true);
  body.appendParagraph(payload.inti || '-');
  body.appendParagraph('Penutup').setBold(true);
  body.appendParagraph(payload.penutup || '-');

  body.appendParagraph('Evaluasi').setHeading(DocumentApp.ParagraphHeading.HEADING2);
  body.appendParagraph('Evaluasi Proses').setBold(true);
  body.appendParagraph(payload.evalProses || '-');
  body.appendParagraph('Evaluasi Hasil').setBold(true);
  body.appendParagraph(payload.evalHasil || '-');

  body.appendParagraph(' ');
  var ttd = body.appendTable([
    ['Guru BK/Konselor', 'Mengetahui, Kepala Sekolah'],
    [' ', ' '],
    [' ', ' '],
    [info.guruBK, info.kepsek]
  ]);
  // Catatan: getNumCells() milik TableRow, BUKAN Table -- harus lewat getRow(0)
  // dulu. Penebalan teks dilakukan lewat editAsText() yang pasti tersedia di
  // TableCell, bukan setBold() langsung pada sel.
  var barisJudulTtd = ttd.getRow(0);
  for (var j = 0; j < barisJudulTtd.getNumCells(); j++) {
    barisJudulTtd.getCell(j).editAsText().setBold(true);
  }
}

function bkFolderRPL_(namaSekolah) {
  var namaFolder = 'RPL BK - ' + namaSekolah;
  var it = DriveApp.getFoldersByName(namaFolder);
  if (it.hasNext()) return it.next();
  return DriveApp.createFolder(namaFolder);
}

function bkPerbaruiFormRPL_(payload) {
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.RPL);
  var b = CFG.RPL_FORM.BARIS, kol = CFG.RPL_FORM.KOLOM_ISI;
  var isi = {};
  isi[b.KELAS] = payload.kelas;
  isi[b.KOMPONEN] = payload.komponen;
  isi[b.BIDANG] = payload.bidang;
  isi[b.TOPIK] = payload.topik;
  isi[b.FUNGSI] = payload.fungsi;
  isi[b.TUJUAN] = payload.tujuan;
  isi[b.METODE] = payload.metode;
  isi[b.MEDIA] = payload.media;
  isi[b.WAKTU] = payload.waktu;
  isi[b.PENDAHULUAN] = payload.pendahuluan;
  isi[b.INTI] = payload.inti;
  isi[b.PENUTUP] = payload.penutup;
  isi[b.EVAL_PROSES] = payload.evalProses;
  isi[b.EVAL_HASIL] = payload.evalHasil;
  Object.keys(isi).forEach(function (baris) {
    sh.getRange(Number(baris), kol).setValue(isi[baris] || '');
  });
}

function bkCatatRiwayatRPL_(payload, namaGuru) {
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.RPL);
  var kol = CFG.RPL_LOG.KOL;
  var baris = bkBarisKosongBerikutnya_(sh, CFG.RPL_LOG.AWAL, CFG.RPL_LOG.AKHIR, kol.KELAS);
  if (!baris) return;
  sh.getRange(baris, kol.TGL).setValue(new Date());
  sh.getRange(baris, kol.KELAS).setValue(payload.kelas || '');
  sh.getRange(baris, kol.KOMPONEN).setValue(payload.komponen || '');
  sh.getRange(baris, kol.BIDANG).setValue(payload.bidang || '');
  sh.getRange(baris, kol.TOPIK).setValue(payload.topik || '');
  sh.getRange(baris, kol.GURUBK).setValue(namaGuru);
  sh.getRange(baris, kol.STATUS).setValue('Terpakai');
}