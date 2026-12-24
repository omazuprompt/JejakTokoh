// Muat data/tokoh.json (sekali sahaja) dan bantuan paparan tokoh.
import { h } from './ui.js';

let janji = null;
export function muatTokoh() {
  if (!janji) {
    janji = fetch('data/tokoh.json', { cache: 'no-cache' })
      .then((r) => { if (!r.ok) throw new Error(`tokoh.json ${r.status}`); return r.json(); })
      .catch((e) => { janji = null; throw e; });
  }
  return janji;
}

export const cariTokoh = (data, id) => data.tokoh.find((t) => t.id === id) ?? null;

const NAMA_IKON = {
  lightbulb: 'lampu', 'book-marked': 'buku', compass: 'kompas', shield: 'perisai',
  castle: 'istana', megaphone: 'pembesar suara', scale: 'neraca',
};

/** Ikon simbol tokoh dalam warna tokoh (DBD 3 dan 7). Bukan gambaran tokoh. */
export function ikonTokoh(t, saiz = 48, hiasan = false) {
  // ikon dan warna datang daripada tokoh.json yang disemak oleh scripts/semak-tokoh.mjs
  return h('span', {
    class: 'ikon-tokoh',
    role: hiasan ? null : 'img',
    'aria-hidden': hiasan ? 'true' : null,
    'aria-label': hiasan ? null : `Ikon ${NAMA_IKON[t.ikon] ?? t.ikon}, ${t.nama}`,
    style: `background-color:${t.warna};-webkit-mask-image:url("assets/icons/${t.ikon}.svg");mask-image:url("assets/icons/${t.ikon}.svg");width:${saiz}px;height:${saiz}px`,
  });
}

export const LABEL_SKOP = { t4: 'Tingkatan 4', t5: 'Tingkatan 5', semua: 'Semua tokoh' };
export const LABEL_SKOP_PENDEK = { t4: 'T4 (4 imam mazhab)', t5: 'T5 (3 tokoh Islam)', semua: 'Semua' };
export const skopSah = (s) => (['t4', 't5', 'semua'].includes(s) ? s : 'semua');
