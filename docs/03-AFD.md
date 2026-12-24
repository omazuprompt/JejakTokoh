# AFD: Jejak Tokoh

## 1. Overview

Pelajar log masuk, tukar kata laluan kali pertama, jawab Ujian Pra jika guru membukanya, kemudian ikut aliran **Teroka → Uji → Ulang**: teroka tokoh di Peta Jejak (Perjalanan Tokoh dan Rantaian Ilmu), uji diri dengan mini-game, dan ulang fakta lemah dengan Ulang Kaji Pintar sambil mengumpul XP. Guru log masuk ke Dashboard, urus pelajar, buka dan tutup Ujian Pra/Pasca, lihat laporan (fakta lemah, Peta Kekeliruan, perbandingan pra dan pasca), atau mulakan Mod Kumpulan untuk paparan projektor. Admin ada kuasa tambahan mengurus guru dan kelas.

## 2. Senarai Skrin

| ID | Skrin | Role | Feature | Tujuan | Data dipaparkan (rujuk BSD) |
|----|-------|------|---------|--------|-----------------------------|
| S-01 | Log Masuk | semua | F-01 | Masuk dengan username dan kata laluan. Pautan ke notis privasi. | `profiles.username` (input sahaja) |
| S-02 | Tukar Kata Laluan | semua | F-01 | Wajib tukar pada log masuk pertama. Boleh dibuka dari Profil. | `profiles.wajib_tukar_kata_laluan` |
| S-03 | Notis Privasi | semua (tanpa log masuk) | F-13 | Terangkan data, tujuan, akses, simpanan, lokasi pelayan | teks statik |
| S-04 | Laman Utama Pelajar | R-03 | F-08, F-09, F-15 | Misi harian, XP, level, streak, butang Main. Jika ujian dibuka dan belum dijawab: kotak "Jawab Ujian Pra dahulu" | `statistik_pelajar`, `kemajuan_fakta` (jumlah due), RPC `status_ujian` |
| S-05 | Kad Tokoh (senarai) | R-03, R-02 | F-03 | Senarai 7 kad, tapis T4 atau T5 | `tokoh.json` |
| S-06 | Butiran Tokoh | R-03, R-02 | F-03 | Semua fakta tokoh mengikut kategori | `tokoh.json` |
| S-07 | Pilih Permainan | R-03 | F-04, F-05, F-06, F-07, F-08 | Pilih skop (T4, T5, Semua) dan jenis game | `tokoh.json` |
| S-08 | Skrin Permainan | R-03 | F-04, F-05, F-06, F-07, F-08 | Main satu sesi | `tokoh.json`; hantar ke `sesi_main`, `kemajuan_fakta` melalui RPC |
| S-09 | Keputusan Sesi | R-03 | F-08, F-09 | Skor, XP, lencana baharu, fakta yang salah | hasil RPC `simpan_sesi` |
| S-10 | Papan Markah Kelas | R-03, R-02 | F-11 | Ranking XP dalam kelas | RPC `papan_markah` (`nama_paparan`, `jumlah_xp`, `level`) |
| S-11 | Profil & Lencana | R-03 | F-01, F-09, F-13 | Data sendiri, lencana, tukar kata laluan, log keluar | `profiles`, `statistik_pelajar`, `lencana_pelajar` |
| S-12 | Dashboard Guru | R-02, R-01 | F-02, F-10, F-12 | Pintu masuk guru: Mod Kumpulan, Urus Pelajar, Laporan, Kad Tokoh | `kelas`, ringkasan `sesi_kumpulan` |
| S-13 | Laporan Kelas | R-02, R-01 | F-12, F-14, F-15 | Tab: Pelajar, Fakta lemah, Kekeliruan (jadual dan matriks 7x7), Pra dan Pasca. Eksport CSV | RPC `laporan_kelas`, `laporan_fakta_lemah`, `laporan_kekeliruan`, `laporan_ujian` |
| S-14 | Urus Pelajar | R-02, R-01 | F-02, F-13 | Import CSV, reset kata laluan, tanda kebenaran, padam akaun | `profiles`, `kelas`; Edge Function admin-* |
| S-15 | Persediaan Kumpulan | R-02 | F-10 | Pilih skop, nama pasukan (2-6), pemasa, mula | `kelas` (pilihan) |
| S-16 | Papan Pertandingan | R-02 | F-10 | Papan 5 kategori x 4 mata, soalan besar, skor pasukan | `tokoh.json` |
| S-17 | Ringkasan Kumpulan | R-02 | F-10 | Pemenang dan skor akhir, simpan | RPC `simpan_sesi_kumpulan` (`sesi_kumpulan`) |
| S-18 | Urus Guru & Kelas | R-01 | F-02 | Cipta guru dan kelas, tugaskan guru | `profiles`, `kelas` |
| S-19 | Ujian Pra / Pasca | R-03 | F-15 | Jawab set soalan tetap satu demi satu, tanpa maklum balas betul atau salah. Selesai: skor sahaja | `data/ujian.json`; hantar melalui RPC `jawab_ujian` |
| S-20 | Urus Ujian | R-02, R-01 | F-15 | Buka atau tutup Ujian Pra dan Pasca bagi setiap kelas, lihat bilangan pelajar yang sudah menjawab | `ujian_kelas`, `ujian_keputusan` (kiraan) |
| S-21 | Peta Jejak | R-03 | F-16 | Laluan tokoh mengikut zaman, bintang kemajuan setiap tokoh, pintu ke Perjalanan, Kad Tokoh dan Rantaian Ilmu | `tokoh.json`, `teroka_kemajuan`, `kemajuan_fakta` |
| S-22 | Perjalanan Tokoh | R-03 | F-16 | 5 peringkat: teka dahulu, kemudian fakta didedahkan | `tokoh.json`; RPC `simpan_teroka` |
| S-24 | Dunia Jejak | R-03 | F-18, F-20 | Dunia 3D: watak pelajar, rakan sekelas, kawasan tokoh, HUD (XP, level, misi, menu, emote). Laman Utama pelajar | `tokoh.json`, `statistik_pelajar`, `watak`, `kedudukan_dunia` |
| S-25 | Cipta / Ubah Watak | R-03 | F-19 | Pilih gaya, warna, aksesori; aksesori berkunci dengan syarat XP | `watak`, `statistik_pelajar` |
| S-26 | Tukar Kelas | R-03 | F-19 | Pilih kelas baharu apabila syarat dipenuhi | RPC `tukar_kelas` |
| S-23 | Rantaian Ilmu | R-03, R-02 | F-17 | Rajah guru dan murid tokoh T4. Pelajar membuka sambungan dengan menjawab soalan | `data/rantaian.json` |

