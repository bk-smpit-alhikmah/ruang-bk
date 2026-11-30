/**
 * Aplikasi BK SMPIT Al-Hikmah -- Konten Ruang Siswa & Aktivitas Siswa
 *
 * Isi fitur harian siswa disimpan di tab spreadsheet dan diatur guru BK lewat
 * halaman "Konten Siswa" di aplikasi (atau langsung di tabnya):
 *   TANTANGAN        Tantangan Mingguan (bergiliran tiap Senin)
 *   RENUNGAN         Pertanyaan renungan Mingguku (bergiliran tiap Senin)
 *   PUSTAKA          Kalau Kamu Sedang...
 *   CERITA           Pilih Ceritamu
 *   KARIER_KELOMPOK  Jelajah Karier: kelompok minat
 *   KARIER_KEGIATAN  Jelajah Karier: kegiatan yang dipilih siswa
 * Tiap tab dibuat otomatis berisi isi awal di bawah saat pertama dipakai.
 * Kolom terakhir "Aktif": isi "Tidak" untuk menyembunyikan baris dari siswa.
 *
 * Yang dikerjakan siswa dicatat di tab rahasia TANTANGAN_SISWA dan
 * AKTIVITAS_SISWA, lalu tampil di Perjalanan Siswa (guru BK binaan).
 */

var BK_WARNA = ['hijau', 'biru', 'teal', 'ungu', 'amber', 'merah', 'emas'];
// Nama gambar bawaan; gambarnya ada di docs/assets/js/ruang-siswa.js (ILUSTRASI). Harus sama.
var BK_ILUSTRASI = ['sedih', 'marah', 'cemas', 'teman', 'belajar', 'diri', 'keluarga', 'aman', 'jujur', 'ponsel',
                    'privasi', 'bangkit', 'bantuan', 'tolak', 'emosi', 'teknik', 'sains', 'seni', 'sosial',
                    'pemimpin', 'teratur', 'kompas'];

// Kolom: k = kunci, l = judul kolom/label, m = panjang maks,
// t = 'teks' | 'panjang' | daftar pilihan | 'kelompok' (nama dari Karier: Kelompok Minat) | 'ilustrasi'.
// Urutan kolom = urutan di tab. JANGAN digeser setelah tab dibuat.
var BK_KONTEN = {
  tantangan: { tab: 'TANTANGAN', nama: 'Tantangan Mingguan', rotasi: true,
    kolom: [{ k: 'judul', l: 'Tantangan', t: 'teks', m: 120 },
            { k: 'ajakan', l: 'Ajakan untuk Siswa', t: 'panjang', m: 400 },
            { k: 'pengingat', l: 'Pengingat (Ayat/Hadits/Pesan)', t: 'panjang', m: 500 }] },
  renungan: { tab: 'RENUNGAN', nama: 'Renungan Mingguku', rotasi: true,
    kolom: [{ k: 'pertanyaan', l: 'Pertanyaan Renungan', t: 'panjang', m: 300 }] },
  pustaka: { tab: 'PUSTAKA', nama: 'Kalau Kamu Sedang...',
    kolom: [{ k: 'judul', l: 'Judul', t: 'teks', m: 60 },
            { k: 'ringkas', l: 'Keterangan Singkat', t: 'teks', m: 120 },
            { k: 'warna', l: 'Warna', t: BK_WARNA, m: 10 },
            { k: 'rasa', l: 'Kamu Mungkin Sedang Merasakan...', t: 'panjang', m: 800 },
            { k: 'kenapa', l: 'Kenapa Ini Bisa Terjadi?', t: 'panjang', m: 800 },
            { k: 'coba', l: 'Coba Lakukan Ini (Satu Langkah per Baris)', t: 'panjang', m: 1500 },
            { k: 'pengingat', l: 'Pengingat (Ayat/Hadits/Pesan)', t: 'panjang', m: 500 },
            { k: 'bantuan', l: 'Kapan Perlu Minta Bantuan?', t: 'panjang', m: 800 },
            { k: 'ilustrasi', l: 'Ilustrasi', t: 'ilustrasi', m: 20 }] },
  cerita: { tab: 'CERITA', nama: 'Pilih Ceritamu',
    kolom: [{ k: 'tema', l: 'Tema', t: 'teks', m: 40 },
            { k: 'judul', l: 'Judul', t: 'teks', m: 80 },
            { k: 'situasi', l: 'Situasi', t: 'panjang', m: 800 },
            { k: 'pilihanA', l: 'Pilihan A', t: 'panjang', m: 300 }, { k: 'akibatA', l: 'Akibat Pilihan A', t: 'panjang', m: 600 },
            { k: 'pilihanB', l: 'Pilihan B', t: 'panjang', m: 300 }, { k: 'akibatB', l: 'Akibat Pilihan B', t: 'panjang', m: 600 },
            { k: 'pilihanC', l: 'Pilihan C (Opsional)', t: 'panjang', m: 300 }, { k: 'akibatC', l: 'Akibat Pilihan C', t: 'panjang', m: 600 },
            { k: 'renungan', l: 'Renungan (Ayat/Hadits/Pesan)', t: 'panjang', m: 500 },
            { k: 'ilustrasi', l: 'Ilustrasi', t: 'ilustrasi', m: 20 }] },
  kelompok: { tab: 'KARIER_KELOMPOK', nama: 'Karier: Kelompok Minat',
    kolom: [{ k: 'nama', l: 'Nama Kelompok', t: 'teks', m: 60 },
            { k: 'ringkas', l: 'Gambaran', t: 'panjang', m: 300 },
            { k: 'bidang', l: 'Bidang yang Bisa Dijelajahi (Satu per Baris)', t: 'panjang', m: 800 },
            { k: 'profesi', l: 'Contoh Profesi', t: 'panjang', m: 300 },
            { k: 'sekolah', l: 'Jalur Sekolah', t: 'panjang', m: 500 },
            { k: 'ilustrasi', l: 'Ilustrasi', t: 'ilustrasi', m: 20 }] },
  kegiatan: { tab: 'KARIER_KEGIATAN', nama: 'Karier: Pilihan Kegiatan',
    kolom: [{ k: 'kegiatan', l: 'Kegiatan', t: 'teks', m: 120 },
            { k: 'kelompok', l: 'Kelompok Minat', t: 'kelompok', m: 60 }] }
};
var BK_KONTEN_URUT = ['tantangan', 'renungan', 'pustaka', 'cerita', 'kelompok', 'kegiatan'];
var BK_KONTEN_MAKS = 200; // baris per jenis konten

