/**
 * Aplikasi BK SMPIT Al-Hikmah -- Panel Siswa
 * Siswa masuk ke Web App dengan Nama Lengkap + Password (kolom PASSWORD di
 * DATA_SISWA) dan hanya melihat datanya sendiri. NIS siswa diambil dari baris
 * yang cocok lalu disimpan di sesi server, tidak pernah dari isian peramban,
 * jadi siswa tidak bisa membuka data siswa lain.
 */

/** Huruf besar/kecil & spasi ganda diabaikan: "ahmad  fauzan" = "Ahmad Fauzan". */
function bkRapiNama_(s) {
  return String(s || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function bkSiswaAktif_(row) {
  var kol = CFG.SISWA.KOL;
  var status = String(row[kol.STATUS - 1] || '').trim().toLowerCase();
  return !!String(row[kol.NIS - 1]).trim() && (!status || status === 'aktif');
}

/** nama = nama lengkap siswa ATAU username dari menu Profil (boleh diawali @). */
function bkFindSiswa_(nama, password) {
  var namaCari = bkRapiNama_(nama);
  var passCari = String(password || '').trim();
  if (!namaCari || !passCari) return null;
  var kol = CFG.SISWA.KOL;
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.SISWA);
  var data = sh.getRange(CFG.SISWA.AWAL, 1, CFG.SISWA.AKHIR - CFG.SISWA.AWAL + 1, kol.PASSWORD).getValues();
  // Username dicek dulu (unik); bila tidak cocok, lanjut cocokkan sebagai nama lengkap.
  var nisUser = bkNisDariUsername_(namaCari);
  if (nisUser) {
    var milik = data.filter(function (row) {
      return bkSiswaAktif_(row) && String(row[kol.NIS - 1]).trim() === nisUser &&
        String(row[kol.PASSWORD - 1]).trim() === passCari;
    })[0];
    if (milik) return { nis: nisUser, nama: String(milik[kol.NAMA - 1]).trim() };
  }
  var cocok = data.filter(function (row) {
    return bkSiswaAktif_(row) && bkRapiNama_(row[kol.NAMA - 1]) === namaCari &&
      String(row[kol.PASSWORD - 1]).trim() === passCari;
  });
  // Dua siswa senama dengan password sama: tolak, jangan sampai satu melihat data yang lain.
  if (cocok.length !== 1) return null;
  return { nis: String(cocok[0][kol.NIS - 1]).trim(), nama: String(cocok[0][kol.NAMA - 1]).trim() };
}

/**
 * Saran nama untuk kolom Nama Lengkap di halaman Masuk. Dipanggil sebelum
 * login (publik), jadi sengaja hanya mengirim nama -- tanpa NIS/kelas --
 * minimal 2 huruf awal dan paling banyak 8 nama.
 */
function bkSaranNamaSiswa(awalan) {
  var q = bkRapiNama_(awalan).slice(0, 100);
  if (q.length < 2) return [];
  var kol = CFG.SISWA.KOL;
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.SISWA);
  var data = sh.getRange(CFG.SISWA.AWAL, 1, CFG.SISWA.AKHIR - CFG.SISWA.AWAL + 1, kol.STATUS).getValues();
  var hasil = {};
  data.forEach(function (row) {
    var nama = String(row[kol.NAMA - 1] || '').trim().replace(/\s+/g, ' ');
    if (nama && bkSiswaAktif_(row) && bkRapiNama_(nama).indexOf(q) === 0) hasil[nama] = true;
  });
  return Object.keys(hasil).sort().slice(0, 8);
}

/** Baris sheet yang lolos `cocok`; bila kolTgl diisi, diurutkan terbaru dulu. */
function bkBarisSiswa_(namaSheet, awal, akhir, lebar, kolTgl, cocok) {
  var sh = SpreadsheetApp.getActive().getSheetByName(namaSheet);
  if (!sh) return [];
  function waktu(r) { return r[kolTgl - 1] ? new Date(r[kolTgl - 1]).getTime() || 0 : 0; }
  var hasil = sh.getRange(awal, 1, akhir - awal + 1, lebar).getValues().filter(cocok);
  return kolTgl ? hasil.sort(function (a, b) { return waktu(b) - waktu(a); }) : hasil;
}

