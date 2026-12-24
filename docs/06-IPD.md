# IPD: Jejak Tokoh

## 1. Overview

Build dalam 7 fasa pendek (ditambah Fasa 2B dan 4B pada 24/12/2026), setiap fasa menghasilkan sesuatu yang boleh dibuka dan diuji sebelum fasa seterusnya. Urutan: setup backend dan keselamatan dahulu (Fasa 0 dan 1), kemudian kandungan dan game individu (Fasa 2), Mod Kumpulan (Fasa 3), kemudian fungsi "Penting" (Fasa 4 dan 5), akhir sekali ujian dan deploy (Fasa 6). Fasa dengan fungsi Wajib diutamakan kerana tarikh sasaran ketat.

Kemas kini 24/12/2026: pemilik menambah F-14 hingga F-17 untuk pertandingan inovasi pendidikan 2027. Dua fasa disisipkan tanpa menukar nombor fasa lain:
- **Fasa 2B (asas data inovasi)** dibina SEBELUM Fasa 3, kerana rekod kekeliruan dan Ujian Pra mesti wujud sebelum pelajar sebenar mula bermain. Data yang tidak direkod dari awal tidak boleh diperoleh semula, dan Ujian Pra yang dijalankan selepas pelajar bermain tidak sah sebagai garis dasar.
- **Fasa 4B (Mod Teroka, Peta Jejak, Rantaian Ilmu)** selepas Fasa 4, kerana bintang Peta Jejak bergantung kepada Ulang Kaji Pintar (Leitner).
- Fasa 7 (bukan coding): tempoh penggunaan, Ujian Pasca, laporan untuk pertandingan.

## 2. Goals

Dianggap siap bila: pelajar dan guru boleh log masuk, pelajar boleh bermain dan XP tersimpan, guru boleh jalankan Mod Kumpulan di projektor, data dilindungi (RLS lulus ujian dua akaun), notis privasi dan kebenaran penjaga berfungsi, dan sistem live di GitHub Pages.

Penting: tarikh sasaran ialah 31/12/2026, iaitu 10 hari daripada hari ini (21/12/2026). Ini ketat. Pelan realistik:
- Wajib (F-01, F-02, F-03, F-04, F-05, F-10, F-13) disasarkan siap dan diuji sebelum 28/12/2026.
- Penting (F-06, F-08, F-09, F-11, F-12) disasarkan sebelum 31/12/2026. Jika ada yang tidak sempat, ia ditolak ke minggu pertama Januari 2027 tanpa menjejaskan Wajib.
- Tambahan (F-07) hanya jika masa ada.
Setiap fasa bergantung kepada masa semakan dan ujian oleh pemilik, bukan masa coding sahaja.

Sasaran disemak semula 24/12/2026: tarikh 31/12/2026 tidak lagi mengikat. Sasaran baharu ialah sistem lengkap (termasuk F-14 hingga F-17) dan diuji sebelum Ujian Pra pada awal sesi persekolahan 2027. Fungsi lama yang tiada kaitan dengan data kajian (contoh F-07) boleh ditangguh.

## 3. Prasyarat

| Perkara | Siapa sediakan |
|---------|----------------|
| Akaun GitHub (percuma) | Pemilik |
| Akaun Supabase (percuma), boleh daftar dengan emel sedia ada atau GitHub | Pemilik |
| Senarai pelajar dalam CSV (`username,nama_penuh,kelas`) mengikut 300 pelajar | Pemilik / pentadbiran sekolah |
| Pengesahan kandungan Lampiran A (BSD A.4) dengan buku teks | Pemilik |
| Borang kebenaran penjaga yang digunakan sekolah, dan pengesahan polisi data/PDPA daripada pengetua atau pihak MARA | Pemilik |
| Projektor dan komputer di kelas untuk ujian Mod Kumpulan | Pemilik |
| Akses ujian rangkaian sekolah (Fasa 6) | Pemilik |
| Semakan dan kelulusan set soalan Ujian Pra/Pasca (`data/ujian.json`) sebelum dibekukan | Pemilik |
| Pengesahan sambungan Rantaian Ilmu (BSD A.4, Abu Yusuf) | Pemilik |
| Kebenaran pengetua untuk guna data agregat dalam pertandingan, dan tarikh mula sesi persekolahan 2027 | Pemilik |
| Akaun Netlify (sudah dilanggan, 1000 kredit sebulan) disambung ke repo GitHub | Pemilik |
| Sprite watak setiap kelas (4 hingga 8 arah, frame berjalan, latar telus), tanpa logo game lain | Pemilik (tool AI gambar atau artist) |

