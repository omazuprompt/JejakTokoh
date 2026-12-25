// Jana set Ujian Pra/Pasca (F-15, BSD Lampiran B).
// Jalankan: node scripts/jana-ujian.mjs [folder_kunci]
//   - data/ujian.json            : soalan dan pilihan (TANPA jawapan), di-commit
//   - <folder_kunci>/ujian-kunci.sql : kunci jawapan untuk SQL Editor, JANGAN commit
//   - <folder_kunci>/semakan-ujian.md : lembaran semakan guru (ada jawapan), JANGAN commit
// Biji rawak tetap: jalan semula memberi set yang sama selagi tokoh.json tidak berubah.
// Selepas Ujian Pra pertama dijalankan, set ini DIBEKUKAN: jangan jana semula.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { KATEGORI, KUMPULAN, kocok, tokohDalamSkop, bolehJenisB, janaSoalanA, janaSoalanB } from '../js/soalan.js';

const akar = new URL('..', import.meta.url);
const data = JSON.parse(readFileSync(new URL('data/tokoh.json', akar), 'utf8'));
const folderKunci = process.argv[2] ?? 'kunci-ujian';
const fail = new URL('data/ujian.json', akar);

if (existsSync(fail)) {
  const lama = JSON.parse(readFileSync(fail, 'utf8'));
  if (lama.dibekukan) {
    console.error(`DITOLAK: set ujian sudah dibekukan pada ${lama.dibekukan}. Jangan jana semula selepas Ujian Pra.`);
    process.exit(1);
  }
}

let biji = 2027;
const rng = () => { biji = (biji * 1664525 + 1013904223) >>> 0; return biji / 2 ** 32; };

const SETIAP_TOKOH = { t4: 5, t5: 5 };

// Pilih kategori untuk satu tokoh: giliran mengikut kumpulan supaya semua kumpulan diwakili
function pilihKategori(tokoh, n) {
  const ikutKumpulan = KUMPULAN.map((k) => kocok(Object.keys(tokoh.fakta).filter((c) => KATEGORI[c].kumpulan === k), rng));
  const hasil = [];
  while (hasil.length < n && ikutKumpulan.some((x) => x.length)) {
    for (const senarai of ikutKumpulan) if (senarai.length && hasil.length < n) hasil.push(senarai.shift());
  }
  return hasil;
}

function janaSet(skop) {
  const item = [];
  let giliran = 0;
  for (const tokoh of tokohDalamSkop(data, skop)) {
    for (const kategori of pilihKategori(tokoh, SETIAP_TOKOH[skop])) {
      const calonB = tokoh.fakta[kategori].filter((v) => bolehJenisB(data, skop, tokoh, kategori, v));
      const mahuB = giliran++ % 2 === 1;
      const cubaB = () => (calonB.length ? janaSoalanB(data, skop, tokoh, kategori, calonB[Math.floor(rng() * calonB.length)], rng) : null);
      const cubaA = () => {
        const s = janaSoalanA(data, skop, tokoh, kategori, rng);
        return s && s.pilihan.length >= 3 ? s : null;
      };
      const s = mahuB ? (cubaB() ?? cubaA()) : (cubaA() ?? cubaB());
      if (!s) throw new Error(`Tiada soalan untuk ${tokoh.id}.${kategori}`);
      const pilihan = s.jenis === 'A' ? s.pilihan.map((p) => p.teks) : s.pilihan.map((p) => p.tokoh.nama);
      item.push({
        fakta_id: s.fakta_id,
        jenis: s.jenis,
        soalan: s.jenis === 'A' ? s.soalan : `${s.label}: "${s.nilai}". Siapakah tokoh ini?`,
        pilihan,
        jawapan: s.pilihan.findIndex((p) => p.betul),
      });
    }
  }
  // Campur susunan supaya soalan tokoh yang sama tidak berturut-turut
  const awalan = skop === 't4' ? 'U4' : 'U5';
  return kocok(item, rng).map((x, i) => ({ item_id: `${awalan}-${String(i + 1).padStart(2, '0')}`, ...x }));
}

const set = { t4: janaSet('t4'), t5: janaSet('t5') };

// 1. data/ujian.json tanpa jawapan
const awam = {
  versi: '1.0',
  dibekukan: null,
  nota: 'Jawapan betul tidak disimpan dalam fail ini. Markah dikira di server.',
  set: Object.fromEntries(Object.entries(set).map(([k, v]) =>
    [k, v.map(({ jawapan, ...x }) => x)])),
};
writeFileSync(fail, JSON.stringify(awam, null, 2) + '\n');

// 2. Kunci SQL (di luar repo)
mkdirSync(folderKunci, { recursive: true });
const q = (s) => `'${String(s).replaceAll("'", "''")}'`;
const baris = Object.entries(set).flatMap(([skop, v]) =>
  v.map((x) => `  (${q(x.item_id)}, ${q(skop)}, ${q(x.fakta_id)}, ${x.pilihan.length}, ${x.jawapan})`));
const kunci = `-- Kunci jawapan Ujian Pra/Pasca (F-15). JANGAN commit ke GitHub.
-- Jalankan dalam SQL Editor SELEPAS fasa2b.sql.
-- Selamat dijalankan semula SEBELUM Ujian Pra. Ditolak jika sudah ada pelajar menjawab.
do $$
begin
  if exists (select 1 from public.ujian_keputusan) then
    raise exception 'Sudah ada keputusan ujian. Kunci tidak boleh diubah.';
  end if;
  delete from public.ujian_kunci;
  insert into public.ujian_kunci (item_id, set_ujian, fakta_id, bil_pilihan, jawapan) values
${baris.join(',\n')};
end $$;

select set_ujian, count(*) as bilangan_soalan from public.ujian_kunci group by 1 order by 1;
`;
writeFileSync(`${folderKunci}/ujian-kunci.sql`, kunci);

// 3. Lembaran semakan guru (di luar repo)
const huruf = 'ABCD';
const md = ['# Semakan Set Ujian Pra/Pasca (ada jawapan, JANGAN kongsi dengan pelajar)', '',
  'Semak setiap soalan: fakta betul, pilihan salah memang salah, ayat jelas. Tandakan soalan yang perlu ditukar.', ''];
for (const [skop, v] of Object.entries(set)) {
  md.push(`## Set ${skop.toUpperCase()} (${v.length} soalan)`, '');
  for (const x of v) {
    md.push(`**${x.item_id}** (${x.fakta_id}, jenis ${x.jenis}) ${x.soalan}`, '');
    x.pilihan.forEach((p, i) => md.push(`- ${huruf[i]}. ${p}${i === x.jawapan ? '  **← jawapan**' : ''}`));
    md.push('');
  }
}
writeFileSync(`${folderKunci}/semakan-ujian.md`, md.join('\n'));

for (const [k, v] of Object.entries(set)) {
  const ikutTokoh = {};
  for (const x of v) ikutTokoh[x.fakta_id.slice(0, 4)] = (ikutTokoh[x.fakta_id.slice(0, 4)] ?? 0) + 1;
  const jenis = v.reduce((a, x) => ({ ...a, [x.jenis]: (a[x.jenis] ?? 0) + 1 }), {});
  console.log(`${k}: ${v.length} soalan`, ikutTokoh, jenis);
}
console.log(`Ditulis: data/ujian.json, ${folderKunci}/ujian-kunci.sql, ${folderKunci}/semakan-ujian.md`);