// Fitur yang aktivitasnya dicatat ke AKTIVITAS_SISWA.
var BK_FITUR_SISWA = { pustaka: 'Kalau Kamu Sedang...', cerita: 'Pilih Ceritamu', karier: 'Jelajah Karier' };

/* ======================= ISI AWAL (mohon diperiksa guru BK) ======================= */

var BK_KONTEN_AWAL = {
  tantangan: [
    ['Senyum dan Sapa', 'Sapa dengan senyum dan salam satu teman yang jarang kamu ajak bicara.',
     '"Senyummu di hadapan saudaramu adalah sedekah." (HR. Tirmidzi)'],
    ['Salam Lebih Dulu', 'Minggu ini, usahakan kamu yang lebih dulu mengucapkan salam setiap bertemu teman dan guru.',
     '"Maukah aku tunjukkan sesuatu yang jika kalian lakukan, kalian akan saling mencintai? Sebarkanlah salam di antara kalian." (HR. Muslim)'],
    ['Terima Kasih yang Tulus', 'Ucapkan terima kasih dengan tulus kepada satu orang yang sudah membantumu, termasuk orang tuamu.',
     '"Tidak bersyukur kepada Allah orang yang tidak berterima kasih kepada manusia." (HR. Abu Dawud dan Tirmidzi)'],
    ['Shalat di Awal Waktu', 'Pilih satu hari, lalu usahakan semua shalat wajib hari itu dikerjakan di awal waktu.',
     'Amalan yang paling dicintai Allah adalah shalat pada waktunya. (HR. Bukhari dan Muslim)'],
    ['Bantu Tanpa Disuruh', 'Kerjakan satu pekerjaan rumah tanpa menunggu disuruh orang tua.',
     '"Rida Allah ada pada rida orang tua, dan murka Allah ada pada murka orang tua." (HR. Tirmidzi)'],
    ['Satu Halaman Sehari', 'Baca minimal satu halaman Al-Qur\'an setiap hari selama seminggu ini.',
     '"Bacalah Al-Qur\'an, karena ia akan datang pada hari kiamat sebagai pemberi syafaat bagi pembacanya." (HR. Muslim)'],
    ['Jaga Lisan', 'Coba satu hari penuh tanpa mengejek, mengeluh berlebihan, atau berkata kasar.',
     '"Barang siapa beriman kepada Allah dan hari akhir, hendaklah ia berkata baik atau diam." (HR. Bukhari dan Muslim)'],
    ['Tahan Amarah', 'Saat kesal, diam dulu, tarik napas, dan ucapkan ta\'awudz sebelum berbicara.',
     '"Orang kuat bukanlah yang menang bergulat, tetapi yang mampu menahan dirinya ketika marah." (HR. Bukhari dan Muslim)'],
    ['Saling Memaafkan', 'Maafkan seseorang, atau minta maaf lebih dulu kepada orang yang pernah kamu sakiti.',
     '"...dan orang-orang yang menahan amarahnya dan memaafkan (kesalahan) orang lain." (QS. Ali \'Imran: 134)'],
    ['Rapikan Tempatmu', 'Luangkan 10 menit untuk merapikan meja belajar, tas, atau kamarmu.',
     'Tempat yang rapi membantu hati dan pikiran lebih tenang saat belajar dan beribadah.'],
    ['Berani Bertanya', 'Tanyakan satu hal yang belum kamu pahami kepada guru, jangan dipendam.',
     '"Menuntut ilmu itu wajib bagi setiap muslim." (HR. Ibnu Majah)'],
    ['Sedekah Kecil', 'Sisihkan sedikit uang jajanmu untuk sedekah, atau bagikan makananmu kepada teman.',
     '"Tangan di atas lebih baik daripada tangan di bawah." (HR. Bukhari dan Muslim)'],
    ['Tiga Nikmat', 'Setiap malam sebelum tidur, sebutkan tiga nikmat yang kamu syukuri hari itu.',
     '"Jika kamu bersyukur, niscaya Aku akan menambah (nikmat) kepadamu." (QS. Ibrahim: 7)'],
    ['Dzikir Pagi dan Petang', 'Biasakan dzikir pagi dan petang setiap hari minggu ini.',
     '"Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram." (QS. Ar-Ra\'d: 28)'],
    ['Puasa Sunnah', 'Kalau kamu mampu dan diizinkan orang tua, coba puasa Senin atau Kamis minggu ini.',
     'Amal diperlihatkan kepada Allah pada hari Senin dan Kamis, dan Rasulullah senang amalnya diperlihatkan ketika beliau berpuasa. (HR. Tirmidzi)'],
    ['Tanpa Ghibah', 'Seminggu ini, jangan membicarakan keburukan teman di belakangnya.',
     '"...dan janganlah sebagian kamu menggunjing sebagian yang lain." (QS. Al-Hujurat: 12)'],
    ['Apresiasi Tulus', 'Hargai usaha seseorang dengan pujian yang tulus dan spesifik.',
     '"Tidak sempurna iman seseorang di antara kalian hingga ia mencintai untuk saudaranya apa yang ia cintai untuk dirinya sendiri." (HR. Bukhari dan Muslim)'],
    ['Ajak yang Sendirian', 'Ajak teman yang sering sendirian untuk bergabung makan, bermain, atau belajar bersama.',
     '"Sesungguhnya orang-orang mukmin itu bersaudara." (QS. Al-Hujurat: 10)'],
    ['Kurangi Layar', 'Kurangi main HP satu jam sehari, lalu ganti dengan membaca, olahraga, atau membantu di rumah.',
     '"Manfaatkan lima perkara sebelum lima perkara... waktu luangmu sebelum datang waktu sibukmu." (HR. Al-Hakim)'],
    ['Tidur Cukup, Bangun Subuh', 'Tidur lebih awal supaya bisa bangun Subuh tanpa harus dibangunkan.',
     'Rasulullah tidak menyukai tidur sebelum Isya dan berbincang-bincang setelahnya. (HR. Bukhari dan Muslim)'],
    ['Sedikit tapi Rutin', 'Pilih satu kebiasaan baik yang kecil, lalu lakukan setiap hari minggu ini.',
     '"Amalan yang paling dicintai Allah adalah yang terus-menerus walaupun sedikit." (HR. Bukhari dan Muslim)'],
    ['Doakan Orang Lain', 'Doakan kebaikan untuk orang tua dan satu temanmu, tanpa sepengetahuan mereka.',
     'Doa seorang muslim untuk saudaranya tanpa sepengetahuannya itu dikabulkan, dan malaikat berkata, "Untukmu juga yang semisal." (HR. Muslim)']
  ],

  renungan: [
    ['Apa satu hal yang paling kamu syukuri minggu ini?'],
    ['Siapa yang paling banyak membantumu minggu ini? Sudahkah kamu berterima kasih?'],
    ['Apa satu hal baru yang kamu pelajari minggu ini?'],
    ['Kapan kamu merasa paling tenang minggu ini?'],
    ['Apa yang ingin kamu lakukan lebih baik minggu depan?'],
    ['Kebaikan apa yang kamu lakukan minggu ini, sekecil apa pun?'],
    ['Apa yang membuatmu lelah minggu ini, dan apa yang bisa membantumu?'],
    ['Ibadah apa yang ingin kamu jaga lebih baik minggu depan?'],
    ['Apa satu hal tentang dirimu yang kamu syukuri?'],
    ['Kalau minggu ini adalah sebuah cerita, apa judulnya?'],
    ['Siapa yang ingin kamu doakan malam ini?'],
    ['Apa satu kebiasaan kecil yang ingin kamu mulai?']
  ],

  pustaka: [
    ['Lagi Sedih', 'Saat rasanya ingin diam saja', 'biru',
     'Dadamu terasa berat, kamu ingin menyendiri, mudah menangis, atau tidak bersemangat melakukan hal yang biasanya kamu sukai.',
     'Sedih adalah perasaan yang wajar. Bisa muncul karena kehilangan, kecewa, merasa ditolak, atau lelah menyimpan sesuatu sendirian. Rasulullah pun pernah sangat bersedih, sampai tahun wafatnya Khadijah dan Abu Thalib dikenal sebagai Tahun Kesedihan.',
     ['Izinkan dirimu merasa sedih. Menangis bukan tanda lemah.',
      'Ambil wudhu, lalu shalat atau berdoa. Ceritakan semuanya kepada Allah.',
      'Tulis apa yang kamu rasakan di kertas, walau hanya beberapa kalimat.',
      'Lakukan satu hal kecil yang menenangkan: minum air, mandi, berjalan sebentar, atau tidur cukup.',
      'Ceritakan kepada satu orang yang kamu percaya.'].join('\n'),
     '"Janganlah engkau bersedih, sesungguhnya Allah bersama kita." (QS. At-Taubah: 40)',
     'Kalau sedihnya berlangsung lebih dari dua minggu, membuatmu sulit makan, tidur, atau belajar, atau muncul pikiran untuk menyakiti diri sendiri, segera ceritakan kepada orang tua atau guru BK.',
     'sedih'],
    ['Lagi Marah', 'Sebelum kamu meledak', 'merah',
     'Wajahmu panas, jantung berdebar, tangan mengepal, dan rasanya ingin membentak atau memukul sesuatu.',
     'Marah biasanya muncul saat kita merasa diperlakukan tidak adil, diremehkan, atau keinginan kita terhalang. Merasa marah itu wajar; yang perlu dijaga adalah apa yang kita lakukan saat marah.',
     ['Diam dulu. Jangan membalas dengan kata-kata saat emosi masih memuncak.',
      'Ucapkan "A\'udzu billahi minasy syaithanir rajim."',
      'Kalau sedang berdiri, duduklah. Kalau masih marah, berbaringlah. (HR. Abu Dawud)',
      'Ambil wudhu supaya lebih tenang.',
      'Tarik napas pelan 4 hitungan, tahan 4 hitungan, lalu hembuskan 6 hitungan. Ulangi beberapa kali.',
      'Setelah tenang, sampaikan perasaanmu: "Aku kesal karena ..."'].join('\n'),
     '"Orang kuat bukanlah yang menang bergulat, tetapi yang mampu menahan dirinya ketika marah." (HR. Bukhari dan Muslim)',
     'Kalau kamu sering marah sampai menyakiti orang lain, dirimu sendiri, atau merusak barang, ceritakan kepada guru BK. Mengelola marah bisa dipelajari.',
     'marah'],
    ['Lagi Cemas', 'Menghadapi ujian dan takut gagal', 'amber',
     'Pikiranmu dipenuhi "bagaimana kalau...", perut mulas, susah tidur, atau sulit berkonsentrasi.',
     'Cemas adalah cara tubuh bersiap menghadapi sesuatu yang dianggap penting. Sedikit cemas membantu kita berusaha, tetapi cemas berlebihan justru membuat kita sulit berpikir jernih.',
     ['Pisahkan yang bisa kamu kendalikan (belajar, istirahat) dari yang tidak (soal yang keluar, hasil akhir).',
      'Pecah persiapan menjadi langkah kecil, lalu kerjakan satu langkah hari ini.',
      'Napas kotak: tarik 4 hitungan, tahan 4, buang 4, tahan 4.',
      'Berusaha sebaik mungkin, lalu bertawakal. Hasilnya serahkan kepada Allah.',
      'Tidur cukup sebelum ujian lebih berguna daripada begadang.'].join('\n'),
     '"Allah tidak membebani seseorang melainkan sesuai dengan kesanggupannya." (QS. Al-Baqarah: 286)',
     'Kalau cemasmu muncul hampir setiap hari, membuatmu takut berangkat sekolah, atau tubuhmu sering sakit tanpa sebab yang jelas, bicarakan dengan guru BK.',
     'cemas'],
    ['Pertemanan', 'Ketika merasa tidak dianggap', 'teal',
     'Kamu merasa ditinggalkan, tidak diajak, atau teman-temanmu berubah. Kadang kamu bingung harus bersikap bagaimana.',
     'Di usia SMP, pertemanan sering berubah karena minat dan kebiasaan yang ikut berubah. Itu bukan berarti ada yang salah dengan dirimu.',
     ['Cari satu atau dua teman yang membuatmu nyaman menjadi diri sendiri. Tidak perlu banyak.',
      'Ikut kegiatan yang kamu sukai, seperti ekskul. Teman sering ditemukan di sana.',
      'Kalau ada masalah dengan teman, bicarakan langsung dengan tenang, bukan lewat sindiran di media sosial.',
      'Teman yang baik tidak memaksamu melakukan hal yang salah. Berani menolak itu boleh.',
      'Jadilah teman yang kamu harapkan: menyapa, membantu, dan menepati janji.'].join('\n'),
     '"Seseorang itu mengikuti agama teman dekatnya, maka hendaklah kalian melihat siapa yang dijadikan teman dekat." (HR. Abu Dawud dan Tirmidzi)',
     'Kalau kamu dijauhi, diejek terus-menerus, atau dipermalukan, itu bisa jadi perundungan. Ceritakan lewat Kotak Curhat atau temui guru BK.',
     'teman'],
    ['Belajar', 'Saat otak rasanya tidak mau diajak belajar', 'hijau',
     'Kamu sudah membuka buku, tetapi pikiran ke mana-mana, terus menunda, atau merasa tidak paham sama sekali.',
     'Sulit fokus bisa karena lelah, kurang tidur, terlalu sering membuka HP, atau tugas terasa terlalu besar sehingga bingung mulai dari mana.',
     ['Mulai dari 15 menit saja. Pakai Teman Belajar di aplikasi ini.',
      'Matikan notifikasi aplikasi lain selama belajar.',
      'Pecah tugas besar: "baca 2 halaman" lebih mudah dimulai daripada "belajar IPA".',
      'Awali dengan basmalah dan doa sebelum belajar.',
      'Tanyakan bagian yang tidak kamu pahami kepada guru atau teman. Bertanya itu tanda serius belajar.'].join('\n'),
     '"Barang siapa menempuh jalan untuk mencari ilmu, Allah akan memudahkan baginya jalan menuju surga." (HR. Muslim)',
     'Kalau nilaimu terus turun walau sudah berusaha, atau kamu kehilangan semangat sekolah, ajak guru BK mencari cara belajar yang cocok untukmu.',
     'belajar'],
    ['Tentang Diri', 'Saat merasa diri tidak cukup baik', 'ungu',
     'Kamu sering membandingkan diri dengan orang lain, merasa kurang pintar, kurang menarik, atau tidak berguna.',
     'Media sosial hanya menampilkan sisi terbaik orang lain, sehingga kita membandingkan "belakang panggung" diri sendiri dengan "panggung" orang lain. Setiap orang punya kelebihan dan kekurangan.',
     ['Tulis tiga hal yang kamu syukuri dari dirimu, sekecil apa pun.',
      'Bandingkan dirimu dengan dirimu yang kemarin, bukan dengan orang lain.',
      'Kurangi melihat akun yang membuatmu merasa rendah diri.',
      'Coba hal baru. Kemampuan bisa tumbuh lewat latihan.',
      'Ingat bahwa Allah menilai hati dan amal, bukan rupa dan harta.'].join('\n'),
     '"Sesungguhnya Allah tidak melihat rupa dan harta kalian, tetapi Allah melihat hati dan amal kalian." (HR. Muslim)',
     'Kalau perasaan tidak berharga itu terus-menerus, atau muncul keinginan menyakiti diri, segera ceritakan kepada orang tua atau guru BK.',
     'diri'],
    ['Keluarga', 'Ketika sulit bercerita kepada orang rumah', 'emas',
     'Kamu merasa tidak didengar, sering berbeda pendapat dengan orang tua, atau ada masalah di rumah yang membuatmu tidak nyaman.',
     'Orang tua dan anak kadang punya cara pandang berbeda. Orang tua juga bisa sedang lelah atau punya masalah sendiri. Bukan berarti mereka tidak sayang.',
     ['Pilih waktu yang tenang untuk bicara, bukan saat orang tua sedang sibuk atau marah.',
      'Mulai dengan "Aku merasa..." daripada "Ayah/Ibu selalu...".',
      'Kalau sulit bicara langsung, coba tulis surat atau pesan.',
      'Tetap bersikap santun walau sedang berbeda pendapat.',
      'Doakan orang tuamu. Doa juga bisa melembutkan hati.'].join('\n'),
     '"...janganlah engkau mengatakan kepada keduanya perkataan \'ah\' dan janganlah engkau membentak keduanya, dan ucapkanlah kepada keduanya perkataan yang baik." (QS. Al-Isra\': 23)',
     'Kalau di rumah kamu mengalami kekerasan, dibentak terus-menerus sampai takut, atau merasa tidak aman, itu bukan salahmu. Ceritakan kepada guru BK.',
     'keluarga'],
    ['Merasa Tidak Aman', 'Saat seseorang membuatmu takut atau tidak nyaman', 'merah',
     'Ada orang yang menyentuhmu dengan cara yang tidak kamu suka, mengancam, memeras, meminta foto pribadi, atau memaksamu merahasiakan sesuatu.',
     'Tubuhmu adalah amanah dan milikmu. Rasa takut dan tidak nyaman adalah tanda yang perlu didengar. Orang yang berniat buruk sering meminta korbannya diam.',
     ['Katakan "Tidak!" dengan tegas, lalu segera pergi dari tempat itu.',
      'Jangan pernah mengirim foto atau video pribadi kepada siapa pun, termasuk kenalan dari internet.',
      'Simpan bukti: tangkapan layar pesan, nama akun, dan waktu kejadian.',
      'Ceritakan kepada orang dewasa yang kamu percaya: orang tua, wali kelas, atau guru BK.',
      'Rahasia yang membuatmu takut bukan rahasia yang harus dijaga.'].join('\n'),
     '',
     'Kalau terjadi di luar jam sekolah dan kamu dalam bahaya, segera hubungi orang tua atau orang dewasa terdekat, atau 112 untuk keadaan darurat.',
     'aman']
  ],

  cerita: [
    ['Pertemanan', 'Bercanda yang Kelewatan',
     'Kamu sedang berkumpul dengan teman-teman. Mereka mulai mengejek seorang teman yang hari itu tidak masuk, lalu mengajakmu ikut menertawakannya.',
     'Ikut tertawa supaya tidak dianggap aneh.', 'Kamu diterima kelompok saat itu, tetapi ikut menyakiti teman yang tidak bisa membela diri. Kalau suatu hari kamu yang tidak hadir, bisa jadi kamu yang dibicarakan.',
     'Diam dan tidak ikut berkomentar.', 'Kamu tidak ikut menyakiti, dan itu lebih baik. Tetapi temanmu tetap menjadi bahan ejekan. Diam memang aman, tetapi belum menghentikan keburukan.',
     'Mengalihkan pembicaraan atau bilang, "Udah ah, nggak lucu."', 'Butuh keberanian. Mungkin ada yang protes, tetapi sering kali yang lain diam-diam setuju denganmu. Kamu sudah menjaga kehormatan teman yang tidak hadir.',
     'Siapa yang membela kehormatan saudaranya, Allah akan menjauhkan wajahnya dari api neraka pada hari kiamat. (HR. Tirmidzi)', 'teman'],
    ['Kejujuran', 'Contekan di Bawah Meja',
     'Saat ulangan, teman sebangkumu diam-diam menyodorkan kertas berisi jawaban. Kamu belum yakin dengan jawabanmu sendiri.',
     'Mengambil dan menyalin jawabannya.', 'Nilaimu mungkin bagus, tetapi kamu tidak benar-benar paham. Rasa bersalah dan takut ketahuan ikut terbawa. Kalau ketahuan, kepercayaan guru bisa hilang.',
     'Menolak dan mengerjakan sendiri.', 'Kamu menjaga kejujuran. Nilaimu mungkin tidak sempurna, tetapi itu hasil usahamu sendiri dan menunjukkan bagian mana yang perlu dipelajari lagi.',
     'Menolak, lalu mengajak temanmu belajar bersama sebelum ulangan berikutnya.', 'Kamu jujur sekaligus membantu teman dengan cara yang benar. Belajar bersama membuat kalian sama-sama paham.',
     '"Kejujuran membawa kepada kebaikan, dan kebaikan membawa ke surga." (HR. Bukhari dan Muslim)', 'jujur'],
    ['Media Sosial', 'Ramai di Grup WhatsApp',
     'Di grup kelas, seseorang mengirim tangkapan layar chat pribadi milik temanmu, lalu anggota grup mulai mengejeknya.',
     'Ikut berkomentar supaya grup tambah seru.', 'Komentar di grup bisa disimpan dan disebar lagi. Yang awalnya dianggap bercanda bisa menjadi luka yang lama bagi orang yang dibicarakan.',
     'Keluar dari grup diam-diam.', 'Kamu menjaga diri dari ikut berbuat salah, tetapi masalahnya mungkin tetap berlanjut tanpamu.',
     'Menulis "Udahan yuk, kasihan," lalu mengirim pesan pribadi untuk menguatkan teman yang diejek.', 'Kamu menghentikan sebaran keburukan dan menunjukkan kepedulian. Kalau tetap berlanjut, simpan bukti dan ceritakan kepada guru BK.',
     '"Janganlah suatu kaum mengolok-olok kaum yang lain, boleh jadi mereka (yang diolok-olok) lebih baik dari mereka (yang mengolok-olok)." (QS. Al-Hujurat: 11)', 'ponsel'],
    ['Privasi', 'Foto yang Memalukan',
     'Kamu punya foto temanmu yang sedang tertidur dengan pose lucu. Teman lain memintamu mengirimkannya ke grup.',
     'Mengirimkannya ke grup.', 'Foto yang sudah tersebar tidak bisa ditarik kembali. Temanmu bisa malu berhari-hari, bahkan bertahun-tahun.',
     'Tidak mengirim, tetapi tetap menyimpannya.', 'Kamu tidak menyebarkannya, bagus. Tetapi selama foto itu masih ada, selalu ada risiko tersebar tanpa sengaja.',
     'Tidak mengirim dan menghapusnya, atau menanyakan dulu pendapat temanmu.', 'Kamu menghormati privasi temanmu dan memperlakukannya seperti kamu ingin diperlakukan.',
     '"Barang siapa menutupi aib seorang muslim, Allah akan menutupi aibnya di dunia dan akhirat." (HR. Muslim)', 'privasi'],
    ['Kegagalan', 'Nilai yang Mengecewakan',
     'Kamu sudah belajar sungguh-sungguh untuk ulangan Matematika, tetapi nilaimu tetap jauh di bawah harapan.',
     'Menyerah dan berkata, "Aku memang bodoh."', 'Menyebut diri bodoh membuatmu berhenti berusaha. Padahal satu nilai tidak menentukan siapa dirimu.',
     'Menyembunyikannya dari orang tua.', 'Kamu terhindar dari dimarahi hari ini, tetapi masalahnya tetap ada dan bisa makin besar.',
     'Melihat lagi soal yang salah, bertanya kepada guru, dan mengubah cara belajar.', 'Kegagalan menjadi petunjuk bagian mana yang perlu diperbaiki. Begitulah cara orang hebat belajar.',
     '"Maka sesungguhnya bersama kesulitan ada kemudahan. Sesungguhnya bersama kesulitan ada kemudahan." (QS. Al-Insyirah: 5-6)', 'bangkit'],
    ['Meminta Bantuan', 'Dipendam Sendirian',
     'Sudah beberapa minggu kamu merasa sedih dan tidak bersemangat. Belum ada yang tahu.',
     'Memendamnya sendiri supaya tidak merepotkan orang lain.', 'Beban yang dipendam lama makin berat dan bisa mengganggu belajar, tidur, dan kesehatanmu.',
     'Menuliskannya di media sosial.', 'Ingin didengar itu wajar. Tetapi di media sosial tidak semua pembaca peduli, dan ceritamu bisa disalahgunakan.',
     'Bercerita kepada orang tua, wali kelas, atau guru BK.', 'Meminta bantuan adalah tanda berani, bukan lemah. Orang yang tepat bisa membantumu menemukan jalan keluar.',
     '"Dan tolong-menolonglah kamu dalam (mengerjakan) kebajikan dan takwa." (QS. Al-Ma\'idah: 2)', 'bantuan'],
    ['Tekanan Teman', 'Ajakan Sepulang Sekolah',
     'Sepulang sekolah, beberapa kakak kelas mengajakmu mencoba rokok. Mereka bilang kamu "cupu" kalau menolak.',
     'Ikut mencoba supaya tidak diejek.', 'Kamu diterima sebentar, tetapi merusak kesehatan dan melanggar aturan. Teman sejati tidak memintamu membahayakan diri.',
     'Menolak dengan alasan yang dibuat-buat.', 'Kamu selamat kali ini, tetapi ajakan yang sama bisa datang lagi.',
     'Menolak dengan tegas, "Nggak, aku nggak mau," lalu pergi.', 'Menolak dengan tegas dan santai sering justru lebih dihargai. Kamu menjaga dirimu dan amanah orang tuamu.',
     '"...dan janganlah kamu menjatuhkan dirimu sendiri ke dalam kebinasaan." (QS. Al-Baqarah: 195)', 'tolak'],
    ['Mengelola Emosi', 'Barang Kesayangan Rusak',
     'Adikmu memakai barang kesayanganmu tanpa izin, lalu merusaknya.',
     'Membentak dan memukulnya.', 'Amarahmu tersalurkan, tetapi adikmu terluka dan kamu bisa menyesal setelahnya.',
     'Diam, tetapi ngambek berhari-hari.', 'Kamu sudah menahan diri, tetapi masalahnya tidak selesai dan suasana rumah menjadi tidak enak.',
     'Menenangkan diri dulu, lalu berkata, "Kakak sedih barangnya rusak. Lain kali izin dulu, ya."', 'Perasaanmu tersampaikan tanpa menyakiti. Adikmu belajar dari caramu menghadapinya.',
     'Seseorang meminta nasihat kepada Rasulullah, dan beliau berulang kali menjawab, "Jangan marah." (HR. Bukhari)', 'emosi']
  ],

  kelompok: [
    ['Praktis dan Teknik', 'Kamu senang bekerja dengan tangan, alat, mesin, atau alam.',
     'Teknik mesin, listrik, dan otomotif\nTeknologi informasi dan jaringan\nPertanian, peternakan, dan perikanan\nKonstruksi dan bangunan',
     'Teknisi, insinyur, pilot, ahli pertanian, montir',
     'SMK (misalnya teknik, otomotif, TKJ, agribisnis), atau SMA/MA lalu kuliah teknik atau pertanian.', 'teknik'],
    ['Penyelidik dan Sains', 'Kamu suka bertanya "kenapa", meneliti, dan memecahkan soal.',
     'Kedokteran dan kesehatan\nSains: fisika, kimia, biologi\nTeknologi dan data\nFarmasi dan laboratorium',
     'Dokter, peneliti, apoteker, analis data, programmer',
     'SMA/MA dengan mata pelajaran sains, lalu kuliah.', 'sains'],
    ['Kreatif dan Seni', 'Kamu senang mencipta dan mengungkapkan ide dengan cara baru.',
     'Desain grafis dan multimedia\nArsitektur\nSastra, jurnalistik, dan penulisan\nFilm, fotografi, dan konten',
     'Desainer, arsitek, penulis, animator, videografer',
     'SMK multimedia atau desain komunikasi visual, atau SMA/MA lalu kuliah desain, arsitektur, atau sastra.', 'seni'],
    ['Sosial dan Melayani', 'Kamu peduli pada orang lain dan senang membantu.',
     'Pendidikan dan keguruan\nPsikologi dan bimbingan konseling\nKeperawatan dan kesehatan masyarakat\nDakwah dan pendidikan agama',
     'Guru, psikolog, perawat, konselor, ustadz/ustadzah',
     'SMA/MA atau pesantren, lalu kuliah pendidikan, psikologi, kesehatan, atau studi Islam. SMK kesehatan juga ada.', 'sosial'],
    ['Pemimpin dan Wirausaha', 'Kamu suka memimpin, mengajak orang, dan mengambil keputusan.',
     'Bisnis dan kewirausahaan\nManajemen dan organisasi\nHukum dan pemerintahan\nKomunikasi dan pemasaran',
     'Pengusaha, manajer, pengacara, diplomat, pemasar',
     'SMA/MA lalu kuliah manajemen, hukum, atau komunikasi. SMK bisnis dan pemasaran juga bisa dipilih.', 'pemimpin'],
    ['Teliti dan Teratur', 'Kamu rapi, teliti, dan senang semuanya tertata.',
     'Akuntansi dan keuangan\nPerbankan syariah\nAdministrasi perkantoran\nLogistik dan perpajakan',
     'Akuntan, pegawai bank, auditor, staf administrasi, konsultan pajak',
     'SMK akuntansi atau perkantoran, atau SMA/MA lalu kuliah akuntansi, ekonomi syariah, atau administrasi.', 'teratur']
  ],

  kegiatan: [
    ['Membongkar dan memahami cara kerja mesin atau alat', 'Praktis dan Teknik'],
    ['Memperbaiki atau merakit sesuatu dengan tangan', 'Praktis dan Teknik'],
    ['Merawat tanaman atau hewan', 'Praktis dan Teknik'],
    ['Menganalisis data dan mencari jawaban', 'Penyelidik dan Sains'],
    ['Melakukan percobaan sains', 'Penyelidik dan Sains'],
    ['Membuat gambar, video, atau karya', 'Kreatif dan Seni'],
    ['Menulis cerita atau menyampaikan ide', 'Kreatif dan Seni'],
    ['Membantu orang menyelesaikan masalah', 'Sosial dan Melayani'],
    ['Mengajari atau merawat orang lain', 'Sosial dan Melayani'],
    ['Memimpin kegiatan atau mengatur tim', 'Pemimpin dan Wirausaha'],
    ['Berbicara di depan banyak orang', 'Pemimpin dan Wirausaha'],
    ['Berjualan atau meyakinkan orang', 'Pemimpin dan Wirausaha'],
    ['Merapikan dan mengatur data atau jadwal', 'Teliti dan Teratur'],
    ['Menghitung uang dan membuat catatan', 'Teliti dan Teratur']
  ]
};

