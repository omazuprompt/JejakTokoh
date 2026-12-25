// S-08 Skrin Permainan: kerangka bersama (bar kemajuan, maklum balas) + F-04 Siapa Aku? dan F-05 Padan Fakta.
// Soalan dijana di browser (AFD 7). Keputusan dihantar ke server melalui RPC simpan_sesi sebaik sesi tamat.
import { h, ikon, sahkan } from '../ui.js';
import { blokBelumAktif } from './utama.js';
import { PERMAINAN } from './pilih-permainan.js';
import { muatTokoh, ikonTokoh, LABEL_SKOP } from '../kandungan.js';
import { janaSiapaAku, janaPadanFakta } from '../soalan.js';
import { hantarSesi } from '../sesi.js';

const MATA_PETUNJUK = [40, 30, 20, 10]; // Siapa Aku?: mata paparan sahaja (AFD 7)

export async function paparPermainan(bekas, { param, profil }) {
  const jenis = param.get('jenis');
  const skop = param.get('skop');
  if (!PERMAINAN[jenis]?.siap || !['t4', 't5', 'semua'].includes(skop)) { location.hash = '#/main'; return; }
  if (!profil.kebenaran_penjaga) { bekas.append(blokBelumAktif()); return; }

  const data = await muatTokoh();
  const mula = Date.now();
  const kerangka = binaKerangka(bekas, PERMAINAN[jenis].nama, skop);

  async function tamat({ jumlah, betul, keputusan, salah, mata = null }) {
    kerangka.kawasan.replaceChildren(h('section', { class: 'kad tengah', role: 'status' },
      ikon('clock', 32), h('p', {}, 'Menyimpan keputusan...')));
    kerangka.keluar.disabled = true;
    const tempoh = Math.min(3600, Math.round((Date.now() - mula) / 1000));
    await hantarSesi(profil.id,
      { p_permainan: jenis, p_skop: skop, p_jumlah: jumlah, p_betul: betul, p_tempoh: tempoh, p_keputusan: keputusan },
      { permainan: jenis, skop, jumlah, betul, mata, salah });
    location.hash = '#/main/keputusan';
  }

  if (jenis === 'siapa_aku') mainSiapaAku(kerangka, janaSiapaAku(data, skop), tamat);
  else mainPadanFakta(kerangka, janaPadanFakta(data, skop), tamat);
}

// ---------- Kerangka bersama ----------
function binaKerangka(bekas, nama, skop) {
  const keluar = h('button', { type: 'button', class: 'sekunder kecil' }, ikon('x', 18), 'Keluar');
  keluar.addEventListener('click', async () => {
    if (await sahkan('Keluar dari permainan?', 'Kemajuan sesi ini tidak akan disimpan.', { label: 'Keluar' })) location.hash = '#/main';
  });
  const kiraan = h('span', { class: 'kiraan' });
  const isi = h('span');
  const bar = h('div', { class: 'bar-kemajuan', role: 'progressbar', 'aria-label': 'Kemajuan sesi', 'aria-valuemin': '0' }, isi);
  const kawasan = h('div', { class: 'kawasan-main' });
  bekas.append(
    h('div', { class: 'kepala-main' }, h('div', {}, h('strong', {}, nama), h('span', { class: 'lembut' }, ` · ${LABEL_SKOP[skop]}`)), keluar),
    h('div', { class: 'baris-kemajuan' }, bar, kiraan),
    kawasan);
  return {
    kawasan, keluar,
    kemajuan(siap, jumlah, label = 'Soalan') {
      bar.setAttribute('aria-valuemax', String(jumlah));
      bar.setAttribute('aria-valuenow', String(siap));
      isi.style.width = `${(siap / jumlah) * 100}%`;
      kiraan.textContent = `${label} ${Math.min(siap + 1, jumlah)} / ${jumlah}`;
    },
  };
}

/** Kotak maklum balas: sentiasa ikon + teks, bukan warna sahaja (DBD 3). */
function maklumBalas(betul, teks) {
  return h('div', { class: `maklum-balas ${betul ? 'mb-betul' : 'mb-salah'}`, role: 'status' },
    ikon(betul ? 'circle-check' : 'circle-x', 24), h('div', {}, h('strong', {}, betul ? 'Betul' : 'Salah'), teks ? h('p', {}, teks) : null));
}

