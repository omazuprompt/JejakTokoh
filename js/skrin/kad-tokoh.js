// S-05 Kad Tokoh (senarai) dan S-06 Butiran Tokoh (F-03). Kandungan statik daripada tokoh.json.
import { h, ikon } from '../ui.js';
import { muatTokoh, cariTokoh, ikonTokoh, LABEL_SKOP } from '../kandungan.js';
import { KATEGORI, KUMPULAN } from '../soalan.js';

const TAPIS = [['semua', 'Semua'], ['t4', 'Tingkatan 4'], ['t5', 'Tingkatan 5']];

export async function paparKadTokoh(bekas, { param }) {
  const data = await muatTokoh();
  const tapis = ['t4', 't5'].includes(param.get('skop')) ? param.get('skop') : 'semua';
  const senarai = data.tokoh.filter((t) => tapis === 'semua' || t.pelajaran === tapis);

  bekas.append(
    h('h1', {}, ikon('layers', 28), 'Kad Tokoh'),
    h('p', { class: 'lembut' }, 'Pilih tokoh untuk melihat semua fakta. Ikon hanyalah simbol pengingat, bukan gambaran tokoh.'),
    h('div', { class: 'tapis', role: 'group', 'aria-label': 'Tapis mengikut tingkatan' },
      TAPIS.map(([nilai, label]) => h('a', {
        href: nilai === 'semua' ? '#/tokoh' : `#/tokoh?skop=${nilai}`,
        class: `cip${tapis === nilai ? ' aktif' : ''}`,
        'aria-current': tapis === nilai ? 'true' : null,
      }, label))),
    h('div', { class: 'grid-tokoh' }, senarai.map((t) => h('a', {
      href: `#/tokoh/butiran?id=${encodeURIComponent(t.id)}`,
      class: 'kad kad-tokoh',
      style: `border-top-color:${t.warna}`,
    }, ikonTokoh(t, 48, true), h('h2', {}, t.nama), h('p', {}, LABEL_SKOP[t.pelajaran])))));
}

export async function paparButiranTokoh(bekas, { param, profil }) {
  const data = await muatTokoh();
  const t = cariTokoh(data, param.get('id'));
  if (!t) { location.hash = '#/tokoh'; return; }

  bekas.append(
    h('p', {}, h('a', { href: '#/tokoh', class: 'pautan-balik' }, ikon('arrow-left', 18), 'Semua tokoh')),
    h('header', { class: 'kad kepala-tokoh', style: `border-top-color:${t.warna}` },
      ikonTokoh(t, 56),
      h('div', {}, h('h1', {}, t.nama), h('p', { class: 'lembut' }, LABEL_SKOP[t.pelajaran]))));

  for (const kumpulan of KUMPULAN) {
    const kategori = Object.keys(t.fakta).filter((k) => KATEGORI[k]?.kumpulan === kumpulan);
    if (!kategori.length) continue;
    bekas.append(h('section', { class: 'kad' },
      h('h2', {}, kumpulan),
      h('dl', { class: 'fakta' }, kategori.map((k) => [
        h('dt', {}, KATEGORI[k].label),
        h('dd', {}, t.fakta[k].length === 1 ? t.fakta[k][0] : h('ul', {}, t.fakta[k].map((v) => h('li', {}, v)))),
      ]))));
  }

  if (profil?.role === 'pelajar') {
    bekas.append(h('a', { href: `#/main?skop=${t.pelajaran}`, class: 'butang penuh' }, ikon('zap', 20), 'Uji tokoh ini'));
  }
  bekas.append(h('p', { class: 'lembut' }, `Sumber: ${data.sumber}`));
}
