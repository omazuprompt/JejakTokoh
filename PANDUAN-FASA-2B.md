# Panduan Fasa 2B: Peta Kekeliruan dan Ujian Pra/Pasca

Fasa ini memasang dua bahagian yang mesti wujud **sebelum** pelajar sebenar mula bermain:

1. **Rekod kekeliruan (F-14).** Bila pelajar jawab salah dalam Siapa Aku? atau Padan Fakta, sistem rekod tokoh yang mereka pilih. Laporan untuk guru dibina dalam Fasa 5, tapi datanya mula dikumpul dari sekarang.
2. **Ujian Pra dan Pasca (F-15).**
   - Guru buka dan tutup ujian di skrin baru **Ujian** (S-20).
   - Pelajar jawab sekali sahaja (S-19) dan tak nampak jawapan betul.
   - Markah dikira di server.
   - Semasa ujian dibuka, pelajar yang belum jawab tak boleh buka Kad Tokoh atau Main.

Anggaran masa: 40 hingga 60 minit. Masa ni termasuk menyemak 35 soalan ujian.

---

## Apa yang sudah diuji oleh Claude

**Ujian browser (saiz telefon 375px):** 63 daripada 63 semakan lulus dalam Supabase tiruan. Yang diuji:

**Peta Kekeliruan**
- Jawapan salah merekod tokoh yang dipilih.
- Kekeliruan yang berulang menambah kiraan.
- Jawapan betul, pilihan tak sah dan pilihan tokoh sendiri diabaikan.
- Pelajar lain tak nampak data kekeliruan pelajar tu. Guru kelas nampak.

**Ujian: kawalan server**
- Pelajar dan guru **tak boleh** baca kunci jawapan.
- Jawapan ditolak dalam keadaan berikut:
  - ujian ditutup
  - set soalan tingkatan lain
  - soalan berulang
  - soalan tak lengkap
  - jawab kali kedua
- Medan `betul: true` palsu dari browser diabaikan. Server kira sendiri.
- Guru tak boleh buka ujian kelas lain. Pelajar tak boleh buka ujian langsung.

**Ujian: aliran pelajar**
- Laman Utama papar "Jawab Ujian Pra dahulu", dan Kad Tokoh serta Main disekat.
- Kalau halaman dimuat semula di tengah ujian, jawapan tak hilang.
- Halaman semak senaraikan soalan yang belum dijawab.
- Skor yang dipapar sama dengan skor dalam server.

**Ujian: aliran guru**
- Skrin Ujian tunjuk kelas sendiri sahaja, dengan bilangan pelajar yang dah jawab.
- Butang Buka dan Tutup berfungsi, dan setiap tindakan direkod dalam log audit.

**Lain-lain**
- Pemasangan SQL dari kosong lulus, dan fail SQL selamat dijalankan semula.
- Ujian unit penjana soalan: 8/8 lulus.

Yang **belum** diuji: Supabase sebenar awak dan telefon sebenar.

---

## Langkah 1: Jalankan SQL Fasa 2B

1. Buka Supabase, kemudian **SQL Editor**, kemudian **New query**.
2. Buka fail `supabase/fasa2b.sql` dalam GitHub. Salin semua isinya dan tampal dalam SQL Editor.
3. Tekan **Run**.

**Tanda siap:** di bawah, keluar jadual 5 baris. Semua `rls_aktif` bertanda `true`. Untuk `ujian_kunci`, `pelajar_guru_boleh_baca` mesti `false`, dan `service_role_boleh_baca` mesti `true`.

## Langkah 2: Masukkan kunci jawapan ujian

Kunci jawapan **tak disimpan dalam GitHub**, sebab repo tu awam. Saya hantar fail `ujian-kunci.sql` terus dalam chat ni.

1. Buka fail `ujian-kunci.sql` yang saya hantar. Salin semua isinya.
2. Tampal dalam SQL Editor (query baru), kemudian tekan **Run**.

**Tanda siap:** keluar 2 baris, `t4 = 20` dan `t5 = 15`.

Jangan kongsi fail ni dengan sesiapa, dan jangan muat naik ke GitHub.

## Langkah 3: Uji aliran ujian

**3a. Guru buka ujian**
1. Log masuk sebagai `guru.ujian`. Menu atas sekarang ada **Ujian**.
2. Tekan **Ujian**. Kelas ujian awak akan dipapar, dengan Ujian Pra dan Ujian Pasca.
3. Di baris Ujian Pra, tekan **Buka**, kemudian **Buka** sekali lagi untuk sahkan.