/* ======================= TAB KONTEN ======================= */

function bkKontenValid_(jenis) { return typeof jenis === 'string' && BK_KONTEN.hasOwnProperty(jenis); }

/** Tab konten; dibuat + diisi isi awal bila belum ada. Panggil di dalam kunci. */
function bkKontenSiapkan_(jenis) {
  var def = BK_KONTEN[jenis], ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(def.tab);
  if (sh) return sh;
  var judul = def.kolom.map(function (c) { return c.l; }).concat(['Aktif']);
  sh = ss.insertSheet(def.tab, ss.getNumSheets());
  sh.getRange(1, 1, 1, judul.length).setValues([judul])
    .setFontWeight('bold').setBackground('#17703F').setFontColor('#FFFFFF');
  sh.setFrozenRows(1);
  var isi = BK_KONTEN_AWAL[jenis].map(function (r) { return r.concat(['Ya']); });
  sh.getRange(2, 1, isi.length, judul.length).setNumberFormat('@').setValues(isi).setWrap(true).setVerticalAlignment('top');
  sh.getRange(2, judul.length, 300, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['Ya', 'Tidak'], true).build());
  def.kolom.forEach(function (c, i) { sh.setColumnWidth(i + 1, c.t === 'panjang' ? 320 : 160); });
  sh.getRange(1, 1).setNote('Isi untuk siswa. Paling mudah diubah lewat aplikasi: menu Konten Siswa. ' +
    'Kolom Aktif = "Tidak" menyembunyikan baris dari siswa. Urutan kolom jangan diubah.');
  return sh;
}

