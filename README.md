# Ruang BK SMPIT Al-Hikmah

Aplikasi Bimbingan dan Konseling SMPIT Al-Hikmah: catatan layanan BK, RPL, mood harian siswa,
janji temu, kotak curhat, jurnal dan laporan bulanan, serta profil guru BK dan siswa.

Dibuat oleh mahasiswa BKPI Universitas Islam Bunga Bangsa Cirebon (Magang 2026).
Dokumen ini untuk **pengelola berikutnya** (koordinator BK, operator sekolah, atau mahasiswa magang
selanjutnya). Tidak perlu bisa memprogram untuk menjalankan langkah-langkah di bawah.

---

## 1. Cara kerja singkat

| Bagian | Tempat | Isi |
| --- | --- | --- |
| Data | Google Spreadsheet milik akun Google sekolah | Semua catatan, data siswa, PIN guru, password siswa |
| Otak (backend) | Apps Script di spreadsheet yang sama (file `.gs`) | Membaca/menulis spreadsheet, cek login |
| Tampilan | GitHub Pages milik akun GitHub sekolah (folder `docs/`) | Halaman yang dibuka guru dan siswa |

Tampilan memanggil backend lewat **URL Web App** (berakhiran `/exec`) yang ditulis di
`docs/assets/js/config.js`. Hanya itu penghubungnya.

> **Wajib:** spreadsheet, Apps Script, dan repo GitHub harus dimiliki **akun sekolah**, bukan akun
> pribadi mahasiswa atau guru. Web App berjalan atas nama akun yang men-deploy. Kalau akun itu
> dihapus atau orangnya pergi, aplikasi berhenti.

---

## 2. Pemasangan pertama (sekali saja)

Lakukan berurutan.

1. **Masuk ke akun Google sekolah.** Buka spreadsheet Aplikasi BK, lalu *Extensions > Apps Script*.
2. **Salin semua file `.gs`** dari repo ini ke editor Apps Script (nama file sama). File baru:
   `11_Api.gs`, `12_Profil.gs`, `13_Pemantauan.gs`, dan `14_KontenSiswa.gs`. Simpan.
3. **Deploy:** *Deploy > New deployment > Select type: Web app*.
   - *Execute as:* **Me** (akun sekolah)
   - *Who has access:* **Anyone**
   - Klik *Deploy*, izinkan akses yang diminta, lalu **salin Web app URL** (berakhiran `/exec`).
4. **Isi alamat server** di `docs/assets/js/config.js`:
   ```js
   GAS_URL: 'https://script.google.com/macros/s/XXXXXXXX/exec'
   ```
5. **Masuk ke akun GitHub sekolah**, buat repository baru (mis. `ruang-bk`), lalu unggah seluruh isi
   folder proyek ini (*Add file > Upload files*). Folder `.claude` tidak perlu diunggah.
6. **Aktifkan GitHub Pages:** *Settings > Pages > Build and deployment > Source: Deploy from a branch*,
   *Branch:* `main`, folder `/docs`, *Save*. Tunggu 1-2 menit. Alamatnya:
   `https://<nama-akun-sekolah>.github.io/ruang-bk/`
7. **Arahkan tautan lama ke alamat baru:** di `00_Konfigurasi.gs` isi
   `WEB_URL: 'https://<nama-akun-sekolah>.github.io/ruang-bk/'`, simpan, lalu perbarui deployment
   (lihat bagian 3). Tautan `/exec` lama yang sudah tersebar akan membuka alamat baru.
8. **Uji:** masuk sebagai guru BK (nama + PIN) dan sebagai siswa (nama lengkap + password).
   Siswa yang sudah membuat username di menu *Profil* juga bisa masuk dengan username + password.

---

## 3. Memperbarui backend (file `.gs`)

Setiap kali kode `.gs` diubah:

*Deploy > Manage deployments >* ikon pensil *> Version: New version > Deploy*.

> **Jangan** memakai *New deployment* untuk pembaruan. Itu membuat URL `/exec` baru dan tampilan
> akan putus. Kalau terlanjur, salin URL baru ke `docs/assets/js/config.js`.

## 4. Memperbarui tampilan (folder `docs/`)