## 3. Key User Journeys

### Journey: Log masuk pertama (R-03)
1. Pelajar buka pautan, S-01. Taip username dan kata laluan sementara daripada guru.
2. Server sahkan. Jika gagal: mesej "Username atau kata laluan salah". Selepas banyak percubaan: "Terlalu banyak percubaan, cuba sebentar lagi".
3. Jika `wajib_tukar_kata_laluan` benar, ke S-02. Pelajar masukkan kata laluan baharu (minimum 8 aksara). Selepas berjaya, RPC menanda selesai.
4. Ke S-04. Jika `kebenaran_penjaga` belum ditanda, paparkan mesej "Akaun belum diaktifkan. Sila jumpa guru." dengan butang S-03 dan log keluar. Butang main dimatikan.

### Journey: Sesi harian (R-03)
1. S-04. Pelajar lihat "Misi hari ini: 10 soalan ulang kaji" dan streak.
2. Tekan Mulakan, S-08 (jenis Ulang Kaji). Jawab 10 soalan.
3. Selesai, aplikasi hantar ringkasan ke server. S-09 papar XP, level, lencana baru dan fakta yang salah.
4. Pilihan: Ulang, Main game lain (S-07), atau Papan Markah (S-10).

### Journey: Belajar sebelum bermain (R-03)
1. S-04, tekan Kad Tokoh, S-05.
2. Pilih tokoh, S-06. Lihat fakta mengikut kategori.
3. Tekan "Uji tokoh ini", ke S-07 dengan skop tokoh itu (T4 atau T5).

