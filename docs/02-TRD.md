# TRD: Jejak Tokoh

## 1. Overview

Frontend statik (vanilla HTML/CSS/JavaScript, ES modules, tanpa build tool) di-host di GitHub Pages. Backend ialah Supabase: Auth untuk log masuk, Postgres dengan Row Level Security (RLS) untuk data, RPC (function SQL) untuk menyimpan sesi dan memberi XP, dan Edge Functions kecil untuk kerja admin yang perlukan `service_role` (cipta akaun, reset kata laluan, padam akaun). Kandungan tokoh (fakta dan soalan) ialah fail statik `tokoh.json` dalam repo kerana ia kandungan buku, bukan rahsia. Soalan dijana di browser, tetapi markah XP dikira dan dihadkan di server.

## 2. Technical Goals

- Berjalan lancar di telefon biasa dan komputer sekolah (browser moden). Mod Kumpulan boleh dibaca dari belakang kelas di projektor.
- 40 pelajar log masuk serentak dari satu rangkaian sekolah (satu IP awam). Risiko had Auth dibincang di seksyen 7 dan diuji dalam IPD.
- Kos hosting RM0 (GitHub Pages + Supabase free tier).
- Data pelajar dilindungi: tiada pelajar nampak data pelajar lain, kecuali nama paparan dan XP dalam papan markah kelas sendiri.
- Tiada fail yang perlu dibina (build). Fail boleh dibuka dan diubah terus.

## 3. Technology Stack

| Layer | Teknologi | Fungsi | Sebab dipilih |
|-------|-----------|--------|---------------|
| Frontend | Vanilla HTML/CSS/JS (ES modules), router hash (`#/...`) | Semua skrin dan game | Tiada build step, senang deploy dan serah. Hash router sesuai untuk GitHub Pages. |
| Library | `@supabase/supabase-js` v2 daripada jsDelivr (versi dipin) | Panggilan Auth dan database | Satu-satunya library luar. Pin versi tepat dan guna SRI jika sesuai. |
| Backend | Supabase Postgres + RPC (security definer) | Simpan sesi, XP, streak, lencana, laporan | RLS dan function di server, bukan di browser |
| Backend (admin) | Supabase Edge Functions (Deno) | Cipta, reset dan padam akaun | `service_role` hanya wujud di persekitaran function |
| Database | Supabase Postgres | Data pelajar, sesi, kemajuan | Perlu RLS dan query laporan, ramai pengguna serentak. Google Sheets ditolak sebab hash kata laluan lemah, tiada RLS dan had serentak Apps Script. |
| Auth | Supabase Auth (email/password dengan email dalaman palsu) | Log masuk | Hash kata laluan (bcrypt) dan JWT dikendalikan platform, bukan kod sendiri |
| Hosting | Netlify (pelan berbayar pemilik, 1000 kredit sebulan), disambung ke repo GitHub [v1.2] | Hos frontend, auto-deploy setiap push | Pemilik sudah melanggan. GitHub Pages kekal sebagai sandaran |
| Game 3D | three.js (dipin, dalam repo) + Vite (build) [v1.2] | Dunia Jejak, watak, kamera | Vite diperlukan apabila kod game besar; Netlify menjalankan build |
| PWA | Web App Manifest + service worker (vite-plugin-pwa atau tulisan sendiri) [v1.2] | Pasang di telefon dan desktop, cache aset | Cache aset statik sahaja; panggilan Supabase tidak di-cache |
| Storan fail | Tiada | - | Tiada upload. Ikon ialah SVG dalam repo. |
| Notifikasi | Tiada | - | Di luar skop |

Pendekatan username: pelajar log masuk dengan username. Frontend menukar `username` kepada email dalaman `username@pelajar.jejaktokoh.invalid` sebelum memanggil Auth. Tiada email sebenar dan tiada email dihantar. Perlu disahkan semasa Fasa 1 bahawa Supabase menerima domain ini. Jika ditolak, guna `@example.org`.

## 4. Seni Bina

