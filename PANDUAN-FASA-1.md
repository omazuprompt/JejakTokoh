# Panduan Fasa 1: Log Masuk dan Urus Pelajar

Fasa ini memasang log masuk sebenar, tukar kata laluan wajib, notis privasi, import pelajar, tanda kebenaran penjaga, reset kata laluan dan padam akaun.

Anggaran masa: 45 hingga 60 minit. Ikut urutan. Setiap langkah ada **Tanda siap**.

---

## Apa yang sudah diuji oleh Claude

Seluruh sistem diuji dalam Supabase tiruan (Postgres + server log masuk Supabase sebenar + Edge Function), dengan browser automatik. **44 daripada 44 ujian lulus**, termasuk:

- Kata laluan salah: mesej generik. Username tidak sensitif huruf besar/kecil.
- Pelajar dan guru baharu dipaksa tukar kata laluan, tak boleh lari ke skrin lain, dan kata laluan sementara lama tak berfungsi lagi.
- Pelajar tanpa kebenaran penjaga: nampak "Akaun belum diaktifkan", dan **server menolak** bila dia cuba simpan markah terus (ujian 1.8).
- Pelajar taip URL guru: dihalakan balik. Guru taip URL admin: dihalakan balik.
- Guru hanya nampak kelas sendiri. Guru tak boleh cipta guru, tak boleh import ke kelas lain, tak boleh reset atau padam pelajar kelas lain atau admin.
- Import CSV: baris tidak sah (username salah, nombor IC, pendua, kelas tiada) ditolak semua sebelum apa-apa dicipta. Import semula tidak mencipta pendua.
- Nama mengandungi kod (`<img onerror=...>`) dipapar sebagai teks biasa. Nama bermula `=` dalam fail CSV diberi awalan `'`.
- Log audit merekod import, tanda kebenaran, reset, padam. Tiada kata laluan dalam log.

Yang **belum** diuji: Supabase sebenar awak. Itu Langkah 4.

---

## Langkah 1: Jalankan `fasa1.sql`

1. GitHub > `supabase/fasa1.sql` > butang **Copy raw file**.
2. Supabase > **SQL Editor** > **New query** > tampal > **Run**.

**Tanda siap:** keluar satu baris `Fasa 1 SQL siap: 3 RPC dipasang.`

Kemudian, dalam **New query** yang lain, jalankan `supabase/betulkan-service-role.sql` dengan cara yang sama.

**Tanda siap:** lajur `selepas` = **true**. (Ini memberi Edge Function akses ke table. Sesetengah projek Supabase tidak memberinya secara automatik.)

---

## Langkah 2: Pasang 3 Edge Function

Edge Function ialah kod kecil yang berjalan di server Supabase untuk cipta, reset dan padam akaun. Ia guna kunci rahsia Supabase yang tak pernah masuk ke browser.

Ulang langkah ini **tiga kali**, satu untuk setiap function:

| Nama function (taip tepat) | Fail di GitHub |
|----------------------------|----------------|
| `admin-import-pengguna` | `supabase/functions/admin-import-pengguna/index.ts` |
| `admin-reset-kata-laluan` | `supabase/functions/admin-reset-kata-laluan/index.ts` |
| `admin-padam-akaun` | `supabase/functions/admin-padam-akaun/index.ts` |

Untuk setiap satu:
1. Supabase, menu kiri > **Edge Functions** (ikon kotak bersudut).
2. Tekan **Deploy a new function** > pilih **Via Editor**.
3. Akan keluar editor dengan contoh kod. **Padam semua** contoh kod itu (Ctrl+A, Delete).
4. Di GitHub, buka fail `index.ts` yang berkenaan > **Copy raw file**. Tampal dalam editor Supabase.
5. Di bawah (atau atas) editor, ada kotak nama function. Tukar kepada nama dalam jadual, **tepat** termasuk sengkang.
6. Tekan **Deploy function**. Tunggu sehingga siap (10 hingga 30 saat).

**Selepas ketiga-tiga dipasang:** buka setiap function > tab **Details** (atau **Settings**) > cari tetapan **Verify JWT** / **Enforce JWT verification** > **OFF** > Save.

Kenapa OFF: projek Supabase baharu guna jenis kunci baharu yang kadang-kadang menyebabkan semakan JWT automatik itu menolak log masuk yang sah. Kod function kita sendiri menyemak setiap permintaan (sudah diuji: tanpa log masuk dapat "Tiada kebenaran", pelajar dapat "Tiada kebenaran").

**Tanda siap:** halaman Edge Functions menyenaraikan 3 function.

Tidak perlu set apa-apa secret. `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` disediakan automatik oleh Supabase.

---

## Langkah 3: Pastikan laman sudah dikemas kini

Buka `https://omazuprompt.github.io/JejakTokoh/` dan tekan Ctrl+Shift+R (muat semula penuh).

**Tanda siap:** nampak skrin **Log masuk** dengan ikon kompas, bukan lagi "Sistem sedang dibina". Jika masih lama, tunggu 2 minit dan cuba lagi.

---

## Langkah 4: Ujian di Supabase sebenar

Sediakan: satu browser biasa (untuk admin) dan satu **tetingkap Incognito** (Ctrl+Shift+N) untuk pelajar dan guru, supaya log masuk tidak bercampur.