function butangTokoh(t, onclick) {
  return h('button', { type: 'button', class: 'pilihan-tokoh', 'data-id': t.id, onclick }, ikonTokoh(t, 32, true), h('span', {}, t.nama));
}

// ---------- F-04 Siapa Aku? ----------
function mainSiapaAku(k, pusingan, tamat) {
  const jumlah = pusingan.length;
  let i = 0;
  let betul = 0;
  let mata = 0;
  const keputusan = [];
  const salah = [];

  function papar() {
    const p = pusingan[i];
    let dibuka = 1;
    k.kemajuan(i, jumlah, 'Pusingan');

    const senaraiPetunjuk = h('ol', { class: 'petunjuk', 'aria-live': 'polite' });
    const labelMata = h('span', { class: 'mata-pusingan' });
    const tambahPetunjuk = h('button', { type: 'button', class: 'sekunder penuh' });
    const pilihan = p.pilihan.map(({ tokoh }) => butangTokoh(tokoh, () => jawab(tokoh)));
    const ruangHasil = h('div');

    function kemasPetunjuk() {
      // Tambah petunjuk baharu sahaja supaya yang lama tidak berkelip semula
      for (let n = senaraiPetunjuk.children.length; n < dibuka; n++) {
        const x = p.petunjuk[n];
        senaraiPetunjuk.append(h('li', { class: 'kad-petunjuk' },
          h('span', { class: 'label-petunjuk' }, `Petunjuk ${n + 1}: ${x.label}`), h('span', {}, x.nilai)));
      }
      labelMata.textContent = `${MATA_PETUNJUK[dibuka - 1]} mata`;
      const habis = dibuka >= p.petunjuk.length;
      tambahPetunjuk.disabled = habis;
      tambahPetunjuk.replaceChildren(ikon('lightbulb', 18), habis ? 'Semua petunjuk dibuka' : `Petunjuk seterusnya (${MATA_PETUNJUK[dibuka]} mata)`);
    }
    tambahPetunjuk.addEventListener('click', () => { dibuka++; kemasPetunjuk(); });

    function jawab(dipilih) {
      const ok = dipilih.id === p.tokoh.id;
      const dibukaJawab = dibuka;
      const mataPusingan = ok ? MATA_PETUNJUK[dibukaJawab - 1] : 0;
      // Fakta yang diuji = petunjuk terakhir yang dibuka semasa menjawab
      // F-14: jika salah, rekod tokoh yang dipilih (Peta Kekeliruan)
      keputusan.push({ fakta_id: p.petunjuk[dibukaJawab - 1].fakta_id, betul: ok, ...(ok ? {} : { pilihan: dipilih.id }) });
      if (ok) { betul++; mata += mataPusingan; } else {
        const x = p.petunjuk[0];
        salah.push({ soalan: `${x.label}: ${x.nilai}`, jawapan: p.tokoh.nama });
      }
      for (const b of pilihan) {
        b.disabled = true;
        if (b.dataset.id === p.tokoh.id) b.classList.add('pilihan-betul');
        else if (b.dataset.id === dipilih.id) b.classList.add('pilihan-salah');
      }
      tambahPetunjuk.hidden = true;
      dibuka = p.petunjuk.length; // tunjuk semua petunjuk sebagai pembelajaran
      kemasPetunjuk();
      labelMata.textContent = `+${mataPusingan} mata`;
      const akhir = i === jumlah - 1;
      const seterusnya = h('button', { type: 'button', class: 'penuh' }, akhir ? 'Lihat keputusan' : 'Seterusnya', ikon('chevron-right', 18));
      seterusnya.addEventListener('click', () => {
        if (akhir) tamat({ jumlah, betul, keputusan, salah, mata });
        else { i++; papar(); }
      });
      ruangHasil.replaceChildren(maklumBalas(ok, ok ? `Ini ${p.tokoh.nama}.` : `Jawapan: ${p.tokoh.nama}.`), seterusnya);
      seterusnya.focus();
    }
    kemasPetunjuk();
    k.kawasan.replaceChildren(
      h('div', { class: 'baris-tajuk' }, h('h1', {}, 'Siapa Aku?'), labelMata),
      senaraiPetunjuk,
      tambahPetunjuk,
      h('h2', { class: 'tajuk-kecil' }, 'Pilih tokoh'),
      h('div', { class: 'grid-pilihan-tokoh' }, pilihan),
      ruangHasil);
  }
  papar();
}

