# PRD: Jejak Tokoh (nama kerja, boleh tukar)

Tarikh: 21/12/2026 (dikemas kini 24/12/2026) | Versi: 1.2 | Pemilik: Guru Pendidikan Islam, MRSM Terendak

## 1. Overview

Jejak Tokoh ialah web game Bahan Bantu Mengajar (BBM) untuk menghafal tokoh sirah dalam Pendidikan Islam SPM: Tingkatan 4 Pelajaran 21 (Keunggulan Tokoh Empat Mazhab) dan Tingkatan 5 Pelajaran 17 (Keunggulan Tokoh Islam). Ada dua cara main. Mod individu: pelajar log masuk, main mini-game pendek di telefon atau komputer, kumpul XP dan lencana. Mod kumpulan: guru paparkan papan pertandingan di projektor dan pelajar bertanding dalam pasukan. Semua tokoh diwakili ikon simbol sahaja, tiada lukisan atau potret tokoh.

Versi 1.1 menjadikan aplikasi ini alat pengajaran, bukan sekadar kuiz ulang kaji. Aliran pembelajaran pelajar ialah **Teroka → Uji → Ulang**: pelajar meneroka perjalanan setiap tokoh dengan meneka dahulu sebelum fakta didedahkan (Mod Teroka), menemui hubungan guru dan murid antara empat imam (Rantaian Ilmu), kemudian menguji diri melalui mini-game dan Ulang Kaji Pintar. Bagi guru, sistem merekod **tokoh mana yang dikelirukan** oleh pelajar (Peta Kekeliruan) dan menjalankan **Ujian Pra dan Pasca** terbina dalam sistem untuk mengukur keberkesanan. Data ini digunakan untuk mengajar semula dan sebagai bukti impak dalam pertandingan inovasi pendidikan 2027.

Sasaran pengguna kira-kira 300 pelajar T4 dan T5 serta guru Pendidikan Islam MRSM Terendak. Sistem ini berdiri sendiri, bukan modul kepada sistem lain.

## 2. Masalah Semasa

- Bahan rujukan ialah nota soalan-jawapan (Modul Al-Falah A+ Pendidikan Islam SPM MRSM, T4 m/s 83-88 dan T5 m/s 164-166). Format ini statik dan panjang.
- Terdapat 7 tokoh (4 imam mazhab, Solehuddin al-Ayubi, Hassan al-Banna, Ahmad Ibrahim) dengan kira-kira 70 kategori fakta: nama penuh, tarikh lahir dan wafat, guru, murid, karya, asas mazhab, keperibadian dan lain-lain.
- Pelajar malas menghafal kerana nota membosankan, dan akibatnya mereka keliru antara tokoh (contoh: karya atau guru tertukar).
- Guru tiada cara mudah untuk tahu tokoh atau kategori mana yang paling lemah dalam satu kelas.
- Guru tahu pelajar salah, tetapi tidak tahu **apa yang mereka keliru** (contoh: karya Imam as-Syafie tertukar dengan karya Imam Ahmad). Alat kuiz biasa hanya merekod betul atau salah.
- Nota membentangkan setiap tokoh secara berasingan. Hubungan antara tokoh (contoh rantaian guru dan murid empat imam mazhab) tidak kelihatan.
- Tiada bukti terukur sama ada sesuatu BBM benar-benar meningkatkan penguasaan pelajar.

## 3. Product Goal

1. Pelajar boleh ulang kaji 3 hingga 5 minit sehari melalui sesi pendek dan Ulang Kaji Pintar, tanpa perlu buka nota.
2. Guru boleh mulakan sesi Mod Kumpulan di projektor dalam masa kurang 1 minit.
3. 40 pelajar satu kelas boleh log masuk dan main serentak tanpa ralat.
4. Guru boleh lihat fakta yang paling lemah bagi sesuatu kelas, kemudian ajar semula bahagian itu.
5. Sasaran penggunaan (perlu disahkan guru): sekurang-kurangnya 80% pelajar log masuk sekali dalam 2 minggu pertama.
6. Guru boleh menunjukkan perbezaan skor Ujian Pra dan Ujian Pasca bagi setiap kelas, daripada data sistem sendiri.
7. Guru boleh melihat pasangan tokoh yang paling kerap dikelirukan oleh kelas dan mengajar semula bahagian itu.