Ubah file langsung di GitHub (ikon pensil pada file), lalu *Commit changes*. Dalam 1-2 menit
perubahan sudah tampil. Tidak ada proses build dan tidak ada pustaka luar yang perlu diperbarui.

---

## 5. Tugas rutin

**Awal tahun ajaran**
- Tab `SETUP`: perbarui tahun ajaran, semester, daftar kelas.
- Tab `DATA_SISWA`: tambah siswa baru, naikkan kelas, isi Status selain `Aktif` (mis. `Lulus`)
  untuk siswa yang sudah tidak bersekolah. Siswa non-aktif tidak bisa masuk.
- Menu *Aplikasi BK > Buat Password Siswa*: membuat password untuk siswa yang belum punya.
  Bagikan ke masing-masing siswa secara pribadi.
- Menu *Kelola Akun (PIN)*: tambah guru BK baru, set Status guru yang sudah tidak bertugas ke selain
  `Aktif` (jangan hapus barisnya supaya riwayat tetap terbaca).

**Konten Ruang Siswa (opsional, kapan saja)**
- Guru BK membuka menu **Konten Siswa** di aplikasi untuk mengubah Tantangan Mingguan, Renungan
  Mingguku, Kalau Kamu Sedang..., Pilih Ceritamu, dan Jelajah Karier: tambah, ubah, hapus, naik/turun
  urutan, aktif/nonaktif, pilih ilustrasi, dan "Jadikan Minggu Ini" untuk mengatur giliran mingguan.
- Isinya tersimpan di tab `TANTANGAN`, `RENUNGAN`, `PUSTAKA`, `CERITA`, `KARIER_KELOMPOK`,
  `KARIER_KEGIATAN` (dibuat otomatis berisi isi awal). Boleh juga diubah langsung di tab; jangan
  menggeser urutan kolom. Kolom *Aktif* = `Tidak` menyembunyikan baris dari siswa.
- Tantangan dan renungan berganti tiap Senin, bergiliran dari baris aktif urut dari atas.
- Isi awal (termasuk ayat/hadits) mohon diperiksa guru BK sebelum dipakai.
- Yang dikerjakan siswa tercatat di tab rahasia `TANTANGAN_SISWA` dan `AKTIVITAS_SISWA`, dan tampil
  di *Perjalanan Siswa* (kartu "Aktivitas di Ruang Siswa") untuk guru BK binaan. Siswa diberi tahu di
  halamannya bahwa yang dibuka tercatat.

**Tiap semester**
- Cadangkan spreadsheet: *File > Make a copy*, simpan di folder Drive akun sekolah.

**Lupa password / PIN**
- Siswa: guru BK membuka menu *Profil > Reset Password Siswa*, mencari siswa, lalu menyampaikan
  password baru secara langsung. Siswa bisa menggantinya sendiri di *Profil*.
- Guru BK: koordinator membuka menu *Kelola Akun (PIN)* di spreadsheet dan mengganti PIN di tab
  `PETUGAS`. Guru bisa menggantinya sendiri di *Profil* setelah masuk.

---

## 6. Batas kapasitas

Tab lama punya rentang baris tetap (diatur di `00_Konfigurasi.gs`):

| Tab | Kapasitas |
| --- | --- |
| KONSELING_INDIVIDU | 8.000 catatan |
| TINDAK_LANJUT | 4.000 |
| DATA_SISWA | 2.000 siswa |
| KONSELING_KELOMPOK, LAYANAN_KLASIKAL | 1.000 |
| KUNJUNGAN_RUMAH, riwayat RPL | 500 |
| PETUGAS | 20 guru BK |

Kalau mendekati penuh: buat salinan spreadsheet sebagai arsip tahun lalu, lalu kosongkan baris
lama di spreadsheet utama (isi baris dihapus, struktur tab dan judul kolom jangan diubah).
Tab baru (`MOOD_HARIAN`, `JADWAL_BK`, `PENGADUAN`, `JURNAL_HARIAN`, `PROFIL`, `LOG_AKTIVITAS`,
`TANTANGAN_SISWA`, `AKTIVITAS_SISWA`, dan tab konten siswa) tidak punya batas tetap.

---

## 7. Keamanan

