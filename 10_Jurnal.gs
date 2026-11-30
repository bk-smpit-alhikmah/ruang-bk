/**
 * Aplikasi BK SMPIT Al-Hikmah -- Jurnal Harian & Laporan Bulanan (ekspor PDF)
 *
 * Jurnal harian = catatan manual guru BK (tab JURNAL_HARIAN) DIGABUNG otomatis
 * dengan layanan yang sudah dicatat guru itu di tab lain (konseling individu,
 * kelompok, klasikal, kunjungan rumah, tatap muka terjadwal). Ringkasan sesi
 * yang rahasia tidak pernah ikut masuk jurnal.
 *
 * Laporan bulanan = rekap angka per bulan (tanpa nama siswa), untuk guru yang
 * masuk saja atau gabungan semua guru BK.
 *
 * PDF dibuat di server dari HTML lalu dikirim ke peramban sebagai base64 --
 * tidak ada berkas yang tersimpan di Drive.
 */
var BK_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus',
                'September', 'Oktober', 'November', 'Desember'];

function bkBulanValid_(b) { return typeof b === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(b); }
function bkBulanTeks_(b) { return BK_BULAN[Number(b.slice(5)) - 1] + ' ' + b.slice(0, 4); }

function bkEsc_(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** "Ahmad Fauzan" -> "A.F." */
function bkInisial_(nama) {
  return String(nama || '').trim().split(/\s+/).filter(Boolean)
    .map(function (k) { return k.charAt(0).toUpperCase() + '.'; }).join('');
}

function bkInfoSekolah_() {
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.SETUP);
  var s = CFG.SETUP.SEKOLAH;
  return { nama: sh.getRange(s.NAMA).getValue() || 'Sekolah', kepsek: sh.getRange(s.KEPSEK).getValue() || '',
           tapel: sh.getRange(s.TAPEL).getValue() || '', semester: sh.getRange(s.SEMESTER).getValue() || '' };
}

/** Baris tab lama (struktur dari CFG) sebagai array nilai. */
function bkBarisLama_(namaSheet, awal, akhir, lebar) {
  var sh = SpreadsheetApp.getActive().getSheetByName(namaSheet);
  return sh ? sh.getRange(awal, 1, akhir - awal + 1, lebar).getValues() : [];
}

/* ======================= JURNAL HARIAN ======================= */
// Kolom JURNAL_HARIAN (indeks 0): 0 ID, 1 Tanggal, 2 Jam, 3 Guru BK, 4 Kegiatan, 5 Sasaran, 6 Hasil.

function bkJurnalTambah(payload, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  payload = payload || {};
  if (!bkKunciValid_(payload.tanggal)) return { ok: false, pesan: 'Isi tanggal.' };
  var kegiatan = bkTeks_(payload.kegiatan, 300);
  if (!kegiatan) return { ok: false, pesan: 'Isi kegiatan.' };
  var jam = bkJamValid_(payload.jam) ? payload.jam : '';
  return bkDenganKunci_(function () {
    bkTulis_('JURNAL', 0, [bkIdBaru_(), bkTglDariKunci_(payload.tanggal), jam, sesi.nama, kegiatan,
                           bkTeks_(payload.sasaran, 200), bkTeks_(payload.hasil, 1000)]);
    return { ok: true };
  });
}

function bkJurnalHapus(id, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  if (!bkIdValid_(id)) return { ok: false, pesan: 'Catatan tidak ditemukan.' };
  return bkDenganKunci_(function () {
    var data = bkBaris_('JURNAL');
    var saya = bkRapiNama_(sesi.nama);
    for (var i = 0; i < data.length; i++) {
      if (String(data[i][0]) === id && bkRapiNama_(data[i][3]) === saya) {
        bkSheet_('JURNAL').deleteRow(i + 2);
        return { ok: true };
      }
    }
    return { ok: false, pesan: 'Catatan tidak ditemukan.' };
  });
}