## 4. Pengguna & Role

| ID | Role | Siapa | Apa yang mereka perlu buat |
|----|------|-------|----------------------------|
| R-01 | Admin | Pemilik projek (guru utama) | Cipta akaun guru dan kelas, import pelajar, reset kata laluan, padam akaun, lihat semua laporan |
| R-02 | Guru | Guru Pendidikan Islam | Urus pelajar kelas sendiri, jalankan Mod Kumpulan, lihat laporan dan papan markah kelas |
| R-03 | Pelajar | Pelajar T4 dan T5 (bawah 18 tahun) | Log masuk, belajar kad tokoh, main mini-game, ulang kaji, lihat markah sendiri dan papan markah kelas |

## 5. Features

| ID | Feature | Penerangan | Role | Keutamaan | Hasil yang dijangka |
|----|---------|-----------|------|-----------|--------------------|
| F-01 | Log masuk, sesi & tukar kata laluan | Username dan kata laluan dikeluarkan guru. Wajib tukar kata laluan pada log masuk pertama. Logout memadam sesi. | R-01, R-02, R-03 | Wajib | Hanya pengguna sah boleh masuk dan role disemak di server |
| F-02 | Urus akaun, kelas & import pelajar | Admin cipta guru dan kelas. Admin atau guru import senarai pelajar (CSV) dan terima kata laluan sementara. Reset kata laluan. | R-01, R-02 | Wajib | 300 akaun boleh dicipta dalam beberapa minit |
| F-03 | Kad Tokoh (mod belajar) | Kad untuk setiap tokoh dengan ikon simbol dan fakta mengikut kategori. Boleh ditapis T4 atau T5. Guru boleh guna di kelas. | R-03, R-02 | Wajib | Pelajar boleh semak semua fakta tokoh tanpa nota |
| F-04 | Mini-game: Siapa Aku? | Petunjuk didedahkan satu demi satu (karya, guru, tarikh wafat dan seterusnya). Pelajar teka tokoh dengan lebih awal untuk mata lebih tinggi. | R-03 | Wajib | Sesi 10 pusingan, keputusan disimpan |
| F-05 | Mini-game: Padan Fakta | Padankan kad fakta dengan ikon tokoh yang betul. | R-03 | Wajib | Sesi 6 pasangan setiap papan, keputusan disimpan |
| F-06 | Mini-game: Garis Masa | Susun tokoh mengikut tarikh wafat. | R-03 | Penting | Sesi 5 pusingan, keputusan disimpan |
| F-07 | Mini-game: Benar atau Salah | Kenyataan pantas dengan pemasa. | R-03 | Tambahan | Sesi 20 kenyataan, keputusan disimpan |
| F-08 | Ulang Kaji Pintar | Sistem ingat fakta yang salah dan ulang ikut jadual (kaedah kotak Leitner). Misi harian 10 soalan. | R-03 | Penting | Fakta lemah muncul semula pada hari yang dijadualkan |
| F-09 | XP, level, streak & lencana | Mata XP dikira di server. Level, streak hari berturut-turut dan lencana. | R-03 | Penting | Pelajar nampak kemajuan selepas setiap sesi |
| F-10 | Mod Kumpulan (papan pertandingan) | Guru pilih skop, namakan 2 hingga 6 pasukan, papan kategori dan mata (100 hingga 400) dipaparkan di projektor. Guru tekan Betul atau Salah. Ringkasan disimpan. | R-02 | Wajib | Satu kelas bertanding dengan satu peranti sahaja |
| F-11 | Papan markah kelas | Kedudukan XP dalam kelas. Hanya nama paparan (nama pendek) ditunjukkan. | R-03, R-02 | Penting | Pelajar nampak ranking kelas sendiri sahaja |
| F-12 | Laporan guru & eksport CSV | Aktiviti, XP dan purata markah setiap pelajar, serta senarai fakta paling lemah mengikut kelas. | R-02, R-01 | Penting | Guru tahu apa perlu diajar semula |
| F-14 | Peta Kekeliruan | Setiap jawapan salah merekod tokoh yang dipilih pelajar. Guru melihat pasangan tokoh dan fakta yang paling kerap dikelirukan (jadual dan matriks 7x7), serta eksport CSV. | R-02, R-01 | Wajib | Guru tahu apa yang dikelirukan, bukan sekadar apa yang salah |
| F-15 | Ujian Pra dan Pasca | Set soalan tetap (T4: 20 soalan, T5: 15 soalan) yang sama untuk semua pelajar. Guru buka dan tutup ujian bagi kelas. Markah dikira di server. Laporan perbandingan pra dan pasca, eksport CSV tanpa nama. | R-03, R-02, R-01 | Wajib | Bukti impak yang terukur untuk laporan dan pertandingan |
| F-16 | Mod Teroka (dalam Dunia Jejak, F-18) | Peta Jejak 2D kini menjadi sandaran sahaja; laluan utama ialah Dunia Jejak 3D (F-18). Tokoh di sepanjang laluan zaman. Setiap tokoh ada Perjalanan 5 peringkat (Biodata, Guru dan murid, Karya, Asas dan sumbangan, Keperibadian). Setiap peringkat bermula dengan soalan "teka dahulu", kemudian fakta didedahkan. Bintang kemajuan setiap tokoh. | R-03 | Penting | Pelajar boleh belajar tokoh baharu tanpa nota, sebelum diuji |
| F-18 | Dunia Jejak (RPG 3D) | Dunia 3D yang diteroka dengan berjalan. Pelajar bermula sebagai Penuntut di Kota Penuntut. Setiap tokoh ialah kawasan dengan bangunan dan NPC tanpa wajah. Quest = Perjalanan Tokoh dan mini-game sedia ada. "Pertarungan" = kuiz menentang Bayang Keliru. Menjadi Laman Utama pelajar; Laman Utama 2D kekal sebagai sandaran telefon lemah dan semasa Ujian Pra. | R-03 | Penting | Pengalaman bermain yang mendorong pelajar meneroka sendiri |
| F-19 | Watak dan Kelas | Cipta watak: kelas permulaan Penuntut, gaya dan warna pakaian, aksesori. Tukar kelas (nama original bertema ilmu) pada level atau pencapaian tertentu. Hiasan dibuka dengan XP. Tiada muat naik gambar. | R-03 | Penting | XP ada kegunaan yang menarik; identiti pelajar dalam dunia |
| F-20 | Rakan Sekelas (multiplayer async) | Watak rakan sekelas muncul di dunia pada kedudukan terakhir mereka (nama samaran, kelas, aksesori), dikemas kini berkala. Emote dan frasa siap sahaja. TIADA chat bebas. Hanya rakan dalam kelas yang sama. | R-03 | Penting | Rasa bermain bersama tanpa risiko chat dan tanpa kos server masa nyata |
| F-21 | PWA | Boleh dipasang di telefon dan desktop, aset game di-cache untuk muatan pantas. Data pelajar tidak di-cache. | R-03, R-02 | Penting | Rasa seperti app sebenar tanpa app store |
| F-17 | Rantaian Ilmu | Rajah interaktif hubungan guru dan murid antara tokoh T4, diambil daripada fakta dalam modul. Pelajar menemui sambungan dengan menjawab soalan. Hanya sambungan yang disahkan guru dipaparkan. | R-03, R-02 | Penting | Pelajar faham empat imam mazhab saling berkait |
| F-13 | Notis privasi, kebenaran penjaga, retention & padam data | Notis privasi ringkas. Guru tandakan kebenaran penjaga sudah diterima. Pelajar tanpa kebenaran tidak boleh main. Padam akaun dan data mengikut tempoh retention. | R-01, R-02, R-03 | Wajib | Pematuhan asas PDPA untuk data pelajar bawah umur |