/** Semua baris konten: [{<kunci kolom>: teks, aktif: bool}]. Baris dengan kolom pertama kosong dilewati. */
function bkKontenBaca_(jenis) {
  var def = BK_KONTEN[jenis];
  if (!SpreadsheetApp.getActive().getSheetByName(def.tab)) {
    var siap = bkDenganKunci_(function () { bkKontenSiapkan_(jenis); return { ok: true }; });
    if (!siap.ok) throw new Error(siap.pesan);
  }
  var sh = SpreadsheetApp.getActive().getSheetByName(def.tab);
  var n = sh.getLastRow() - 1, lebar = def.kolom.length + 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, lebar).getValues().filter(function (r) { return String(r[0]).trim(); })
    .map(function (r) {
      var o = { aktif: String(r[lebar - 1]).trim().toLowerCase() !== 'tidak' };
      // Spasi pelindung rumus dari bkTeks_ dibuang lagi saat dibaca.
      def.kolom.forEach(function (c, i) { o[c.k] = String(r[i] == null ? '' : r[i]).replace(/^ (?=[=+\-@])/, '').trim(); });
      return o;
    });
}

function bkKontenAktif_(jenis) {
  return bkKontenBaca_(jenis).filter(function (b) { return b.aktif; });
}

/** Kunci 'yyyy-MM-dd' hari Senin minggu ini. */
function bkSeninIni_() {
  var h = bkHariIni_();
  var u = Number(Utilities.formatDate(bkTglDariKunci_(h), bkTz_(), 'u')); // 1 = Senin ... 7 = Minggu
  return bkGeserHari_(h, 1 - u);
}