## 4. Fasa Pelaksanaan

| Fasa | Kerja | Feature | Hasil yang boleh diuji | Anggaran | Sasaran tarikh |
|------|-------|---------|------------------------|----------|----------------|
| 0 | Setup projek: repo, Supabase, `schema.sql`, RLS, akaun admin, `tokoh.json`, ikon SVG | semua (asas) | Admin boleh log masuk melalui kod ujian. Dua akaun ujian tidak nampak data satu sama lain. | 4 hingga 6 jam | 21 hingga 22/12 |
| 1 | Auth, role, tukar kata laluan, notis privasi, Edge Function import pengguna, Urus Pelajar | F-01, F-02, F-13 | Admin cipta kelas dan guru, guru import 10 pelajar ujian, pelajar log masuk dan tukar kata laluan, pelajar tanpa kebenaran ditolak | 8 hingga 10 jam | 22 hingga 24/12 |
| 2 | Kad Tokoh, enjin soalan, Siapa Aku?, Padan Fakta, `simpan_sesi`, XP asas, Laman Utama, Keputusan | F-03, F-04, F-05, F-09 (asas) | Pelajar main satu sesi penuh di telefon dan XP tersimpan | 10 hingga 14 jam | 24 hingga 26/12 |
| 2B | Rekod kekeliruan dalam `simpan_sesi`, Ujian Pra/Pasca (set soalan, kunci, RPC, S-19, S-20, sekatan di S-04), kemas kini notis privasi | F-14 (rekod), F-15 | Pilihan salah direkod; guru buka Ujian Pra, pelajar jawab sekali, markah di server | 10 hingga 12 jam | 26 hingga 29/12/2026 |
| 3 | Mod Kumpulan: persediaan, papan pertandingan projektor, ringkasan, simpan | F-10 | Guru jalankan papan dengan 4 pasukan di projektor sebenar | 8 hingga 10 jam | 29 hingga 31/12/2026 |
| 4 | Garis Masa, Ulang Kaji Pintar, streak, level, lencana penuh, papan markah kelas | F-06, F-08, F-09, F-11 | Misi harian muncul, fakta salah muncul semula pada hari berikutnya (diuji dengan ubah `due_date`), papan markah kelas betul | 10 hingga 12 jam | Januari 2027 (minggu 1) |
| 3B | Pindah ke Vite + Netlify, PWA asas (manifest, service worker, ikon app) | F-21 | Push ke GitHub auto-deploy ke Netlify; app boleh dipasang; semua ujian Fasa 0 hingga 2 masih lulus | 4 hingga 6 jam | Selepas Fasa 2B |
| 4B | Dunia Jejak RPG: Kota Penuntut, 7 kawasan tokoh, Perjalanan Tokoh (teka dahulu), cipta watak, Bayang Keliru, Rantaian Ilmu | F-16, F-17, F-18, F-19 | Pelajar log masuk terus ke dunia, cipta watak, lengkapkan quest satu tokoh di telefon | 40 hingga 70 jam | Januari hingga Februari 2027 |
| 4C | Rakan sekelas async, emote, tukar kelas, sprite akhir pemilik | F-19, F-20 | Pelajar nampak rakan sekelas sahaja; emote dari senarai tetap; tiada teks bebas | 15 hingga 25 jam | Sebelum Ujian Pra, atau semasa tempoh penggunaan |
| 5 | Laporan guru dan eksport CSV, termasuk tab Kekeliruan (matriks 7x7) dan Pra dan Pasca; Benar atau Salah jika ada masa | F-12, F-14 (laporan), F-15 (laporan), F-07 (jika sempat) | Guru nampak fakta lemah, pasangan tokoh dikelirukan, perbandingan pra dan pasca, eksport CSV selamat dan tanpa nama | 8 hingga 10 jam | Januari 2027 (minggu 3) |
| 6 | Ujian penuh, perbaiki bug, ujian beban 40 pelajar, buang data ujian, deploy produksi, import 300 pelajar, latihan guru | semua | Sistem live, 300 akaun, nota serahan | 6 hingga 10 jam | Sebelum Ujian Pra (awal sesi 2027) |
| 7 | Kajian (bukan coding): Ujian Pra, tempoh penggunaan 4 hingga 6 minggu, Ujian Pasca, eksport data, bantuan menulis laporan pertandingan | F-14, F-15 | Laporan impak dengan data sebenar | ikut kalendar sekolah | Sesi 2027 |