```mermaid
flowchart LR
  B[Browser pelajar/guru] -->|HTTPS| GP[GitHub Pages: HTML, JS, CSS, tokoh.json, ikon]
  B -->|supabase-js anon key + JWT| API[Supabase API]
  API --> AUTH[Supabase Auth]
  API --> DB[(Postgres + RLS)]
  API --> RPC[RPC: simpan_sesi, papan_markah, laporan_kelas, ...]
  B -->|JWT guru/admin| EF[Edge Functions admin-*]
  EF -->|service_role dalam secret function| AUTH
  EF --> DB
```

Aliran utama pelajar: login, pilih permainan, soalan dijana dari `tokoh.json` dalam browser, sesi selesai, browser hantar ringkasan ke RPC `simpan_sesi`, server semak, kira XP, hadkan, simpan, kemas kini streak dan lencana, kemudian pulangkan keputusan.

## 5. Authentication & Authorization

- Akaun dicipta oleh admin atau guru sahaja (Edge Function). Pendaftaran sendiri dimatikan di Supabase (Allow new users to sign up = off). Pengesahan email dimatikan sebab tiada email sebenar.
- Kata laluan sementara dijana rawak (sekurang-kurangnya 10 aksara) dan dipaparkan sekali dalam fail yang dimuat turun oleh guru. Pada log masuk pertama pengguna wajib tukar kata laluan (minimum 8 aksara).
- Role disimpan dalam table `profiles`, bukan `user_metadata` (yang boleh diubah pengguna sendiri). Semua semakan role berlaku dalam RLS, RPC dan Edge Function.
- Tempoh sesi: JWT 3600 saat dengan refresh token rotation. Logout memanggil `signOut()`.
- Reset kata laluan: guru atau admin sahaja (Edge Function). Tiada "lupa kata laluan" melalui email.
- Pelajar yang `kebenaran_penjaga = false` atau `aktif = false` ditolak oleh RPC `simpan_sesi` dan dihalang daripada skrin permainan.

## 6. Keselamatan

Pemetaan kepada 7 Teknik Sekuriti (skill cybersecurity-pdpa-checklist) untuk stack Supabase:

| # | Teknik | Pelaksanaan dalam projek ini |
|---|--------|------------------------------|
| 1 | Jangan guna Publish to Web | Tidak terpakai. Tiada Google Sheets. Semua data dalam Postgres dan semua table ada RLS. |
| 2 | Hash kata laluan | Supabase Auth (bcrypt). Tiada hash buatan sendiri dan tiada kata laluan disimpan dalam table sendiri. |
| 3 | Session token + TTL + validasi setiap request | JWT Supabase tamat 1 jam, refresh token rotation. Setiap request divalidasi platform dan `auth.uid()` digunakan dalam RLS. Logout memadam sesi. |
| 4 | Role check di server | RLS + function `peranan_saya()` + semakan role dalam setiap RPC dan Edge Function. Route guard di frontend hanya untuk UX. |
| 5 | Rate limiting login | Had Auth bawaan Supabase. Tambahan: RPC `simpan_sesi` menghad sesi terlalu pantas dan XP harian (600 XP). Perlu semak had per-IP (seksyen 7). |
| 6 | Escape output dan sanitize input | Data pengguna dipapar guna `textContent`, tiada `innerHTML` dengan data pengguna. Import CSV disahkan (regex dan panjang). Eksport CSV mensanitasi sel yang bermula dengan `=`, `+`, `-`, `@` dengan awalan `'`. Meta CSP ditambah. |
| 7 | PDPA | Lihat bawah. |

Peraturan tambahan:
- Frontend hanya ada `anon` key dan URL projek. Kunci `service_role` tidak pernah masuk repo atau frontend. Ia hanya digunakan oleh Edge Function melalui environment function.
- Setiap table ada RLS aktif. Pelajar tiada dasar INSERT atau UPDATE terus. Semua tulis melalui RPC.
- Ralat daripada server dipaparkan sebagai mesej generik di skrin. Butiran hanya dalam log server.
- Ujian wajib: log masuk dengan dua akaun pelajar berbeza dan sahkan A tidak boleh baca atau ubah data B (IPD seksyen 6).
- Kehadiran halaman admin dan guru tidak dikira sebagai kawalan. Pelajar yang membuka URL guru mesti ditolak data oleh server.

