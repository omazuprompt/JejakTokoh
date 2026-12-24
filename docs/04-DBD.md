# DBD: Jejak Tokoh

## 1. Overview

Rasa keseluruhan: bersih, terang, mesra pelajar remaja, tidak keanak-anakan. Gaya game ringan (kad, lencana, streak) dengan warna hangat berlatarkan teal dan emas lembut. Mod Kumpulan perlu nampak jelas dari belakang kelas.

## 2. Brand Identity

- Nama kerja: Jejak Tokoh (boleh tukar). Tiada logo. Cadangan: teks nama dengan ikon `compass` atau bintang lapan.
- Nada: ringkas, mesra, hormat. Contoh: "Jom ulang kaji", "Bagus, teruskan". Tiada hype, tiada tanda seru berlebihan.
- Pengguna sasaran: remaja 16 hingga 17 tahun menggunakan telefon dalam dan luar kelas, dan guru menggunakan komputer dengan projektor.
- Peraturan visual penting: tokoh TIDAK divisualkan sebagai manusia. Tiada lukisan, potret, kartun, siluet atau ikon figura manusia. Setiap tokoh diwakili satu ikon simbol pengingat (contoh buku, kompas, neraca) dan satu warna. Ikon hanya pengingat, bukan gambaran tokoh.

## 3. Color Palette

| Peranan | Nama | Hex | Guna untuk |
|---------|------|-----|-----------|
| Primary | Teal | #0F766E | Butang utama, header, pautan |
| Primary gelap | Teal gelap | #115E59 | Hover dan fokus butang utama |
| Secondary | Emas | #B45309 | Aksen, XP, bintang, streak |
| Background | Krim | #F7F5EF | Latar halaman |
| Surface | Putih | #FFFFFF | Kad, jadual, modal |
| Text | Arang | #1F2937 | Teks utama |
| Text lembut | Kelabu | #4B5563 | Teks sekunder |
| Border | Kelabu cair | #D6D3D1 | Garis kad dan input |
| Success | Hijau | #15803D | Jawapan betul |
| Warning | Jingga | #B45309 | Amaran, masa hampir tamat |
| Danger | Merah | #B91C1C | Jawapan salah, padam |

Warna tokoh (digunakan bersama ikon dan nama, tidak pernah warna sahaja):

| Tokoh | Warna | Hex | Ikon (set Lucide) |
|-------|-------|-----|-------------------|
| T-01 Imam Abu Hanifah | Biru | #1D4ED8 | `lightbulb` |
| T-02 Imam Malik | Hijau | #15803D | `book-marked` |
| T-03 Imam as-Syafie | Ungu | #7E22CE | `compass` |
| T-04 Imam Ahmad bin Hanbal | Merah | #B91C1C | `shield` |
| T-05 Solehuddin al-Ayubi | Jingga | #C2410C | `castle` |
| T-06 Hassan al-Banna | Sian | #0E7490 | `megaphone` |
| T-07 Ahmad Ibrahim | Batu | #475569 | `scale` |

Ikon tokoh ialah cadangan dan boleh ditukar. Rasional (pautan ingatan): lampu untuk akal dan istihsan, buku untuk al-Muwatta', kompas untuk pengembaraan menuntut ilmu, perisai untuk mempertahankan akidah, istana untuk kepimpinan, pembesar suara untuk dakwah, neraca untuk undang-undang.

Kontras teks pada latar sekurang-kurangnya 4.5:1. Semua kombinasi di atas dipilih untuk ini, dan perlu disahkan dengan alat kontras semasa Fasa 6. Jangan guna warna sahaja untuk menandakan betul atau salah: sentiasa tambah ikon dan teks ("Betul", "Salah").

## 4. Typography

