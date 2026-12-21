// S-04 Laman Utama Pelajar. Versi Fasa 1: sambutan dan sekatan kebenaran penjaga.
// Misi harian dan butang main ditambah dalam Fasa 2 dan 4.
import { db, logKeluar } from '../db.js';
import { h, ikon } from '../ui.js';

export async function paparUtama(bekas, { profil }) {
  bekas.append(h('h1', {}, `Assalamualaikum, ${profil.nama_paparan}`));

  if (!profil.kebenaran_penjaga) {
    bekas.append(h('section', { class: 'kad amaran', role: 'alert' },
      h('h2', {}, ikon('lock', 22), ' Akaun belum diaktifkan'),
      h('p', {}, 'Sila jumpa guru. Akaun anda akan diaktifkan selepas sekolah menerima borang kebenaran ibu bapa atau penjaga.'),
      h('div', { class: 'baris-butang' },
        h('a', { href: '#/privasi', class: 'butang sekunder' }, 'Notis Privasi'),
        h('button', { type: 'button', class: 'sekunder', onclick: logKeluar }, 'Log keluar'))));
    return;
  }

  const { data: stat } = await db.from('statistik_pelajar').select('jumlah_xp, level, streak_semasa').eq('user_id', profil.id).maybeSingle();
  bekas.append(
    h('section', { class: 'kad statistik' },
      h('div', {}, h('span', { class: 'nombor' }, stat?.jumlah_xp ?? 0), h('span', {}, 'XP')),
      h('div', {}, h('span', { class: 'nombor' }, stat?.level ?? 1), h('span', {}, 'Level')),
      h('div', {}, ikon('flame', 24), h('span', { class: 'nombor emas' }, stat?.streak_semasa ?? 0), h('span', {}, 'hari'))),
    h('section', { class: 'kad' },
      h('h2', {}, 'Mari mula sesi pertama'),
      h('p', {}, 'Permainan sedang disiapkan dan akan dibuka tidak lama lagi.')));
}
