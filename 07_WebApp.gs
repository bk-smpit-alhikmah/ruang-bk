/**
 * Aplikasi BK SMPIT Al-Hikmah -- Versi Web App
 * Titik masuk saat berkas ini di-deploy sebagai Web App (Deploy > New
 * deployment > Web app). Menyajikan satu halaman aplikasi penuh (App.html)
 * yang memakai ULANG fungsi backend versi menu di Sheets (02_Auth.gs,
 * 03_Konseling.gs, 04_RPL.gs, 05_Lanjutan.gs), ditambah Panel Siswa
 * (08_Siswa.gs). Guru BK dan siswa masuk lewat halaman yang sama; sesinya
 * memakai token (lihat bkMasukWeb di 02_Auth.gs).
 */
function doGet(e) {
  if (CFG.WEB_URL) {
    // Tampilan sudah pindah ke GitHub Pages; tautan lama tetap berlaku.
    var url = bkEsc_(CFG.WEB_URL);
    return HtmlService.createHtmlOutput(
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<p style="font-family:sans-serif;padding:24px;">Aplikasi BK pindah ke alamat baru: ' +
      '<a href="' + url + '" target="_top">' + url + '</a></p>' +
      '<script>try{window.top.location.replace(' + JSON.stringify(CFG.WEB_URL) + ');}catch(e){}</script>')
      .setTitle('Aplikasi BK SMPIT Al-Hikmah');
  }
  return HtmlService.createHtmlOutputFromFile('App')
    .setTitle('Aplikasi BK SMPIT Al-Hikmah')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

/**
 * Bantu koordinator BK menemukan tautan Web App yang sudah di-deploy,
 * supaya tidak perlu bolak-balik ke editor Apps Script untuk menyalinnya.
 * Kosong kalau belum pernah di-deploy sebagai Web App sama sekali.
 */
function bkLihatTautanWebApp() {
  var ui = SpreadsheetApp.getUi();
  var url = ScriptApp.getService().getUrl();
  if (!url) {
    ui.alert(
      'Belum Ada Tautan Web App',
      'Web App ini belum pernah di-deploy. Buka Extensions > Apps Script > ' +
      'Deploy > New deployment, pilih jenis "Web app", atur "Execute as" ke "Me" ' +
      '(supaya siswa tidak perlu akses ke spreadsheet) dan "Who has access" ke ' +
      '"Anyone within <domain sekolah>" bila sekolah memakai Google Workspace, ' +
      'atau "Anyone" bila tidak, lalu klik Deploy. Tautannya akan muncul di sini setelah itu.',
      ui.ButtonSet.OK
    );
    return;
  }
  ui.alert(
    'Tautan Web App Aplikasi BK SMPIT Al-Hikmah',
    url + '\n\nBagikan tautan ini ke guru BK dan siswa. Guru BK masuk dengan Nama + PIN, ' +
    'siswa dengan Nama Lengkap + Password (buat lewat menu "Buat Password Siswa"). Pastikan "Execute as" = "Me". ' +
    'Dokumen RPL dari Web App tersimpan di Drive pemilik skrip -- bagikan folder "RPL BK - ..." ' +
    'ke akun guru BK agar tautannya bisa dibuka.\n\nSetiap kali kode ' +
    'diperbarui, buka Deploy > Manage deployments > (ikon pensil) > Version: New, ' +
    'lalu Deploy ulang supaya tautan yang sama memuat versi terbaru.',
    ui.ButtonSet.OK
  );
}