- Font: system font stack, tiada font luar (laju dan tiada permintaan ke pihak ketiga):
  `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
- Saiz (mobile): H1 28px / 700, H2 22px / 700, H3 18px / 600, body 16px / 400, caption 13px / 400.
- Saiz projektor (S-16): soalan 40px, pilihan 28px, nama pasukan dan skor 32px.
- Tinggi baris 1.5 untuk body. Teks Arab (jika ada kemudian) guna font sistem Arab dengan saiz 1.25 kali.

## 5. Spacing & Layout

- Skala jarak: 4, 8, 16, 24, 32px.
- Lebar kandungan maksimum 720px (pelajar), 1100px (guru), papan projektor penuh skrin.
- Breakpoint: mobile sehingga 480px, tablet 481 hingga 1024px, desktop di atas 1024px.
- Reka mobile dahulu. Navigasi pelajar ialah bar bawah (5 item). Navigasi guru ialah bar atas atau sisi pada desktop.
- Sasaran sentuhan minimum 44x44px.

## 6. UI Components

- Butang: primary (teal, teks putih), secondary (garis teal, latar putih), danger (merah, untuk padam), disabled (kelabu #E7E5E4, teks #78716C). Sudut membulat 12px. Keadaan fokus: garis luar 3px teal gelap.
- Input dan borang: label di atas input, ralat di bawah input dengan teks merah dan ikon. Input kata laluan ada butang tunjuk dan sorok.
- Kad tokoh: latar putih, jalur warna tokoh di atas, ikon 48px, nama dan pelajaran (T4 atau T5).
- Kad fakta (Padan Fakta): satu fakta per kad, sudut 12px, boleh dipilih dan dipadankan.
- Pilihan jawapan: butang lebar penuh, selepas jawab tunjuk betul (hijau, ikon tanda) atau salah (merah, ikon silang) dan tunjuk jawapan yang betul.
- Bar kemajuan sesi: bar nipis di atas skrin permainan dengan kiraan soalan (contoh 4 / 10).
- Jadual (laporan): header melekat, baris berselang-seli, carian dan susunan mengikut lajur, pagination 25 baris.
- Modal: untuk padam, reset kata laluan, pengesahan. Tutup dengan Esc dan butang Batal.
- Toast: mesej ringkas (hijau, merah) hilang selepas 4 saat.
- Badge status: Aktif, Belum diaktifkan (kebenaran belum ada), Tamat.
- Lencana: bulatan emas dengan ikon dan nama. Lencana belum diperoleh berwarna kelabu.
- Streak: ikon `flame` dengan nombor hari dalam warna emas.
- Papan pertandingan (S-16): grid 5 lajur, kotak mata besar (100 hingga 400), kotak yang telah dijawab pudar. Skor pasukan di bawah dengan warna pasukan dan nama jelas. Pemasa bulatan besar.
- Animasi: masuk lembut (150 hingga 250ms), lencana dan naik level ada animasi ringkas CSS. Matikan jika `prefers-reduced-motion`.

- Peta Jejak (S-21) [24/12/2026]: laluan berliku dalam SVG ringkas di atas latar krim, nod bulat dengan ikon dan warna tokoh, nama di bawah nod, 3 bintang emas (kosong berwarna kelabu). Nod belum diteroka: garis putus-putus. Bukan peta geografi.
- Perjalanan Tokoh (S-22): penunjuk 5 peringkat di atas (titik bersambung). Soalan teka dahulu menggunakan gaya pilihan jawapan biasa, tetapi maklum balas berlabel "Jawapan" (bukan "Betul" atau "Salah") kerana ini mod belajar. Kad fakta didedahkan dengan animasi masuk lembut.
- Rantaian Ilmu (S-23): nod tokoh bulat berwarna tokoh, nod bukan tokoh (contoh Abu Yusuf) kotak kelabu, anak panah guru ke murid. Sambungan belum dibuka: garis putus-putus kelabu dengan tanda soal. Di mobile, rajah menegak (atas ke bawah).
- Ujian Pra/Pasca (S-19): tenang dan formal. Tiada XP, tiada animasi, tiada warna betul atau salah. Bar kemajuan dan butang Seterusnya, Sebelumnya, Hantar.
- Matriks kekeliruan (S-13): grid 7x7, label tokoh dengan ikon pada baris (tokoh betul) dan lajur (tokoh dipilih). Skala warna satu hue (krim ke merah gelap) dengan nombor dalam setiap sel, supaya tidak bergantung kepada warna sahaja. Pepenjuru dikosongkan.

## 7. Ikon & Imej

- Set ikon: Lucide (lesen ISC), disalin sebagai SVG inline dalam repo (tiada CDN).
- Tiada imej gambar, tiada foto, tiada potret. Hiasan latar ialah corak geometri Islam ringkas dalam SVG (pilihan, dalam warna krim yang lebih gelap sedikit) dan tidak menjejaskan kebolehbacaan.
- Imej dan ikon dilabel dengan `aria-label` atau `alt` yang bermakna (contoh "Ikon kompas, Imam as-Syafie").

## 8. Rujukan

Tiada rujukan visual diberi. Palette di atas ialah cadangan sesuai sektor sekolah dan nuansa pendidikan Islam yang tenang. Pemilik boleh beri logo MRSM atau warna sekolah dan DBD akan dikemas kini.

## 9. Kemas kini 1.2: Gaya Dunia Jejak (24/12/2026)

- **Dunia:** 3D dengan bentuk licin dan lembut (bukan low-poly bersegi), warna cerah, langit biru, kabus jauh. Rujukan: prototaip `prototaip/dunia.html` versi tanah licin.
- **Watak pelajar:** gaya chibi anime 2D (rujukan gambar pemilik: 6 kelas dengan pandangan depan, sisi, belakang). Pakaian sopan; watak perempuan bertudung. Kelas dan senjata dilembutkan untuk konteks sekolah (tongkat, kitab, perisai, busur; tiada belati atau darah).
- **Identiti original:** tiada logo, nama atau watak dari game lain. Gambar rujukan pemilik yang mengandungi logo Ragnarok hanya dijadikan rujukan gaya; logo tidak digunakan.
- **Tokoh:** tetap tiada visual manusia. Kawasan tokoh = bangunan, kubah berwarna tokoh, ikon simbol. NPC ialah penjaga bertudung atau berhud tanpa wajah, bukan tokoh.
- **Bayang Keliru:** bentuk abstrak berasap ungu kelabu, tidak menakutkan.
- **HUD:** guna token warna dan komponen sedia ada (kad putih separa telus, butang teal), sasaran sentuh 44px.
