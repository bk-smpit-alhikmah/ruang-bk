/**
 * Aplikasi BK SMPIT Al-Hikmah -- API JSON untuk tampilan di GitHub Pages
 *
 * Tampilan (folder docs/) di-host terpisah di GitHub Pages dan memanggil
 * backend ini lewat fetch POST ke URL Web App (/exec). Badan permintaan:
 *   {"fn": "bkKasusSaya", "args": ["<token>"]}
 * Jawaban: {"hasil": ...} bila berhasil, {"galat": "pesan"} bila gagal.
 *
 * Hanya fungsi di BK_API_BOLEH yang bisa dipanggil -- fungsi admin/menu
 * Sheets (Buat Password Siswa, Kelola Akun, dsb.) sengaja tidak masuk.
 * Halaman mengirim Content-Type text/plain supaya peramban tidak melakukan
 * preflight CORS (Apps Script tidak melayani OPTIONS).
 */
var BK_API_BOLEH = [
  // sesi & masuk
  'bkDaftarNamaPetugas', 'bkSaranNamaSiswa', 'bkMasukWeb', 'bkSessionInfo', 'bkLogout',
  // referensi & pencatatan guru BK
  'bkOpsiReferensi', 'bkDaftarKelas', 'bkCariSiswa', 'bkKasusSaya',
  'bkSimpanKonseling', 'bkSimpanKelompok', 'bkSimpanKlasikal', 'bkSimpanKunjungan',
  'bkSimpanTindakLanjut', 'bkSusunRPL',
  // layanan responsif
  'bkResponsifRingkas', 'bkMoodRekap', 'bkMoodSiswa', 'bkMoodSimpan',
  'bkJadwalGuru', 'bkJadwalTambah', 'bkJadwalAksi', 'bkJadwalSiswa', 'bkJadwalPesan', 'bkJadwalBatal',
  'bkAduanDaftar', 'bkAduanUbah', 'bkAduanKirim',
  // panel siswa, jurnal & laporan
  'bkPanelSiswa', 'bkJurnalBulan', 'bkJurnalTambah', 'bkJurnalHapus', 'bkJurnalPdf',
  'bkLaporanBulan', 'bkLaporanPdf',
  // profil & password (12_Profil.gs)
  'bkProfilSaya', 'bkProfilSimpan', 'bkGantiSandi', 'bkResetSandiSiswa',
  // pemantauan (13_Pemantauan.gs)
  'bkAgendaGuru', 'bkPerjalananSiswa',
  // konten & aktivitas Ruang Siswa (14_KontenSiswa.gs)
  'bkTantanganSiswa', 'bkTantanganSelesai', 'bkKontenSiswa', 'bkAktivitasCatat',
  'bkKontenGuru', 'bkKontenSimpan', 'bkKontenJadikanMingguIni'
];

function doPost(e) {
  var keluar;
  try {
    var req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var nama = String(req.fn || '');
    if (BK_API_BOLEH.indexOf(nama) === -1) throw new Error('Permintaan tidak dikenal.');
    // Semua fungsi di daftar menerima paling banyak 4 argumen.
    var args = Array.isArray(req.args) ? req.args.slice(0, 4) : [];
    keluar = { hasil: globalThis[nama].apply(null, args) };
    bkLogApi_(nama, args, keluar.hasil);
  } catch (err) {
    keluar = { galat: (err && err.message) || String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(keluar))
    .setMimeType(ContentService.MimeType.JSON);
}