/** Semua entri jurnal guru `sesi` di bulan 'yyyy-MM', urut tanggal lalu jam. */
function bkJurnalKumpul_(sesi, bulan, samarkan) {
  var saya = bkRapiNama_(sesi.nama);
  function milikSaya(g) { return bkRapiNama_(g) === saya; }
  function diBulan(v) { var k = bkTglKunci_(v); return k.slice(0, 7) === bulan ? k : ''; }
  function siswa(nama, kelas) {
    var n = samarkan ? bkInisial_(nama) : String(nama || '').trim();
    return (n || 'Siswa') + (kelas ? ' (' + String(kelas).trim() + ')' : '');
  }
  var entri = [];
  function tambah(kunci, jam, kegiatan, sasaran, hasil, id) {
    entri.push({ kunci: kunci, jam: jam || '', kegiatan: kegiatan, sasaran: sasaran || '', hasil: hasil || '', id: id || '' });
  }

  bkBaris_('JURNAL').forEach(function (r) {
    var k = diBulan(r[1]);
    if (k && milikSaya(r[3])) tambah(k, bkJam_(r[2]), String(r[4] || '').trim(), String(r[5] || '').trim(), String(r[6] || '').trim(), String(r[0]));
  });

  var kI = CFG.KI.KOL;
  bkBarisLama_(CFG.SHEET.KI, CFG.KI.AWAL, CFG.KI.AKHIR, 13).forEach(function (r) {
    var k = diBulan(r[kI.TGL - 1]);
    if (!k || !r[kI.NIS - 1] || !milikSaya(r[kI.GURUBK - 1])) return;
    tambah(k, '', 'Konseling individu', siswa(r[kI.NAMA - 1], r[kI.KELAS - 1]),
      [r[kI.BIDANG - 1], r[kI.TOPIK - 1], r[kI.STATUS - 1]].filter(Boolean).join(' - '));
  });

  var kK = CFG.KK.KOL;
  bkBarisLama_(CFG.SHEET.KK, CFG.KK.AWAL, CFG.KK.AKHIR, 10).forEach(function (r) {
    var k = diBulan(r[kK.TGL - 1]);
    if (!k || !r[kK.TOPIK - 1] || !milikSaya(r[kK.GURUBK - 1])) return;
    tambah(k, '', 'Konseling kelompok', String(r[kK.KELAS - 1] || '') + ' (' + (r[kK.JUMLAH - 1] || 0) + ' siswa)',
      [r[kK.BIDANG - 1], r[kK.TOPIK - 1]].filter(Boolean).join(' - '));
  });

  var kL = CFG.KLASIKAL.KOL;
  bkBarisLama_(CFG.SHEET.KLASIKAL, CFG.KLASIKAL.AWAL, CFG.KLASIKAL.AKHIR, 10).forEach(function (r) {
    var k = diBulan(r[kL.TGL - 1]);
    if (!k || !r[kL.TOPIK - 1] || !milikSaya(r[kL.GURUBK - 1])) return;
    tambah(k, '', 'Layanan klasikal', 'Kelas ' + String(r[kL.KELAS - 1] || ''),
      [r[kL.BIDANG - 1], r[kL.TOPIK - 1], r[kL.METODE - 1]].filter(Boolean).join(' - '));
  });

  var kR = CFG.KUNJUNGAN.KOL;
  bkBarisLama_(CFG.SHEET.KUNJUNGAN, CFG.KUNJUNGAN.AWAL, CFG.KUNJUNGAN.AKHIR, 9).forEach(function (r) {
    var k = diBulan(r[kR.TGL - 1]);
    if (!k || !r[kR.NIS - 1] || !milikSaya(r[kR.GURUBK - 1])) return;
    tambah(k, '', 'Kunjungan rumah', siswa(r[kR.NAMA - 1], r[kR.KELAS - 1]), '');
  });

  bkBaris_('JADWAL').forEach(function (r) {
    var k = diBulan(r[1]);
    if (!k || String(r[6]).trim() !== 'Selesai' || !milikSaya(r[4])) return;
    tambah(k, bkJam_(r[2]), 'Tatap muka terjadwal', siswa(r[8], r[9]), String(r[5] || '').trim());
  });

  entri.sort(function (a, b) {
    if (a.kunci !== b.kunci) return a.kunci < b.kunci ? -1 : 1;
    return (a.jam || '99') < (b.jam || '99') ? -1 : 1;
  });
  return entri.map(function (e) {
    return { tanggal: bkTglTampil_(e.kunci), jam: e.jam, kegiatan: e.kegiatan, sasaran: e.sasaran,
             hasil: e.hasil, id: e.id };
  });
}

function bkJurnalBulan(bulan, samarkan, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  if (!bkBulanValid_(bulan)) return { ok: false, pesan: 'Pilih bulan.' };
  return { ok: true, bulanTeks: bkBulanTeks_(bulan), entri: bkJurnalKumpul_(sesi, bulan, samarkan === true) };
}

/* ======================= LAPORAN BULANAN ======================= */

