# Panduan Fasa 2: Kad Tokoh dan Game Individu

Fasa ini membuka bahagian pelajar yang sebenar: Kad Tokoh, skrin Pilih Permainan, dua game (**Siapa Aku?** dan **Padan Fakta**), simpan XP ke server, Laman Utama dengan XP, level dan streak, dan skrin Keputusan.

**Tiada SQL baharu dan tiada Edge Function baharu.** RPC `simpan_sesi` sudah dipasang dalam Fasa 1. Awak cuma perlu tunggu laman dikemas kini, kemudian uji.

Anggaran masa: 30 hingga 40 minit, termasuk ujian di telefon.

---

## Apa yang sudah diuji oleh Claude

**Ujian penjana soalan:** 8 ujian automatik lulus (`node --test`), termasuk:
- Tiada pilihan salah yang sebenarnya jawapan betul.
- Nilai yang dikongsi dua tokoh (contoh "Abu Abdullah", "Qias", "Ijmak", "Al-Musnad") tidak pernah dijadikan soalan "siapakah tokoh ini".
- Nama penuh, tarikh lahir dan tarikh wafat hanya ditanya ke arah "apakah ... tokoh X".
- Nilai yang menyebut nama tokoh (contoh kuniyah "Abu Hanifah", guru "Imam Malik bin Anas") tidak dijadikan soalan teka tokoh, sebab ia mendedahkan jawapan atau mengelirukan.

**Ujian browser (saiz telefon 375px):** 90 daripada 90 semakan lulus dalam Supabase tiruan, termasuk:
- Kad Tokoh: 7 kad, tapis T4/T5, ikon berwarna, semua fakta ikut kategori.
- Siapa Aku? dan Padan Fakta dimain sampai habis. XP, level, streak dan lencana betul ikut BSD.
- Sesi terlalu pantas ditolak server dengan mesej yang jelas.
- Rangkaian terputus: keputusan disimpan sementara, butang **Cuba Lagi** berjaya hantar. Kalau gagal kali kedua, keputusan dibuang (satu cubaan semula sahaja, ikut AFD).
- Pelajar tanpa kebenaran: skrin Main disekat, dan panggilan terus ke server ditolak.
- Guru boleh buka Kad Tokoh, tapi tiada butang main.
- Tiada skrol mendatar di semua skrin pelajar.

Yang **belum** diuji: Supabase sebenar awak dan telefon sebenar. Itu Langkah 2 dan 3.

---

## Langkah 1: Pastikan laman sudah dikemas kini

1. Buka laman Jejak Tokoh awak.
2. Tekan **Ctrl+Shift+R** (atau tutup dan buka semula tab di telefon).
3. Log masuk sebagai `ujian.p01` (pelajar yang ada kebenaran dari Fasa 1).

**Tanda siap:** bar bawah ada **Kad Tokoh** dan **Main** yang boleh ditekan (bukan "sedang dibina"). Laman Utama tunjuk kotak XP, Level, streak dan butang **Main** yang besar.

Kalau masih nampak versi lama, tunggu 2 hingga 3 minit (GitHub Pages ambil masa) dan cuba lagi.

---

## Langkah 2: Ujian di komputer (sebagai `ujian.p01`)

### 2a. Kad Tokoh
1. Tekan **Kad Tokoh**. Pastikan ada 7 kad, setiap satu dengan ikon berwarna (lampu, buku, kompas, perisai, istana, pembesar suara, neraca).
2. Tekan **Tingkatan 5**: tinggal 3 kad.
3. Buka **Imam as-Syafie**. Semak fakta dengan buku teks secara rawak (contoh: karya Al-Risalah, Al-Umm, Al-Musnad).
4. Tekan **Uji tokoh ini**.

**Tanda siap:** sampai ke skrin Main dengan **T4** sudah dipilih.

### 2b. Siapa Aku?
1. Pilih **T4**, tekan **Siapa Aku?**.
2. Baca petunjuk 1. Cuba tekan **Petunjuk seterusnya** sekali dua untuk lihat mata turun (40, 30, 20, 10).
3. Main 10 pusingan. Salahkan satu dengan sengaja.
4. Ambil masa sekurang-kurangnya 20 saat untuk satu sesi penuh (main biasa memang lebih lama).

**Tanda siap:** skrin **Sesi selesai** tunjuk skor (contoh 9 / 10), **+XP**, level, streak, dan pop-up **Lencana baharu** (Langkah Pertama, dan Empat Imam jika 80% ke atas). Bahagian **Semak semula** senaraikan fakta yang salah.