/** Nomor urut minggu sejak Senin 1 Januari 2024 -- dasar giliran konten mingguan. */
function bkMingguKe_(senin) {
  return Math.round((bkTglDariKunci_(senin).getTime() - bkTglDariKunci_('2024-01-01').getTime()) / 604800000);
}

function bkKunciGeser_(jenis) { return 'BK_GESER_' + jenis; }

/** Posisi (di antara baris aktif) konten yang tampil minggu ini; -1 bila tidak ada yang aktif. */
function bkKontenPosisiMingguIni_(jenis, jumlahAktif) {
  if (!jumlahAktif) return -1;
  var geser = Number(PropertiesService.getScriptProperties().getProperty(bkKunciGeser_(jenis))) || 0;
  return ((bkMingguKe_(bkSeninIni_()) + geser) % jumlahAktif + jumlahAktif) % jumlahAktif;
}

function bkKontenMingguIni_(jenis) {
  var aktif = bkKontenAktif_(jenis);
  var i = bkKontenPosisiMingguIni_(jenis, aktif.length);
  return i < 0 ? null : aktif[i];
}

/* ======================= API GURU: KELOLA KONTEN ======================= */

/** Guru: isi satu jenis konten (termasuk yang nonaktif) + struktur kolom untuk formulir. */
function bkKontenGuru(jenis, token) {
  if (!bkGetSession_(token)) return BK_SESI_HABIS;
  if (!bkKontenValid_(jenis)) return { ok: false, pesan: 'Jenis konten tidak dikenal.' };
  var def = BK_KONTEN[jenis];
  var baris = bkKontenBaca_(jenis);
  var mingguIni = -1;
  if (def.rotasi) {
    var aktifIdx = [];
    baris.forEach(function (b, i) { if (b.aktif) aktifIdx.push(i); });
    var p = bkKontenPosisiMingguIni_(jenis, aktifIdx.length);
    mingguIni = p < 0 ? -1 : aktifIdx[p];
  }
  return {
    ok: true, jenis: jenis, nama: def.nama, rotasi: !!def.rotasi, baris: baris, mingguIni: mingguIni,
    kolom: def.kolom.map(function (c) { return { k: c.k, l: c.l, t: c.t }; }),
    pilihanKelompok: jenis === 'kegiatan' ? bkKontenBaca_('kelompok').map(function (b) { return b.nama; }) : [],
    daftar: BK_KONTEN_URUT.map(function (j) { return { jenis: j, nama: BK_KONTEN[j].nama }; })
  };
}

