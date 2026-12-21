# Panduan Fasa 0: Setup Jejak Tokoh

Panduan ini untuk orang yang tiada asas coding. Ikut ikut urutan. Setiap langkah ada "Tanda siap" supaya awak tahu dah betul sebelum ke langkah seterusnya.

Anggaran masa: 45 hingga 60 minit.

Nota: Supabase dan GitHub selalu ubah susun atur skrin. Kalau nama butang lain sedikit daripada panduan ini, cari perkataan yang paling hampir. Kalau tersangkut, ambil tangkapan skrin dan tunjuk kepada Claude.

---

## Apa yang sudah disediakan (oleh Claude)

| Fail / folder | Apa dia |
|---------------|---------|
| `supabase/schema.sql` | Struktur database + kunci keselamatan (RLS). Awak cuma salin dan tampal. |
| `supabase/admin-pertama.sql` | Jadikan akaun awak sebagai admin. |
| `supabase/ujian/seed-ujian.sql` | Data palsu untuk 2 pelajar ujian (A dan B). |
| `supabase/ujian/buang-ujian.sql` | Padam data ujian sebelum lancar. |
| `data/tokoh.json` | Fakta 7 tokoh (daripada BSD Lampiran A). |
| `scripts/semak-tokoh.mjs` | Skrip yang menyemak `tokoh.json` tiada salah format. |
| `assets/icons/` | 37 ikon Lucide (SVG, lesen ISC). |
| `ujian/rls.html` | Halaman ujian keselamatan yang awak buka di browser. |
| `config.js` | Tempat letak alamat Supabase (awak isi di Langkah 5). |

Skema dan polisi keselamatan dah diuji dalam Postgres tempatan yang ditiru macam Supabase: pelajar A tak nampak data B, rakan sekelas pun tak nampak, guru kelas lain tak nampak, orang tanpa log masuk ditolak, dan cubaan tulis terus (tambah XP, tukar role) ditolak. Ujian sebenar di Supabase awak buat di Langkah 7.

---

## Langkah 1: Daftar Supabase dan cipta projek

1. Pergi ke **supabase.com**, tekan **Start your project**, daftar (boleh guna akaun GitHub).
2. Tekan **New project**.
   - Name: `jejak-tokoh`
   - Database Password: tekan **Generate a password**, kemudian **salin dan simpan** di tempat selamat (contoh: password manager). Awak jarang perlukan, tapi jangan hilang.
   - Region: **Southeast Asia (Singapore)**
   - Plan: Free
3. Tekan **Create new project**. Tunggu 1 hingga 2 minit.

**Tanda siap:** awak nampak dashboard projek dengan menu di sebelah kiri (Table Editor, SQL Editor, Authentication, dan lain-lain).

---

## Langkah 2: Tetapan log masuk (Authentication)

Pergi ke **Authentication** (menu kiri), kemudian cari bahagian tetapan (biasanya **Sign In / Providers**, atau **Settings**).

| Tetapan | Tukar kepada | Kenapa |
|---------|--------------|--------|
| Allow new users to sign up | **OFF** | Hanya admin/guru boleh cipta akaun |
| Email provider > Confirm email | **OFF** | Tiada email sebenar dihantar |
| Minimum password length | **8** | Syarat TRD |
| JWT expiry (kadang-kadang di Project Settings > JWT) | **3600** | Sesi tamat 1 jam |

Kemudian buka **Rate Limits** (dalam Authentication). Ambil tangkapan skrin dan simpan. Kita perlukan nombor ini untuk Fasa 6 (ujian 40 pelajar log masuk serentak).

Tekan **Save** di setiap bahagian yang awak ubah.

**Tanda siap:** sign up OFF, confirm email OFF.

---

## Langkah 3: Jalankan skema database

1. Di GitHub, buka fail `supabase/schema.sql` dalam repo ini. Tekan butang **Copy raw file** (ikon dua kotak di atas kanan fail).
2. Di Supabase, buka **SQL Editor** > **New query**.
3. Tampal (Ctrl+V), tekan **Run** (atau Ctrl+Enter).
4. Kalau keluar amaran "destructive operation" atau "RLS", tekan **Run this query** untuk teruskan. Skrip ini tidak memadam data.

**Tanda siap:** di bawah, keluar jadual 8 baris (kelas, kemajuan_fakta, lencana_pelajar, log_audit, profiles, sesi_kumpulan, sesi_main, statistik_pelajar). Lajur `rls_aktif` semua **true**, lajur `anon_boleh_baca` semua **false**.

Kalau ada satu pun yang lain, berhenti dan tunjuk tangkapan skrin kepada Claude.

---

## Langkah 4: Cipta akaun admin (akaun awak)

**4a. Cipta user**
1. **Authentication** > **Users** > **Add user** > **Create new user**.
2. Email: `admin.NAMA@pelajar.jejaktokoh.invalid`. Tukar `NAMA` kepada nama awak, huruf kecil, tiada ruang. Contoh: `admin.omar@pelajar.jejaktokoh.invalid`.
3. Password: kata laluan kuat (sekurang-kurangnya 12 aksara). Simpan.
4. Tandakan **Auto Confirm User**. Tekan **Create user**.

Kalau Supabase tolak email `.invalid` (keluar ralat "invalid email"), guna `admin.NAMA@example.org` dan beritahu Claude. Kita akan tukar domain di seluruh projek pada Fasa 1.