function bkHitung_(peta, kunci) {
  kunci = String(kunci || '').trim() || '(tidak diisi)';
  peta[kunci] = (peta[kunci] || 0) + 1;
}
function bkPetaKeBaris_(peta) {
  return Object.keys(peta).sort().map(function (k) { return [k, peta[k]]; });
}

/** Rekap angka bulan 'yyyy-MM'. semua = true -> gabungan semua guru BK. */
function bkLaporanData_(sesi, bulan, semua) {
  var saya = bkRapiNama_(sesi.nama);
  function milik(g) { return semua || bkRapiNama_(g) === saya; }
  function diBulan(v) { return bkTglKunci_(v).slice(0, 7) === bulan; }

  var kI = CFG.KI.KOL, ki = 0, kiSiswa = {}, kiBidang = {}, kiStatus = {};
  bkBarisLama_(CFG.SHEET.KI, CFG.KI.AWAL, CFG.KI.AKHIR, 13).forEach(function (r) {
    if (!r[kI.NIS - 1] || !diBulan(r[kI.TGL - 1]) || !milik(r[kI.GURUBK - 1])) return;
    ki++; kiSiswa[String(r[kI.NIS - 1]).trim()] = true;
    bkHitung_(kiBidang, r[kI.BIDANG - 1]); bkHitung_(kiStatus, r[kI.STATUS - 1]);
  });

  var kK = CFG.KK.KOL, kk = 0, kkPeserta = 0;
  bkBarisLama_(CFG.SHEET.KK, CFG.KK.AWAL, CFG.KK.AKHIR, 10).forEach(function (r) {
    if (!r[kK.TOPIK - 1] || !diBulan(r[kK.TGL - 1]) || !milik(r[kK.GURUBK - 1])) return;
    kk++; kkPeserta += Number(r[kK.JUMLAH - 1]) || 0;
  });

  var kL = CFG.KLASIKAL.KOL, kl = 0, klHadir = 0, klasikal = [];
  bkBarisLama_(CFG.SHEET.KLASIKAL, CFG.KLASIKAL.AWAL, CFG.KLASIKAL.AKHIR, 10).forEach(function (r) {
    if (!r[kL.TOPIK - 1] || !diBulan(r[kL.TGL - 1]) || !milik(r[kL.GURUBK - 1])) return;
    kl++; klHadir += Number(r[kL.HADIR - 1]) || 0;
    klasikal.push({ kunci: bkTglKunci_(r[kL.TGL - 1]), kelas: String(r[kL.KELAS - 1] || ''),
                    topik: String(r[kL.TOPIK - 1] || ''), guruBK: String(r[kL.GURUBK - 1] || '') });
  });
  klasikal.sort(function (a, b) { return a.kunci < b.kunci ? -1 : 1; });

  var kR = CFG.KUNJUNGAN.KOL, kr = 0;
  bkBarisLama_(CFG.SHEET.KUNJUNGAN, CFG.KUNJUNGAN.AWAL, CFG.KUNJUNGAN.AKHIR, 9).forEach(function (r) {
    if (r[kR.NIS - 1] && diBulan(r[kR.TGL - 1]) && milik(r[kR.GURUBK - 1])) kr++;
  });

  var kP = CFG.RPL_LOG.KOL, rpl = 0;
  bkBarisLama_(CFG.SHEET.RPL, CFG.RPL_LOG.AWAL, CFG.RPL_LOG.AKHIR, 9).forEach(function (r) {
    if (r[kP.KELAS - 1] && diBulan(r[kP.TGL - 1]) && milik(r[kP.GURUBK - 1])) rpl++;
  });

  var temuSelesai = 0, temuDipesan = 0;
  bkBaris_('JADWAL').forEach(function (r) {
    if (!diBulan(r[1]) || !milik(r[4])) return;
    var st = String(r[6]).trim();
    if (st === 'Selesai') temuSelesai++; else if (st === 'Dipesan') temuDipesan++;
  });

  var utama = [
    ['Konseling individu (sesi)', ki],
    ['Siswa yang dilayani konseling individu', Object.keys(kiSiswa).length],
    ['Konseling kelompok (sesi)', kk],
    ['Peserta konseling kelompok', kkPeserta],
    ['Layanan klasikal (pertemuan)', kl],
    ['Kehadiran layanan klasikal (siswa)', klHadir],
    ['Kunjungan rumah', kr],
    ['RPL disusun', rpl],
    ['Tatap muka terjadwal terlaksana', temuSelesai],
    ['Janji temu belum terlaksana', temuDipesan]
  ];
  if (semua) {
    // Tab TINDAK_LANJUT tidak punya kolom guru BK, jadi hanya bisa dihitung gabungan.
    var kT = CFG.TINDAK_LANJUT.KOL, tl = 0;
    bkBarisLama_(CFG.SHEET.TINDAK_LANJUT, CFG.TINDAK_LANJUT.AWAL, CFG.TINDAK_LANJUT.AKHIR, 9).forEach(function (r) {
      if (r[kT.NIS - 1] && diBulan(r[kT.TGL - 1])) tl++;
    });
    utama.push(['Tindak lanjut tercatat', tl]);
  }

  var moodJumlah = BK_MOOD.map(function () { return 0; }), moodSiswa = {};
  bkBaris_('MOOD').forEach(function (r) {
    var m = BK_MOOD.indexOf(String(r[4]).trim());
    if (m === -1 || !diBulan(r[0])) return;
    moodJumlah[m]++; moodSiswa[String(r[1]).trim()] = true;
  });
  var mood = [['Siswa yang mengisi mood', Object.keys(moodSiswa).length]]
    .concat(BK_MOOD.map(function (m, i) { return ['Mood ' + m, moodJumlah[i]]; }));

  var aduan = 0, aduanStatus = {}, aduanKategori = {};
  bkBaris_('ADUAN').forEach(function (r) {
    if (!r[0] || !diBulan(r[1])) return;
    aduan++; bkHitung_(aduanStatus, r[6]); bkHitung_(aduanKategori, r[2]);
  });
  var barisAduan = [['Pengaduan masuk', aduan]]
    .concat(bkPetaKeBaris_(aduanStatus).map(function (b) { return ['Status ' + b[0], b[1]]; }))
    .concat(bkPetaKeBaris_(aduanKategori).map(function (b) { return ['Kategori ' + b[0], b[1]]; }));

  return {
    bulanTeks: bkBulanTeks_(bulan),
    cakupan: semua ? 'Semua guru BK' : sesi.nama,
    bagian: [
      { judul: 'Rekap Layanan', baris: utama },
      { judul: 'Konseling Individu per Bidang', baris: bkPetaKeBaris_(kiBidang) },
      { judul: 'Status Kasus Konseling Individu', baris: bkPetaKeBaris_(kiStatus) },
      { judul: 'Mood Harian Siswa (seluruh sekolah)', baris: mood },
      { judul: 'Pengaduan Siswa (seluruh sekolah)', baris: barisAduan }
    ],
    klasikal: klasikal.map(function (k) {
      return { tanggal: bkTglTampil_(k.kunci), kelas: k.kelas, topik: k.topik, guruBK: k.guruBK };
    })
  };
}

