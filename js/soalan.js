// Penjana soalan (BSD Lampiran A.2, AFD seksyen 7).
// Modul ini TULEN: tiada DOM, tiada rangkaian. Data tokoh dan fungsi rawak dihantar masuk,
// supaya boleh diuji dengan Node (tests/soalan.test.mjs).

/** Kategori fakta: label paparan, kumpulan Kad Tokoh / papan (A.1), templat soalan jenis A. */
export const KATEGORI = {
  nama_penuh:   { label: 'Nama penuh', kumpulan: 'Biodata', tanya: 'Apakah nama penuh {T}?', hanyaA: true },
  lahir:        { label: 'Lahir', kumpulan: 'Biodata', tanya: 'Bilakah {T} dilahirkan?', hanyaA: true },
  wafat:        { label: 'Wafat', kumpulan: 'Biodata', tanya: 'Bilakah {T} wafat?', hanyaA: true },
  kuniyah:      { label: 'Kuniyah', kumpulan: 'Biodata', tanya: 'Apakah kuniyah {T}?' },
  gelaran:      { label: 'Gelaran', kumpulan: 'Biodata', tanya: 'Apakah gelaran {T}?' },
  jawatan:      { label: 'Jawatan', kumpulan: 'Biodata', tanya: 'Apakah jawatan {T}?' },
  guru:         { label: 'Guru', kumpulan: 'Guru dan murid', tanya: 'Siapakah antara guru {T}?' },
  murid:        { label: 'Murid', kumpulan: 'Guru dan murid', tanya: 'Siapakah antara murid {T}?' },
  karya:        { label: 'Karya', kumpulan: 'Karya', tanya: 'Apakah antara karya {T}?' },
  usul:         { label: 'Sumber hukum mazhab', kumpulan: 'Asas, sumbangan dan latar', tanya: 'Apakah antara sumber hukum mazhab {T}?' },
  tersebar:     { label: 'Kawasan mazhab tersebar', kumpulan: 'Asas, sumbangan dan latar', tanya: 'Di manakah mazhab {T} tersebar?' },
  tokoh_mazhab: { label: 'Tokoh mazhab', kumpulan: 'Asas, sumbangan dan latar', tanya: 'Siapakah antara tokoh mazhab {T}?' },
  sumbangan:    { label: 'Sumbangan', kumpulan: 'Asas, sumbangan dan latar', tanya: 'Apakah antara sumbangan {T}?' },
  organisasi:   { label: 'Organisasi', kumpulan: 'Asas, sumbangan dan latar', tanya: 'Apakah peranan {T} dalam organisasi?' },
  pendidikan:   { label: 'Pendidikan', kumpulan: 'Asas, sumbangan dan latar', tanya: 'Di manakah {T} mendapat pendidikan?' },
  pekerjaan:    { label: 'Pekerjaan', kumpulan: 'Asas, sumbangan dan latar', tanya: 'Apakah antara pekerjaan {T}?' },
  perundangan:  { label: 'Perundangan', kumpulan: 'Asas, sumbangan dan latar', tanya: 'Apakah antara sumbangan {T} dalam perundangan?' },
  keperibadian: { label: 'Keperibadian', kumpulan: 'Keperibadian', tanya: 'Apakah antara keperibadian {T}?' },
  kesungguhan:  { label: 'Kesungguhan menuntut ilmu', kumpulan: 'Keperibadian', tanya: 'Bagaimanakah kesungguhan {T} menuntut ilmu?' },
  akhlak:       { label: 'Akhlak', kumpulan: 'Keperibadian', tanya: 'Apakah antara akhlak {T}?' },
};

/** Susunan kumpulan untuk paparan Kad Tokoh (A.1). */
export const KUMPULAN = ['Biodata', 'Guru dan murid', 'Karya', 'Asas, sumbangan dan latar', 'Keperibadian'];

// Tahap petunjuk Siapa Aku? (AFD 7: dari paling sukar ke mudah)
const PETUNJUK_SUKAR = ['karya', 'tokoh_mazhab', 'murid', 'usul', 'tersebar', 'sumbangan', 'organisasi',
  'perundangan', 'pendidikan', 'pekerjaan', 'keperibadian', 'kesungguhan', 'akhlak'];