**4b. Jadikan dia admin**
1. Buka `supabase/admin-pertama.sql` di GitHub, salin.
2. SQL Editor > New query > tampal.
3. Ubah 3 baris di atas sahaja (yang dalam tanda petik `'...'`):
   - `'admin.nama'` jadi username awak, contoh `'admin.omar'`
   - `'Nama Penuh Admin'` jadi nama penuh awak
   - `'Admin'` jadi nama pendek (maksimum 20 huruf)
4. Run.

**Tanda siap:** keluar satu baris dengan username awak, role `admin`, aktif `true`.

---

## Langkah 5: Sambungkan laman web dengan Supabase (`config.js`)

1. Di Supabase: **Project Settings** (ikon gear) > **API** atau **API Keys**.
2. Salin dua benda:
   - **Project URL** (contoh `https://abcdxyz.supabase.co`)
   - Kunci **anon public** (atau **publishable**, bermula `eyJ...` atau `sb_publishable_...`)
3. **JANGAN** salin kunci `service_role` atau `secret`. Kunci itu macam kunci master. Kalau tersalin ke GitHub, beritahu Claude segera untuk tukar kunci.
4. Hantar dua nilai itu kepada Claude dalam chat. Claude akan kemas kini `config.js` untuk awak. (Kedua-duanya memang awam dan selamat dikongsi; keselamatan datang daripada RLS.)

**Tanda siap:** Claude sahkan `config.js` dah dikemas kini.

---

## Langkah 6: Hidupkan GitHub Pages

Repo `JejakTokoh` awak sekarang **private**. GitHub Pages pelan percuma hanya untuk repo **public**. TRD memang rancang repo public sebab tiada rahsia dalam kod (data pelajar semua dalam Supabase, bukan dalam repo).

1. GitHub > repo **JejakTokoh** > **Settings** > **General** > turun ke bawah, **Danger Zone** > **Change visibility** > **Public**. (Keputusan ini awak punya. Kalau tak selesa, beritahu Claude dan kita cari cara lain.)
2. **Settings** > **Pages**.
   - Source: **Deploy from a branch**
   - Branch: pilih `claude/dazzling-pascal-pepurd` (kod Fasa 0 ada di sini buat masa ini), folder `/ (root)`. Selepas digabung ke `main` nanti, tukar ke `main`.
   - Save.
3. Tunggu 2 hingga 5 minit. Muat semula halaman Pages. Akan keluar alamat seperti `https://omazuprompt.github.io/JejakTokoh/`.

**Tanda siap:** buka alamat itu, nampak tajuk "Jejak Tokoh" dan ayat "Sistem sedang dibina".

---

## Langkah 7: Ujian keselamatan (RLS) dengan dua akaun

**7a. Cipta dua akaun ujian**
Authentication > Users > Add user, dua kali (Auto Confirm User ditanda):
- `ujian.a@pelajar.jejaktokoh.invalid`
- `ujian.b@pelajar.jejaktokoh.invalid`

Kata laluan: reka sendiri (minimum 8 aksara) dan catat. Jangan tulis kata laluan ini dalam mana-mana fail repo sebab repo akan jadi public.

**7b. Masukkan data ujian**
SQL Editor > New query > tampal isi `supabase/ujian/seed-ujian.sql` > Run.
Tanda siap: keluar 3 baris (admin, ujian.a, ujian.b).

**7c. Buka halaman ujian**
Pergi ke `https://omazuprompt.github.io/JejakTokoh/ujian/rls.html`

1. Tekan **Uji tanpa log masuk**. Semua mesti **LULUS**.
2. Log masuk `ujian.a` dengan kata laluannya. Semua mesti **LULUS**. Perhatikan `sesi_main: 1 baris milik sendiri, 0 baris milik orang lain`.
3. Log masuk `ujian.b`. Semua **LULUS**.
4. Log masuk dengan username admin awak (contoh `admin.omar`). Mesti nampak 3 profil dan 2 sesi_main.

**Tanda siap Fasa 0:** keempat-empat ujian keluar "Semua ... ujian lulus". Ambil tangkapan skrin setiap satu.

Kalau ada **GAGAL** merah, jangan teruskan. Hantar tangkapan skrin kepada Claude.

Data ujian dibiarkan dulu (berguna untuk Fasa 1 hingga 5). Kita buang dengan `buang-ujian.sql` sebelum lancar (Fasa 6).

---

## Langkah 8: Beritahu Claude

Hantar dalam chat:
1. Project URL dan anon key (Langkah 5), jika belum.
2. Email `.invalid` diterima atau tidak (Langkah 4a).
3. Tangkapan skrin Rate Limits (Langkah 2).
4. Tangkapan skrin keputusan ujian (Langkah 7).

Selepas itu kita sambung Fasa 1 (log masuk sebenar, tukar kata laluan, notis privasi, import pelajar).

---

## Untuk rujukan teknikal

- Semak `tokoh.json` selepas ubah fakta: `node scripts/semak-tokoh.mjs` (perlu Node.js). Claude boleh jalankan untuk awak.
- Skema menutup akses lalai Supabase untuk table dan function baharu. Setiap RPC baharu dalam fasa seterusnya perlu `grant execute ... to authenticated` secara jelas.
- Perkara dalam BSD A.4 (ejaan Muwattak, Ibnu Qayyum, dan lain-lain) masih perlu disahkan dengan buku teks sebelum diedar kepada pelajar.
