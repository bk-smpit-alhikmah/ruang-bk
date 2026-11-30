/**
 * Aplikasi BK SMPIT Al-Hikmah -- Menu & pembuka dialog/sidebar
 */
function onOpen(e) {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu('🟣 Aplikasi BK SMPIT Al-Hikmah')
    .addItem('🔑 Masuk (Nama & PIN)', 'bkOpenLogin')
    .addItem('🏠 Ruang Kerja Saya (Kasus Saya)', 'bkOpenSidebar')
    .addSeparator()
    .addItem('➕ Catat Konseling Individu', 'bkOpenFormKonseling')
    .addItem('👥 Catat Konseling Kelompok', 'bkOpenFormKelompok')
    .addItem('🏫 Catat Layanan Klasikal', 'bkOpenFormKlasikal')
    .addItem('🏠 Catat Kunjungan Rumah', 'bkOpenFormKunjungan')
    .addItem('✅ Catat Tindak Lanjut', 'bkOpenFormTindakLanjut')
    .addItem('📝 Susun RPL Otomatis', 'bkOpenFormRPL')
    .addSeparator()
    .addItem('📂 Buka Tab Data Rahasia', 'bkBukaTabRahasia')
    .addItem('🔒 Tutup Kembali Tab Rahasia', 'bkTutupTabRahasia')
    .addSeparator()
    .addItem('🚪 Keluar / Ganti Petugas', 'bkDoLogout')
    .addSeparator()
    .addItem('🔐 Kelola Akun (PIN)', 'bkKelolaAkunPetugas')
    .addItem('🎓 Buat Password Siswa', 'bkBuatPasswordSiswa')
    .addItem('✨ Percantik Tampilan (Logo & Garis Kisi)', 'bkPercantikTampilan')
    .addItem('🛠️ Siapkan / Perbarui Pengaturan Awal', 'bkSiapkan')
    .addSeparator()
    .addItem('🔗 Lihat Tautan Web App', 'bkLihatTautanWebApp')
    .addToUi();

  // Demi keamanan, setiap kali file dibuka ulang, tab rahasia otomatis
  // disembunyikan lagi -- guru BK wajib Masuk & buka tab dari menu tiap sesi.
  bkPastikanTersembunyi_();
}

function bkOpenLogin() {
  var html = HtmlService.createHtmlOutputFromFile('Login').setWidth(420).setHeight(560);
  SpreadsheetApp.getUi().showModalDialog(html, 'Masuk -- Aplikasi BK SMPIT Al-Hikmah');
}

function bkOpenSidebar() {
  if (!bkGetSession_()) { bkOpenLogin(); return; }
  var html = HtmlService.createHtmlOutputFromFile('Sidebar').setTitle('Aplikasi BK SMPIT Al-Hikmah');
  SpreadsheetApp.getUi().showSidebar(html);
}

function bkOpenFormKonseling() {
  if (!bkGetSession_()) { bkOpenLogin(); return; }
  var html = HtmlService.createHtmlOutputFromFile('FormKonseling').setWidth(480).setHeight(680);
  SpreadsheetApp.getUi().showModalDialog(html, 'Catat Konseling Individu');
}

function bkOpenFormRPL() {
  if (!bkGetSession_()) { bkOpenLogin(); return; }
  var html = HtmlService.createHtmlOutputFromFile('FormRPL').setWidth(540).setHeight(720);
  SpreadsheetApp.getUi().showModalDialog(html, 'Susun RPL Otomatis');
}

function bkOpenFormKelompok() {
  if (!bkGetSession_()) { bkOpenLogin(); return; }
  var html = HtmlService.createHtmlOutputFromFile('FormKelompok').setWidth(480).setHeight(680);
  SpreadsheetApp.getUi().showModalDialog(html, 'Catat Konseling Kelompok');
}

function bkOpenFormKlasikal() {
  if (!bkGetSession_()) { bkOpenLogin(); return; }
  var html = HtmlService.createHtmlOutputFromFile('FormKlasikal').setWidth(460).setHeight(640);
  SpreadsheetApp.getUi().showModalDialog(html, 'Catat Layanan Klasikal');
}

function bkOpenFormKunjungan() {
  if (!bkGetSession_()) { bkOpenLogin(); return; }
  var html = HtmlService.createHtmlOutputFromFile('FormKunjungan').setWidth(460).setHeight(620);
  SpreadsheetApp.getUi().showModalDialog(html, 'Catat Kunjungan Rumah');
}

function bkOpenFormTindakLanjut() {
  if (!bkGetSession_()) { bkOpenLogin(); return; }
  var html = HtmlService.createHtmlOutputFromFile('FormTindakLanjut').setWidth(460).setHeight(620);
  SpreadsheetApp.getUi().showModalDialog(html, 'Catat Tindak Lanjut');
}