### 4a. Admin: cipta guru ujian
1. Log masuk sebagai admin (contoh `admin.huzairin`). Patut terus ke **Dashboard**.
2. Tekan **Guru & Kelas**.
3. Bahagian **Guru**: username `guru.ujian`, nama `Guru Ujian` > **Cipta akaun guru**.
4. Keluar kotak kata laluan sementara. **Catat** (atau tekan Salin dan tampal dalam Notepad).
5. Bahagian **Kelas**: dalam baris **Kelas Ujian**, pilih guru `Guru Ujian (guru.ujian)` dalam lajur Guru.

**Tanda siap:** kelas Kelas Ujian menunjukkan Guru Ujian.

### 4b. Admin: import 10 pelajar ujian
1. Di GitHub, buka `supabase/ujian/pelajar-ujian.csv` > butang **Download raw file** (ikon anak panah ke bawah). Simpan.
2. Di laman, **Urus Pelajar** > pilih kelas **Kelas Ujian**.
3. Bahagian **Import pelajar (CSV)** > **Pilih fail CSV** > pilih fail tadi.
4. Patut keluar kotak hijau "10 baris sah" > tekan **Cipta 10 akaun**.
5. Fail `kata-laluan-sementara-....csv` akan dimuat turun automatik. Buka dalam Excel.

**Tanda siap:** senarai pelajar Kelas Ujian kini 12 orang (ujian.a, ujian.b dari Fasa 0 + 10 baharu). Fail kata laluan ada 10 baris.

Ujian tambahan (pilihan): muat naik fail yang sama sekali lagi. Patut keluar "10 username sudah wujud", tiada akaun berganda.

### 4c. Tanda kebenaran
1. Tandakan kotak di depan `ujian.p01` hingga `ujian.p05`.
2. Tekan **Tanda kebenaran (dipilih)** > sahkan.

**Tanda siap:** p01 hingga p05 bertanda **Aktif** (hijau). p06 hingga p10 masih **Belum diaktifkan**.

### 4d. Pelajar dengan kebenaran (Incognito)
1. Buka laman dalam Incognito. Log masuk `ujian.p01` dengan kata laluan dari fail Excel.
2. Patut dipaksa ke **Tukar kata laluan**. Masukkan kata laluan baharu (minimum 8 aksara), dua kali.
3. Patut masuk ke **Utama** dengan "Assalamualaikum, Pelajar" dan kotak XP / Level / hari.
4. Cuba taip di bar alamat: `https://omazuprompt.github.io/JejakTokoh/#/guru/pelajar`. Patut dihalakan balik ke Utama.
5. Tekan **Profil** > **Log keluar**.

### 4e. Pelajar tanpa kebenaran (Incognito)
1. Log masuk `ujian.p10`, tukar kata laluan.
2. Patut nampak kotak **Akaun belum diaktifkan. Sila jumpa guru.**
3. Log keluar.

### 4f. Ujian keselamatan server (ujian 1.8)
1. Dalam Incognito, buka `https://omazuprompt.github.io/JejakTokoh/ujian/rls.html`.
2. Log masuk `ujian.p10` (kata laluan baharu tadi). Mesti **Semua ... ujian lulus**, dan ada baris `Tanpa kebenaran penjaga, panggil simpan_sesi terus: ditolak server`.
3. Log masuk `ujian.p01`. Mesti semua lulus.

### 4g. Guru
1. Incognito, laman utama, log masuk `guru.ujian` dengan kata laluan dari 4a. Tukar kata laluan.
2. Patut masuk **Dashboard** dan nampak **Kelas Ujian** sahaja. Tiada menu Guru & Kelas.
3. **Urus Pelajar**: pilih `ujian.p09` > **Reset kata laluan** > sahkan. Keluar kata laluan sementara baharu.
4. Pilih `ujian.p08` > **Padam** > sahkan. Senarai tinggal 11.
5. Buka `ujian/rls.html`, log masuk `guru.ujian`. Mesti semua lulus.

### 4h. Notis privasi
Log keluar, di skrin log masuk tekan **Notis Privasi**. Patut boleh dibaca tanpa log masuk.

**Tanda siap Fasa 1:** semua 4a hingga 4h seperti yang dinyatakan. Ambil tangkapan skrin untuk mana-mana yang **lain** daripada jangkaan, terutama apa-apa yang merah.

---

## Jika ada masalah

| Masalah | Kemungkinan | Cuba |
|---------|-------------|------|
| "Ralat pelayan. Cuba lagi sebentar." semasa cipta guru atau import | Function belum dipasang, atau nama salah ejaan | Semak nama di Edge Functions sama tepat dengan jadual Langkah 2 |
| "Sambungan terputus" semasa cipta akaun | Verify JWT masih ON, atau nama function salah | Ulang bahagian OFF dalam Langkah 2 |
| "Tiada kebenaran." untuk admin | Edge Function tiada akses ke table (Logs: `permission denied for table profiles`), atau baris admin hilang | Jalankan `betulkan-service-role.sql`. Jika masih, jalankan semula `admin-pertama.sql` |
| Laman masih tunjuk "Sistem sedang dibina" | GitHub Pages belum kemas kini | Tunggu 2 hingga 5 minit, Ctrl+Shift+R |

Untuk melihat ralat sebenar function: Supabase > Edge Functions > pilih function > tab **Logs**. Ambil tangkapan skrin dan hantar kepada Claude.

---

## Nota untuk penggunaan sebenar

- Fail kata laluan sementara: simpan di tempat selamat, edar kepada pelajar secara peribadi (contoh slip kertas), kemudian **padam fail itu**.
- Tanda kebenaran hanya selepas borang penjaga diterima.
- Data ujian (Kelas Ujian, ujian.*, guru.ujian) dibuang sebelum lancar dalam Fasa 6.