**Tanda siap:** status Ujian Pra bertukar jadi **Dibuka**.

**3b. Pelajar jawab**
1. Dalam browser lain atau tab inkognito, log masuk sebagai `ujian.p01`.
2. Laman Utama papar kotak **Jawab Ujian Pra dahulu**, dan butang Main hilang.
3. Tekan **Kad Tokoh** di bar bawah. Awak sepatutnya dihantar balik ke Laman Utama.
4. Tekan **Mula Ujian Pra**, kemudian **Mula ujian**. Jawab beberapa soalan.
5. Muat semula halaman di tengah ujian. Jawapan sepatutnya masih ada.
6. Tekan **Seterusnya** sampai ke **Semak dan hantar**, kemudian **Hantar jawapan**, kemudian **Hantar**.

**Tanda siap:** skor dipapar, contohnya `8 / 20`. Bila tekan Laman Utama, butang Main kembali.

**3c. Guru semak**
1. Kembali ke tab guru dan muat semula skrin Ujian.
2. Ujian Pra sekarang tunjuk **Sudah jawab: 1 / ...**.
3. Tekan **Tutup**, kemudian **Tutup** sekali lagi.

**3d. Pelajar tanpa kebenaran tak terjejas**
- Log masuk sebagai `ujian.p10`. Masih keluar mesej "Akaun belum diaktifkan", dan tiada kotak ujian.

## Langkah 4: Uji rekod kekeliruan

1. Log masuk sebagai `ujian.p01`. Main **Padan Fakta**, dan **sengaja salah** untuk 2 fakta.
2. Dalam SQL Editor, jalankan:

```sql
select p.username, k.fakta_id, k.tokoh_dipilih, k.kiraan
from kekeliruan k join profiles p on p.id = k.user_id
order by k.updated_at desc;
```

**Tanda siap:** ada 2 baris untuk `ujian.p01`. Contohnya `T-03.karya | T-02 | 1` bermaksud karya Imam as-Syafie dijawab Imam Malik.

## Langkah 5: Bersihkan data ujian (WAJIB)

Keputusan ujian dari Langkah 3 mesti dibuang. Kalau tak, Ujian Pra sebenar nanti akan menolak `ujian.p01` sebab dia "sudah jawab". Kunci jawapan pun tak boleh dikemas kini selagi ada keputusan dalam sistem.

```sql
delete from public.ujian_keputusan;
delete from public.ujian_kelas;
delete from public.kekeliruan;
select 'Data ujian dibersihkan' as status;
```

## Langkah 6: Semak set soalan ujian (penting)

Saya hantar juga fail **`semakan-ujian.md`**. Fail ni senaraikan 35 soalan bersama jawapannya. **Jangan kongsi dengan pelajar.**

Setiap soalan dijana dari fakta modul. Tapi sebagai guru, awak perlu semak tiga perkara:
1. Fakta dalam soalan betul ikut buku teks.
2. Pilihan yang salah memang salah. Contohnya, kalau ada pilihan yang sebenarnya juga benar untuk tokoh tu, soalan tu kena ditukar.
3. Ayat soalan jelas untuk pelajar.

Beritahu saya nombor soalan yang perlu ditukar, contohnya "U4-06 tukar". Saya akan jana semula soalan tu. Bila awak luluskan, set ni akan **dibekukan**, dan tak boleh diubah lagi selepas Ujian Pra pertama.

---

## Masalah biasa

| Masalah | Cara selesai |
|---|---|
| Skrin pelajar papar "Ujian belum disediakan" | Langkah 2 belum dijalankan, atau kunci gagal dimasukkan. Jalankan semula `ujian-kunci.sql`. |
| `ujian-kunci.sql` gagal dengan "Sudah ada keputusan ujian" | Jalankan Langkah 5 dahulu, kemudian ulang Langkah 2. |
| Pelajar masih boleh buka Main selepas guru buka ujian | Status disimpan sementara 60 saat. Pelajar tekan Laman Utama atau muat semula. |
| Guru tak nampak kelas di skrin Ujian | Kelas belum ditugaskan kepada guru tu. Tugaskan di Urus Guru & Kelas (admin). |
| Pelajar tekan Hantar tapi keluar "Sambungan terputus" | Jawapan masih disimpan dalam telefon. Tekan **Cuba hantar lagi** bila sambungan pulih. |