Anggaran ialah jam kerja campuran (AI coding dan semakan pemilik). Masa pemilik untuk semakan dan ujian bagi setiap fasa ialah sebahagian besar daripada masa tersebut.

## 5. Senarai Task Terperinci

### Fasa 0: Setup
- [x] 0.1 Cipta repo GitHub `jejak-tokoh`, aktifkan GitHub Pages (branch `main`, root). Struktur: `index.html`, `config.js`, `css/`, `js/`, `data/tokoh.json`, `assets/icons/`, `supabase/schema.sql`, `supabase/functions/`.
- [x] 0.2 Cipta projek Supabase (region Singapura) dan konfigurasi Auth mengikut BSD seksyen 6 langkah 2 (matikan sign up, matikan confirm email, JWT 3600, minimum password 8, semak rate limits).
- [x] 0.3 Tulis `supabase/schema.sql` daripada BSD seksyen 3 dan 4 (table, fungsi bantu, `revoke` dan `grant`, RLS). Jalankan dalam SQL Editor.
- [x] 0.4 Cipta akaun admin pertama dan baris `profiles` (BSD seksyen 6 langkah 4).
- [x] 0.5 Salin Lampiran A.3 ke `data/tokoh.json`. Tambah skrip semakan ringkas (JavaScript) yang gagal jika `fakta_id` tidak sepadan regex atau ada kategori di luar senarai A.1.
- [x] 0.6 Salin ikon Lucide yang digunakan (`lightbulb`, `book-marked`, `compass`, `shield`, `castle`, `megaphone`, `scale`, `flame`, dan ikon UI) sebagai SVG dalam `assets/icons/`.
- [x] 0.7 Ujian RLS awal dengan dua akaun ujian (A dan B) melalui kod: A tidak boleh baca `profiles`, `sesi_main` B.

### Fasa 1: Auth dan Urus Pelajar (F-01, F-02, F-13)
- [x] 1.1 Bina skrin S-01 Log Masuk (F-01) mengikut AFD dan DBD. Tukar `username` kepada email dalaman sebelum panggil Auth. Sahkan domain `.invalid` diterima. Jika tidak, tukar kepada `@example.org` di seluruh projek.
- [x] 1.2 Bina router hash, penjaga laluan mengikut role (UX sahaja), dan pengendalian sesi/logout.
- [x] 1.3 Bina S-02 Tukar Kata Laluan dan RPC `selesai_tukar_kata_laluan`.
- [x] 1.4 Bina S-03 Notis Privasi (kandungan daripada TRD seksyen 6, boleh dibuka tanpa log masuk).
- [x] 1.5 Bina Edge Function `admin-import-pengguna`, `admin-reset-kata-laluan`, `admin-padam-akaun` mengikut BSD seksyen 4 (validasi, role, audit).
- [x] 1.6 Bina S-18 Urus Guru & Kelas (R-01) dan S-14 Urus Pelajar (R-01, R-02): import CSV dengan pengesahan, muat turun kata laluan sementara (sel disanitasi), reset kata laluan, tanda kebenaran (RPC `tanda_kebenaran`), padam akaun.
- [x] 1.7 Bina S-12 Dashboard Guru (pintu masuk) dan S-11 Profil (log keluar, tukar kata laluan).
- [x] 1.8 Ujian: pelajar tanpa kebenaran tidak boleh main (diuji melalui panggilan terus ke RPC `simpan_sesi` dan mesti ditolak server).