/** Guru: simpan seluruh isi satu jenis konten (urutan = urutan array). */
function bkKontenSimpan(jenis, baris, token) {
  if (!bkGetSession_(token)) return BK_SESI_HABIS;
  if (!bkKontenValid_(jenis)) return { ok: false, pesan: 'Jenis konten tidak dikenal.' };
  if (!Array.isArray(baris) || baris.length > BK_KONTEN_MAKS) return { ok: false, pesan: 'Isi tidak valid (maksimal ' + BK_KONTEN_MAKS + ' baris).' };
  var def = BK_KONTEN[jenis];
  var nilai = [];
  for (var i = 0; i < baris.length; i++) {
    var b = baris[i] || {};
    var r = def.kolom.map(function (c) {
      var v = bkTeks_(b[c.k], c.m);
      if (Array.isArray(c.t) && c.t.indexOf(v) === -1) v = c.t[0];
      if (c.t === 'ilustrasi' && BK_ILUSTRASI.indexOf(v) === -1) v = '';
      return v;
    });
    if (!r[0].trim()) return { ok: false, pesan: 'Baris ke-' + (i + 1) + ': kolom "' + def.kolom[0].l + '" wajib diisi.' };
    nilai.push(r.concat([b.aktif === false ? 'Tidak' : 'Ya']));
  }
  var hasil = bkDenganKunci_(function () {
    var sh = bkKontenSiapkan_(jenis), lebar = def.kolom.length + 1;
    var lama = sh.getLastRow() - 1;
    if (lama > 0) sh.getRange(2, 1, lama, lebar).clearContent();
    if (nilai.length) sh.getRange(2, 1, nilai.length, lebar).setNumberFormat('@').setValues(nilai).setWrap(true).setVerticalAlignment('top');
    return { ok: true };
  });
  return hasil.ok ? bkKontenGuru(jenis, token) : hasil;
}