function bkLaporanBulan(bulan, semua, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  if (!bkBulanValid_(bulan)) return { ok: false, pesan: 'Pilih bulan.' };
  var data = bkLaporanData_(sesi, bulan, semua === true);
  data.ok = true;
  return data;
}

/* ======================= EKSPOR PDF ======================= */

function bkPdf_(namaBerkas, isiHtml) {
  var html = '<html><head><meta charset="utf-8"><style>' +
    'body{font-family:Arial,Helvetica,sans-serif;font-size:10pt;color:#222;}' +
    'h1{font-size:14pt;text-align:center;margin:0;}' +
    'p.sub{text-align:center;margin:2px 0;}' +
    'h2{font-size:11pt;margin:16px 0 6px;}' +
    'table{width:100%;border-collapse:collapse;}' +
    'th,td{border:1px solid #777;padding:4px 6px;vertical-align:top;text-align:left;}' +
    'th{background:#eeeeee;}' +
    'td.angka{text-align:right;width:70px;}' +
    'table.polos td{border:none;padding:1px 6px;}' +
    '</style></head><body>' + isiHtml + '</body></html>';
  var pdf = Utilities.newBlob(html, 'text/html', namaBerkas + '.html').getAs('application/pdf');
  return { ok: true, nama: namaBerkas + '.pdf', b64: Utilities.base64Encode(pdf.getBytes()) };
}

function bkPdfKepala_(judul, sekolah, baris) {
  return '<h1>' + bkEsc_(judul) + '</h1>' +
    '<p class="sub"><b>' + bkEsc_(sekolah.nama) + '</b></p>' +
    '<p class="sub">Tahun Ajaran ' + bkEsc_(sekolah.tapel) + ' / Semester ' + bkEsc_(sekolah.semester) + '</p><hr>' +
    '<table class="polos">' + baris.map(function (b) {
      return '<tr><td style="width:120px;">' + bkEsc_(b[0]) + '</td><td>: ' + bkEsc_(b[1]) + '</td></tr>';
    }).join('') + '</table>';
}