### Fasa 2: Kandungan dan game individu (F-03, F-04, F-05, F-09)
- [ ] 2.1 Bina modul `soalan.js`: muat `tokoh.json`, jana soalan jenis A dan B mengikut BSD Lampiran A.2 dan AFD seksyen 7. Tulis ujian unit mudah: tiada pengganggu sama dengan jawapan betul, tiada jenis B pada nilai kongsi.
- [ ] 2.2 Bina S-05 dan S-06 Kad Tokoh (F-03) dengan ikon dan warna tokoh.
- [ ] 2.3 Bina S-07 Pilih Permainan dan S-08 Skrin Permainan (kerangka bersama: bar kemajuan, pilihan, maklum balas betul atau salah dengan ikon dan teks).
- [ ] 2.4 Bina Siapa Aku? (F-04) dan Padan Fakta (F-05).
- [ ] 2.5 Bina RPC `simpan_sesi` (BSD seksyen 7.1, termasuk had XP dan kelajuan). Panggil dari S-08 sebaik sesi tamat. Jika gagal rangkaian, simpan sementara dan cuba semula sekali.
- [ ] 2.6 Bina S-04 Laman Utama dan S-09 Keputusan Sesi dengan XP, level dan streak asas.
- [ ] 2.7 Ujian di telefon sebenar: satu sesi penuh setiap game, pastikan tiada skrol mendatar.

### Fasa 2B: Asas data inovasi (F-14 rekod, F-15)
- [ ] 2B.1 Tambah `pilihan` (tokoh yang dipilih) dalam keputusan setiap jawapan salah di Siapa Aku?, Padan Fakta dan penjana jenis A (pemilik pengganggu). Kemas kini ujian unit.
- [ ] 2B.2 `supabase/fasa2b.sql`: table `kekeliruan`, `ujian_kelas`, `ujian_kunci`, `ujian_keputusan`, `teroka_kemajuan` (BSD seksyen 3) dengan RLS, grant `authenticated` dan `service_role` secara jelas. Kemas kini `simpan_sesi` (upsert `kekeliruan`). RPC `status_ujian`, `jawab_ujian`, `buka_ujian`, `simpan_teroka`.
- [ ] 2B.3 Skrip jana `data/ujian.json` dan `supabase/ujian-kunci.sql` daripada penjana soalan. Pemilik menyemak dan meluluskan set soalan, kemudian dibekukan.
- [ ] 2B.4 Bina S-20 Urus Ujian (guru) dan S-19 Ujian (pelajar), serta kotak "Jawab Ujian Pra dahulu" dan sekatan Main di S-04.
- [ ] 2B.5 Kemas kini S-03 Notis Privasi (TRD seksyen 6).
- [ ] 2B.6 Ujian: pilihan salah direkod dalam `kekeliruan`; pelajar tidak boleh jawab ujian dua kali, ujian tertutup, atau set tingkatan lain; pelajar tidak boleh baca `ujian_kunci`; markah dikira server walaupun client menghantar `betul: true`; guru tidak boleh buka ujian kelas lain.

### Fasa 3: Mod Kumpulan (F-10)
- [ ] 3.1 Bina S-15 Persediaan Kumpulan: skop, 2 hingga 6 nama pasukan (amaran guna nama pasukan), pemasa.
- [ ] 3.2 Bina penjana papan: 5 kategori x 4 tahap mata, pemetaan kategori mengikut BSD A.1, penggantian kategori jika soalan tidak cukup.
- [ ] 3.3 Bina S-16 Papan Pertandingan untuk projektor (huruf besar, kotak mata, soalan besar, butang Betul dan Salah, pemasa, skor).
- [ ] 3.4 Bina S-17 Ringkasan dan RPC `simpan_sesi_kumpulan` (BSD seksyen 4).
- [ ] 3.5 Ujian di projektor sebenar dan dari belakang kelas.

