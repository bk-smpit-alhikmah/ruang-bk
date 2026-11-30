/**
 * Aplikasi BK SMPIT Al-Hikmah -- Konfigurasi Pusat
 * Semua nomor baris/kolom di sini HARUS sama persis dengan struktur
 * spreadsheet Aplikasi BK SMPIT Al-Hikmah (Tahap 1).
 * Kalau Anda mengubah struktur sheet, ubah juga angka-angka di sini.
 */
var CFG = {
  SHEET: {
    PANDUAN: 'PANDUAN',
    SETUP: 'SETUP',
    PETUGAS: 'PETUGAS',
    DASBOR: 'DASBOR',
    SISWA: 'DATA_SISWA',
    TOPIK: 'TOPIK',
    PEMETAAN: 'PEMETAAN_MASALAH',
    KI: 'KONSELING_INDIVIDU',
    KK: 'KONSELING_KELOMPOK',
    KLASIKAL: 'LAYANAN_KLASIKAL',
    RPL: 'RPL',
    KUNJUNGAN: 'KUNJUNGAN_RUMAH',
    TINDAK_LANJUT: 'TINDAK_LANJUT',
    LAPORAN: 'LAPORAN_KEPSEK',
    STATISTIK: 'STATISTIK',
    ARSIP: 'ARSIP',
    // Tab layanan responsif & jurnal -- dibuat otomatis saat pertama dipakai
    // (struktur kolomnya ada di BK_TAB, 09_LayananSiswa.gs).
    MOOD: 'MOOD_HARIAN',
    JADWAL: 'JADWAL_BK',
    ADUAN: 'PENGADUAN',
    JURNAL: 'JURNAL_HARIAN',
    PROFIL: 'PROFIL', // foto, username, bio guru BK & siswa (12_Profil.gs)
    LOG: 'LOG_AKTIVITAS', // siapa melihat/mengubah data sensitif (13_Pemantauan.gs)
    // Tab konten siswa (TANTANGAN, PUSTAKA, dst.) diatur di BK_KONTEN, 14_KontenSiswa.gs.
    IKUT: 'TANTANGAN_SISWA', // siswa yang sudah menjalankan tantangan minggu itu
    AKTIV: 'AKTIVITAS_SISWA' // topik/cerita/karier yang dibuka siswa (Perjalanan Siswa)
  },

  // Tab yang berisi data pribadi/sensitif -- disembunyikan di luar sesi login
  TAB_RAHASIA: ['PEMETAAN_MASALAH', 'KONSELING_INDIVIDU', 'KONSELING_KELOMPOK',
                'KUNJUNGAN_RUMAH', 'TINDAK_LANJUT', 'ARSIP',
                'MOOD_HARIAN', 'JADWAL_BK', 'PENGADUAN', 'JURNAL_HARIAN', 'PROFIL',
                'LOG_AKTIVITAS', 'TANTANGAN_SISWA', 'AKTIVITAS_SISWA'],

  SESI_JAM: 8, // lama sesi login sebelum diminta Masuk lagi

  // Alamat tampilan di GitHub Pages, mis. 'https://namaakun.github.io/ruang-bk/'.
  // Bila diisi, tautan Web App lama (/exec) mengarahkan pengunjung ke sana.
  // Kosongkan untuk tetap memakai tampilan lama (App.html) dari Apps Script.
  WEB_URL: 'https://bk-smpit-alhikmah.github.io/ruang-bk/',

  SETUP: {
    SEKOLAH: { NAMA: 'C5', NPSN: 'C6', KEPSEK: 'C7', KOORD_BK: 'C8', TAPEL: 'C9', SEMESTER: 'C10' },
    KELAS_AWAL: 13,
    KELAS_AKHIR: 41
  },

  PETUGAS: {
    AWAL: 2, AKHIR: 21,
    KOL: { NO: 1, NAMA: 2, PIN: 3, KELAS_BINAAN: 4, STATUS: 5 }
  },

  SISWA: {
    AWAL: 2, AKHIR: 2001,
    KOL: { NO: 1, NIS: 2, NAMA: 3, KELAS: 4, JK: 5, WALI: 6, KONTAK: 7, GURUBK: 8, STATUS: 9,
           PASSWORD: 10 } // kolom J: password Panel Siswa (isi lewat menu "Buat Password Siswa")
  },

  TOPIK: {
    BIDANG: 'B5:B8',
    KOMPONEN: 'C5:C8',
    URGENSI: 'D5:D7',
    STATUS_KASUS: 'E5:E7',
    JENIS_MASALAH: 'B11:B37'
  },

  KI: {
    AWAL: 2, AKHIR: 8001,
    KOL: { NO: 1, TGL: 2, NIS: 3, NAMA: 4, KELAS: 5, GURUBK: 6, BIDANG: 7, KOMPONEN: 8,
           TOPIK: 9, RINGKASAN: 10, TINDAK: 11, STATUS: 12, TGL_BERIKUT: 13 }
  },

  KK: { // KONSELING_KELOMPOK
    AWAL: 2, AKHIR: 1001,
    KOL: { NO: 1, TGL: 2, TOPIK: 3, BIDANG: 4, GURUBK: 5, KELAS: 6, JUMLAH: 7, NIS_PESERTA: 8, RINGKASAN: 9, TINDAK: 10 }
  },

  KLASIKAL: { // LAYANAN_KLASIKAL
    AWAL: 2, AKHIR: 1001,
    KOL: { NO: 1, TGL: 2, KELAS: 3, TOPIK: 4, BIDANG: 5, GURUBK: 6, METODE: 7, MEDIA: 8, HADIR: 9, CATATAN: 10 }
  },

  KUNJUNGAN: { // KUNJUNGAN_RUMAH
    AWAL: 2, AKHIR: 501,
    KOL: { NO: 1, TGL: 2, NIS: 3, NAMA: 4, KELAS: 5, GURUBK: 6, TUJUAN: 7, HASIL: 8, TINDAK: 9 }
  },

  TINDAK_LANJUT: {
    AWAL: 2, AKHIR: 4001,
    KOL: { NO: 1, TGL: 2, NIS: 3, NAMA: 4, SUMBER: 5, JENIS: 6, PIHAK: 7, STATUS: 8, EVALUASI: 9 }
  },

  RPL_FORM: {
    // baris label/isi pada bagian atas sheet RPL (form cetak)
    BARIS: { KELAS: 6, KOMPONEN: 7, BIDANG: 8, TOPIK: 9, FUNGSI: 10, TUJUAN: 11,
              METODE: 12, MEDIA: 13, WAKTU: 14, PENDAHULUAN: 15, INTI: 16, PENUTUP: 17,
              EVAL_PROSES: 18, EVAL_HASIL: 19 },
    KOLOM_ISI: 3 // kolom C (gabungan C:D)
  },

  RPL_LOG: {
    HEADER: 27, AWAL: 28, AKHIR: 527,
    KOL: { NO: 2, TGL: 3, KELAS: 4, KOMPONEN: 5, BIDANG: 6, TOPIK: 7, GURUBK: 8, STATUS: 9 }
  }
};