"Tambahan" (F-07) ialah add-on. "Wajib" dan "Penting" masuk delivery asal.

## 6. Di Luar Skop

- Lukisan, potret atau avatar manusia bagi tokoh (ikon simbol sahaja).
- Mod luar talian atau PWA yang boleh dipasang (versi 1 perlu internet).
- Pertandingan masa nyata berbilang peranti (pelajar menjawab di telefon masing-masing semasa Mod Kumpulan).
- Soalan KBAT dan iktibar daripada nota (versi 1 fokus ingatan fakta tokoh).
- UI untuk guru mengedit soalan atau fakta. Kandungan diubah melalui fail `tokoh.json` oleh pembangun.
- Tokoh atau pelajaran lain selain dua pelajaran di atas.
- Nama, logo, watak, seni atau nama kelas daripada game sedia ada (contoh Ragnarok Online). Genre RPG dibenarkan, identiti mesti original.
- Chat bebas antara pelajar, sama ada teks atau suara.
- Multiplayer masa nyata (kedudukan serentak) dalam versi ini. Boleh dipertimbang kemudian dengan kos bulanan.
- Pertarungan PvP atau keganasan grafik. "Pertarungan" ialah kuiz.
- Peta geografi tepat. Peta Jejak ialah laluan bergambar mengikut zaman, dan hanya memaparkan nama tempat yang ada dalam modul.
- Analisis statistik lanjutan (contoh ujian-t) dalam sistem. Sistem mengeluarkan CSV untuk dianalisis dalam Excel atau SPSS.
- Fakta baharu daripada sumber lain dalam Mod Teroka atau Rantaian Ilmu. Ayat penghubung dibenarkan, fakta baharu tidak.
- Fungsi naik kelas automatik (T4 ke T5). Admin ubah kelas pelajar secara manual.
- Notifikasi email atau WhatsApp.
- Bunyi dan muzik (boleh jadi add-on kemudian).