### Fasa 4: Fungsi Penting pelajar (F-06, F-08, F-09, F-11)
- [ ] 4.1 Bina Garis Masa (F-06) dengan butang naik dan turun untuk mobile.
- [ ] 4.2 Bina Ulang Kaji Pintar (F-08): ambil fakta due daripada `kemajuan_fakta`, jadual Leitner di server (BSD 7.2).
- [ ] 4.3 Lengkapkan streak, level dan lencana dalam `simpan_sesi` (BSD 7.3 dan 7.4) dan S-11 Profil & Lencana.
- [ ] 4.4 Bina RPC `papan_markah` dan S-10 Papan Markah Kelas (F-11).

### Fasa 3B: Vite, Netlify dan PWA (F-21) [v1.2]
- [ ] 3B.1 Tambah Vite, susun semula fail tanpa mengubah tingkah laku. `netlify.toml` (build, output, header keselamatan termasuk CSP).
- [ ] 3B.2 Pemilik menyambung repo ke Netlify dan menetapkan branch produksi. Uji URL Netlify.
- [ ] 3B.3 Manifest, ikon app, service worker (cache aset sahaja). Uji pasang di Android, iPhone, desktop.
- [ ] 3B.4 Ulang ujian E2E Fasa 2 di URL Netlify.

### Fasa 4C: Rakan sekelas, emote, kelas (F-19, F-20) [v1.2]
- [ ] 4C.1 Table `watak`, `kedudukan_dunia`, RPC `simpan_watak`, `tukar_kelas`, `simpan_kedudukan`, `rakan_dunia`, grant `service_role`.
- [ ] 4C.2 Papar rakan sekelas (query setiap 30 saat, gerak licin antara kedudukan), emote.
- [ ] 4C.3 Guru: reset nama samaran di S-14.
- [ ] 4C.4 Ujian: pelajar tidak nampak kelas lain; emote palsu ditolak; nama samaran larangan ditolak; aksesori berkunci ditolak server.

### Fasa 4B: Dunia Jejak RPG, Mod Teroka dan Rantaian Ilmu (F-16 hingga F-19)
- [ ] 4B.0 Dunia 3D dari prototaip: Kota Penuntut, laluan, 7 kawasan tokoh, kamera orang ketiga, HUD, Mod Ringkas 2D, kualiti automatik.
- [ ] 4B.0b Cipta watak (S-25) dengan watak sementara; table `watak` dan RPC `simpan_watak` (boleh dibina awal di sini).
- [ ] 4B.0c Bayang Keliru (kuiz 3 soalan dari fakta lemah).
- [ ] 4B.1 Bina S-21 Peta Jejak: laluan tokoh mengikut `wafat_urutan_masihi`, bintang 0 hingga 3 (AFD 7), menu bawah pelajar "Teroka" menggantikan "Kad Tokoh" (Kad Tokoh dibuka dari S-21).
- [ ] 4B.2 Bina S-22 Perjalanan Tokoh: 5 peringkat, soalan teka dahulu (penjana jenis A), pendedahan fakta, simpan melalui `simpan_teroka`, sambung semula dari peringkat terakhir.
- [ ] 4B.3 Tulis `data/rantaian.json` (BSD Lampiran C) dan bina S-23 Rantaian Ilmu: rajah SVG ringkas, sambungan dibuka dengan menjawab soalan, hanya sambungan `disahkan: true`.
- [ ] 4B.4 Ujian di telefon: satu Perjalanan penuh, berhenti di tengah dan sambung semula, rajah boleh dibaca pada 375px, tiada skrol mendatar.

### Fasa 5: Laporan guru (F-12, F-14, F-15) dan tambahan (F-07)
- [ ] 5.1 Bina RPC `laporan_kelas` dan `laporan_fakta_lemah`, serta S-13 Laporan Kelas.
- [ ] 5.1b Bina RPC `laporan_kekeliruan` dan `laporan_ujian`, serta tab Kekeliruan (jadual teratas dan matriks 7x7) dan tab Pra dan Pasca dalam S-13. Eksport CSV tanpa nama untuk pertandingan.
- [ ] 5.2 Eksport CSV dengan sanitasi sel (`=`, `+`, `-`, `@`).
- [ ] 5.3 (Tambahan) Bina Benar atau Salah (F-07) jika masa ada.