### Journey: Teroka tokoh baharu (R-03)
1. S-04, tekan Teroka, S-21 Peta Jejak. Tokoh dipapar mengikut zaman dengan bintang kemajuan (0 hingga 3).
2. Pilih tokoh, S-22 Perjalanan. Peringkat 1 (Biodata): soalan "teka dahulu" dengan pilihan jawapan. Selepas memilih, jawapan dan semua fakta Biodata didedahkan sebagai kad. Tiada XP dan tiada rekod betul atau salah (ini mod belajar).
3. Ulang untuk peringkat 2 hingga 5 (Guru dan murid, Karya, Asas dan sumbangan, Keperibadian). Kemajuan disimpan selepas setiap peringkat. Pelajar boleh berhenti dan sambung kemudian.
4. Selesai: bintang pertama tokoh itu menyala. Butang "Uji tokoh ini" ke S-07.
5. Selepas sekurang-kurangnya dua tokoh T4 diteroka, S-21 memaparkan pintu ke S-23 Rantaian Ilmu. Pelajar menjawab "Siapakah guru Imam as-Syafie?" dan sambungan dalam rajah terbuka.

### Journey: Ujian Pra dan Pasca (R-02, R-03)
1. Guru, S-20, tekan Buka Ujian Pra untuk kelas. Pelajar dalam kelas dan di bawah pengawasan guru.
2. Pelajar log masuk. S-04 memaparkan "Jawab Ujian Pra dahulu". Teroka dan Main disekat sehingga ujian dijawab.
3. S-19: soalan satu demi satu (T4: 20, T5: 15), susunan pilihan dikocok, tiada maklum balas. Butang Hantar pada akhir. Server mengira markah. Pelajar nampak skor sahaja, tanpa jawapan betul.
4. Guru tutup ujian di S-20. Selepas 4 hingga 6 minggu penggunaan, guru buka Ujian Pasca dan ulang langkah 2 dan 3.
5. Guru, S-13 tab Pra dan Pasca: purata, perbezaan, peratus pelajar meningkat, dan % betul setiap soalan. Eksport CSV tanpa nama.

### Journey: Lihat kekeliruan (R-02)
1. S-13, tab Kekeliruan, pilih kelas.
2. Matriks 7x7: baris tokoh betul, lajur tokoh yang dipilih. Sel lebih gelap bermaksud lebih kerap dikelirukan.
3. Jadual 10 kekeliruan teratas, contoh: "Karya Imam Ahmad bin Hanbal dijawab Imam as-Syafie: 14 kali, 9 pelajar".
4. Guru ajar semula pasangan itu (boleh guna Mod Kumpulan dengan skop berkaitan).

### Journey: Mod Kumpulan di kelas (R-02)
1. Guru log masuk, S-12, tekan Mod Kumpulan, S-15.
2. Pilih skop (T4, T5, Semua), taip 2 hingga 6 nama pasukan (amaran: guna nama pasukan, bukan nama pelajar), tetapkan pemasa (tiada, 20, 30, 45 saat).
3. S-16: papan 5 kategori dengan 4 tahap mata. Guru tekan satu kotak, soalan besar dan 4 pilihan dipapar. Pasukan yang berkenaan berbincang.
4. Guru tekan "Betul" atau "Salah". Mata ditambah (betul) atau tidak (salah). Kotak ditanda selesai dan giliran bertukar kepada pasukan seterusnya.
5. Selepas semua kotak selesai atau guru tekan Tamat, S-17 papar kedudukan. Guru tekan Simpan.