## 7. Kriteria Penerimaan

- F-01 siap bila pelajar log masuk dengan kata laluan sementara, dipaksa tukar kata laluan, dan selepas logout tidak boleh akses skrin tanpa log masuk semula. Pelajar tidak boleh buka skrin guru walaupun menaip URL secara terus.
- F-02 siap bila admin import CSV 300 pelajar dan semua akaun muncul dengan kelas betul, serta fail kata laluan sementara boleh dimuat turun sekali.
- F-03 siap bila ketujuh-tujuh tokoh boleh dibuka dan semua fakta sepadan dengan Lampiran A BSD.
- F-04 dan F-05 siap bila satu sesi penuh boleh dimainkan di telefon dan keputusan (betul, XP) tersimpan.
- F-10 siap bila guru boleh mulakan papan dengan 4 pasukan dan skor dipapar besar di projektor, dan ringkasan tersimpan.
- F-14 siap bila jawapan salah dalam Siapa Aku?, Padan Fakta dan Ulang Kaji merekod tokoh yang dipilih, dan guru melihat jadual pasangan tokoh yang dikelirukan bagi kelas sendiri sahaja.
- F-15 siap bila guru membuka Ujian Pra, pelajar menjawab sekali sahaja tanpa melihat jawapan betul, markah dikira di server, dan laporan menunjukkan purata pra, purata pasca dan perbezaan bagi pelajar yang menjawab kedua-duanya.
- F-16 siap bila pelajar boleh melengkapkan Perjalanan satu tokoh di telefon, kemajuan tersimpan, dan bintang di Peta Jejak dikemas kini.
- F-17 siap bila rajah memaparkan semua sambungan yang disahkan dan setiap sambungan merujuk fakta dalam `tokoh.json`.
- F-18 siap bila pelajar log masuk terus ke Dunia Jejak, berjalan dari Kota Penuntut ke kawasan tokoh, membuka quest, dan kemajuan tersimpan; telefon lemah mendapat versi 2D.
- F-19 siap bila pelajar mencipta watak, pilihan tersimpan di server, dan hiasan berkunci hanya boleh dipakai apabila syarat XP dipenuhi (disemak server).
- F-20 siap bila pelajar nampak watak rakan sekelas sahaja (bukan kelas lain), boleh menghantar emote dari senarai tetap, dan tiada medan teks bebas.
- F-21 siap bila app boleh dipasang (Add to Home Screen) di Android, iPhone dan desktop Chrome, dan dibuka semula dengan pantas.
- F-13 siap bila pelajar tanpa kebenaran penjaga ditolak oleh server (bukan sekadar disorok di skrin), notis privasi boleh dibuka daripada skrin log masuk, dan guru boleh memadam akaun.
- Penting: F-06, F-08, F-09, F-11, F-12, F-16, F-17 siap bila setiap satu berfungsi mengikut AFD dan ujian dalam IPD lulus.