### Fasa 6: Ujian, deploy, serahan
- [ ] 6.1 Jalankan semua ujian dalam seksyen 6.
- [ ] 6.2 Tambah meta CSP dan semak tiada `innerHTML` dengan data pengguna. Semak tiada `service_role` key atau rahsia dalam repo (termasuk sejarah commit).
- [ ] 6.3 Import 300 pelajar sebenar (semak tiada IC dalam CSV), edar kata laluan sementara, tanda kebenaran selepas borang diterima.
- [ ] 6.4 Tulis panduan 1 muka surat untuk guru dan pelajar (cara log masuk, cara guna Mod Kumpulan, siapa hubungi jika terkunci).
- [ ] 6.5 Latih guru: satu sesi demo Mod Kumpulan dan Urus Pelajar.

## 6. Pelan Testing

| Ujian | Cara | Lulus bila |
|-------|------|-----------|
| Login setiap role | Log masuk R-01, R-02, R-03 | Masuk ke skrin betul. Salah kata laluan ditolak dengan mesej generik |
| Tukar kata laluan pertama | Log masuk pelajar baharu | Dipaksa ke S-02, kata laluan lama tidak lagi berfungsi |
| Akses tanpa kebenaran (UI) | Pelajar menaip URL S-12, S-13, S-14 | Dihalakan ke S-04 |
| Akses tanpa kebenaran (server) | Dengan token pelajar A, panggil terus API `profiles`, `sesi_main` pelajar B, `laporan_kelas`, `admin-*` | Semua ditolak atau data kosong |
| Guru kelas lain | Guru A cuba baca pelajar kelas guru B | Ditolak |
| anon key tanpa log masuk | Panggil API tanpa JWT | Tiada data dikembalikan |
| Tiada kebenaran penjaga | Panggil `simpan_sesi` untuk pelajar `kebenaran_penjaga = false` | Ditolak server |
| Integriti markah | Hantar `simpan_sesi` dengan `betul > jumlah`, tempoh 1 saat, `fakta_id` palsu, lebih 20 hasil | Semua ditolak |
| Had XP harian | Hantar banyak sesi sah berturut | XP harian tidak melebihi 600 |
| Streak dan Leitner | Ubah tarikh terakhir dan `due_date` secara manual dalam akaun ujian | Streak dan jadual mengikut BSD 7.2 dan 7.3 |
| XSS | Cipta pelajar dengan `nama_penuh` mengandungi `<img src=x onerror=...>` | Dipapar sebagai teks, tiada skrip dijalankan |
| CSV injection | Import dan eksport nama bermula `=cmd` | Sel dalam CSV bermula `'` |
| Beban kelas | 40 peranti (atau skrip simulasi) log masuk dalam 2 minit dari satu IP, kemudian main serentak | Tiada ralat 429 atau, jika ada, penyelesaian disahkan (naikkan had atau log masuk berperingkat) |
| Mobile | Buka di telefon Android dan iPhone | Tiada skrol mendatar, butang boleh ditekan, teks boleh dibaca |
| Projektor | S-16 di projektor kelas sebenar | Boleh dibaca dari belakang kelas |
| Kontras | Semak palette dengan alat kontras | Teks sekurang-kurangnya 4.5:1 |
| Import 300 | Import CSV 300 baris | Semua akaun dicipta dalam kelas betul, tiada pendua |
| Ralat rangkaian | Putuskan rangkaian di tengah sesi | Mesej jelas, keputusan dihantar semula selepas Cuba Lagi |
| Integriti ujian (F-15) | Hantar `jawab_ujian` dua kali, semasa ujian ditutup, dengan item set lain, atau dengan medan `betul` palsu | Ditolak, atau markah tetap dikira server |
| Kunci ujian | Pelajar cuba baca `ujian_kunci` melalui API | Tiada akses |
| Kekeliruan (F-14) | Jawab salah dengan sengaja dalam Padan Fakta | Baris `kekeliruan` dengan tokoh dipilih bertambah; jawapan betul tidak merekod apa-apa |
| Laporan tanpa nama | Eksport CSV Pra dan Pasca | Tiada username atau nama dalam fail |
| Rakan dunia (F-20) | Pelajar kelas A panggil `rakan_dunia` dan baca `watak` terus | Hanya rakan kelas A, tiada username, akses terus ke table ditolak |
| Emote dan nama samaran | Hantar emote ID palsu, teks panjang, atau nama samaran larangan | Ditolak server |
| PWA | Pasang, log keluar, buka semula | Tiada data pelajar lain dalam cache; log masuk diperlukan |
| Prestasi dunia | Buka S-24 di telefon Android pertengahan | 30 FPS atau lebih, atau kualiti turun automatik |