function bkDoLogout() {
  bkLogout();
  bkTutupTabRahasia();
  SpreadsheetApp.getUi().alert('Anda sudah keluar. Silakan Masuk lagi lewat menu untuk melanjutkan.');
}

function bkBukaTabRahasia() {
  var sesi = bkGetSession_();
  if (!sesi) { bkOpenLogin(); return; }
  var ss = SpreadsheetApp.getActive();
  CFG.TAB_RAHASIA.forEach(function (nm) {
    var sh = ss.getSheetByName(nm);
    if (sh) sh.showSheet();
  });
  var target = ss.getSheetByName(CFG.SHEET.KI);
  if (target) ss.setActiveSheet(target);
  SpreadsheetApp.getUi().alert(
    'Tab data rahasia dibuka untuk sesi Anda (' + sesi.nama + ').\n\n' +
    'Ingat tutup kembali lewat menu "Tutup Kembali Tab Rahasia" setelah selesai, ' +
    'terutama sebelum membagikan layar atau menutup laptop di ruang terbuka.'
  );
}

function bkTutupTabRahasia() {
  var ss = SpreadsheetApp.getActive();
  CFG.TAB_RAHASIA.forEach(function (nm) {
    var sh = ss.getSheetByName(nm);
    if (sh) sh.hideSheet();
  });
  var dasbor = ss.getSheetByName(CFG.SHEET.DASBOR);
  if (dasbor) ss.setActiveSheet(dasbor);
}

/**
 * Untuk koordinator BK/admin sekolah: tambah, ubah, atau nonaktifkan akun
 * guru BK (nama + PIN 4 digit + kelas binaan) di tab PETUGAS. Tab ini
 * SANGAT DISEMBUNYIKAN secara default -- menu ini satu-satunya jalan resmi
 * untuk membukanya lewat antarmuka, lengkap dengan peringatan.
 */
function bkKelolaAkunPetugas() {
  var ui = SpreadsheetApp.getUi();
  var jawab = ui.alert(
    'Buka Tab PETUGAS?',
    'Tab ini berisi PIN semua guru BK. Hanya buka bila Anda koordinator BK/admin ' +
    'yang berwenang menambah atau mengubah akun. Tutup kembali setelah selesai lewat ' +
    'menu ini juga (klik lagi untuk toggle) atau jalankan "Siapkan / Perbarui Pengaturan Awal".\n\n' +
    'Lanjutkan membuka?',
    ui.ButtonSet.OK_CANCEL
  );
  if (jawab !== ui.Button.OK) return;

  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(CFG.SHEET.PETUGAS);
  if (!sh) { ui.alert('Tab PETUGAS tidak ditemukan.'); return; }
  sh.showSheet();
  ss.setActiveSheet(sh);
  ui.alert(
    'Tab PETUGAS terbuka. Tambah baris baru untuk guru BK baru (Nama, PIN 4 digit, ' +
    'Kelas Binaan, Status "Aktif"), atau ubah PIN/Status yang sudah ada.\n\n' +
    'Set Status ke selain "Aktif" untuk menonaktifkan akun tanpa menghapus riwayatnya.\n\n' +
    'Jangan lupa jalankan menu "Siapkan / Perbarui Pengaturan Awal" setelah selesai ' +
    'agar tab ini tersembunyi lagi.'
  );
}

function bkPastikanTersembunyi_() {
  var ss = SpreadsheetApp.getActive();
  CFG.TAB_RAHASIA.forEach(function (nm) {
    var sh = ss.getSheetByName(nm);
    if (sh && sh.isSheetHidden() === false) sh.hideSheet();
  });
  var petugas = ss.getSheetByName(CFG.SHEET.PETUGAS);
  if (petugas) {
    try { petugas.hideSheet(); } catch (e) { /* abaikan bila sudah tersembunyi */ }
  }
}

/**
 * Jalankan sekali lewat menu setelah menempel semua kode ini, atau kapan
 * saja untuk memastikan tab rahasia & tab PETUGAS tersembunyi sesuai rancangan.
 */
function bkSiapkan() {
  bkPastikanTersembunyi_();
  bkPercantikTampilan_diam_();
  SpreadsheetApp.getUi().alert(
    'Pengaturan awal selesai diperiksa:\n\n' +
    '- Tab rahasia (' + CFG.TAB_RAHASIA.join(', ') + ') disembunyikan.\n' +
    '- Tab PETUGAS (berisi PIN) disembunyikan.\n' +
    '- Garis kisi dirapikan, pita judul dibekukan, logo BK dipasang di DASBOR.\n\n' +
    'Selanjutnya guru BK memakai menu 🟣 Aplikasi BK SMPIT Al-Hikmah untuk Masuk dan mencatat konseling.'
  );
}
