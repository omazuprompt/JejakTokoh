// Semak data/tokoh.json sebelum commit atau deploy.
// Cara guna:  node scripts/semak-tokoh.mjs
// Keluar dengan kod 1 (gagal) jika ada masalah.

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const akar = join(dirname(fileURLToPath(import.meta.url)), '..');

// Kategori yang dibenarkan (BSD Lampiran A.1)
const KATEGORI = [
  'nama_penuh', 'lahir', 'wafat', 'kuniyah', 'gelaran', 'jawatan',
  'guru', 'murid',
  'karya',
  'usul', 'tersebar', 'tokoh_mazhab', 'sumbangan', 'organisasi', 'pendidikan', 'pekerjaan', 'perundangan',
  'keperibadian', 'kesungguhan', 'akhlak',
];
const REGEX_FAKTA_ID = /^T-0[1-7]\.[a-z_]{3,20}$/; // sama dengan check dalam schema.sql
const REGEX_WARNA = /^#[0-9A-Fa-f]{6}$/;

const ralat = [];
let data;
try {
  data = JSON.parse(readFileSync(join(akar, 'data', 'tokoh.json'), 'utf8'));
} catch (e) {
  console.error('GAGAL: tokoh.json tidak boleh dibaca sebagai JSON. ' + e.message);
  process.exit(1);
}

if (!Array.isArray(data.tokoh) || data.tokoh.length === 0) ralat.push('Tiada senarai "tokoh".');

const idDilihat = new Set();
let bilFakta = 0;
for (const t of data.tokoh ?? []) {
  const n = t.id ?? '(tiada id)';
  if (!/^T-0[1-7]$/.test(t.id ?? '')) ralat.push(`${n}: id mesti T-01 hingga T-07`);
  if (idDilihat.has(t.id)) ralat.push(`${n}: id berulang`);
  idDilihat.add(t.id);
  for (const k of ['nama', 'pendek', 'pelajaran', 'ikon', 'warna']) {
    if (typeof t[k] !== 'string' || !t[k].trim()) ralat.push(`${n}: medan "${k}" kosong`);
  }
  if (!['t4', 't5'].includes(t.pelajaran)) ralat.push(`${n}: pelajaran mesti t4 atau t5`);
  if (!REGEX_WARNA.test(t.warna ?? '')) ralat.push(`${n}: warna mesti format #RRGGBB`);
  if (!Number.isInteger(t.wafat_urutan_masihi)) ralat.push(`${n}: wafat_urutan_masihi mesti nombor bulat`);
  if (t.ikon && !existsSync(join(akar, 'assets', 'icons', `${t.ikon}.svg`))) {
    ralat.push(`${n}: ikon "${t.ikon}" tiada dalam assets/icons/`);
  }
  for (const [kat, nilai] of Object.entries(t.fakta ?? {})) {
    const faktaId = `${t.id}.${kat}`;
    if (!KATEGORI.includes(kat)) ralat.push(`${faktaId}: kategori "${kat}" tiada dalam senarai A.1`);
    if (!REGEX_FAKTA_ID.test(faktaId)) ralat.push(`${faktaId}: tidak sepadan regex fakta_id`);
    if (!Array.isArray(nilai) || nilai.length === 0) ralat.push(`${faktaId}: mesti tatasusunan teks yang tidak kosong`);
    else if (nilai.some((v) => typeof v !== 'string' || !v.trim())) ralat.push(`${faktaId}: ada nilai kosong atau bukan teks`);
    bilFakta++;
  }
}

// Senarai fakta_sah() dalam supabase/fasa1.sql mesti sama dengan tokoh.json
const failSql = join(akar, 'supabase', 'fasa1.sql');
if (existsSync(failSql)) {
  const dalamSql = new Set(readFileSync(failSql, 'utf8').match(/'T-0[1-7]\.[a-z_]+'/g)?.map((s) => s.slice(1, -1)));
  const dalamJson = new Set((data.tokoh ?? []).flatMap((t) => Object.keys(t.fakta ?? {}).map((k) => `${t.id}.${k}`)));
  const kurang = [...dalamJson].filter((x) => !dalamSql.has(x));
  const lebih = [...dalamSql].filter((x) => !dalamJson.has(x));
  if (kurang.length || lebih.length) {
    ralat.push(`fakta_sah() dalam supabase/fasa1.sql tidak sepadan. Tiada dalam SQL: ${kurang.join(', ') || '-'}. Lebih dalam SQL: ${lebih.join(', ') || '-'}`);
  }
}

if (ralat.length) {
  console.error(`GAGAL: ${ralat.length} masalah dalam tokoh.json`);
  for (const r of ralat) console.error('  - ' + r);
  process.exit(1);
}
console.log(`LULUS: ${data.tokoh.length} tokoh, ${bilFakta} kategori fakta, semua fakta_id sah.`);