### 2c. Padan Fakta
1. Tekan **Pilih permainan lain**, pilih **T5**, tekan **Padan Fakta**.
2. Fakta pertama sudah ditanda. Tekan tokoh yang betul di bawah. Ulang untuk 6 fakta.

**Tanda siap:** setiap fakta bertukar hijau dengan tanda "Betul" atau merah dengan "Salah. Jawapan: ...". Skrin keputusan tunjuk XP.

### 2d. Semak data di Supabase
1. Supabase > **Table Editor** > `sesi_main`. Ada baris baharu untuk setiap sesi tadi.
2. Buka `statistik_pelajar`. Baris `ujian.p01` (cari ikut `user_id`) ada `jumlah_xp` yang sama dengan Laman Utama.

**Tanda siap:** XP di Laman Utama sama dengan `jumlah_xp` dalam table.

### 2e. Pelajar tanpa kebenaran
1. Tetingkap Incognito, log masuk sebagai `ujian.p10`.
2. Tekan **Main** di bar bawah.

**Tanda siap:** keluar kotak **Akaun belum diaktifkan**. Tiada game boleh dimain. (Kad Tokoh tetap boleh dibaca, lihat nota di bawah.)

### 2f. Guru
1. Log masuk sebagai `guru.ujian`.

**Tanda siap:** menu atas ada **Kad Tokoh**. Boleh buka butiran tokoh, tetapi tiada butang **Uji tokoh ini**.

---

## Langkah 3: Ujian di telefon sebenar (IPD 2.7)

Guna telefon sendiri (dan kalau boleh, satu telefon Android yang lebih lama).

1. Log masuk sebagai `ujian.p02`. Tukar kata laluan jika diminta.
2. Main **satu sesi penuh Siapa Aku?** dan **satu sesi penuh Padan Fakta** (skop **Semua**, supaya 7 tokoh keluar dalam palet).
3. Semasa main, semak:
   - Tiada skrin yang boleh ditolak ke kiri atau kanan (skrol mendatar).
   - Semua butang senang ditekan dengan ibu jari.
   - Dalam Padan Fakta, palet tokoh di bawah tidak menutup fakta terakhir. Skrol ke bawah untuk pastikan.
   - Teks petunjuk yang panjang (contoh keperibadian) dipapar penuh, tidak terpotong.

**Tanda siap:** kedua-dua sesi selesai dan sampai ke skrin keputusan tanpa masalah.

Kalau ada skrin yang nampak pelik, ambil tangkapan skrin dan hantar pada saya, beserta jenis telefon.

---

## Nota dan keputusan yang saya buat (boleh ditukar)

1. **Kad Tokoh boleh dibaca oleh pelajar yang belum ada kebenaran.** Ia kandungan statik dan tiada data direkod. Yang disekat ialah main game dan simpan markah. Kalau awak nak sekat Kad Tokoh juga, beritahu saya.
2. **Siapa Aku?: satu tekaan sahaja setiap pusingan.** Kalau salah, pusingan itu dikira salah dan semua petunjuk dibuka sebagai pembelajaran. Mata 40/30/20/10 hanya untuk paparan, XP tetap ikut bilangan betul (BSD 7.1).
3. **Padan Fakta: satu cubaan untuk setiap fakta.** Kalau salah, jawapan betul terus ditunjuk.
4. **Ulang Kaji Pintar dan Garis Masa** dipapar sebagai "akan dibuka". Kedua-duanya dalam Fasa 4.
5. **Papan Markah** (bar bawah) masih "sedang dibina". Ia dalam Fasa 4.
6. **Had XP harian 600** dikira oleh server. Dengan 110 XP untuk sesi yang baik, pelajar sampai ke had selepas lebih kurang 5 sesi sehari. Skrin keputusan beritahu bila had dicapai.

---

## Jika ada masalah

| Simptom | Punca paling mungkin | Apa nak buat |
|---------|----------------------|--------------|
| Keputusan: "Sesi ini terlalu pantas" | Sesi kurang daripada 2 saat setiap soalan | Normal. Main dengan kadar biasa |
| Keputusan: "Sambungan terputus. Cuba lagi." | Internet terputus semasa simpan | Tekan **Cuba Lagi** bila internet pulih |
| Keputusan: "Akaun belum diaktifkan" | Kebenaran penjaga belum ditanda | Tanda di Urus Pelajar |
| Kad Tokoh kosong atau ralat | `data/tokoh.json` gagal dimuat | Ctrl+Shift+R. Jika masih, hantar tangkapan skrin |
| Ikon tokoh tidak keluar (kotak kosong) | Browser sangat lama | Beritahu saya jenis telefon dan browser |