function bkPanelSiswa(token) {
  var sesi = bkSesiWeb_(token);
  if (!sesi || sesi.peran !== 'siswa') return { ok: false, pesan: 'Sesi Anda berakhir. Silakan Masuk lagi.' };
  var nis = sesi.nis;

  var kS = CFG.SISWA.KOL;
  var barisSiswa = bkBarisSiswa_(CFG.SHEET.SISWA, CFG.SISWA.AWAL, CFG.SISWA.AKHIR, 9, 0,
    function (r) { return String(r[kS.NIS - 1]).trim() === nis; })[0];
  if (!barisSiswa) return { ok: false, pesan: 'Data siswa tidak ditemukan. Hubungi guru BK.' };
  var identitas = {
    nis: nis, nama: barisSiswa[kS.NAMA - 1], kelas: String(barisSiswa[kS.KELAS - 1]).trim(),
    jk: barisSiswa[kS.JK - 1], wali: barisSiswa[kS.WALI - 1], kontak: barisSiswa[kS.KONTAK - 1],
    guruBK: barisSiswa[kS.GURUBK - 1], status: barisSiswa[kS.STATUS - 1]
  };

  // Ringkasan sesi & rencana tindak lanjut sengaja tidak dikirim -- itu catatan rahasia guru BK.
  var kI = CFG.KI.KOL;
  var konseling = bkBarisSiswa_(CFG.SHEET.KI, CFG.KI.AWAL, CFG.KI.AKHIR, 13, kI.TGL,
    function (r) { return String(r[kI.NIS - 1]).trim() === nis; })
    .map(function (r) {
      return {
        tanggal: bkFormatTanggal_(r[kI.TGL - 1]), bidang: r[kI.BIDANG - 1], topik: r[kI.TOPIK - 1],
        guruBK: r[kI.GURUBK - 1], status: String(r[kI.STATUS - 1] || ''),
        tglBerikut: bkFormatTanggal_(r[kI.TGL_BERIKUT - 1])
      };
    });

  var kK = CFG.KK.KOL;
  var kelompok = bkBarisSiswa_(CFG.SHEET.KK, CFG.KK.AWAL, CFG.KK.AKHIR, 10, kK.TGL,
    function (r) {
      return String(r[kK.NIS_PESERTA - 1] || '').split(',')
        .some(function (x) { return x.trim() === nis; });
    })
    .map(function (r) {
      return { tanggal: bkFormatTanggal_(r[kK.TGL - 1]), topik: r[kK.TOPIK - 1], bidang: r[kK.BIDANG - 1], guruBK: r[kK.GURUBK - 1] };
    });

  var kL = CFG.KLASIKAL.KOL;
  var klasikal = !identitas.kelas ? [] : bkBarisSiswa_(CFG.SHEET.KLASIKAL, CFG.KLASIKAL.AWAL, CFG.KLASIKAL.AKHIR, 10, kL.TGL,
    function (r) { return r[kL.TOPIK - 1] && String(r[kL.KELAS - 1]).trim() === identitas.kelas; })
    .map(function (r) {
      return { tanggal: bkFormatTanggal_(r[kL.TGL - 1]), topik: r[kL.TOPIK - 1], bidang: r[kL.BIDANG - 1], guruBK: r[kL.GURUBK - 1] };
    });

  return { ok: true, identitas: identitas, konseling: konseling, kelompok: kelompok, klasikal: klasikal };
}

