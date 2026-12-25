// Ujian unit penjana soalan (IPD 2.1). Jalankan: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  KATEGORI, normal, tokohDalamSkop, bolehJenisB, janaSoalanA, janaSoalanB, senaraiLayakB,
  janaSoalanUntukFakta, janaSiapaAku, janaPadanFakta,
} from '../js/soalan.js';

const data = JSON.parse(readFileSync(new URL('../data/tokoh.json', import.meta.url), 'utf8'));
const SKOP = ['t4', 't5', 'semua'];
const ULANG = 300;

// Rawak berbiji supaya kegagalan boleh diulang
function rngBerbiji(biji) {
  let s = biji >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}
const REGEX_FAKTA = /^T-0[1-7]\.[a-z_]{3,20}$/;

test('setiap kategori dalam tokoh.json ada templat soalan', () => {
  for (const t of data.tokoh) for (const k of Object.keys(t.fakta)) assert.ok(KATEGORI[k], `${t.id}.${k}`);
});

test('jenis A: jawapan betul milik tokoh, tiada pengganggu sama dengan jawapan atau nilai tokoh itu', () => {
  const rng = rngBerbiji(1);
  let bilangan = 0;
  for (const skop of SKOP) for (const t of tokohDalamSkop(data, skop)) for (const k of Object.keys(t.fakta)) {
    for (let i = 0; i < 20; i++) {
      const s = janaSoalanA(data, skop, t, k, rng);
      if (!s) continue;
      bilangan++;
      const betul = s.pilihan.filter((p) => p.betul);
      assert.equal(betul.length, 1);
      assert.ok(t.fakta[k].includes(betul[0].teks));
      const nilaiTokoh = new Set(t.fakta[k].map(normal));
      for (const p of s.pilihan.filter((p) => !p.betul)) {
        assert.ok(!nilaiTokoh.has(normal(p.teks)), `pengganggu "${p.teks}" milik ${t.id}.${k}`);
        // F-14: pengganggu membawa tokoh pemilik yang benar-benar ada nilai itu
        assert.match(p.tokoh_id, /^T-0[1-7]$/);
        assert.notEqual(p.tokoh_id, t.id);
        const pemilik = data.tokoh.find((x) => x.id === p.tokoh_id);
        assert.ok((pemilik.fakta[k] ?? []).includes(p.teks), `${p.teks} bukan milik ${p.tokoh_id}`);
      }
      assert.equal(betul[0].tokoh_id, t.id);
      assert.equal(new Set(s.pilihan.map((p) => normal(p.teks))).size, s.pilihan.length, 'pilihan berulang');
      assert.ok(s.pilihan.length >= 2 && s.pilihan.length <= 4);
      assert.match(s.fakta_id, REGEX_FAKTA);
      assert.ok(s.soalan.includes(t.nama));
    }
  }
  assert.ok(bilangan > 500);
});

test('jenis B: tiada nilai kongsi (contoh Abu Abdullah, Qias, Ijmak, Al-Musnad)', () => {
  for (const skop of SKOP) {
    const dalamSkop = tokohDalamSkop(data, skop);
    for (const { tokoh, kategori, nilai } of senaraiLayakB(data, skop)) {
      const pemilik = dalamSkop.filter((t) => (t.fakta[kategori] ?? []).some((v) => normal(v) === normal(nilai)));
      assert.equal(pemilik.length, 1, `${nilai} dikongsi`);
      assert.equal(pemilik[0].id, tokoh.id);
      assert.ok(!KATEGORI[kategori].hanyaA, `${kategori} hanya jenis A`);
    }
  }
  const t2 = data.tokoh.find((t) => t.id === 'T-02');
  const t3 = data.tokoh.find((t) => t.id === 'T-03');
  assert.equal(bolehJenisB(data, 'semua', t2, 'kuniyah', 'Abu Abdullah'), false);
  assert.equal(bolehJenisB(data, 'semua', t2, 'usul', 'Qias'), false);
  assert.equal(bolehJenisB(data, 'semua', t3, 'usul', 'Ijmak'), false);
  assert.equal(bolehJenisB(data, 'semua', t3, 'karya', 'Al-Musnad'), false);
  assert.equal(bolehJenisB(data, 'semua', t3, 'karya', 'Al-Umm'), true);
  assert.equal(bolehJenisB(data, 'semua', t3, 'lahir', '150 Hijrah di Gaza'), false, 'lahir hanya jenis A');
  assert.equal(janaSoalanB(data, 'semua', t2, 'kuniyah', 'Abu Abdullah'), null);
});

