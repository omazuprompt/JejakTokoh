// S-07 Pilih Permainan: pilih skop (T4, T5, Semua) dan jenis permainan.
import { h, ikon } from '../ui.js';
import { blokBelumAktif } from './utama.js';
import { LABEL_SKOP_PENDEK, skopSah } from '../kandungan.js';

export const PERMAINAN = {
  siapa_aku:   { nama: 'Siapa Aku?', ikon: 'circle-help', ket: '10 pusingan. Teka tokoh daripada petunjuk. Lebih sedikit petunjuk, lebih banyak mata.', siap: true },
  padan_fakta: { nama: 'Padan Fakta', ikon: 'puzzle', ket: 'Padankan 6 fakta dengan tokoh yang betul.', siap: true },
  garis_masa:  { nama: 'Garis Masa', ikon: 'list-checks', ket: 'Susun tokoh mengikut tarikh wafat.', siap: false },
  ulang_kaji:  { nama: 'Ulang Kaji Pintar', ikon: 'target', ket: 'Ulang fakta yang anda selalu salah.', siap: false },
};

export function paparPilihPermainan(bekas, { param, profil }) {
  bekas.append(h('h1', {}, ikon('zap', 28), 'Main'));
  if (!profil.kebenaran_penjaga) { bekas.append(blokBelumAktif()); return; }

  let skop = skopSah(param.get('skop'));
  const butangSkop = Object.entries(LABEL_SKOP_PENDEK).map(([nilai, label]) => h('button', {
    type: 'button', class: 'cip', 'aria-pressed': String(nilai === skop),
    onclick: () => {
      skop = nilai;
      butangSkop.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.skop === skop)));
      history.replaceState(null, '', `#/main?skop=${skop}`);
      kemasPautan();
    },
  }, label));
  butangSkop.forEach((b, i) => { b.dataset.skop = Object.keys(LABEL_SKOP_PENDEK)[i]; });

  const kad = Object.entries(PERMAINAN).map(([jenis, p]) => {
    const el = h(p.siap ? 'a' : 'div', {
      class: `kad kad-permainan${p.siap ? '' : ' pudar'}`, 'data-jenis': jenis, 'aria-disabled': p.siap ? null : 'true',
    }, ikon(p.ikon, 36), h('div', {}, h('h2', {}, p.nama), h('p', {}, p.siap ? p.ket : 'Akan dibuka tidak lama lagi.')));
    return el;
  });
  function kemasPautan() {
    for (const el of kad) if (el.tagName === 'A') el.href = `#/main/sesi?jenis=${el.dataset.jenis}&skop=${skop}`;
  }
  kemasPautan();

  bekas.append(
    h('section', {}, h('h2', { id: 'tajuk-skop' }, 'Skop tokoh'),
      h('div', { class: 'tapis', role: 'group', 'aria-labelledby': 'tajuk-skop' }, butangSkop)),
    h('section', {}, h('h2', {}, 'Pilih permainan'), h('div', { class: 'senarai-permainan' }, kad)));
}