### Journey: Import pelajar (R-02, R-01)
1. S-14, tekan Import CSV. Muat naik fail dengan lajur `username,nama_penuh,kelas`.
2. Sistem sahkan format (regex, panjang, pendua). Jika ada baris tidak sah, paparkan senarai baris dan tiada akaun dicipta.
3. Jika sah, akaun dicipta dalam kelompok. Guru muat turun fail kata laluan sementara (sekali sahaja).
4. Guru tandakan kebenaran penjaga bagi pelajar yang borangnya diterima (satu demi satu atau pilihan ramai).

### Journey: Lihat fakta lemah (R-02)
1. S-12, tekan Laporan, S-13. Pilih kelas.
2. Lihat jadual pelajar dan senarai fakta paling lemah (contoh: "Karya Imam Hanbal: 38% betul").
3. Tekan Eksport CSV untuk simpan.

### Journey: Admin sediakan guru (R-01)
1. S-18, cipta kelas dan akaun guru, tugaskan guru kepada kelas.
2. Guru terima kata laluan sementara dan log masuk (ikut Journey log masuk pertama).

## 4. App Flow Diagram

```mermaid
flowchart TD
  S01[S-01 Log Masuk] -->|gagal| S01
  S01 -->|pelajar, kata laluan sementara| S02[S-02 Tukar Kata Laluan]
  S01 -->|pelajar, tiada tukar| S04[S-04 Laman Utama]
  S01 -->|guru/admin| S12[S-12 Dashboard Guru]
  S02 --> S04
  S01 -.-> S03[S-03 Notis Privasi]
  S04 -->|ujian dibuka, belum jawab| S19[S-19 Ujian Pra/Pasca]
  S19 --> S04
  S04 --> S21[S-21 Peta Jejak]
  S21 --> S22[S-22 Perjalanan Tokoh]
  S22 --> S07
  S21 --> S23[S-23 Rantaian Ilmu]
  S21 --> S05
  S04 -->|kebenaran belum ada| BLOK[Mesej: jumpa guru]
  S04 --> S05[S-05 Kad Tokoh]
  S05 --> S06[S-06 Butiran Tokoh]
  S06 --> S07[S-07 Pilih Permainan]
  S04 --> S07
  S07 --> S08[S-08 Skrin Permainan]
  S08 --> S09[S-09 Keputusan]
  S09 --> S04
  S09 --> S10[S-10 Papan Markah]
  S04 --> S10
  S04 --> S11[S-11 Profil]
  S11 --> S02
  S12 --> S15[S-15 Persediaan Kumpulan]
  S15 --> S16[S-16 Papan Pertandingan]
  S16 --> S17[S-17 Ringkasan Kumpulan]
  S17 --> S12
  S12 --> S13[S-13 Laporan Kelas]
  S12 --> S14[S-14 Urus Pelajar]
  S12 --> S18[S-18 Urus Guru & Kelas]
  S12 --> S20[S-20 Urus Ujian]
  S12 --> S05
```

## 5. Navigasi

| Role | Menu |
|------|------|
| R-03 Pelajar | Utama (S-04), Teroka (S-21, termasuk Kad Tokoh dan Rantaian Ilmu), Main (S-07), Papan Markah (S-10), Profil (S-11) |
| R-02 Guru | Dashboard (S-12), Mod Kumpulan (S-15), Laporan (S-13), Urus Pelajar (S-14), Urus Ujian (S-20), Kad Tokoh (S-05), Rantaian Ilmu (S-23), Papan Markah (S-10) |
| R-01 Admin | Semua menu Guru, ditambah Urus Guru & Kelas (S-18) |

Pelajar yang cuba membuka skrin guru melalui URL dihalakan ke S-04, dan server juga menolak data (rujuk BSD seksyen 4).