test('jenis B: nilai yang menyebut nama tokoh tidak digunakan', () => {
  const t1 = data.tokoh.find((t) => t.id === 'T-01');
  const t3 = data.tokoh.find((t) => t.id === 'T-03');
  assert.equal(bolehJenisB(data, 'semua', t1, 'kuniyah', 'Abu Hanifah'), false);
  assert.equal(bolehJenisB(data, 'semua', t3, 'guru', 'Imam Malik bin Anas'), false);
});

test('jenis B: satu jawapan betul, pilihan tokoh dalam skop, T5 maksimum 3 pilihan', () => {
  const rng = rngBerbiji(2);
  for (const skop of SKOP) {
    const ids = new Set(tokohDalamSkop(data, skop).map((t) => t.id));
    for (const { tokoh, kategori, nilai } of senaraiLayakB(data, skop)) {
      const s = janaSoalanB(data, skop, tokoh, kategori, nilai, rng);
      assert.ok(s);
      assert.equal(s.pilihan.filter((p) => p.betul).length, 1);
      assert.equal(s.pilihan.find((p) => p.betul).tokoh.id, tokoh.id);
      assert.ok(s.pilihan.every((p) => ids.has(p.tokoh.id)));
      assert.equal(new Set(s.pilihan.map((p) => p.tokoh.id)).size, s.pilihan.length);
      assert.equal(s.pilihan.length, Math.min(4, ids.size));
    }
  }
});

test('janaSoalanUntukFakta menghasilkan soalan untuk setiap fakta_id', () => {
  const rng = rngBerbiji(3);
  for (const t of data.tokoh) for (const k of Object.keys(t.fakta)) {
    const s = janaSoalanUntukFakta(data, 'semua', `${t.id}.${k}`, rng);
    assert.ok(s, `${t.id}.${k}`);
    assert.equal(s.fakta_id, `${t.id}.${k}`);
  }
  assert.equal(janaSoalanUntukFakta(data, 'semua', 'T-09.karya', rng), null);
});

test('Siapa Aku?: 10 pusingan, 4 petunjuk unik kategori, tokoh dalam skop, pilihan betul satu', () => {
  for (const skop of SKOP) for (let i = 0; i < ULANG / 3; i++) {
    const rng = rngBerbiji(100 + i);
    const ids = new Set(tokohDalamSkop(data, skop).map((t) => t.id));
    const pusingan = janaSiapaAku(data, skop, rng);
    assert.equal(pusingan.length, 10);
    pusingan.forEach((p, n) => {
      assert.ok(ids.has(p.tokoh.id));
      assert.equal(p.petunjuk.length, 4, `${p.tokoh.id} kurang petunjuk`);
      assert.equal(new Set(p.petunjuk.map((x) => x.kategori)).size, 4);
      for (const x of p.petunjuk) {
        assert.ok(p.tokoh.fakta[x.kategori].includes(x.nilai));
        assert.match(x.fakta_id, REGEX_FAKTA);
      }
      assert.equal(p.pilihan.filter((x) => x.betul).length, 1);
      assert.equal(p.pilihan.find((x) => x.betul).tokoh.id, p.tokoh.id);
      if (n > 0 && ids.size > 1) assert.notEqual(p.tokoh.id, pusingan[n - 1].tokoh.id, 'tokoh sama berturut-turut');
    });
    // Sama rata: setiap tokoh dalam skop muncul sekurang-kurangnya sekali
    for (const id of ids) assert.ok(pusingan.some((p) => p.tokoh.id === id));
  }
});

test('Padan Fakta: 6 fakta layak jenis B, tiada pendua, tokoh tersebar', () => {
  for (const skop of SKOP) for (let i = 0; i < ULANG / 3; i++) {
    const rng = rngBerbiji(500 + i);
    const papan = janaPadanFakta(data, skop, rng);
    assert.equal(papan.fakta.length, 6, `skop ${skop}`);
    assert.equal(new Set(papan.fakta.map((f) => normal(f.nilai))).size, 6);
    assert.equal(new Set(papan.fakta.map((f) => f.fakta_id)).size, 6, 'fakta_id berulang');
    for (const f of papan.fakta) {
      assert.ok(bolehJenisB(data, skop, f.tokoh, f.kategori, f.nilai));
      assert.ok(papan.tokoh.some((t) => t.id === f.tokoh.id));
    }
    const kiraan = {};
    for (const f of papan.fakta) kiraan[f.tokoh.id] = (kiraan[f.tokoh.id] ?? 0) + 1;
    const nilai = Object.values(kiraan);
    assert.ok(Math.max(...nilai) - Math.min(...nilai) <= 1, `tidak sama rata ${JSON.stringify(kiraan)}`);
  }
});