Kejujuran tentang integriti markah: permainan berjalan di browser, jadi pelajar yang tahu kod boleh menghantar keputusan palsu. Kawalan yang ada: XP dikira di server (client tidak hantar nilai XP), had 20 soalan setiap sesi, kelajuan minimum, dan had XP harian. Papan markah ialah motivasi, bukan penilaian rasmi. Jangan guna XP untuk gred.

### PDPA (data pelajar bawah umur)

- Data dikumpul (minimum): username (ID pelajar), nama penuh (untuk guru kenal pasti pelajar), nama paparan (untuk papan markah), kelas, status kebenaran penjaga, keputusan sesi dan kemajuan, tokoh yang dikelirukan semasa menjawab (F-14), jawapan dan skor Ujian Pra/Pasca (F-15), dan kemajuan Mod Teroka (F-16). Tiada IC, tiada nombor telefon, tiada alamat, tiada gambar.
- Tujuan: pembelajaran, ulang kaji dan pemantauan prestasi pelajaran Pendidikan Islam, serta menilai keberkesanan BBM ini. Hasil penilaian boleh dikongsi (contoh dalam pertandingan inovasi atau laporan sekolah) dalam bentuk agregat atau tanpa nama sahaja. Tidak digunakan untuk tujuan lain. Keperluan kebenaran tambahan untuk perkongsian ini perlu disahkan dengan pengetua (PRD soalan terbuka 7).
- Akses: pelajar nampak data sendiri. Guru nampak pelajar kelas sendiri. Admin nampak semua. Papan markah hanya memaparkan nama paparan dan XP dalam kelas sendiri.
- Kebenaran: bagi pelajar bawah 18 tahun, kebenaran daripada ibu bapa atau penjaga dikutip oleh sekolah (borang). Guru menanda `kebenaran_penjaga` dalam sistem. Tanpa tanda ini pelajar tidak boleh main.
- Notis privasi (skrin S-03), dikemas kini untuk F-14 hingga F-16 sebelum pelajar sebenar menggunakan sistem: data apa, tujuan, siapa boleh akses, tempoh simpan, dan data disimpan di pelayan Supabase di luar Malaysia (Singapura, perlu disahkan semasa setup).
- Retention: akaun dan data pelajar dipadam dalam tempoh yang ditetapkan (cadangan: 3 bulan selepas peperiksaan SPM bagi pelajar T5, dan semasa pelajar keluar sekolah). Tempoh muktamad perlu disahkan sekolah. Medan `tarikh_tamat_retensi` dan fungsi padam disediakan.
- Hak akses dan pembetulan: pelajar boleh lihat profil sendiri (S-11). Pembetulan dan pemadaman melalui guru atau admin.
- Breach: jika disyaki berlaku kebocoran, admin menukar semua kata laluan, maklumkan pengetua dan pihak MARA yang berkenaan secepat mungkin, dan rekod kejadian. Tanggungjawab statutori PDPA (termasuk samada ia terpakai kepada MRSM sebagai agensi MARA) perlu disahkan dengan pihak berkaitan.

## 7. Had & Kuota Platform

Semua angka di bawah perlu disahkan di dokumentasi rasmi Supabase dan GitHub pada hari setup, sebab ia berubah.

| Perkara | Risiko untuk projek ini | Cara kurangkan |
|---------|--------------------------|----------------|
| Had log masuk Auth per IP | Satu kelas berkongsi satu IP awam sekolah. Jika had per IP rendah, pelajar ke-30 atau ke-40 mungkin ditolak. | Semak Auth > Rate Limits di dashboard. Naikkan jika dibenarkan. Ujian 40 log masuk serentak dari rangkaian sekolah. Jika masih masalah, guru suruh pelajar log masuk berperingkat (setiap kumpulan 10). |
| Projek free tier tidur jika tiada aktiviti | Selepas cuti panjang, projek boleh dijeda dan perlu dihidupkan semula. | Admin log masuk sekali seminggu semasa cuti, atau pulihkan dari dashboard. |
| Backup | Free tier mungkin tiada backup automatik. | Admin eksport table penting sebagai CSV setiap minggu (IPD seksyen 7). `schema.sql` dan `tokoh.json` sentiasa dalam repo. |
| Saiz database dan trafik | Sesi kecil dan data teks. 300 pelajar jauh di bawah had biasa. | Pantau penggunaan dalam dashboard sekali sebulan. |
| Edge Function invocations | Import 300 akaun dipecah kepada kelompok 50 supaya tidak timeout. | Function idempotent mengikut username. |
| GitHub Pages | Repo awam pada pelan percuma. | Tiada rahsia dalam repo. Hanya `anon` key. |
| Netlify (1000 kredit sebulan) [v1.2] | Bandwidth 20 kredit setiap GB (dokumentasi rasmi, April 2026), deploy dan build juga makan kredit. Had keras: site dijeda jika habis | Saiz muatan pertama game sasaran di bawah 10 MB; PWA cache aset; kurangkan deploy produksi (kerja harian di branch preview). Pantau penggunaan kredit mingguan |
| Supabase Realtime (percuma) [v1.2] | 200 sambungan serentak, 100 mesej sesaat, 2 juta mesej sebulan. Kedudukan masa nyata 300 pelajar melebihi had bulanan | Tidak digunakan untuk kedudukan. F-20 menggunakan query berkala (setiap 30 saat) ke table `kedudukan_dunia` |