## 6. Keadaan Khas

- Empty state: S-10 "Belum ada markah dalam kelas ini", S-13 "Belum ada pelajar", S-04 tanpa sesi "Mari mula sesi pertama".
- Loading: skeleton atau teks "Memuatkan". Butang dimatikan semasa hantar.
- Ralat rangkaian: mesej "Sambungan terputus. Cuba lagi." Keputusan sesi disimpan sementara di browser dan cuba hantar semula sekali apabila pelajar tekan Cuba Lagi.
- Ralat kebenaran: mesej ringkas "Tiada kebenaran." tanpa butiran teknikal.
- Mobile: semua skrin pelajar direka mobile dahulu (satu lajur, butang besar, minimum 44px). Garis Masa guna butang naik dan turun di mobile (bukan seret sahaja).
- Projektor (S-16): saiz huruf besar (soalan sekurang-kurangnya 32px), kontras tinggi, tiada maklumat peribadi dipaparkan.
- Gerakan: hormati `prefers-reduced-motion` (tiada animasi besar jika dimatikan).

## 7. Peraturan Permainan (ringkas, untuk pembangun)

Sumber soalan ialah `tokoh.json` (BSD Lampiran A). Soalan dijana di browser.

Jenis soalan:
- Jenis A (tokoh ke fakta): "Apakah karya Imam Malik?" Satu jawapan betul daripada nilai tokoh itu, tiga pengganggu daripada tokoh lain dalam skop untuk kategori sama. Pengganggu tidak boleh ada dalam senarai nilai tokoh yang betul.
- Jenis B (fakta ke tokoh): "Siapakah tokoh yang menulis Al-Umm?" Empat pilihan tokoh (ikon dan nama). Jenis B hanya digunakan jika nilai itu unik kepada satu tokoh dalam skop. Nilai kongsi (contoh "Abu Abdullah", "Qias") tidak boleh jadi soalan jenis B.
- Jika skop kecil (T5 hanya 3 tokoh), bilangan pilihan mengikut bilangan tokoh yang ada.

Mini-game:
- F-04 Siapa Aku?: 10 pusingan. Setiap pusingan ada sehingga 4 petunjuk (kategori dari paling sukar ke mudah, contoh karya, guru, tarikh wafat, gelaran). Pilihan ikon tokoh. Betul = 1 mata soalan. Mata paparan lebih tinggi jika betul lebih awal (hanya paparan).
- F-05 Padan Fakta: papan 6 pasangan (fakta ke ikon tokoh), 1 sesi = 6 soalan.
- F-06 Garis Masa: 5 pusingan. Susun 3 atau 4 tokoh mengikut tarikh wafat (tertua ke terkini). Pusingan betul jika susunan penuh betul.
- F-07 Benar atau Salah: 20 kenyataan, 15 saat setiap satu. Kenyataan palsu diubah dengan nilai tokoh lain.
- F-08 Ulang Kaji: 10 soalan campuran jenis A dan B daripada fakta yang due (jadual Leitner, BSD seksyen 7). Jika tidak cukup due, ditambah fakta baharu.
- F-10 Papan Pertandingan: 5 kategori (Biodata; Guru & Murid; Karya; Mazhab & Sumbangan; Peribadi & Akhlak) x mata 100, 200, 300, 400. Pemetaan kategori fakta ke kategori papan dalam BSD Lampiran A. Jika kategori papan tidak cukup soalan untuk skop dipilih, ganti dengan soalan kategori paling hampir.

