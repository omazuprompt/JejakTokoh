# PRD: Jejak Tokoh (nama kerja, boleh tukar)

Tarikh: 21/12/2026 | Versi: 1.0 | Pemilik: Guru Pendidikan Islam, MRSM Terendak

## 1. Overview

Jejak Tokoh ialah web game Bahan Bantu Mengajar (BBM) untuk menghafal tokoh sirah dalam Pendidikan Islam SPM: Tingkatan 4 Pelajaran 21 (Keunggulan Tokoh Empat Mazhab) dan Tingkatan 5 Pelajaran 17 (Keunggulan Tokoh Islam). Ada dua cara main. Mod individu: pelajar log masuk, main mini-game pendek di telefon atau komputer, kumpul XP dan lencana. Mod kumpulan: guru paparkan papan pertandingan di projektor dan pelajar bertanding dalam pasukan. Semua tokoh diwakili ikon simbol sahaja, tiada lukisan atau potret tokoh.

Sasaran pengguna kira-kira 300 pelajar T4 dan T5 serta guru Pendidikan Islam MRSM Terendak. Sistem ini berdiri sendiri, bukan modul kepada sistem lain.

## 2. Masalah Semasa

- Bahan rujukan ialah nota soalan-jawapan (Modul Al-Falah A+ Pendidikan Islam SPM MRSM, T4 m/s 83-88 dan T5 m/s 164-166). Format ini statik dan panjang.
- Terdapat 7 tokoh (4 imam mazhab, Solehuddin al-Ayubi, Hassan al-Banna, Ahmad Ibrahim) dengan kira-kira 70 kategori fakta: nama penuh, tarikh lahir dan wafat, guru, murid, karya, asas mazhab, keperibadian dan lain-lain.
- Pelajar malas menghafal kerana nota membosankan, dan akibatnya mereka keliru antara tokoh (contoh: karya atau guru tertukar).
- Guru tiada cara mudah untuk tahu tokoh atau kategori mana yang paling lemah dalam satu kelas.

## 3. Product Goal

1. Pelajar boleh ulang kaji 3 hingga 5 minit sehari melalui sesi pendek dan Ulang Kaji Pintar, tanpa perlu buka nota.
2. Guru boleh mulakan sesi Mod Kumpulan di projektor dalam masa kurang 1 minit.
3. 40 pelajar satu kelas boleh log masuk dan main serentak tanpa ralat.
4. Guru boleh lihat fakta yang paling lemah bagi sesuatu kelas, kemudian ajar semula bahagian itu.
5. Sasaran penggunaan (perlu disahkan guru): sekurang-kurangnya 80% pelajar log masuk sekali dalam 2 minggu pertama.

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
| F-13 | Notis privasi, kebenaran penjaga, retention & padam data | Notis privasi ringkas. Guru tandakan kebenaran penjaga sudah diterima. Pelajar tanpa kebenaran tidak boleh main. Padam akaun dan data mengikut tempoh retention. | R-01, R-02, R-03 | Wajib | Pematuhan asas PDPA untuk data pelajar bawah umur |

"Tambahan" (F-07) ialah add-on. "Wajib" dan "Penting" masuk delivery asal.

## 6. Di Luar Skop

- Lukisan, potret atau avatar manusia bagi tokoh (ikon simbol sahaja).
- Mod luar talian atau PWA yang boleh dipasang (versi 1 perlu internet).
- Pertandingan masa nyata berbilang peranti (pelajar menjawab di telefon masing-masing semasa Mod Kumpulan).
- Soalan KBAT dan iktibar daripada nota (versi 1 fokus ingatan fakta tokoh).
- UI untuk guru mengedit soalan atau fakta. Kandungan diubah melalui fail `tokoh.json` oleh pembangun.
- Tokoh atau pelajaran lain selain dua pelajaran di atas.
- Fungsi naik kelas automatik (T4 ke T5). Admin ubah kelas pelajar secara manual.
- Notifikasi email atau WhatsApp.
- Bunyi dan muzik (boleh jadi add-on kemudian).

## 7. Kriteria Penerimaan

- F-01 siap bila pelajar log masuk dengan kata laluan sementara, dipaksa tukar kata laluan, dan selepas logout tidak boleh akses skrin tanpa log masuk semula. Pelajar tidak boleh buka skrin guru walaupun menaip URL secara terus.
- F-02 siap bila admin import CSV 300 pelajar dan semua akaun muncul dengan kelas betul, serta fail kata laluan sementara boleh dimuat turun sekali.
- F-03 siap bila ketujuh-tujuh tokoh boleh dibuka dan semua fakta sepadan dengan Lampiran A BSD.
- F-04 dan F-05 siap bila satu sesi penuh boleh dimainkan di telefon dan keputusan (betul, XP) tersimpan.
- F-10 siap bila guru boleh mulakan papan dengan 4 pasukan dan skor dipapar besar di projektor, dan ringkasan tersimpan.
- F-13 siap bila pelajar tanpa kebenaran penjaga ditolak oleh server (bukan sekadar disorok di skrin), notis privasi boleh dibuka daripada skrin log masuk, dan guru boleh memadam akaun.
- Penting: F-06, F-08, F-09, F-11, F-12 siap bila setiap satu berfungsi mengikut AFD dan ujian dalam IPD lulus.

## 8. Andaian

1. Username pelajar menggunakan ID pelajar sedia ada sekolah, dibekalkan guru dalam CSV. Format sebenar perlu disahkan.
2. Satu kelas ada seorang guru yang bertanggungjawab dalam sistem.
3. Mod Kumpulan dijalankan di satu peranti guru. Pelajar tidak log masuk semasa mod ini, dan guru menentukan jawapan betul atau salah.
4. Kebenaran penjaga dikutip secara luar sistem (borang sekolah). Guru hanya menanda status dalam sistem.
5. Kandungan fakta diambil terus daripada Modul Al-Falah A+ yang diberi. Ejaan dan fakta yang meragukan ditanda dalam Lampiran A BSD untuk disahkan dengan buku teks.
6. Semua pelajar ada akses telefon atau komputer dengan internet semasa menggunakan mod individu. Kelas guna projektor untuk Mod Kumpulan.
7. Sasaran siap 31/12/2026 untuk versi asas. Penerangan realistik ada dalam IPD.

## 9. Soalan Terbuka

1. Format ID pelajar yang akan jadi username (nombor matrik atau lain-lain)?
2. Berapa guru dan kelas yang akan guna? Siapa jadi admin?
3. Adakah MARA atau MRSM ada polisi data sendiri, dan adakah PDPA terpakai kepada MRSM sebagai agensi MARA? Perlu disahkan dengan pihak sekolah atau pegawai berkenaan.
4. Tempoh simpanan data dan borang kebenaran penjaga rasmi yang sekolah guna.
5. Adakah rangkaian sekolah menghadkan akses ke domain tertentu (github.io, supabase.co)?
6. Nama permainan muktamad.

## 10. Changelog

| Tarikh | Perubahan |
|--------|-----------|
| 21/12/2026 | Versi 1.0 dicipta daripada jawapan pemilik dan nota Modul Al-Falah A+ |
