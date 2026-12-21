# AFD: Jejak Tokoh

## 1. Overview

Pelajar log masuk, tukar kata laluan kali pertama, lihat misi harian di Laman Utama, kemudian belajar (Kad Tokoh), main mini-game atau Ulang Kaji Pintar, dan kumpul XP. Guru log masuk ke Dashboard, urus pelajar, lihat laporan, atau mulakan Mod Kumpulan untuk paparan projektor. Admin ada kuasa tambahan mengurus guru dan kelas.

## 2. Senarai Skrin

| ID | Skrin | Role | Feature | Tujuan | Data dipaparkan (rujuk BSD) |
|----|-------|------|---------|--------|-----------------------------|
| S-01 | Log Masuk | semua | F-01 | Masuk dengan username dan kata laluan. Pautan ke notis privasi. | `profiles.username` (input sahaja) |
| S-02 | Tukar Kata Laluan | semua | F-01 | Wajib tukar pada log masuk pertama. Boleh dibuka dari Profil. | `profiles.wajib_tukar_kata_laluan` |
| S-03 | Notis Privasi | semua (tanpa log masuk) | F-13 | Terangkan data, tujuan, akses, simpanan, lokasi pelayan | teks statik |
| S-04 | Laman Utama Pelajar | R-03 | F-08, F-09 | Misi harian, XP, level, streak, butang Main | `statistik_pelajar`, `kemajuan_fakta` (jumlah due) |
| S-05 | Kad Tokoh (senarai) | R-03, R-02 | F-03 | Senarai 7 kad, tapis T4 atau T5 | `tokoh.json` |
| S-06 | Butiran Tokoh | R-03, R-02 | F-03 | Semua fakta tokoh mengikut kategori | `tokoh.json` |
| S-07 | Pilih Permainan | R-03 | F-04, F-05, F-06, F-07, F-08 | Pilih skop (T4, T5, Semua) dan jenis game | `tokoh.json` |
| S-08 | Skrin Permainan | R-03 | F-04, F-05, F-06, F-07, F-08 | Main satu sesi | `tokoh.json`; hantar ke `sesi_main`, `kemajuan_fakta` melalui RPC |
| S-09 | Keputusan Sesi | R-03 | F-08, F-09 | Skor, XP, lencana baharu, fakta yang salah | hasil RPC `simpan_sesi` |
| S-10 | Papan Markah Kelas | R-03, R-02 | F-11 | Ranking XP dalam kelas | RPC `papan_markah` (`nama_paparan`, `jumlah_xp`, `level`) |
| S-11 | Profil & Lencana | R-03 | F-01, F-09, F-13 | Data sendiri, lencana, tukar kata laluan, log keluar | `profiles`, `statistik_pelajar`, `lencana_pelajar` |
| S-12 | Dashboard Guru | R-02, R-01 | F-02, F-10, F-12 | Pintu masuk guru: Mod Kumpulan, Urus Pelajar, Laporan, Kad Tokoh | `kelas`, ringkasan `sesi_kumpulan` |
| S-13 | Laporan Kelas | R-02, R-01 | F-12 | Jadual pelajar dan fakta paling lemah, eksport CSV | RPC `laporan_kelas`, `laporan_fakta_lemah` |
| S-14 | Urus Pelajar | R-02, R-01 | F-02, F-13 | Import CSV, reset kata laluan, tanda kebenaran, padam akaun | `profiles`, `kelas`; Edge Function admin-* |
| S-15 | Persediaan Kumpulan | R-02 | F-10 | Pilih skop, nama pasukan (2-6), pemasa, mula | `kelas` (pilihan) |
| S-16 | Papan Pertandingan | R-02 | F-10 | Papan 5 kategori x 4 mata, soalan besar, skor pasukan | `tokoh.json` |
| S-17 | Ringkasan Kumpulan | R-02 | F-10 | Pemenang dan skor akhir, simpan | RPC `simpan_sesi_kumpulan` (`sesi_kumpulan`) |
| S-18 | Urus Guru & Kelas | R-01 | F-02 | Cipta guru dan kelas, tugaskan guru | `profiles`, `kelas` |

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
  S12 --> S05
```

## 5. Navigasi

| Role | Menu |
|------|------|
| R-03 Pelajar | Utama (S-04), Kad Tokoh (S-05), Main (S-07), Papan Markah (S-10), Profil (S-11) |
| R-02 Guru | Dashboard (S-12), Mod Kumpulan (S-15), Laporan (S-13), Urus Pelajar (S-14), Kad Tokoh (S-05), Papan Markah (S-10) |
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

## 8. Notifikasi & Automasi

Tiada notifikasi luar. Dalam aplikasi sahaja: mesej "Anda ada 8 fakta untuk diulang kaji hari ini" di S-04, dan pop-up lencana di S-09.