// Kata untuk password siswa: pendek, mudah dieja, tanpa makna buruk.
var BK_KATA_PASSWORD = [
  'kucing', 'kelinci', 'rusa', 'elang', 'merpati', 'kupu', 'lebah', 'semut', 'paus', 'lumba',
  'penyu', 'kancil', 'gajah', 'zebra', 'jerapah', 'harimau', 'singa', 'kuda', 'domba', 'bebek',
  'angsa', 'kakatua', 'nuri', 'panda', 'koala', 'unta', 'kerbau', 'ikan', 'hiu', 'kijang',
  'apel', 'mangga', 'jeruk', 'anggur', 'pisang', 'nanas', 'melon', 'semangka', 'durian', 'salak',
  'rambutan', 'duku', 'sawo', 'jambu', 'pepaya', 'alpukat', 'kelapa', 'kurma', 'delima', 'ceri',
  'bintang', 'bulan', 'mentari', 'pelangi', 'awan', 'hujan', 'embun', 'salju', 'ombak', 'pantai',
  'gunung', 'sungai', 'danau', 'hutan', 'padang', 'bukit', 'lembah', 'pulau', 'karang', 'kabut',
  'mawar', 'melati', 'anggrek', 'tulip', 'lili', 'teratai', 'kenanga', 'cempaka', 'kamboja', 'dahlia',
  'merah', 'biru', 'hijau', 'kuning', 'ungu', 'jingga', 'putih', 'cokelat', 'perak', 'emas',
  'pena', 'buku', 'kapal', 'layang', 'roket', 'kompas', 'lentera', 'pelita', 'permata', 'mutiara'
];

/** Bilangan acak 0..n-1 dari UUID (acak kriptografis; Math.random bisa ditebak). */
function bkAcak_(n) {
  return parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 12), 16) % n;
}

/**
 * Menu admin: buat password siswa berbentuk kata-kata-angka, mis. "mawar-elang-582".
 * Diisi untuk siswa yang password-nya masih kosong atau masih berupa PIN angka
 * saja (format lama). Password yang sudah mengandung huruf tidak diubah.
 */
function bkBuatPasswordSiswa() {
  var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.SISWA);
  var kol = CFG.SISWA.KOL;
  var n = CFG.SISWA.AKHIR - CFG.SISWA.AWAL + 1;
  var nis = sh.getRange(CFG.SISWA.AWAL, kol.NIS, n, 1).getValues();
  var rgPass = sh.getRange(CFG.SISWA.AWAL, kol.PASSWORD, n, 1);
  var pass = rgPass.getValues();
  // Dibuat unik supaya siswa senama tidak pernah punya password yang sama.
  var terpakai = {};
  pass.forEach(function (r) { terpakai[String(r[0]).trim()] = true; });
  var kata = BK_KATA_PASSWORD;
  var dibuat = 0;
  for (var i = 0; i < n; i++) {
    var lama = String(pass[i][0]).trim();
    if (!nis[i][0] || (lama && !/^\d+$/.test(lama))) continue;
    var baru;
    do {
      baru = kata[bkAcak_(kata.length)] + '-' + kata[bkAcak_(kata.length)] + '-' + (100 + bkAcak_(900));
    } while (terpakai[baru]);
    terpakai[baru] = true;
    pass[i][0] = baru;
    dibuat++;
  }
  rgPass.setNumberFormat('@').setValues(pass);
  var judul = sh.getRange(1, kol.PASSWORD);
  if (!judul.getValue() || /\bpin\b/i.test(judul.getValue())) judul.setValue('Password Siswa');
  var pesan = dibuat + ' password baru dibuat di kolom Password tab ' + CFG.SHEET.SISWA +
    ' (menggantikan yang kosong atau masih PIN angka). Password berhuruf yang sudah ada tidak diubah.\n\n' +
    'Bagikan password ke masing-masing siswa secara pribadi. Siswa masuk ke Web App dengan Nama Lengkap ' +
    '(sesuai tab ' + CFG.SHEET.SISWA + ') + Password dan hanya bisa melihat data dirinya sendiri.';
  try {
    var ui = SpreadsheetApp.getUi();
    ui.alert('Password Siswa', pesan, ui.ButtonSet.OK);
  } catch (e) {
    // Dijalankan dari tombol Run di editor Apps Script -- tidak ada UI, tampilkan di Execution log.
    console.log(pesan);
  }
}
