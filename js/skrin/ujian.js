// S-19 Ujian Pra / Pasca (F-15). Soalan satu demi satu, tiada maklum balas betul atau salah.
// Markah dikira di server (RPC jawab_ujian). Pelajar hanya nampak skor.
import { db, mesejRalat } from '../db.js';
import { h, ikon, sahkan } from '../ui.js';
import { kocok } from '../soalan.js';
import { LABEL_UJIAN, statusUjian, lupakanStatusUjian, muatSetUjian, bacaDraf, simpanDraf, buangDraf } from '../ujian.js';
import { blokBelumAktif } from './utama.js';

const HURUF = 'ABCD';
const MINIT_DISYOR = 20;

function kadMesej(namaIkon, tajuk, teks) {
  return h('section', { class: 'kad tengah' }, ikon(namaIkon, 36), h('h2', {}, tajuk), h('p', {}, teks),
    h('a', { href: '#/utama', class: 'butang penuh' }, ikon('house', 20), 'Laman Utama'));
}

export async function paparUjian(bekas, { param, profil }) {
  const jenis = param.get('jenis');
  if (!LABEL_UJIAN[jenis]) { location.hash = '#/utama'; return; }
  if (!profil.kebenaran_penjaga) { bekas.append(blokBelumAktif()); return; }
  const nama = LABEL_UJIAN[jenis];

  const status = await statusUjian(profil, { segar: true });
  const s = status?.find((x) => x.jenis === jenis);
  if (!status) { bekas.append(kadMesej('wifi-off', 'Tidak dapat menyemak ujian', 'Sambungan terputus. Cuba lagi sebentar.')); return; }
  if (s?.sudah_jawab) { buangDraf(profil.id, jenis); bekas.append(kadMesej('circle-check', `${nama} sudah dijawab`, 'Terima kasih. Setiap ujian hanya dijawab sekali.')); return; }
  if (!s?.dibuka) { bekas.append(kadMesej('lock', `${nama} belum dibuka`, 'Guru akan membuka ujian ini semasa kelas.')); return; }

  let set;
  try { set = await muatSetUjian(profil); } catch (e) { console.error(e); }
  if (!set?.item.length) { bekas.append(kadMesej('circle-x', 'Ujian belum disediakan', 'Sila maklumkan kepada guru.')); return; }

  // Draf: susunan pilihan dikocok sekali dan disimpan supaya tidak berubah jika halaman dimuat semula
  let draf = bacaDraf(profil.id, jenis);
  const sah = draf && draf.set === set.kod && draf.susunan?.length === set.item.length;
  if (!sah) {
    draf = {
      set: set.kod, mula: null, semasa: 0,
      susunan: set.item.map((x) => kocok(x.pilihan.map((_, i) => i))),
      jawapan: set.item.map(() => null), // indeks ASAL pilihan
    };
  }
  const simpan = () => simpanDraf(profil.id, jenis, draf);

  if (!draf.mula) paparPengenalan(); else paparSoalan();

  function paparPengenalan() {
    const mula = h('button', { type: 'button', class: 'penuh besar' }, ikon('chevron-right', 22), 'Mula ujian');
    mula.addEventListener('click', () => { draf.mula = Date.now(); simpan(); paparSoalan(); });
    bekas.replaceChildren(
      h('h1', {}, nama),
      h('section', { class: 'kad prosa' },
        h('p', {}, `${set.item.length} soalan aneka pilihan tentang tokoh Tingkatan ${set.kod === 't4' ? '4' : '5'}.`),
        h('ul', {},
          h('li', {}, 'Jawab sendiri. Ujian ini untuk mengetahui tahap anda, bukan untuk gred.'),
          h('li', {}, 'Jawapan betul tidak dipaparkan. Anda hanya nampak skor selepas menghantar.'),
          h('li', {}, `Masa disyorkan: ${MINIT_DISYOR} minit. Anda boleh kembali ke soalan sebelumnya sebelum menghantar.`),
          h('li', {}, 'Setiap ujian hanya boleh dihantar sekali.'),
          h('li', {}, 'Ujian ini tidak memberi XP.')),
        mula));
  }

  function paparSoalan() {
    const n = draf.semasa;
    const item = set.item[n];
    const jumlah = set.item.length;
    const dijawab = draf.jawapan.filter((x) => x !== null).length;
    const kumpulan = `soalan-${item.item_id}`;

    const pilihan = draf.susunan[n].map((asal, k) => {
      const id = `${kumpulan}-${asal}`;
      const input = h('input', { type: 'radio', name: kumpulan, id, value: String(asal), checked: draf.jawapan[n] === asal });
      input.addEventListener('change', () => { draf.jawapan[n] = asal; simpan(); kemasKiraan(); });
      return h('label', { class: 'pilihan-ujian', for: id }, input, h('span', { class: 'huruf' }, HURUF[k]), h('span', {}, item.pilihan[asal]));
    });

    const kiraan = h('p', { class: 'lembut tengah' });
    const kemasKiraan = () => { kiraan.textContent = `${draf.jawapan.filter((x) => x !== null).length} / ${jumlah} dijawab`; };
    kemasKiraan();

    const sebelum = h('button', { type: 'button', class: 'sekunder', disabled: n === 0 }, ikon('chevron-left', 18), 'Sebelumnya');
    sebelum.addEventListener('click', () => { draf.semasa = n - 1; simpan(); paparSoalan(); });
    const akhir = n === jumlah - 1;
    const seterus = h('button', { type: 'button' }, akhir ? 'Semak dan hantar' : 'Seterusnya', ikon('chevron-right', 18));
    seterus.addEventListener('click', () => {
      if (akhir) { paparSemak(); return; }
      draf.semasa = n + 1; simpan(); paparSoalan();
    });

    bekas.replaceChildren(
      h('div', { class: 'kepala-main' }, h('strong', {}, nama), h('span', { class: 'lembut' }, `Soalan ${n + 1} / ${jumlah}`)),
      h('div', { class: 'baris-kemajuan' }, h('div', { class: 'bar-kemajuan', role: 'progressbar', 'aria-label': 'Soalan dijawab',
        'aria-valuemin': '0', 'aria-valuemax': String(jumlah), 'aria-valuenow': String(dijawab) },
      h('span', { style: `width:${(dijawab / jumlah) * 100}%` }))),
      h('fieldset', { class: 'kad soalan-ujian' },
        h('legend', {}, h('span', { class: 'sr-only' }, `Soalan ${n + 1}. `), item.soalan),
        h('div', { class: 'senarai-pilihan-ujian' }, pilihan)),
      kiraan,
      h('div', { class: 'baris-butang nav-ujian' }, sebelum, seterus));
  }

  function paparSemak() {
    const jumlah = set.item.length;
    const kosong = draf.jawapan.map((x, i) => (x === null ? i : -1)).filter((i) => i >= 0);
    const hantar = h('button', { type: 'button', class: 'penuh besar' }, ikon('check', 22), 'Hantar jawapan');
    hantar.addEventListener('click', async () => {
      const ok = await sahkan('Hantar jawapan?', kosong.length
        ? `${kosong.length} soalan belum dijawab dan akan dikira salah. Jawapan tidak boleh diubah selepas dihantar.`
        : 'Jawapan tidak boleh diubah selepas dihantar.', { label: 'Hantar' });
      if (ok) await hantarJawapan(hantar);
    });
    bekas.replaceChildren(
      h('h1', {}, `Semak ${nama}`),
      h('section', { class: 'kad' },
        h('p', {}, `${jumlah - kosong.length} daripada ${jumlah} soalan dijawab.`),
        kosong.length ? [h('p', {}, 'Belum dijawab:'), h('div', { class: 'tapis' }, kosong.map((i) =>
          h('button', { type: 'button', class: 'cip', onclick: () => { draf.semasa = i; simpan(); paparSoalan(); } }, `Soalan ${i + 1}`)))] : null,
        hantar,
        h('button', { type: 'button', class: 'sekunder penuh', onclick: () => paparSoalan() }, ikon('chevron-left', 18), 'Kembali ke soalan')));
  }

  async function hantarJawapan(butang) {
    butang.disabled = true;
    butang.replaceChildren(ikon('clock', 20), 'Menghantar...');
    const tempoh = Math.max(1, Math.min(7200, Math.round((Date.now() - (draf.mula ?? Date.now())) / 1000)));
    const { data, error } = await db.rpc('jawab_ujian', {
      p_jenis: jenis,
      p_jawapan: set.item.map((x, i) => ({ item_id: x.item_id, pilihan: draf.jawapan[i] })),
      p_tempoh: tempoh,
    });
    lupakanStatusUjian();
    if (error) {
      if (error.code === '23505') { buangDraf(profil.id, jenis); bekas.replaceChildren(kadMesej('circle-check', `${nama} sudah dijawab`, 'Jawapan anda telah diterima sebelum ini.')); return; }
      if (error.code === '42501') { bekas.replaceChildren(kadMesej('lock', 'Ujian ditutup', 'Guru telah menutup ujian ini. Sila maklumkan kepada guru.')); return; }
      // Rangkaian: draf kekal dalam peranti, pelajar boleh cuba lagi
      butang.disabled = false;
      butang.replaceChildren(ikon('rotate-ccw', 20), 'Cuba hantar lagi');
      bekas.querySelector('.kotak-ralat')?.remove();
      butang.before(h('p', { class: 'kotak-ralat', role: 'alert' }, `${mesejRalat(error)} Jawapan anda masih disimpan dalam peranti ini.`));
      return;
    }
    buangDraf(profil.id, jenis);
    bekas.replaceChildren(
      h('h1', {}, `${nama} selesai`),
      h('section', { class: 'kad tengah' },
        h('p', { class: 'skor-besar' }, `${data.skor} / ${data.jumlah}`),
        h('p', {}, 'Terima kasih kerana menjawab dengan jujur.'),
        h('p', { class: 'lembut' }, jenis === 'pra'
          ? 'Skor ini menjadi titik mula. Selepas beberapa minggu menggunakan Jejak Tokoh, anda akan menjawab Ujian Pasca untuk melihat kemajuan.'
          : 'Bandingkan dengan skor Ujian Pra anda bersama guru.'),
        h('a', { href: '#/utama', class: 'butang penuh' }, ikon('house', 20), 'Laman Utama')));
  }
}