## 7. Deployment

Langkah asas (untuk pemilik, bantuan AI coding tool untuk bahagian kod):

1. Daftar dan log masuk GitHub. Cipta repo baharu `jejak-tokoh` (Public).
2. Muat naik fail projek (atau `git push`). Settings > Pages > Source: branch `main`, folder `/ (root)`. Tunggu beberapa minit, catat alamat `https://<nama-pengguna>.github.io/jejak-tokoh/`.
3. Daftar Supabase, cipta projek (region Singapore), ikut BSD seksyen 6.
4. Salin `Project URL` dan `anon public key` daripada Settings > API ke `config.js`. Jangan salin `service_role` key ke mana-mana fail repo.
5. Deploy Edge Functions daripada folder `supabase/functions/` (guna Supabase CLI atau dashboard, AI coding tool beri langkah tepat).
6. Log masuk sebagai admin di alamat GitHub Pages dan ikut ujian seksyen 6.
7. Edar alamat dan nota panduan kepada guru. Edar kata laluan sementara kepada pelajar melalui guru kelas.
8. Backup mingguan: Supabase > Table Editor > Export CSV untuk `profiles`, `sesi_main`, `statistik_pelajar`. Simpan di storan sekolah yang selamat.

## 8. Milestone

| Milestone | Tarikh sasaran (DD/MM/YYYY) | Pemilik | Status |
|-----------|-----------------------------|---------|--------|
| 6 dokumen siap dan disahkan | 21/12/2026 | Pemilik + Claude | Siap draf |
| Fasa 0 dan 1: login dan urus pelajar berfungsi | 24/12/2026 | Pemilik + AI coding tool | Siap 24/12 |
| Fasa 2: game individu pertama boleh dimain | 26/12/2026 | Pemilik + AI coding tool | Kod siap 24/12, ujian pemilik sedang berjalan |
| Dokumen dikemas kini dengan F-14 hingga F-17 | 24/12/2026 | Pemilik + AI coding tool | Draf, menunggu pengesahan pemilik |
| Fasa 2B: rekod kekeliruan dan Ujian Pra/Pasca berfungsi | 29/12/2026 | Pemilik + AI coding tool | Belum |
| Fasa 3: Mod Kumpulan diuji di projektor | 31/12/2026 | Pemilik | Belum |
| Semua fungsi Wajib lulus ujian | Januari 2027 (minggu 1) | Pemilik | Belum |
| Fasa 4, 4B dan 5 siap | Januari 2027 (minggu 3) | Pemilik + AI coding tool | Belum |
| Live, 300 akaun, latihan guru, Ujian Pra | Awal sesi persekolahan 2027 | Pemilik | Belum |
| Ujian Pasca dan laporan impak | 4 hingga 6 minggu selepas Ujian Pra | Pemilik | Belum |

## 9. Serahan & Revisi

Diserahkan kepada pemilik: repo GitHub, projek Supabase, `schema.sql`, `tokoh.json`, panduan ringkas guru dan pelajar, dan dokumen 01 hingga 06.