- PIN guru dan password siswa tersimpan di spreadsheet. **Jangan bagikan spreadsheet** ke siswa atau
  pihak lain; cukup koordinator BK dan operator yang punya akses edit.
- Tab berisi data rahasia otomatis disembunyikan. Buka hanya lewat menu aplikasi.
- Catatan konseling individu hanya terlihat oleh guru BK yang mencatatnya.
- Backend hanya melayani fungsi yang terdaftar di `BK_API_BOLEH` (`11_Api.gs`).
- Tab `LOG_AKTIVITAS` mencatat siapa masuk (guru), mencatat layanan, membuka Perjalanan Siswa atau
  Pengaduan, mengubah jadwal/pengaduan, mengunduh PDF, dan mengganti/mereset password. Isinya hanya
  waktu, nama, aksi, dan NIS/ID, tidak pernah isi catatan. Aksi siswa (kirim pengaduan, isi mood)
  sengaja tidak dicatat supaya pelapor anonim tidak bisa dilacak. Siapa pun yang punya akses edit
  spreadsheet bisa mengubah tab ini, jadi batasi akses edit.
- **Radar Perhatian** di Ringkasan hanya penanda untuk diperiksa guru, bukan kesimpulan tentang siswa.
  Batasnya (14 hari, 180 hari, dsb.) bisa diubah di bagian atas `13_Pemantauan.gs`.

---

## 8. Kalau ada masalah

| Pesan / gejala | Penyebab | Perbaikan |
| --- | --- | --- |
| "Alamat server belum diatur" | `GAS_URL` belum diisi | Isi `docs/assets/js/config.js` (bagian 2 langkah 4) |
| "Tidak bisa terhubung ke server" | Internet putus, atau URL `/exec` salah / deployment dihapus | Cek internet; cocokkan URL di *Manage deployments* dengan `config.js` |
| "Permintaan tidak dikenal" | File `.gs` belum diperbarui atau belum deploy versi baru | Salin `.gs` terbaru, lalu bagian 3 |
| Semua guru gagal masuk | Status di tab `PETUGAS` bukan `Aktif`, atau PIN salah | Periksa tab `PETUGAS` |
| "Terlalu banyak percobaan salah" | 5 kali salah | Tunggu 15 menit, atau reset password siswa dari menu Profil |
| Muncul permintaan izin Google | Google meminta izin ulang | Buka editor Apps Script, jalankan fungsi apa saja sekali, izinkan |
| Tampilan di HP belum berubah | Masih memuat versi lama | Tutup aplikasi/tab lalu buka lagi |

---

## 9. Isi folder

| File | Fungsi |
| --- | --- |
| `00_Konfigurasi.gs` | Nama tab, posisi kolom, kapasitas, `WEB_URL` |
| `01_Menu.gs` ... `06_Tampilan.gs` | Menu spreadsheet, login, pencatatan, RPL, tampilan sheet |
| `07_WebApp.gs` | Tautan `/exec` lama (mengarah ke GitHub Pages bila `WEB_URL` diisi) |
| `08_Siswa.gs`, `09_LayananSiswa.gs`, `10_Jurnal.gs` | Panel siswa, mood, janji temu, pengaduan, jurnal, laporan PDF |
| `11_Api.gs` | Pintu masuk tampilan GitHub Pages ke backend |
| `12_Profil.gs` | Profil, foto, ganti password/PIN, reset password siswa |
| `13_Pemantauan.gs` | Radar Perhatian, Pengingat, Perjalanan Siswa, log aktivitas |
| `14_KontenSiswa.gs` | Konten Ruang Siswa (isi awal, giliran mingguan) dan catatan aktivitas siswa |
| `docs/assets/js/ruang-siswa.js` | Halaman Ruang Siswa, ilustrasi, dan menu guru Konten Siswa |
| `App.html`, `Form*.html`, `Login.html`, `Sidebar.html` | Tampilan lama di dalam spreadsheet (menu Sheets) |
| `docs/` | Tampilan baru (GitHub Pages): `index.html`, `assets/css`, `assets/js`, `assets/img` |

Tim pengembang: Hara Permana, M.Pd. (Dosen Pembina); Muhammad Fatchurrohman, Muhammad Deriansyah,
Noor Maulidia Efendi.