## 8. Integrasi

Tiada integrasi luar (tiada email, WhatsApp, payment).

## 9. Deployment & Environment

- Repo GitHub. Deploy produksi melalui Netlify (branch produksi ditetapkan oleh pemilik di dashboard Netlify), dengan `netlify.toml` dalam repo (arahan build, folder output, header keselamatan seperti CSP). GitHub Pages kekal sebagai sandaran. [v1.2]
- Satu projek Supabase (region Singapura). Pembolehubah dalam frontend hanya `SUPABASE_URL` dan `SUPABASE_ANON_KEY` dalam fail `config.js` (kunci anon memang awam dan dilindungi RLS).
- Pemilik akaun GitHub dan Supabase ialah pemilik projek. Rancang cara serah kepada sekolah jika perlu (tambah guru lain sebagai collaborator atau pindah organisasi).
- Dua persekitaran jika sempat: projek Supabase ujian dan produksi. Jika tidak sempat, guna satu projek dan padam akaun ujian sebelum dilancarkan.

## 10. Andaian & Soalan Terbuka

Andaian:
1. Domain email palsu diterima oleh Supabase (diuji Fasa 1).
2. Rangkaian sekolah membenarkan akses ke `*.github.io` dan `*.supabase.co`.
3. Pemilik akaun boleh daftar Supabase dan GitHub menggunakan emel yang sedia ada (tidak semestinya Gmail).

Soalan terbuka:
1. Adakah ada keperluan hosting data di dalam Malaysia oleh pihak MARA atau sekolah? Jika ya, Supabase mungkin tidak sesuai.
2. Siapa pemilik akaun Supabase dan GitHub secara rasmi untuk jangka panjang?
3. Had Auth per IP semasa (lihat seksyen 7).

## 11. Kemas kini 1.2: Dunia Jejak RPG (24/12/2026)

- **Seni bina:** dunia 3D (three.js) ialah lapisan di atas sistem sedia ada. Auth, RLS, RPC, XP, kemajuan dan game sedia ada tidak berubah. Laman Utama pelajar menjadi dunia 3D; skrin 2D kekal untuk telefon lemah, Ujian Pra dan aksesibiliti.
- **Watak:** sprite 2D (billboard) dalam dunia 3D, 4 hingga 8 arah dengan frame berjalan. Lapisan warna untuk penyesuaian. Sprite disediakan pemilik (tool AI gambar atau artist). Sementara itu watak ringkas dijana kod digunakan.
- **Multiplayer async:** setiap pelajar menyimpan kedudukan dan rupa watak secara berkala (paling kerap setiap 30 saat, dan semasa keluar). Klien membaca kedudukan rakan sekelas setiap 30 saat. Emote dihantar melalui RPC dengan ID dari senarai tetap dan had kadar. Tiada teks bebas.
- **Prestasi:** sasaran 30 FPS di telefon Android pertengahan. Kualiti turun automatik. Tiada WebGL: versi 2D.
- **Keselamatan PWA:** service worker hanya cache fail dari origin sendiri (HTML, JS, CSS, sprite, `tokoh.json`). Tiada cache respons Supabase. Versi cache ditukar setiap release.
- **Kebolehcapaian:** semua quest dan game boleh dibuka melalui menu 2D juga, bukan hanya dengan berjalan.