const PETUNJUK_SEDERHANA = ['guru', 'lahir', 'wafat'];
const PETUNJUK_MUDAH = ['jawatan', 'gelaran', 'kuniyah', 'nama_penuh'];

// ---------- Bantuan ----------
export const normal = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ');

/** Kocok salinan tatasusunan (Fisher-Yates). rng() pulang [0, 1). */
export function kocok(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const pilihSatu = (arr, rng) => arr[Math.floor(rng() * arr.length)];

export function tokohDalamSkop(data, skop) {
  const semua = data.tokoh;
  return skop === 'semua' ? semua : semua.filter((t) => t.pelajaran === skop);
}
export const faktaId = (tokoh, kategori) => `${tokoh.id}.${kategori}`;

/** Tokoh dalam senarai yang memiliki nilai ini (dibanding tanpa huruf besar/kecil) dalam kategori itu. */
function pemilikNilai(senaraiTokoh, kategori, nilai) {
  const n = normal(nilai);
  return senaraiTokoh.filter((t) => (t.fakta[kategori] ?? []).some((v) => normal(v) === n));
}

// Kunci nama tokoh untuk mengesan nilai yang mendedahkan jawapan (contoh kuniyah "Abu Hanifah",
// atau guru "Imam Malik bin Anas" yang mengelirukan kerana Imam Malik juga satu pilihan).
function kunciNama(t) {
  return [t.pendek, t.nama].map((s) => normal(s).replace(/^imam\s+/, ''));
}
function sebutNamaTokoh(data, nilai) {
  const n = normal(nilai);
  return data.tokoh.some((t) => kunciNama(t).some((k) => n.includes(k)));
}

/**
 * Bolehkah nilai ini dijadikan soalan jenis B (fakta ke tokoh)? (A.2 peraturan 2, 3, 5)
 * - kategori bukan nama_penuh/lahir/wafat
 * - nilai milik SATU tokoh sahaja dalam skop
 * - nilai tidak menyebut nama mana-mana tokoh
 */
export function bolehJenisB(data, skop, tokoh, kategori, nilai) {
  if (!KATEGORI[kategori] || KATEGORI[kategori].hanyaA) return false;
  const pemilik = pemilikNilai(tokohDalamSkop(data, skop), kategori, nilai);
  if (pemilik.length !== 1 || pemilik[0].id !== tokoh.id) return false;
  return !sebutNamaTokoh(data, nilai);
}

/** Pilihan tokoh untuk soalan jenis B / Siapa Aku: betul + pengganggu dalam skop, maksimum 4. */
export function pilihanTokoh(data, skop, tokohBetul, rng = Math.random, maks = 4) {
  const lain = kocok(tokohDalamSkop(data, skop).filter((t) => t.id !== tokohBetul.id), rng).slice(0, maks - 1);
  return kocok([tokohBetul, ...lain], rng).map((t) => ({ tokoh: t, betul: t.id === tokohBetul.id }));
}

// ---------- Jenis A: tokoh ke fakta ----------
/**
 * Jana soalan jenis A. Pulang null jika tidak boleh dibina (kurang daripada 2 pilihan).
 * @returns {{jenis:'A', fakta_id, tokoh, kategori, soalan, jawapan, pilihan:[{teks, betul}]}}
 */
export function janaSoalanA(data, skop, tokoh, kategori, rng = Math.random, nilaiBetul = null) {
  const nilaiTokoh = tokoh.fakta[kategori];
  if (!nilaiTokoh?.length || !KATEGORI[kategori]) return null;
  const jawapan = nilaiBetul ?? pilihSatu(nilaiTokoh, rng);
  const larangan = new Set(nilaiTokoh.map(normal));

  // Setiap pengganggu membawa tokoh pemiliknya (F-14: jika dipilih, tokoh itu direkod sebagai kekeliruan)
  const kumpulPengganggu = (senarai) => {
    const lihat = new Set();
    const hasil = [];
    for (const t of senarai) {
      if (t.id === tokoh.id) continue;
      for (const v of t.fakta[kategori] ?? []) {
        const n = normal(v);
        if (larangan.has(n) || lihat.has(n)) continue;
        lihat.add(n);
        hasil.push({ teks: v, tokoh_id: t.id });
      }
    }
    return hasil;
  };
  let pengganggu = kumpulPengganggu(tokohDalamSkop(data, skop));
  if (pengganggu.length < 3) {
    // A.2 peraturan 1: ambil daripada skop semua jika tidak cukup
    const tambahan = kumpulPengganggu(data.tokoh).filter((v) => !pengganggu.some((p) => normal(p.teks) === normal(v.teks)));
    pengganggu = [...pengganggu, ...kocok(tambahan, rng)];
  }
  pengganggu = kocok(pengganggu, rng).slice(0, 3);
  if (pengganggu.length < 1) return null;

  return {
    jenis: 'A',
    fakta_id: faktaId(tokoh, kategori),
    tokoh,
    kategori,
    soalan: KATEGORI[kategori].tanya.replace('{T}', tokoh.nama),
    jawapan,
    pilihan: kocok([{ teks: jawapan, betul: true, tokoh_id: tokoh.id }, ...pengganggu.map((p) => ({ ...p, betul: false }))], rng),
  };
}

// ---------- Jenis B: fakta ke tokoh ----------
/** Jana soalan jenis B untuk nilai tertentu. Pulang null jika nilai tidak layak. */
export function janaSoalanB(data, skop, tokoh, kategori, nilai, rng = Math.random) {
  if (!bolehJenisB(data, skop, tokoh, kategori, nilai)) return null;
  const pilihan = pilihanTokoh(data, skop, tokoh, rng);
  if (pilihan.length < 2) return null;
  return {
    jenis: 'B',
    fakta_id: faktaId(tokoh, kategori),
    tokoh,
    kategori,
    label: KATEGORI[kategori].label,
    nilai,
    soalan: 'Siapakah tokoh ini?',
    pilihan,
  };
}

/** Senarai semua nilai yang layak jenis B dalam skop: [{tokoh, kategori, nilai}]. */
export function senaraiLayakB(data, skop) {
  const hasil = [];
  for (const t of tokohDalamSkop(data, skop)) {
    for (const [kategori, nilai] of Object.entries(t.fakta)) {
      for (const v of nilai) if (bolehJenisB(data, skop, t, kategori, v)) hasil.push({ tokoh: t, kategori, nilai: v });
    }
  }
  return hasil;
}

/** Jana satu soalan (A atau B, rawak jika kedua-dua boleh) untuk satu fakta_id. Untuk Ulang Kaji (Fasa 4). */
export function janaSoalanUntukFakta(data, skop, idFakta, rng = Math.random) {
  const [idTokoh, kategori] = idFakta.split('.');
  const tokoh = data.tokoh.find((t) => t.id === idTokoh);
  if (!tokoh?.fakta[kategori]) return null;
  const calonB = tokoh.fakta[kategori].filter((v) => bolehJenisB(data, skop, tokoh, kategori, v));
  const cubaB = () => (calonB.length ? janaSoalanB(data, skop, tokoh, kategori, pilihSatu(calonB, rng), rng) : null);
  const cubaA = () => janaSoalanA(data, skop, tokoh, kategori, rng);
  // Sesetengah fakta hanya ada pada satu tokoh (contoh organisasi), jadi jenis A tiada pengganggu: guna B
  return rng() < 0.5 ? (cubaB() ?? cubaA()) : (cubaA() ?? cubaB());
}

// ---------- F-04 Siapa Aku? ----------
/** Susunan tokoh untuk n pusingan: sama rata, tiada tokoh sama berturut-turut jika boleh. */
function susunanTokoh(senarai, n, rng) {
  const hasil = [];
  while (hasil.length < n) {
    let pusingan = kocok(senarai, rng);
    if (hasil.length && pusingan.length > 1 && pusingan[0].id === hasil[hasil.length - 1].id) {
      pusingan = [...pusingan.slice(1), pusingan[0]];
    }
    hasil.push(...pusingan);
  }
  return hasil.slice(0, n);
}

/** Pilih satu petunjuk daripada senarai kategori, utamakan nilai unik dalam skop dan tidak menyebut nama. */
function pilihPetunjuk(data, skop, tokoh, kategoriSenarai, sudahGuna, rng, bolehSebutNama) {
  const calon = [];
  for (const k of kategoriSenarai) {
    if (sudahGuna.has(k)) continue;
    for (const v of tokoh.fakta[k] ?? []) {
      if (!bolehSebutNama && sebutNamaTokoh(data, v)) continue;
      const unik = pemilikNilai(tokohDalamSkop(data, skop), k, v).length === 1;
      calon.push({ kategori: k, nilai: v, unik });
    }
  }
  if (!calon.length) return null;
  const unik = calon.filter((c) => c.unik);
  return pilihSatu(unik.length ? unik : calon, rng);
}

/**
 * Jana pusingan Siapa Aku?. Setiap pusingan: tokoh, sehingga 4 petunjuk (sukar ke mudah), pilihan tokoh.
 * @returns {[{tokoh, petunjuk:[{kategori, label, nilai, fakta_id}], pilihan:[{tokoh, betul}]}]}
 */
export function janaSiapaAku(data, skop, rng = Math.random, n = 10) {
  return susunanTokoh(tokohDalamSkop(data, skop), n, rng).map((tokoh) => {
    const guna = new Set();
    const petunjuk = [];
    const tahap = [
      [PETUNJUK_SUKAR, false], [PETUNJUK_SUKAR, false], [PETUNJUK_SEDERHANA, false], [PETUNJUK_MUDAH, true],
    ];
    for (const [senarai, bolehSebutNama] of tahap) {
      // Jika tahap ini habis, cuba tahap yang lebih mudah, kemudian mana-mana kategori
      const p = pilihPetunjuk(data, skop, tokoh, senarai, guna, rng, bolehSebutNama)
        ?? pilihPetunjuk(data, skop, tokoh, [...PETUNJUK_SEDERHANA, ...PETUNJUK_MUDAH], guna, rng, true)
        ?? pilihPetunjuk(data, skop, tokoh, Object.keys(tokoh.fakta), guna, rng, true);
      if (!p) break;
      guna.add(p.kategori);
      petunjuk.push({ kategori: p.kategori, label: KATEGORI[p.kategori]?.label ?? p.kategori, nilai: p.nilai, fakta_id: faktaId(tokoh, p.kategori) });
    }
    return { tokoh, petunjuk, pilihan: pilihanTokoh(data, skop, tokoh, rng) };
  });
}

// ---------- F-05 Padan Fakta ----------
/**
 * Jana papan Padan Fakta: n fakta (layak jenis B), setiap satu dipadankan dengan tokoh.
 * Tokoh disebar sama rata; tiada dua fakta daripada kategori yang sama untuk tokoh yang sama.
 * @returns {{fakta:[{tokoh, kategori, label, nilai, fakta_id}], tokoh:[tokoh...]}}
 */
export function janaPadanFakta(data, skop, rng = Math.random, n = 6) {
  const layak = kocok(senaraiLayakB(data, skop), rng);
  const ikutTokoh = new Map();
  for (const item of layak) {
    if (!ikutTokoh.has(item.tokoh.id)) ikutTokoh.set(item.tokoh.id, []);
    ikutTokoh.get(item.tokoh.id).push(item);
  }
  const dipilih = [];
  const kunciGuna = new Set();
  // Pusing antara tokoh supaya setiap tokoh dapat bahagian yang sama rata
  const giliran = kocok([...ikutTokoh.keys()], rng);
  let berubah = true;
  while (dipilih.length < n && berubah) {
    berubah = false;
    for (const id of giliran) {
      if (dipilih.length >= n) break;
      const senarai = ikutTokoh.get(id);
      const i = senarai.findIndex((it) => !kunciGuna.has(`${id}.${it.kategori}`));
      if (i === -1) continue;
      const [it] = senarai.splice(i, 1);
      kunciGuna.add(`${id}.${it.kategori}`);
      dipilih.push(it);
      berubah = true;
    }
  }
  const fakta = kocok(dipilih, rng).map((it) => ({
    tokoh: it.tokoh, kategori: it.kategori, label: KATEGORI[it.kategori].label, nilai: it.nilai, fakta_id: faktaId(it.tokoh, it.kategori),
  }));
  return { fakta, tokoh: tokohDalamSkop(data, skop) };
}