/** Guru: jadikan baris ke-indeks (harus aktif) sebagai konten minggu ini; minggu berikutnya lanjut dari situ. */
function bkKontenJadikanMingguIni(jenis, indeks, token) {
  if (!bkGetSession_(token)) return BK_SESI_HABIS;
  if (!bkKontenValid_(jenis) || !BK_KONTEN[jenis].rotasi) return { ok: false, pesan: 'Konten ini tidak bergiliran.' };
  var baris = bkKontenBaca_(jenis), aktifIdx = [];
  baris.forEach(function (b, i) { if (b.aktif) aktifIdx.push(i); });
  var pos = aktifIdx.indexOf(Number(indeks));
  if (pos === -1) return { ok: false, pesan: 'Aktifkan dulu baris ini.' };
  var n = aktifIdx.length;
  var geser = ((pos - bkMingguKe_(bkSeninIni_())) % n + n) % n;
  PropertiesService.getScriptProperties().setProperty(bkKunciGeser_(jenis), String(geser));
  return bkKontenGuru(jenis, token);
}

/* ======================= API SISWA ======================= */

/** Siswa: semua konten aktif untuk Ruang Siswa dalam satu panggilan. */
function bkKontenSiswa(token) {
  if (!bkSesiSiswa_(token)) return BK_SESI_HABIS;
  function tanpaAktif(daftar) { return daftar.map(function (b) { delete b.aktif; return b; }); }
  var r = bkKontenMingguIni_('renungan');
  return {
    ok: true,
    pustaka: tanpaAktif(bkKontenAktif_('pustaka')),
    cerita: tanpaAktif(bkKontenAktif_('cerita')),
    kelompok: tanpaAktif(bkKontenAktif_('kelompok')),
    kegiatan: tanpaAktif(bkKontenAktif_('kegiatan')),
    renungan: r ? r.pertanyaan : ''
  };
}