Mod Teroka (F-16):
- 5 peringkat mengikut kumpulan BSD A.1. Peringkat yang tiada fakta bagi tokoh itu dilangkau.
- Soalan "teka dahulu" dijana dengan penjana jenis A (BSD A.2) untuk satu kategori dalam peringkat itu. Ayat penghubung pendek dibenarkan, tetapi tiada fakta baharu di luar `tokoh.json`.
- Tekaan dalam Mod Teroka tidak direkod dalam `kemajuan_fakta`, `kekeliruan` atau XP, kerana pelajar memang belum belajar.
- Bintang Peta Jejak: 1 = Perjalanan selesai; 2 = sekurang-kurangnya separuh fakta tokoh di kotak Leitner 2 ke atas; 3 = sekurang-kurangnya 80% fakta tokoh di kotak 4 ke atas.

Rantaian Ilmu (F-17):
- Nod ialah tokoh dan nama guru atau murid dalam `tokoh.json`. Sambungan disenaraikan dalam `data/rantaian.json`, setiap satu merujuk `fakta_id` sumbernya.
- Sambungan dengan `disahkan: false` tidak dipaparkan kepada pelajar.

Peta Kekeliruan (F-14):
- Jenis B, Siapa Aku? dan Padan Fakta: tokoh yang dipilih direkod.
- Jenis A: tokoh pemilik pengganggu yang dipilih direkod.
- Mod Kumpulan, Garis Masa, Mod Teroka dan Ujian Pra/Pasca tidak merekod kekeliruan.

Ujian Pra/Pasca (F-15):
- Set soalan tetap dalam `data/ujian.json`, dijana sekali dengan penjana soalan dan disemak guru, kemudian dibekukan. Soalan sama untuk pra dan pasca.
- Satu percubaan sahaja bagi setiap jenis. Tiada maklum balas jawapan. Had masa disyorkan 20 minit (paparan sahaja).

## 8. Notifikasi & Automasi

Tiada notifikasi luar. Dalam aplikasi sahaja: mesej "Anda ada 8 fakta untuk diulang kaji hari ini" di S-04, dan pop-up lencana di S-09.

## 9. Kemas kini 1.2: Dunia Jejak RPG (24/12/2026)

### Journey: Hari pertama dalam dunia (R-03)
1. Log masuk, tukar kata laluan, S-25 Cipta Watak (kelas Penuntut, pilih warna dan gaya).
2. S-24: watak muncul di Kota Penuntut. NPC penjaga (tanpa wajah) memberi quest pengenalan: berjalan ke papan tanda, buka Kad Tokoh pertama.
3. Ikut laluan ke kawasan tokoh pertama. Masuk kawasan, panel quest: Perjalanan Tokoh (S-22), Kad Tokoh (S-06) atau game (S-07).
4. Selesai, kembali ke S-24 dengan XP dikemas kini. Rakan sekelas kelihatan di sekitar dunia.

### Journey: Bayang Keliru
- Di laluan, makhluk "Bayang Keliru" (bentuk abstrak, bukan manusia atau haiwan) menghalang jalan. Sentuh untuk "bertarung": 3 soalan daripada fakta lemah pelajar (Leitner). Menang: laluan terbuka, XP. Kalah: Bayang hilang, fakta dijadualkan semula. Jawapan direkod seperti sesi biasa (termasuk kekeliruan F-14).

### Navigasi pelajar (mengganti seksyen 5 untuk R-03)
- Laman Utama = S-24. HUD atas: XP, level, misi. Butang menu: Watak (S-25), Kad Tokoh, Main, Papan Markah, Profil. Butang emote.
- Jika telefon tiada WebGL atau pelajar memilih "Mod Ringkas": S-04 2D.
- Semasa Ujian Pra dibuka dan belum dijawab: S-24 dikunci, S-19 dipaparkan.

### Peraturan
- Emote dari senarai tetap (contoh: Assalamualaikum, Jom quest, Tahniah, Terima kasih, lambai, tepuk). Had 1 emote setiap 5 saat.
- Rakan yang kelihatan: kelas yang sama sahaja, aktif dalam 7 hari terakhir, maksimum 40.
- Tukar kelas: dibuka pada Level 5 atau selepas semua Perjalanan Tokoh T4 selesai (perlu disahkan pemilik).
