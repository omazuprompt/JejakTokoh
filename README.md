# Jejak Tokoh

Web game ulang kaji tokoh sirah Pendidikan Islam SPM (T4 Pelajaran 21, T5 Pelajaran 17) untuk MRSM Terendak.

- Dokumen perancangan: `docs/01-PRD.md` hingga `docs/06-IPD.md`
- Status: Fasa 0 siap (21/12/2026). Fasa 1 siap dan diuji pemilik (24/12/2026). **Fasa 2 (Kad Tokoh, Siapa Aku?, Padan Fakta)**: kod siap, ikut `PANDUAN-FASA-2.md`. **Fasa 2B (Peta Kekeliruan, Ujian Pra/Pasca)**: siap dan diuji pemilik (25/12/2026), set ujian dibekukan.
- Stack: HTML/CSS/JS biasa (tiada build), GitHub Pages, Supabase (Auth, Postgres + RLS, Edge Functions).

## Struktur

```
index.html          laman utama (sementara)
config.js           URL + anon key Supabase (tiada rahsia)
css/  js/           gaya dan skrip
data/tokoh.json     kandungan 7 tokoh
assets/icons/       ikon Lucide (ISC)
supabase/schema.sql skema + RLS
supabase/functions/ Edge Functions (Fasa 1)
scripts/            alat semakan
tests/              ujian unit penjana soalan (jalankan: node --test)
ujian/rls.html      halaman ujian keselamatan Fasa 0
```

Peraturan: jangan commit kunci `service_role`, kata laluan atau senarai pelajar (CSV) ke repo ini.