Revisi: pusingan semakan selepas Fasa 2 (rasa game) dan selepas Fasa 4. Add-on (rujuk PRD): F-07 Benar atau Salah, bunyi, mod luar talian, penyunting soalan untuk guru, naik kelas automatik, pertandingan masa nyata berbilang peranti.

## 10. Risiko

| Risiko | Kesan | Cara kurangkan |
|--------|-------|----------------|
| Tempoh 10 hari ketat | Fungsi Penting mungkin lambat | Wajib siap dahulu (28/12). Penting boleh ke Januari. |
| Skop bertambah (F-14 hingga F-17) | Masa siap lebih panjang | Fasa 2B diutamakan kerana bergantung kepada data dari hari pertama. 4B boleh ditangguh tanpa menjejaskan kajian pra dan pasca |
| Ujian Pra dijalankan lewat (selepas pelajar bermain) | Garis dasar tidak sah, perbandingan lemah | Sekatan Main di S-04 semasa ujian dibuka; guru buka ujian pada hari pertama |
| Soalan pra dan pasca sama | Peningkatan sebahagiannya kerana kenal soalan | Tiada maklum balas jawapan semasa Ujian Pra, susunan pilihan dikocok, jarak 4 hingga 6 minggu. Nyatakan had ini dalam laporan pertandingan |
| Skop RPG besar (F-18 hingga F-21) | Masa siap jauh lebih panjang | Fasa 2B tetap dahulu. Dunia boleh dilancar tanpa F-20; sistem 2D tetap boleh dipakai jika 4B lewat |
| Sprite lewat atau tidak konsisten | Watak nampak tidak siap | Watak sementara dijana kod; sprite ditukar tanpa ubah logik |
| Kredit Netlify habis | Site dijeda sehingga bulan depan | Pantau kredit; GitHub Pages sebagai sandaran segera |
| Isu hak cipta gaya Ragnarok | Masalah dalam pertandingan | Nama, logo, kelas dan seni original sahaja |
| Kebenaran guna data untuk pertandingan belum jelas | Data tidak boleh dilaporkan | Sahkan dengan pengetua sebelum Ujian Pra; laporkan agregat sahaja |
| Had log masuk per IP semasa 40 pelajar serentak | Sebahagian pelajar gagal log masuk | Semak rate limit, uji dari rangkaian sekolah, log masuk berperingkat jika perlu |
| Kebenaran penjaga lambat diterima | Pelajar tidak boleh main | Guru tanda secara berperingkat. Guru boleh guna Mod Kumpulan tanpa data pelajar sementara menunggu. |
| Fakta dalam nota salah atau salah taip | Pelajar hafal fakta yang salah | Sahkan A.4 dengan buku teks sebelum edar kepada pelajar |
| Projek Supabase dijeda semasa cuti | Sistem tidak boleh diakses | Admin log masuk berkala atau pulihkan dari dashboard |
| Kata laluan sementara terdedah | Akaun dicerobohi | Wajib tukar pada log masuk pertama, fail dipadam selepas edar, boleh reset oleh guru |
| Pelajar memanipulasi markah | Papan markah tidak adil | Kiraan XP di server, had harian, XP tidak digunakan untuk gred |
| Sekolah menyekat domain | Sistem tidak boleh dicapai | Uji akses lebih awal. Jika disekat, minta IT sekolah benarkan atau cari hos alternatif. |
| Keperluan PDPA/MARA berbeza daripada andaian | Perlu ubah retention atau hosting | Sahkan dengan pengetua dan pihak MARA awal minggu ini |
| Pemilik tunggal akaun (bus factor) | Sukar urus jika pemilik tiada | Tambah seorang admin atau guru sebagai pemilik bersama GitHub |

## Arahan penutup untuk AI coding tool

> Baca 01-PRD.md hingga 06-IPD.md. Bina sistem mengikut IPD, mulakan dengan Fasa 0. Selepas setiap fasa, berhenti, ringkaskan apa yang siap dan cara untuk test, dan tunggu saya sahkan sebelum sambung fasa seterusnya. Jangan ubah skop atau skema tanpa tanya.