// ---------- F-05 Padan Fakta ----------
function mainPadanFakta(k, papan, tamat) {
  const jumlah = papan.fakta.length;
  const jawapan = new Map(); // indeks fakta -> { ok }
  let dipilih = null;
  const keputusan = [];
  const salah = [];

  const kadFakta = papan.fakta.map((f, n) => h('button', {
    type: 'button', class: 'kad-fakta', 'aria-pressed': 'false', onclick: () => pilih(n),
  }, h('span', { class: 'label-petunjuk' }, f.label), h('span', { class: 'nilai-fakta' }, f.nilai), h('span', { class: 'status-fakta' })));
  const palet = papan.tokoh.map((t) => butangTokoh(t, () => padan(t)));
  const arahan = h('p', { class: 'arahan', 'aria-live': 'polite' });
  const ruangTamat = h('div');

  function pilih(n) {
    if (jawapan.has(n)) return;
    dipilih = n;
    kadFakta.forEach((el, m) => el.setAttribute('aria-pressed', String(m === n)));
    arahan.textContent = 'Pilih tokoh untuk fakta yang ditanda.';
    palet.forEach((b) => { b.disabled = false; });
  }

  function padan(t) {
    if (dipilih === null || jawapan.has(dipilih)) return;
    const f = papan.fakta[dipilih];
    const ok = t.id === f.tokoh.id;
    jawapan.set(dipilih, { ok });
    keputusan.push({ fakta_id: f.fakta_id, betul: ok, ...(ok ? {} : { pilihan: t.id }) }); // F-14
    if (!ok) salah.push({ soalan: `${f.label}: ${f.nilai}`, jawapan: f.tokoh.nama });

    const el = kadFakta[dipilih];
    el.setAttribute('aria-pressed', 'false');
    el.disabled = true;
    el.classList.add(ok ? 'fakta-betul' : 'fakta-salah');
    el.querySelector('.status-fakta').replaceChildren(
      ikon(ok ? 'circle-check' : 'circle-x', 20), ok ? `Betul: ${f.tokoh.nama}` : `Salah. Jawapan: ${f.tokoh.nama}`);

    k.kemajuan(jawapan.size, jumlah, 'Fakta');
    const seterusnya = kadFakta.findIndex((_, m) => !jawapan.has(m));
    if (seterusnya === -1) {
      dipilih = null;
      paletBekas.hidden = true; // semua fakta dijawab: palet tidak perlu lagi dan tidak menutup butang
      k.kawasan.style.paddingBottom = '';
      const betul = [...jawapan.values()].filter((j) => j.ok).length;
      arahan.textContent = `Selesai. ${betul} daripada ${jumlah} betul.`;
      const butang = h('button', { type: 'button', class: 'penuh' }, 'Lihat keputusan', ikon('chevron-right', 18));
      butang.addEventListener('click', () => tamat({ jumlah, betul, keputusan, salah }));
      ruangTamat.replaceChildren(butang);
      butang.focus();
    } else {
      pilih(seterusnya);
      arahan.textContent = ok ? 'Betul. Pilih tokoh untuk fakta seterusnya.' : `Salah. Fakta tadi milik ${f.tokoh.nama}. Pilih tokoh untuk fakta seterusnya.`;
    }
  }

  const paletBekas = h('div', { class: 'palet-tokoh' }, arahan, h('div', { class: 'grid-pilihan-tokoh' }, palet));
  // Palet melekat di bawah skrin: beri ruang supaya kad fakta terakhir tidak tertutup
  new ResizeObserver(() => {
    if (!paletBekas.hidden) k.kawasan.style.paddingBottom = `${paletBekas.offsetHeight + 16}px`;
  }).observe(paletBekas);

  k.kemajuan(0, jumlah, 'Fakta');
  k.kawasan.replaceChildren(
    h('h1', {}, 'Padan Fakta'),
    h('p', { class: 'lembut' }, 'Tekan satu fakta, kemudian tekan tokoh yang betul.'),
    h('div', { class: 'senarai-fakta' }, kadFakta),
    ruangTamat,
    paletBekas);
  pilih(0);
}