function bkPdfTtd_(sekolah, namaGuru) {
  return '<br><br><table class="polos"><tr><td style="width:50%;">Mengetahui,<br>Kepala Sekolah<br><br><br><br><b>' +
    bkEsc_(sekolah.kepsek) + '</b></td><td>&nbsp;<br>Guru BK/Konselor<br><br><br><br><b>' +
    bkEsc_(namaGuru) + '</b></td></tr></table>';
}

function bkJurnalPdf(bulan, samarkan, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  if (!bkBulanValid_(bulan)) return { ok: false, pesan: 'Pilih bulan.' };
  try {
    var sekolah = bkInfoSekolah_();
    var entri = bkJurnalKumpul_(sesi, bulan, samarkan === true);
    var html = bkPdfKepala_('JURNAL HARIAN BIMBINGAN DAN KONSELING', sekolah,
      [['Bulan', bkBulanTeks_(bulan)], ['Guru BK', sesi.nama]]) +
      '<br><table><tr><th style="width:26px;">No</th><th style="width:92px;">Hari, Tanggal</th><th style="width:40px;">Jam</th>' +
      '<th>Kegiatan</th><th>Sasaran</th><th>Hasil / Keterangan</th></tr>' +
      (entri.length ? entri.map(function (e, i) {
        return '<tr><td>' + (i + 1) + '</td><td>' + bkEsc_(e.tanggal) + '</td><td>' + bkEsc_(e.jam) + '</td><td>' +
          bkEsc_(e.kegiatan) + '</td><td>' + bkEsc_(e.sasaran) + '</td><td>' + bkEsc_(e.hasil) + '</td></tr>';
      }).join('') : '<tr><td colspan="6">Belum ada kegiatan tercatat di bulan ini.</td></tr>') +
      '</table>' + bkPdfTtd_(sekolah, sesi.nama);
    return bkPdf_('Jurnal Harian BK - ' + bkBulanTeks_(bulan) + ' - ' + sesi.nama, html);
  } catch (err) {
    return { ok: false, pesan: 'Gagal membuat PDF: ' + err.message };
  }
}

function bkLaporanPdf(bulan, semua, token) {
  var sesi = bkGetSession_(token);
  if (!sesi) return BK_SESI_HABIS;
  if (!bkBulanValid_(bulan)) return { ok: false, pesan: 'Pilih bulan.' };
  try {
    var sekolah = bkInfoSekolah_();
    var data = bkLaporanData_(sesi, bulan, semua === true);
    var html = bkPdfKepala_('LAPORAN BULANAN BIMBINGAN DAN KONSELING', sekolah,
      [['Bulan', data.bulanTeks], ['Cakupan', data.cakupan], ['Disusun oleh', sesi.nama]]);
    data.bagian.forEach(function (b) {
      html += '<h2>' + bkEsc_(b.judul) + '</h2><table>' +
        (b.baris.length ? b.baris.map(function (r) {
          return '<tr><td>' + bkEsc_(r[0]) + '</td><td class="angka">' + bkEsc_(r[1]) + '</td></tr>';
        }).join('') : '<tr><td>Belum ada data di bulan ini.</td></tr>') + '</table>';
    });
    html += '<h2>Daftar Layanan Klasikal</h2><table><tr><th style="width:92px;">Hari, Tanggal</th><th style="width:60px;">Kelas</th>' +
      '<th>Topik</th><th>Guru BK</th></tr>' +
      (data.klasikal.length ? data.klasikal.map(function (k) {
        return '<tr><td>' + bkEsc_(k.tanggal) + '</td><td>' + bkEsc_(k.kelas) + '</td><td>' + bkEsc_(k.topik) +
          '</td><td>' + bkEsc_(k.guruBK) + '</td></tr>';
      }).join('') : '<tr><td colspan="4">Belum ada layanan klasikal di bulan ini.</td></tr>') + '</table>' +
      bkPdfTtd_(sekolah, sesi.nama);
    return bkPdf_('Laporan Bulanan BK - ' + data.bulanTeks + ' - ' + data.cakupan, html);
  } catch (err) {
    return { ok: false, pesan: 'Gagal membuat PDF: ' + err.message };
  }
}