/** Siswa: tantangan minggu ini, sudah dijalankan atau belum, dan arsip miliknya. */
function bkTantanganSiswa(token) {
  var sesi = bkSesiSiswa_(token);
  if (!sesi) return BK_SESI_HABIS;
  var senin = bkSeninIni_();
  var t = bkKontenMingguIni_('tantangan');
  var saya = bkBaris_('IKUT').filter(function (r) { return String(r[1]).trim() === sesi.nis; })
    .map(function (r) { return { kunci: bkTglKunci_(r[0]), judul: String(r[4]).trim(), cerita: String(r[5] || '').trim() }; })
    .sort(function (a, b) { return a.kunci < b.kunci ? 1 : -1; });
  var ini = saya.filter(function (s) { return s.kunci === senin; })[0];
  return {
    ok: true, senin: senin,
    tantangan: t ? { judul: t.judul, ajakan: t.ajakan, pengingat: t.pengingat } : null,
    selesai: !!ini, cerita: ini ? ini.cerita : '',
    arsip: saya.slice(0, 30).map(function (s) { return { minggu: bkTglTampil_(s.kunci), judul: s.judul, cerita: s.cerita }; })
  };
}

/** Siswa: tandai tantangan minggu ini sudah dijalankan (+ cerita opsional). Mengulang = mengganti cerita. */
function bkTantanganSelesai(cerita, token) {
  var sesi = bkSesiSiswa_(token);
  if (!sesi) return BK_SESI_HABIS;
  var t = bkKontenMingguIni_('tantangan');
  if (!t) return { ok: false, pesan: 'Belum ada tantangan minggu ini.' };
  return bkDenganKunci_(function () {
    var senin = bkSeninIni_();
    var baris = 0;
    bkBaris_('IKUT').forEach(function (r, i) {
      if (String(r[1]).trim() === sesi.nis && bkTglKunci_(r[0]) === senin) baris = i + 2;
    });
    var siswa = bkPetaSiswa_()[sesi.nis] || {};
    bkTulis_('IKUT', baris, [bkTglDariKunci_(senin), sesi.nis, sesi.nama, siswa.kelas || '', bkTeks_(t.judul, 200),
                            bkTeks_(cerita, 500), Utilities.formatDate(new Date(), bkTz_(), 'dd/MM/yyyy HH:mm')]);
    return { ok: true };
  });
}

/** Siswa: catat yang dibuka/dipilih di Ruang Siswa. Sama persis di hari yang sama tidak dicatat ulang. */
function bkAktivitasCatat(fitur, keterangan, token) {
  var sesi = bkSesiSiswa_(token);
  if (!sesi) return BK_SESI_HABIS;
  if (!BK_FITUR_SISWA.hasOwnProperty(fitur)) return { ok: false, pesan: 'Fitur tidak dikenal.' };
  var nama = BK_FITUR_SISWA[fitur], ket = bkTeks_(keterangan, 400);
  if (!ket) return { ok: false, pesan: 'Keterangan kosong.' };
  return bkDenganKunci_(function () {
    var hariIni = bkHariIni_();
    var sh = SpreadsheetApp.getActive().getSheetByName(CFG.SHEET.AKTIV);
    if (sh && sh.getLastRow() > 1) {
      var n = Math.min(sh.getLastRow() - 1, 500); // cukup periksa baris terbaru
      var sudah = sh.getRange(sh.getLastRow() - n + 1, 1, n, 7).getValues().some(function (r) {
        return bkTglKunci_(r[0]) === hariIni && String(r[2]).trim() === sesi.nis && r[5] === nama && String(r[6]) === ket;
      });
      if (sudah) return { ok: true };
    }
    var siswa = bkPetaSiswa_()[sesi.nis] || {};
    bkTulis_('AKTIV', 0, [bkTglDariKunci_(hariIni), bkSekarangJam_(), sesi.nis, sesi.nama, siswa.kelas || '', nama, ket]);
    return { ok: true };
  });
}

/** Untuk Perjalanan Siswa: tantangan & aktivitas Ruang Siswa milik satu siswa, terbaru dulu. */
function bkAktivitasSiswa_(nis) {
  var daftar = [];
  bkBaris_('IKUT').forEach(function (r) {
    if (String(r[1]).trim() !== nis) return;
    var k = bkTglKunci_(r[0]);
    daftar.push({ urut: k + ' 99', tanggal: 'Minggu ' + bkTglTampil_(k), fitur: 'Tantangan Mingguan',
                  isi: String(r[4]).trim() + (String(r[5] || '').trim() ? ' -- "' + String(r[5]).trim() + '"' : '') });
  });
  bkBaris_('AKTIV').forEach(function (r) {
    if (String(r[2]).trim() !== nis) return;
    var k = bkTglKunci_(r[0]), jam = bkJam_(r[1]);
    daftar.push({ urut: k + ' ' + jam, tanggal: bkTglTampil_(k) + (jam ? ', ' + jam : ''),
                  fitur: String(r[5]).trim(), isi: String(r[6]).trim() });
  });
  daftar.sort(function (a, b) { return a.urut < b.urut ? 1 : a.urut > b.urut ? -1 : 0; });
  return daftar.slice(0, 60).map(function (d) { return { tanggal: d.tanggal, fitur: d.fitur, isi: d.isi }; });
}