## 8. Andaian

1. Username pelajar menggunakan ID pelajar sedia ada sekolah, dibekalkan guru dalam CSV. Format sebenar perlu disahkan.
2. Satu kelas ada seorang guru yang bertanggungjawab dalam sistem.
3. Mod Kumpulan dijalankan di satu peranti guru. Pelajar tidak log masuk semasa mod ini, dan guru menentukan jawapan betul atau salah.
4. Kebenaran penjaga dikutip secara luar sistem (borang sekolah). Guru hanya menanda status dalam sistem.
5. Kandungan fakta diambil terus daripada Modul Al-Falah A+ yang diberi. Ejaan dan fakta yang meragukan ditanda dalam Lampiran A BSD untuk disahkan dengan buku teks.
6. Semua pelajar ada akses telefon atau komputer dengan internet semasa menggunakan mod individu. Kelas guna projektor untuk Mod Kumpulan.
7. Sasaran asal siap 31/12/2026 untuk versi asas. Pada 24/12/2026 pemilik menambah F-14 hingga F-17 untuk pertandingan inovasi 2027. Sasaran baharu: sistem lengkap sebelum pelajar mula menggunakannya pada awal sesi persekolahan 2027. Penerangan dalam IPD.
8. Ujian Pra dijalankan sebelum pelajar mula menggunakan Mod Teroka dan mini-game. Ujian dijalankan dalam kelas di bawah pengawasan guru.
9. Data untuk pertandingan dilaporkan secara agregat atau tanpa nama sahaja.

## 9. Soalan Terbuka

1. Format ID pelajar yang akan jadi username (nombor matrik atau lain-lain)?
2. Berapa guru dan kelas yang akan guna? Siapa jadi admin?
3. Adakah MARA atau MRSM ada polisi data sendiri, dan adakah PDPA terpakai kepada MRSM sebagai agensi MARA? Perlu disahkan dengan pihak sekolah atau pegawai berkenaan.
4. Tempoh simpanan data dan borang kebenaran penjaga rasmi yang sekolah guna.
5. Adakah rangkaian sekolah menghadkan akses ke domain tertentu (github.io, supabase.co)?
6. Nama permainan muktamad.
7. Adakah sekolah memerlukan kebenaran tambahan (selain borang penjaga sedia ada) untuk menggunakan data agregat tanpa nama dalam laporan pertandingan? Perlu disahkan dengan pengetua.
8. Adakah "Abu Yusuf" (murid Imam Abu Hanifah) dan "Abu Yusuf al-Qadhi" (guru Imam Ahmad) dalam modul orang yang sama? Sambungan ini dalam Rantaian Ilmu menunggu pengesahan.
9. Tarikh mula sesi persekolahan 2027 dan tempoh penggunaan sebelum Ujian Pasca (cadangan 4 hingga 6 minggu).
10. Siapa menghasilkan sprite watak (tool AI gambar atau artist), dan siapa pemilik hak gambar rujukan? Logo dan nama game lain mesti dibuang.
11. Nama kelas muktamad (cadangan: Penuntut, Muhaddith, Faqih, Penjaga, Pengembara, Ahli Falak, Tukang).

## 10. Changelog

| Tarikh | Perubahan |
|--------|-----------|
| 21/12/2026 | Versi 1.0 dicipta daripada jawapan pemilik dan nota Modul Al-Falah A+ |
| 24/12/2026 | Versi 1.2: tambah F-18 Dunia Jejak RPG 3D, F-19 Watak dan Kelas, F-20 Rakan Sekelas async, F-21 PWA. Hosting berpindah ke Netlify (pelan berbayar pemilik). Identiti original, tiada chat bebas |
| 24/12/2026 | Versi 1.1: tambah F-14 Peta Kekeliruan, F-15 Ujian Pra dan Pasca, F-16 Mod Teroka dan Peta Jejak, F-17 Rantaian Ilmu. Aliran Teroka, Uji, Ulang. Sasaran pertandingan inovasi 2027 |
